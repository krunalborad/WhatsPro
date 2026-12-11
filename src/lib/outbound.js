import { prisma } from "./prisma.js";
import { getQueue, QUEUES } from "./queue.js";

// Creates the OUT message row, then hands delivery to the BullMQ worker.
export async function queueOutbound({ conversationId, businessId, body, automated = false, campaignId = null, type = "TEXT" }) {
  const last = await prisma.message.findFirst({ where: { conversationId }, orderBy: { createdAt: "desc" }, select: { direction: true, createdAt: true } });
  const responseMs = last && last.direction === "IN" && !campaignId ? Date.now() - last.createdAt.getTime() : null;
  const msg = await prisma.message.create({
    data: { businessId, conversationId, direction: "OUT", type, body, automated, status: "QUEUED", responseMs, campaignId },
  });
  await prisma.conversation.update({ where: { id: conversationId }, data: { lastMessageAt: msg.createdAt, lastMessageText: body.slice(0, 120) } });
  await getQueue(QUEUES.outbound).add("send", { messageId: msg.id });
  return msg;
}
