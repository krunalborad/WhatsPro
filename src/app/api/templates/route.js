import { collection } from "@/lib/crud";
const c = collection("template", { allow: ["name", "category", "body"] });
export const GET = c.GET; export const POST = c.POST;
