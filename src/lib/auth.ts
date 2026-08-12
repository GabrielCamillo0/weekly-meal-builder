import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE_NAME = "wmb_access";

function getSecret() {
  const secret = process.env.ACCESS_SECRET || "dev-secret-change-me";
  return new TextEncoder().encode(secret);
}

export interface AccessPayload {
  userId: string;
  email: string;
}

export async function createAccessToken(payload: AccessPayload): Promise<string> {
  return new SignJWT({ userId: payload.userId, email: payload.email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("365d")
    .sign(getSecret());
}

export async function verifyAccessToken(token: string): Promise<AccessPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (typeof payload.userId !== "string" || typeof payload.email !== "string") {
      return null;
    }
    return { userId: payload.userId, email: payload.email };
  } catch {
    return null;
  }
}

export async function setAccessCookie(payload: AccessPayload) {
  const token = await createAccessToken(payload);
  const jar = await cookies();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}

export async function clearAccessCookie() {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

export async function getAccessFromCookies(): Promise<AccessPayload | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAccessToken(token);
}

export { COOKIE_NAME };
