import "dotenv/config";
import { Worker } from "bullmq";
import { prisma } from "../src/lib/prisma.js";
import { connection, QUEUES } from "../src/lib/queue.js";
import { queueOutbound } from "../src/lib/outbound.js";
import { gemini } from "../src/lib/gemini.js";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fill = (t, contact) => t.replace(/{{\s*name\s*}}/gi, contact.name.split(" ")[0]);

/* ------------------------------------------------------------------ *
 * 1) INBOUND: decide how to answer a customer message
 *    handover? -> human request -> order tracking -> booking ->
 *    keyword automation -> first-message greeting -> Gemini FAQ -> fallback
 * ------------------------------------------------------------------ */
async function handleInbound({ messageId, first }) {
  const msg = await prisma.message.findUnique({ where: { id: messageId }, include: { conversation: { include: { contact: true, business: true } } } });
  if (!msg || msg.type !== "TEXT") return;
  const conv = msg.conversation, contact = conv.contact, biz = conv.business;
  if (conv.handover) return "skipped: human agent owns this chat";
  const text = msg.body.trim().toLowerCase();
  const say = (body) => queueOutbound({ conversationId: conv.id, businessId: biz.id, body, automated: true });

  // human agent handover
  if (/\b(human|agent|representative|real person|manager)\b/.test(text)) {
    await prisma.conversation.update({ where: { id: conv.id }, data: { handover: true } });
    return say("Sure! I'm connecting you with a team member. They'll reply shortly. 🙏");
  }

  // order tracking: "track ORD1001"
  const ord = text.match(/(?:track|order|status)\s*#?\s*([a-z]{2,4}-?\d{3,})/i);
  if (ord) {
    const order = await prisma.order.findFirst({ where: { businessId: biz.id, code: ord[1].toUpperCase() } });
    return say(order ? `Order ${order.code} is currently: ${order.status.replace(/_/g, " ")} 📦` : `I couldn't find order ${ord[1].toUpperCase()}. Please double check the code.`);
  }

  // appointment booking (rule based: "book ... 4 pm")
  const t = text.match(/\b(\d{1,2})(?::(\d{2}))?\s?(am|pm)\b/);
  if (t && /(book|appointment|slot|confirm)/.test(text)) {
    const d = new Date();
    if (!/today/.test(text)) d.setDate(d.getDate() + 1);
    d.setHours((+t[1] % 12) + (t[3] === "pm" ? 12 : 0), +(t[2] || 0), 0, 0);
    await prisma.appointment.create({ data: { businessId: biz.id, contactId: contact.id, startsAt: d, service: "General" } });
    return say(`✅ Booked! See you on ${d.toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}.`);
  }

  // keyword automations
  const autos = await prisma.automation.findMany({ where: { businessId: biz.id, active: true }, orderBy: { createdAt: "asc" } });
  const kw = autos.find((a) => a.trigger === "KEYWORD" && a.keywords.some((k) => text.includes(k)));
  if (kw) {
    await prisma.automation.update({ where: { id: kw.id }, data: { hits: { increment: 1 } } });
    return say(fill(kw.reply, contact));
  }
  const greet = first && autos.find((a) => a.trigger === "FIRST_MESSAGE");
  if (greet) {
    await prisma.automation.update({ where: { id: greet.id }, data: { hits: { increment: 1 } } });
    return say(fill(greet.reply, contact));
  }

  // AI FAQ assistant (Gemini) grounded on the business knowledge base
  const hist = (await prisma.message.findMany({ where: { conversationId: conv.id, id: { not: msg.id } }, orderBy: { createdAt: "desc" }, take: 6 }))
    .reverse().map((m) => ({ role: m.direction === "IN" ? "user" : "model", text: m.body }));
  const ai = await gemini({
    history: hist, prompt: msg.body,
    system: `You are the WhatsApp assistant for ${biz.name}. Reply in max 3 short, friendly sentences, in the customer's language. Use ONLY this business info:\n${biz.knowledge}\nNever invent prices, offers or availability.\nNow: ${new Date().toISOString()}.\nIf you can't answer or the customer is upset, end with [[HANDOVER]].\nWhen the customer clearly confirms an appointment for a specific date/time, end with [[BOOK:YYYY-MM-DDTHH:mm|service]].`,
  });
  if (ai) {
    let reply = ai;
    const book = reply.match(/\[\[BOOK:([^|\]]+)\|?([^\]]*)\]\]/);
    if (book && !isNaN(new Date(book[1]))) await prisma.appointment.create({ data: { businessId: biz.id, contactId: contact.id, startsAt: new Date(book[1]), service: book[2] || "" } });
    if (reply.includes("[[HANDOVER]]")) await prisma.conversation.update({ where: { id: conv.id }, data: { handover: true } });
    reply = reply.replace(/\[\[.*?\]\]/g, "").trim();
    if (reply) return say(reply);
  }

  // fallback: acknowledge once per 30 minutes
  const recent = await prisma.message.findFirst({ where: { conversationId: conv.id, direction: "OUT", createdAt: { gt: new Date(Date.now() - 30 * 60e3) } } });
  if (!recent) return say("Thanks for your message! Our team will get back to you shortly. 🙌");
}

