import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/api";
import { queueOutbound } from "@/lib/outbound";

// Agent reply. Sending manually pauses the bot for this conversation (human handover).
export const POST = auth(async (req, { params }, s) => {
  const { body } = await req.json();
  if (!body?.trim()) return Response.json({ error: "Message is empty" }, { status: 400 });
  const conv = await prisma.conversation.findFirst({ where: { id: params.id, businessId: s.bid } });
  if (!conv) return Response.json({ error: "Not found" }, { status: 404 });
  const message = await queueOutbound({ conversationId: conv.id, businessId: s.bid, body: body.trim() });
  await prisma.conversation.update({ where: { id: conv.id }, data: { handover: true, unread: 0 } });
  return Response.json({ message });
});
