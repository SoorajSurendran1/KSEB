import { NextRequest, NextResponse } from "next/server";
import { isSessionSecretConfigured } from "@/lib/auth/session";
import { getCmsConfig } from "@/lib/cms/config";

export async function GET(req: NextRequest) {
  const cfg = getCmsConfig();
  const isProd = process.env.NODE_ENV === "production";
  const hasSessionSecret = isSessionSecretConfigured();

  if (isProd && !cfg.useDevFallback && !hasSessionSecret) {
    return NextResponse.json(
      { status: "misconfigured", reason: "ADMIN_SESSION_SECRET missing or too short" },
      { status: 503 }
    );
  }

  if (isProd && !cfg.useDevFallback && (!cfg.directusUrl || !cfg.staticToken)) {
    return NextResponse.json(
      { status: "misconfigured", reason: "DIRECTUS_URL or DIRECTUS_STATIC_TOKEN missing" },
      { status: 503 }
    );
  }

  const deep = req.nextUrl.searchParams.get("deep") === "1";
  if (deep && !cfg.useDevFallback && cfg.directusUrl) {
    try {
      const res = await fetch(`${cfg.directusUrl}/server/health`, {
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      });
      if (!res.ok) {
        return NextResponse.json(
          { status: "degraded", directus: "unhealthy" },
          { status: 503 }
        );
      }
    } catch {
      return NextResponse.json(
        { status: "degraded", directus: "unreachable" },
        { status: 503 }
      );
    }
  }

  return NextResponse.json({
    status: "ok",
    mode: cfg.useDevFallback ? "demo" : "directus",
    adminConfigured: !isProd || hasSessionSecret,
  });
}
