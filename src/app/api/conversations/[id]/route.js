import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/api";

export const GET = auth(async (_req, { params }, s) => {
  const conversation = await prisma.conversation.findFirst({ where: { id: params.id, businessId: s.bid }, include: { contact: true } });
  if (!conversation) return Response.json({ error: "Not found" }, { status: 404 });
  const messages = (await prisma.message.findMany({ where: { conversationId: conversation.id }, orderBy: { createdAt: "desc" }, take: 100 })).reverse();
  if (conversation.unread) await prisma.conversation.update({ where: { id: conversation.id }, data: { unread: 0 } });
  return Response.json({ conversation, messages });
});

export const PATCH = auth(async (req, { params }, s) => {
  const b = await req.json(), data = {};
  for (const k of ["starred", "handover", "status"]) if (k in b) data[k] = b[k];
  await prisma.conversation.updateMany({ where: { id: params.id, businessId: s.bid }, data });
  return Response.json({ ok: true });
});
