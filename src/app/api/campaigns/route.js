import { collection } from "@/lib/crud";
import { prisma } from "@/lib/prisma";
const c = collection("campaign", {
  allow: ["name", "body", "tag"],
  clean: (b) => ({ ...b, tag: b.tag || null }),
  extra: async (s) => ({ eligible: await prisma.contact.count({ where: { businessId: s.bid, optedIn: true } }) }),
});
export const GET = c.GET; export const POST = c.POST;
