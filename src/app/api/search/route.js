import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/api";

export const GET = auth(async (req, _c, s) => {
  const q = new URL(req.url).searchParams.get("q") || "";
  if (q.length < 2) return Response.json({ items: [] });
  const items = await prisma.contact.findMany({
    where: { businessId: s.bid, OR: [{ name: { contains: q, mode: "insensitive" } }, { phone: { contains: q } }] },
    select: { id: true, name: true, phone: true, conversations: { select: { id: true }, take: 1 } }, take: 6,
  });
  return Response.json({ items });
});
