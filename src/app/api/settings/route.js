import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/api";

const shape = (b) => ({ name: b.name, plan: b.plan, waNumber: b.waNumber || "", waPhoneNumberId: b.waPhoneNumberId || "", hasToken: !!b.waAccessToken, knowledge: b.knowledge, monthlyGoal: b.monthlyGoal });

export const GET = auth(async (_r, _c, s) => Response.json({ settings: shape(await prisma.business.findUnique({ where: { id: s.bid } })) }));
export const PATCH = auth(async (req, _c, s) => {
  const b = await req.json(), data = {};
  for (const k of ["name", "waNumber", "waPhoneNumberId", "knowledge"]) if (typeof b[k] === "string") data[k] = b[k];
  if (b.waAccessToken) data.waAccessToken = b.waAccessToken;
  if (b.monthlyGoal) data.monthlyGoal = Math.max(1, parseInt(b.monthlyGoal, 10) || 2000);
  if (b.plan === "PRO" || b.plan === "FREE") data.plan = b.plan;
  return Response.json({ settings: shape(await prisma.business.update({ where: { id: s.bid }, data })) });
});
