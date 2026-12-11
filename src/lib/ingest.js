import { prisma } from "./prisma.js";
import { getQueue, QUEUES } from "./queue.js";

// Stores an inbound WhatsApp message and queues it for automation / AI processing.
export async function ingestInbound({ businessId, phone, name, body, type = "TEXT", waMessageId = null }) {
  phone = String(phone).replace(/\D/g, "");
  const contact = await prisma.contact.upsert({
    where: { businessId_phone: { businessId, phone } },
    update: {},
    create: { businessId, phone, name: name || `+${phone}`, optedIn: true, tags: ["lead"] },
  });
  let conv = await prisma.conversation.findFirst({ where: { businessId, contactId: contact.id } });
  const first = !conv;
  if (!conv) conv = await prisma.conversation.create({ data: { businessId, contactId: contact.id } });
  const msg = await prisma.message.create({ data: { businessId, conversationId: conv.id, direction: "IN", type, body, status: "DELIVERED", waMessageId } });
  await prisma.conversation.update({
    where: { id: conv.id },
    data: { lastMessageAt: msg.createdAt, lastMessageText: body.slice(0, 120), unread: { increment: 1 }, status: "OPEN" },
  });
  await getQueue(QUEUES.inbound).add("inbound", { messageId: msg.id, first });
  return msg;
}
