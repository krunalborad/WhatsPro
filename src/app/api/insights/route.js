import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/api";
import { gemini } from "@/lib/gemini";

const STOP = new Set("the a an is are do you have can i we to for of and or in on at it my me your with this that what how when there any please yes no ok hi hello hey thanks thank tomorrow today want need get about from be will would could some".split(" "));
const cache = globalThis.__insights || (globalThis.__insights = new Map());

export const GET = auth(async (_req, _c, s) => {
  const hit = cache.get(s.bid);
  if (hit && Date.now() - hit.at < 10 * 60e3) return Response.json(hit.data);
  const D = 864e5, now = Date.now(), bid = s.bid;
  const count = (gte, lt) => prisma.message.groupBy({ by: ["conversationId"], where: { businessId: bid, createdAt: { gte, lt } } }).then((r) => r.length);
  const [biz, cur, prev, msgs] = await Promise.all([
    prisma.business.findUnique({ where: { id: bid } }),
    count(new Date(now - 30 * D), new Date(now + D)), count(new Date(now - 60 * D), new Date(now - 30 * D)),
    prisma.message.findMany({ where: { businessId: bid, direction: "IN", createdAt: { gte: new Date(now - 30 * D) } }, select: { body: true }, take: 600 }),
  ]);
  const freq = {};
  msgs.forEach((m) => m.body.toLowerCase().replace(/[^a-z\s]/g, " ").split(/\s+/).forEach((w) => { if (w.length > 3 && !STOP.has(w)) freq[w] = (freq[w] || 0) + 1; }));
  const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 4).map((e) => e[0]);
  const change = prev ? Math.round(((cur - prev) / prev) * 100) : 0;
  let headline = prev ? `Your ${biz.name} received ${Math.abs(change)}% ${change >= 0 ? "more" : "fewer"} conversations this month!` : `Your WhatsApp inbox is getting started.`;
  let sub = top.length ? `Most customers are enquiring about ${top.join(", ")}.` : "Start a few conversations to unlock insights.";
  const ai = await gemini({
    system: "You write short business insights for a small business owner. Output exactly two lines: line 1 a headline under 12 words, line 2 one helpful sentence with a concrete suggestion. No markdown.",
    prompt: `Business: ${biz.name}. Conversations last 30 days: ${cur} (previous 30 days: ${prev}). Top customer keywords: ${top.join(", ")}.`,
  });
  if (ai) { const [h, ...r] = ai.split("\n").filter(Boolean); if (h && r.length) { headline = h; sub = r.join(" "); } }
  const data = { headline, sub, poweredBy: ai ? "Gemini" : "Rules engine" };
  cache.set(bid, { at: Date.now(), data });
  return Response.json(data);
});
