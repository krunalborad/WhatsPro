import { prisma } from "./prisma.js";
import { auth } from "./api.js";

const pick = (b, allow) => Object.fromEntries(allow.filter((k) => k in b).map((k) => [k, b[k]]));

export function collection(model, { allow, orderBy = { createdAt: "desc" }, include, defaults = {}, clean = (x) => x, extra }) {
  return {
    GET: auth(async (_req, _c, s) => {
      const items = await prisma[model].findMany({ where: { businessId: s.bid }, orderBy, include });
      return Response.json({ items, ...(extra ? await extra(s) : {}) });
    }),
    POST: auth(async (req, _c, s) => {
      const b = clean(await req.json());
      const item = await prisma[model].create({ data: { ...defaults, ...pick(b, allow), businessId: s.bid } });
      return Response.json({ item });
    }),
  };
}

export function item(model, { allow, clean = (x) => x }) {
  return {
    PATCH: auth(async (req, { params }, s) => {
      const b = clean(await req.json());
      await prisma[model].updateMany({ where: { id: params.id, businessId: s.bid }, data: pick(b, allow) });
      return Response.json({ ok: true });
    }),
    DELETE: auth(async (_req, { params }, s) => {
      await prisma[model].deleteMany({ where: { id: params.id, businessId: s.bid } });
      return Response.json({ ok: true });
    }),
  };
}
