import { auth } from "@/lib/api";
import { ingestInbound } from "@/lib/ingest";

// Demo helper: pretend a customer sent a WhatsApp message (runs the full queue + worker pipeline).
export const POST = auth(async (req, _c, s) => {
  const { phone, name, body } = await req.json();
  if (!phone || !body) return Response.json({ error: "phone and message are required" }, { status: 400 });
  const message = await ingestInbound({ businessId: s.bid, phone, name, body });
  return Response.json({ message });
});
