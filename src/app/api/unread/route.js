import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/api";
export const GET = auth(async (_r, _c, s) => Response.json({ unread: await prisma.conversation.count({ where: { businessId: s.bid, unread: { gt: 0 } } }) }));
