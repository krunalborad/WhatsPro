import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const COOKIE = "wp_session";
const secret = () => new TextEncoder().encode(process.env.JWT_SECRET || "dev-secret-change-me");
export const signSession = (p) => new SignJWT(p).setProtectedHeader({ alg: "HS256" }).setExpirationTime("7d").sign(secret());

export async function getSession() {
  const t = cookies().get(COOKIE)?.value;
  if (!t) return null;
  try { return (await jwtVerify(t, secret())).payload; } catch { return null; }
}