/* ------------------------------------------------------------------ *
 * 2) OUTBOUND: deliver via WhatsApp Cloud API (or simulate in demo mode)
 * ------------------------------------------------------------------ */
async function handleOutbound({ messageId }) {
  const msg = await prisma.message.findUnique({ where: { id: messageId }, include: { conversation: { include: { contact: true, business: true } } } });
  if (!msg || msg.status !== "QUEUED") return;
  const biz = msg.conversation.business;
  const token = biz.waAccessToken || process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneId = biz.waPhoneNumberId || process.env.WHATSAPP_PHONE_NUMBER_ID;
  let status = "DELIVERED", waMessageId = null;

  try {
    if (token && phoneId) {
      const r = await fetch(`https://graph.facebook.com/v20.0/${phoneId}/messages`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify({ messaging_product: "whatsapp", to: msg.conversation.contact.phone, type: "text", text: { body: msg.body } }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j?.error?.message || `WhatsApp API ${r.status}`);
      waMessageId = j.messages?.[0]?.id; status = "SENT";
    } else {
      await sleep(400); // DEMO mode: no credentials -> pretend it was delivered
    }
    await prisma.message.update({ where: { id: msg.id }, data: { status, waMessageId } });
    if (msg.campaignId) await bump(msg.campaignId, "sent");
  } catch (e) {
    await prisma.message.update({ where: { id: msg.id }, data: { status: "FAILED" } });
    if (msg.campaignId) await bump(msg.campaignId, "failed");
    throw e;
  }
}

async function bump(campaignId, field) {
  const c = await prisma.campaign.update({ where: { id: campaignId }, data: { [field]: { increment: 1 } } });
  if (c.sent + c.failed >= c.total) await prisma.campaign.update({ where: { id: c.id }, data: { status: "DONE" } });
}

/* ------------------------------------------------------------------ *
 * 3) CAMPAIGN: fan out a broadcast to OPTED-IN contacts only
 * ------------------------------------------------------------------ */
async function handleCampaign({ campaignId }) {
  const c = await prisma.campaign.findUnique({ where: { id: campaignId } });
  if (!c) return;
  const contacts = await prisma.contact.findMany({ where: { businessId: c.businessId, optedIn: true, ...(c.tag ? { tags: { has: c.tag } } : {}) } });
  await prisma.campaign.update({ where: { id: c.id }, data: { status: contacts.length ? "SENDING" : "DONE", total: contacts.length, sent: 0, failed: 0 } });
  for (const contact of contacts) {
    let conv = await prisma.conversation.findFirst({ where: { businessId: c.businessId, contactId: contact.id } });
    if (!conv) conv = await prisma.conversation.create({ data: { businessId: c.businessId, contactId: contact.id } });
    await queueOutbound({ conversationId: conv.id, businessId: c.businessId, body: fill(c.body, contact), campaignId: c.id, automated: true });
  }
}

const log = (w, name) => {
  w.on("completed", (j) => console.log(`[${name}] done ${j.id}`));
  w.on("failed", (j, e) => console.error(`[${name}] failed ${j?.id}: ${e.message}`));
  return w;
};
const workers = [
  log(new Worker(QUEUES.inbound, (j) => handleInbound(j.data), { connection: connection(), concurrency: 5 }), "inbound"),
  log(new Worker(QUEUES.outbound, (j) => handleOutbound(j.data), { connection: connection(), concurrency: 5, limiter: { max: 30, duration: 1000 } }), "outbound"),
  log(new Worker(QUEUES.campaign, (j) => handleCampaign(j.data), { connection: connection(), concurrency: 1 }), "campaign"),
];
console.log("WhatsPro worker running: inbound, outbound, campaign");

const stop = async () => { await Promise.all(workers.map((w) => w.close())); await prisma.$disconnect(); process.exit(0); };
process.on("SIGINT", stop); process.on("SIGTERM", stop);
