import { collection } from "@/lib/crud";
const split = (v) => (Array.isArray(v) ? v : String(v || "").split(",").map((t) => t.trim().toLowerCase()).filter(Boolean));
const c = collection("automation", { allow: ["name", "trigger", "keywords", "reply", "active"], defaults: { keywords: [] }, clean: (b) => ({ ...b, keywords: split(b.keywords) }) });
export const GET = c.GET; export const POST = c.POST;
