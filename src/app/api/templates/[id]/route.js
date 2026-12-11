import { item } from "@/lib/crud";
const i = item("template", { allow: ["name", "category", "body"] });
export const PATCH = i.PATCH; export const DELETE = i.DELETE;
