import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { signSession, COOKIE } from "@/lib/auth";

export async function POST(req) {
  const { email, password } = await req.json();
  const user = await prisma.user.findUnique({ where: { email: String(email || "").toLowerCase() } });
  if (!user || !(await bcrypt.compare(password || "", user.passwordHash))) return Response.json({ error: "Invalid email or password" }, { status: 401 });
  const token = await signSession({ uid: user.id, bid: user.businessId, name: user.name, email: user.email });
  cookies().set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 604800 });
  return Response.json({ ok: true });
}
