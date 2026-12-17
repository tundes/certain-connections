import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { SessionUser } from "@/types";

const globalForSessionToken = globalThis as typeof globalThis & {
  __certainConnectionsDevelopmentSecret?: string;
};

export function getSessionSecret() {
  const secret = process.env.DEMO_SESSION_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("DEMO_SESSION_SECRET is required in production.");
  }
  globalForSessionToken.__certainConnectionsDevelopmentSecret ??=
    randomBytes(32).toString("hex");
  return globalForSessionToken.__certainConnectionsDevelopmentSecret;
}

export function signSessionToken(user: SessionUser) {
  const payload = Buffer.from(JSON.stringify(user)).toString("base64url");
  const signature = createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function verifySessionToken(token: string | undefined): SessionUser | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (
    actualBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(actualBuffer, expectedBuffer)
  ) {
    return null;
  }
  try {
    const user = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as SessionUser;
    if (user.role !== "Member" && user.role !== "Admin") return null;
    return user;
  } catch {
    return null;
  }
}
