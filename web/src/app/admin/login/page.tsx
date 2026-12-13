"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [totpCode, setTotpCode] = useState("");
  const [mfaRequired, setMfaRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, totpCode }),
      });
      const json = (await res.json()) as {
        error?: string;
        mfaRequired?: boolean;
      };
      if (!res.ok) {
        if (json.mfaRequired) setMfaRequired(true);
        setError(json.error || "Sign in failed");
        return;
      }
      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F9F7] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#176B45] text-white shadow-sm">
            <Building2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-[#17231D]">
            KSEB Office CMS Login
          </h1>
          <p className="text-sm text-[#526259]">
            Authorized office staff only. All actions are audited.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <ShieldCheck className="h-5 w-5 text-[#176B45]" aria-hidden="true" />
              <span>Secure Sign In</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#FECDCA] bg-[#FEF3F2] p-3 text-sm font-medium text-[#B42318]"
                >
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="email"
                  className="block text-sm font-semibold text-[#17231D]"
                >
                  Official Email
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64736A]"
                    aria-hidden="true"
                  />
                  <Input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="superadmin@kseb.local"
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-[#17231D]"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64736A]"
                    aria-hidden="true"
                  />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-11 pl-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-0.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md text-[#64736A] hover:bg-[#EEF2EE] hover:text-[#17231D] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {mfaRequired && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="totp"
                    className="block text-sm font-semibold text-[#17231D]"
                  >
                    6-Digit Authenticator Code (MFA)
                  </label>
                  <div className="relative">
                    <KeyRound
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64736A]"
                      aria-hidden="true"
                    />
                    <Input
                      id="totp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value)}
                      placeholder="123456"
                      className="pl-10"
                    />
                  </div>
                </div>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Verifying..." : "Sign In"}
              </Button>
            </form>

            {process.env.NODE_ENV !== "production" && (
              <div className="mt-5 rounded-lg border border-[#D7E0D9] bg-[#F7F9F7] p-3 text-xs text-[#526259] space-y-1">
                <p className="font-semibold text-[#17231D]">
                  Development Seed Accounts (Password: <code>Kseb@2026</code>):
                </p>
                <p>Super Admin: <code>superadmin@kseb.local</code></p>
                <p>Approver: <code>approver@kseb.local</code></p>
                <p>Editor: <code>editor@kseb.local</code></p>
                <p>Media Manager: <code>media@kseb.local</code></p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center px-3 text-sm font-semibold text-[#164B70] hover:underline"
          >
            ← Back to Public Portal
          </Link>
        </div>
      </div>
    </div>
  );
}
