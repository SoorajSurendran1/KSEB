import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import type { UserRole } from "@/types/cms";

export const ADMIN_SESSION_COOKIE = "kseb_admin_session";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  exp: number;
}

export function isSessionSecretConfigured(): boolean {
  return (process.env.ADMIN_SESSION_SECRET?.trim().length ?? 0) >= 32;
}

function getSessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (secret && secret.length >= 32) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "ADMIN_SESSION_SECRET must be configured (>= 32 chars) in production"
    );
  }
  return "dev-only-kseb-portal-session-secret-change-me-32chars";
}

function signPayload(payloadB64: string): string {
  return createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function createSessionToken(
  user: Omit<SessionUser, "exp">,
  ttlSeconds = 60 * 60 * 8
): string {
  const payload: SessionUser = {
    ...user,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionUser | null {
  if (!token || !token.includes(".")) return null;
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return null;

  try {
    const expectedSig = signPayload(payloadB64);
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      return null;
    }

    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as SessionUser;
    if (!parsed.id || !parsed.role || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

export async function requireRole(
  allowedRoles: UserRole[]
): Promise<{ user: SessionUser } | { error: string; status: 401 | 403 }> {
  const user = await getSessionUser();
  if (!user) {
    return { error: "Authentication required", status: 401 };
  }
  if (!allowedRoles.includes(user.role)) {
    return { error: "Insufficient permissions for this action", status: 403 };
  }
  return { user };
}
