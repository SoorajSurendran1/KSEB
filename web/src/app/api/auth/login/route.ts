import { NextRequest, NextResponse } from "next/server";
import * as OTPAuth from "otpauth";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { verifySameOrigin } from "@/lib/auth/csrf";
import { ADMIN_SESSION_COOKIE, createSessionToken, isSessionSecretConfigured } from "@/lib/auth/session";
import { getCmsConfig } from "@/lib/cms/config";
import { getAllUsersAdmin, recordActivityLog, syncLoginToPortalUser } from "@/lib/cms/client";
import { loginSchema } from "@/lib/validation/schemas";
import type { UserRole } from "@/types/cms";

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const rate = checkRateLimit(`login:${ip}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many login attempts. Retry in ${rate.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid email or password format" },
      { status: 400 }
    );
  }

  const { email, password, totpCode } = parsed.data;
  if (process.env.NODE_ENV === "production" && !isSessionSecretConfigured()) {
    return NextResponse.json(
      {
        error:
          "Admin sign-in requires ADMIN_SESSION_SECRET (minimum 32 characters) in your hosting environment variables.",
      },
      { status: 503 }
    );
  }
  const cfg = getCmsConfig();

  let authenticatedUser: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
  } | null = null;

  if (!cfg.useDevFallback && cfg.directusUrl) {
    // Authenticate directly against Directus Auth API
    const authRes = await fetch(`${cfg.directusUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        password,
        ...(totpCode ? { otp: totpCode } : {}),
      }),
      cache: "no-store",
    });

    if (!authRes.ok) {
      const errJson = (await authRes.json().catch(() => ({}))) as {
        errors?: Array<{ message?: string; extensions?: { code?: string } }>;
      };
      const code = errJson.errors?.[0]?.extensions?.code;
      const msg = errJson.errors?.[0]?.message || "";
      if (code === "INVALID_OTP" || /otp|two-factor/i.test(msg)) {
        return NextResponse.json(
          { error: "Valid 6-digit MFA code required", mfaRequired: true },
          { status: 401 }
        );
      }
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const authJson = (await authRes.json()) as {
      data?: { access_token?: string };
    };
    const accessToken = authJson.data?.access_token;
    if (!accessToken) {
      return NextResponse.json(
        { error: "Authentication failed" },
        { status: 401 }
      );
    }

    const meRes = await fetch(
      `${cfg.directusUrl}/users/me?fields=id,first_name,last_name,email,status,role.name`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      }
    );
    if (!meRes.ok) {
      return NextResponse.json(
        { error: "Unable to load user profile" },
        { status: 401 }
      );
    }
    const meJson = (await meRes.json()) as {
      data: {
        id: string;
        first_name?: string;
        last_name?: string;
        email: string;
        status?: string;
        role?: { name?: string };
      };
    };
    if (meJson.data.status && meJson.data.status !== "active") {
      return NextResponse.json(
        { error: "Account has been deactivated by administrator" },
        { status: 403 }
      );
    }

    const roleName = (meJson.data.role?.name || "EDITOR").toUpperCase();
    const mappedRole: UserRole =
      roleName === "ADMINISTRATOR" || roleName === "SUPER_ADMIN"
        ? "SUPER_ADMIN"
        : roleName === "APPROVER"
        ? "APPROVER"
        : roleName === "MEDIA_MANAGER"
        ? "MEDIA_MANAGER"
        : "EDITOR";

    const displayName =
      [meJson.data.first_name, meJson.data.last_name]
        .filter(Boolean)
        .join(" ") || meJson.data.email;

    const synced = await syncLoginToPortalUser({
      id: meJson.data.id,
      name: displayName,
      email: meJson.data.email,
      role: mappedRole,
    });
    if (!synced.allowed) {
      return NextResponse.json(
        { error: "Account has been deactivated by administrator" },
        { status: 403 }
      );
    }

    authenticatedUser = {
      id: meJson.data.id,
      name: displayName,
      email: meJson.data.email,
      role: synced.role,
    };
  } else if (cfg.useDevFallback) {
    const devPassword = process.env.DEV_ADMIN_PASSWORD || "Kseb@2026";
    const users = await getAllUsersAdmin();
    const matched = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.is_active
    );
    if (!matched || password !== devPassword) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }
    if (matched.mfa_enabled) {
      const secret = process.env.DEV_MFA_SECRET || "KSEBPORTAL2026MFA";
      const totp = new OTPAuth.TOTP({
        issuer: "KSEB Portal",
        label: matched.email,
        algorithm: "SHA1",
        digits: 6,
        period: 30,
        secret: OTPAuth.Secret.fromBase32(secret),
      });
      if (!totpCode || totp.validate({ token: totpCode, window: 1 }) === null) {
        return NextResponse.json(
          { error: "Valid 6-digit MFA code required", mfaRequired: true },
          { status: 401 }
        );
      }
    }

    authenticatedUser = {
      id: matched.id,
      name: matched.name,
      email: matched.email,
      role: matched.role,
    };
  }

  if (!authenticatedUser) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const token = createSessionToken(authenticatedUser);
  await recordActivityLog({
    actor_id: authenticatedUser.id,
    actor_name: authenticatedUser.name,
    actor_role: authenticatedUser.role,
    action: "ADMIN_LOGIN",
    entity_type: "session",
    entity_id: authenticatedUser.id,
    summary: `Signed in to admin dashboard (${authenticatedUser.role})`,
    ip_address: ip,
  });

  const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const isHttps = forwardedProto
    ? forwardedProto === "https"
    : req.nextUrl.protocol === "https:";

  const res = NextResponse.json({ user: authenticatedUser });
  res.cookies.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" && isHttps,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return res;
}
