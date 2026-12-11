import { item } from "@/lib/crud";
const i = item("campaign", { allow: ["name", "body"] });
export const DELETE = i.DELETE;
