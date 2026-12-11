import { collection } from "@/lib/crud";
const c = collection("contact", {
  allow: ["name", "phone", "tags", "optedIn"],
  include: { conversations: { select: { id: true }, take: 1 } },
  defaults: { tags: [] },
  clean: (b) => ({ ...b, phone: String(b.phone || "").replace(/\D/g, ""), tags: Array.isArray(b.tags) ? b.tags : String(b.tags || "").split(",").map((t) => t.trim()).filter(Boolean) }),
});
export const GET = c.GET; export const POST = c.POST;
