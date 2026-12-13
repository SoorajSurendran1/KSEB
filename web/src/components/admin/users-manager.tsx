"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, ShieldCheck } from "lucide-react";
import { StatusBanner, type FeedbackState } from "@/components/admin/status-banner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { AdminUser, UserRole } from "@/types/cms";

const ROLES: UserRole[] = ["SUPER_ADMIN", "APPROVER", "EDITOR", "MEDIA_MANAGER"];

export function UsersManager({
  initialUsers,
  currentUserId,
}: {
  initialUsers: AdminUser[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("EDITOR");
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<FeedbackState>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyId("create");
    setMsg(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          ...(password ? { password } : {}),
          role,
          mfa_enabled: mfaEnabled,
          is_active: true,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setMsg({ text: json.error || "Failed to add user", kind: "error" });
        return;
      }
      setName("");
      setEmail("");
      setPassword("");
      setRole("EDITOR");
      setMfaEnabled(false);
      setMsg({ text: "Portal user added.", kind: "success" });
      router.refresh();
    } catch {
      setMsg({ text: "Network error. Failed to add portal user.", kind: "error" });
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdateUser = async (
    u: AdminUser,
    patch: Partial<Pick<AdminUser, "role" | "is_active" | "mfa_enabled">>
  ) => {
    setBusyId(u.id);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: u.id,
          name: u.name,
          email: u.email,
          role: patch.role ?? u.role,
          mfa_enabled: patch.mfa_enabled ?? u.mfa_enabled,
          is_active: patch.is_active ?? u.is_active,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setMsg({ text: json.error || "Update failed", kind: "error" });
        return;
      }
      setMsg({ text: `Updated ${u.email}.`, kind: "success" });
      router.refresh();
    } catch {
      setMsg({ text: "Network error. Failed to update user.", kind: "error" });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#176B45]" aria-hidden="true" />
            <span>Add Portal User</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-4">
            <StatusBanner message={msg} />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="space-y-1">
                <label htmlFor="user-name" className="block text-xs font-semibold">Full Name</label>
                <Input
                  id="user-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Staff Name"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="user-email" className="block text-xs font-semibold">Official Email</label>
                <Input
                  id="user-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="staff@kseb.local"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="user-password" className="block text-xs font-semibold">
                  Initial Password (8+ chars for Directus)
                </label>
                <Input
                  id="user-password"
                  type="password"
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Optional in demo mode"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="user-role" className="block text-xs font-semibold">Role</label>
                <select
                  id="user-role"
                  aria-label="New user role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="min-h-[44px] w-full rounded-lg border border-[#D7E0D9] bg-white px-3 text-sm"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={mfaEnabled}
                  onChange={(e) => setMfaEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[#176B45]"
                />
                <span>Require MFA (TOTP)</span>
              </label>

              <Button type="submit" disabled={busyId === "create"}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{busyId === "create" ? "Adding..." : "Add User"}</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Users & Role-Based Access Control ({initialUsers.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {initialUsers.map((u) => {
            const isSelf = u.id === currentUserId;
            return (
              <div
                key={u.id}
                className="flex flex-col gap-3 rounded-lg border border-[#D7E0D9] bg-[#F7F9F7] p-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#17231D]">
                    {u.name} {isSelf ? "(You)" : ""}
                  </p>
                  <p className="break-all text-sm text-[#526259]">{u.email}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Role for ${u.email}`}
                    value={u.role}
                    disabled={isSelf || busyId === u.id}
                    onChange={(e) =>
                      handleUpdateUser(u, { role: e.target.value as UserRole })
                    }
                    className="min-h-[44px] rounded-lg border border-[#D7E0D9] bg-white px-2.5 text-xs font-semibold disabled:opacity-60 xl:min-h-[40px]"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <Badge variant={u.mfa_enabled ? "default" : "muted"}>
                    {u.mfa_enabled ? "MFA Enabled" : "MFA Optional"}
                  </Badge>
                  <Button
                    type="button"
                    size="sm"
                    variant={u.is_active ? "outline" : "default"}
                    disabled={isSelf || busyId === u.id}
                    onClick={() => handleUpdateUser(u, { is_active: !u.is_active })}
                  >
                    {u.is_active ? "Disable" : "Activate"}
                  </Button>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
