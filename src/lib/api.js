import { getSession } from "./auth.js";

// Wraps a route handler: requires a session, catches errors.
export const auth = (fn) => async (req, ctx) => {
  const s = await getSession();
  if (!s) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try { return await fn(req, ctx || {}, s); }
  catch (e) { console.error(e); return Response.json({ error: e.message || "Server error" }, { status: 500 }); }
};
