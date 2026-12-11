import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { ingestInbound } from "@/lib/ingest";

// Meta webhook verification handshake
export async function GET(req) {
  const p = new URL(req.url).searchParams;
  if (p.get("hub.mode") === "subscribe" && p.get("hub.verify_token") === (process.env.WHATSAPP_VERIFY_TOKEN || "whatspro-verify"))
    return new Response(p.get("hub.challenge"), { status: 200 });
  return new Response("Forbidden", { status: 403 });
}

// Incoming messages + delivery status updates
export async function POST(req) {
  const raw = await req.text();
  const secret = process.env.WHATSAPP_APP_SECRET;
  if (secret) {
    const sig = (req.headers.get("x-hub-signature-256") || "").replace("sha256=", "");
    const expected = crypto.createHmac("sha256", secret).update(raw).digest("hex");
    if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return new Response("Bad signature", { status: 401 });
  }
  const payload = JSON.parse(raw);
  for (const entry of payload.entry || []) for (const ch of entry.changes || []) {
    const v = ch.value || {};
    const pid = v.metadata?.phone_number_id;
    const biz = (pid && (await prisma.business.findFirst({ where: { waPhoneNumberId: pid } }))) || (await prisma.business.findFirst());
    if (!biz) continue;
    for (const m of v.messages || []) {
      const name = v.contacts?.find((c) => c.wa_id === m.from)?.profile?.name;
      const type = { text: "TEXT", image: "IMAGE", document: "DOCUMENT" }[m.type] || "OTHER";
      const body = m.text?.body || m.image?.caption || m.document?.filename || `[${m.type}]`;
      const dup = await prisma.message.findFirst({ where: { waMessageId: m.id } });
      if (!dup) await ingestInbound({ businessId: biz.id, phone: m.from, name, body, type, waMessageId: m.id });
    }
    for (const st of v.statuses || []) {
      const status = { sent: "SENT", delivered: "DELIVERED", read: "READ", failed: "FAILED" }[st.status];
      if (status) await prisma.message.updateMany({ where: { waMessageId: st.id }, data: { status } });
    }
  }
  return Response.json({ ok: true });
}
