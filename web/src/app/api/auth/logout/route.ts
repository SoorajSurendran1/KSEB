import { NextRequest, NextResponse } from "next/server";
import { verifySameOrigin } from "@/lib/auth/csrf";
import { ADMIN_SESSION_COOKIE } from "@/lib/auth/session";

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(ADMIN_SESSION_COOKIE);
  return res;
}
