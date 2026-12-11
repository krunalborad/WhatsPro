import { item } from "@/lib/crud";
const i = item("contact", { allow: ["name", "tags", "optedIn"] });
export const PATCH = i.PATCH; export const DELETE = i.DELETE;
