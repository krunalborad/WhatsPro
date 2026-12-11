import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/api";
import { gemini } from "@/lib/gemini";

export const POST = auth(async (_req, { params }, s) => {
  const biz = await prisma.business.findUnique({ where: { id: s.bid } });
  const msgs = (await prisma.message.findMany({ where: { conversationId: params.id, businessId: s.bid }, orderBy: { createdAt: "desc" }, take: 8 })).reverse();
  const transcript = msgs.map((m) => `${m.direction === "IN" ? "Customer" : "Business"}: ${m.body}`).join("\n");
  let suggestion = await gemini({
    system: `You draft WhatsApp replies for ${biz.name}. Be warm, concise (max 2 sentences). Use only this info:\n${biz.knowledge}`,
    prompt: `Conversation so far:\n${transcript}\n\nDraft the next reply from the business.`,
  });
  if (!suggestion) {
    const last = msgs.filter((m) => m.direction === "IN").pop()?.body.toLowerCase() || "";
    const autos = await prisma.automation.findMany({ where: { businessId: s.bid, active: true, trigger: "KEYWORD" } });
    suggestion = autos.find((a) => a.keywords.some((k) => last.includes(k.toLowerCase())))?.reply || "Thanks for reaching out! Let me check that for you and get right back.";
  }
  return Response.json({ suggestion: suggestion.replace(/{{\s*name\s*}}/gi, "") });
});
