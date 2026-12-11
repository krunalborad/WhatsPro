import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/api";

export const GET = auth(async (req, _c, s) => {
  const sp = new URL(req.url).searchParams, tab = sp.get("tab") || "all", q = sp.get("q") || "";
  const base = { businessId: s.bid };
  const where = {
    ...base,
    ...(tab === "unread" ? { unread: { gt: 0 } } : {}),
    ...(tab === "starred" ? { starred: true } : {}),
    ...(q ? { contact: { OR: [{ name: { contains: q, mode: "insensitive" } }, { phone: { contains: q } }] } } : {}),
  };
  const [items, all, unread, starred] = await Promise.all([
    prisma.conversation.findMany({ where, include: { contact: { select: { id: true, name: true, phone: true } } }, orderBy: { lastMessageAt: "desc" }, take: 60 }),
    prisma.conversation.count({ where: base }),
    prisma.conversation.count({ where: { ...base, unread: { gt: 0 } } }),
    prisma.conversation.count({ where: { ...base, starred: true } }),
  ]);
  return Response.json({ items, counts: { all, unread, starred } });
});
