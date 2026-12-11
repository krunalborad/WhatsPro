import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/api";
import { getQueue, QUEUES } from "@/lib/queue";

export const POST = auth(async (_req, { params }, s) => {
  const c = await prisma.campaign.findFirst({ where: { id: params.id, businessId: s.bid } });
  if (!c) return Response.json({ error: "Not found" }, { status: 404 });
  if (c.status !== "DRAFT") return Response.json({ error: "Campaign was already sent" }, { status: 400 });
  await prisma.campaign.update({ where: { id: c.id }, data: { status: "QUEUED" } });
  await getQueue(QUEUES.campaign).add("broadcast", { campaignId: c.id });
  return Response.json({ ok: true });
});
