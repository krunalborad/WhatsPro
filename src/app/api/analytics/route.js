import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/api";

export const GET = auth(async (_req, _c, s) => {
  const bid = s.bid;
  const [hours, autos, convs, handovers, outTotal, outAuto] = await Promise.all([
    prisma.$queryRaw`SELECT extract(hour from ("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata')::int AS h, count(*)::int AS c FROM "Message" WHERE "businessId"=${bid} AND direction='IN' GROUP BY 1`,
    prisma.automation.findMany({ where: { businessId: bid }, orderBy: { hits: "desc" }, take: 6, select: { name: true, hits: true } }),
    prisma.conversation.count({ where: { businessId: bid } }),
    prisma.conversation.count({ where: { businessId: bid, handover: true } }),
    prisma.message.count({ where: { businessId: bid, direction: "OUT" } }),
    prisma.message.count({ where: { businessId: bid, direction: "OUT", automated: true } }),
  ]);
  const byHour = Array.from({ length: 24 }, (_, h) => hours.find((x) => x.h === h)?.c || 0);
  return Response.json({
    byHour, automations: autos,
    handoverRate: convs ? Math.round((handovers / convs) * 100) : 0,
    automationRate: outTotal ? Math.round((outAuto / outTotal) * 100) : 0,
    conversations: convs,
  });
});
