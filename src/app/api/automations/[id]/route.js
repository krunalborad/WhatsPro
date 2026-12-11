import { item } from "@/lib/crud";
const i = item("automation", { allow: ["name", "reply", "active", "keywords", "trigger"] });
export const PATCH = i.PATCH; export const DELETE = i.DELETE;
