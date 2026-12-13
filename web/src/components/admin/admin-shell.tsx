"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Bell,
  Building2,
  CheckSquare,
  FileText,
  History,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Settings,
  Sparkles,
  Users,
  UserCog,
  Video,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SessionUser } from "@/lib/auth/session";
import type { UserRole } from "@/types/cms";

const ADMIN_NAV: {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles?: UserRole[];
}[] = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  {
    href: "/admin/announcements",
    label: "Announcements",
    icon: Megaphone,
    roles: ["SUPER_ADMIN", "EDITOR", "APPROVER"],
  },
  {
    href: "/admin/offers",
    label: "Offers & Schemes",
    icon: Sparkles,
    roles: ["SUPER_ADMIN", "EDITOR", "APPROVER"],
  },
  {
    href: "/admin/staff",
    label: "Staff Directory",
    icon: Users,
    roles: ["SUPER_ADMIN", "EDITOR", "APPROVER"],
  },
  { href: "/admin/gallery", label: "Photo Gallery", icon: ImageIcon },
  { href: "/admin/videos", label: "Videos", icon: Video },
  {
    href: "/admin/history",
    label: "Office History",
    icon: History,
    roles: ["SUPER_ADMIN", "EDITOR", "APPROVER"],
  },
  {
    href: "/admin/pages",
    label: "Pages",
    icon: FileText,
    roles: ["SUPER_ADMIN", "EDITOR", "APPROVER"],
  },
  {
    href: "/admin/users",
    label: "Users & Roles",
    icon: UserCog,
    roles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/settings",
    label: "Settings",
    icon: Settings,
    roles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/activity-logs",
    label: "Activity Logs",
    icon: Activity,
    roles: ["SUPER_ADMIN", "APPROVER"],
  },
];

export function AdminShell({
  user,
  pendingApprovalsCount,
  children,
}: {
  user: SessionUser;
  pendingApprovalsCount: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const syncInert = () => {
      const el = sidebarRef.current as (HTMLElement & { inert: boolean }) | null;
      if (!el) return;
      const isNarrow = window.matchMedia("(max-width: 1023px)").matches;
      el.inert = isNarrow && !sidebarOpen;
    };
    syncInert();
    const mq = window.matchMedia("(max-width: 1023px)");
    mq.addEventListener("change", syncInert);
    return () => mq.removeEventListener("change", syncInert);
  }, [sidebarOpen]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);
  const activeNavLabel =
    ADMIN_NAV.find((item) => pathname.startsWith(item.href))?.label ?? "Dashboard";

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Redirect to login even if logout request fails on transient network
    }
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen bg-[#F7F9F7]">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        ref={sidebarRef}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#D7E0D9] bg-white transition-transform lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between border-b border-[#D7E0D9] px-4 py-3.5">
          <Link href="/admin/dashboard" className="flex min-h-[44px] items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#176B45] text-white">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#17231D]">KSEB CMS</p>
              <p className="text-xs text-[#526259]">Admin Portal</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#526259] hover:bg-[#EEF2EE] lg:hidden cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Admin navigation">
          {ADMIN_NAV.filter((item) => !item.roles || item.roles.includes(user.role)).map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#176B45] text-white"
                    : "text-[#17231D] hover:bg-[#EEF2EE]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#D7E0D9] p-3">
          <div className="mb-2 rounded-lg border border-[#EEF2EE] bg-[#F7F9F7] px-3 py-2 min-[380px]:hidden">
            <p className="truncate text-xs font-bold text-[#17231D]">{user.name}</p>
            <p className="text-[11px] font-semibold text-[#164B70]">{user.role}</p>
          </div>
          <Link
            href="/"
            className="mb-2 flex min-h-[44px] items-center justify-center rounded-lg border border-[#D7E0D9] text-xs font-semibold text-[#164B70] hover:bg-[#E7EFF5]"
          >
            View Public Portal →
          </Link>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[#D7E0D9] bg-white px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border border-[#D7E0D9] lg:hidden cursor-pointer"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="truncate text-sm font-bold text-[#17231D] sm:text-lg">
              <span className="lg:hidden">{activeNavLabel}</span>
              <span className="hidden lg:inline">
                Office Content Management • {activeNavLabel}
              </span>
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href="/admin/dashboard#approvals"
              aria-label={`Approvals (${pendingApprovalsCount} pending)`}
              className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#D7E0D9] bg-[#F7F9F7] px-2.5 py-1.5 text-xs font-semibold text-[#17231D] hover:bg-[#EEF2EE] sm:px-3 whitespace-nowrap"
            >
              <Bell className="h-4 w-4 text-[#164B70]" aria-hidden="true" />
              <span className="hidden sm:inline">Approvals</span>
              {pendingApprovalsCount > 0 && (
                <Badge variant="highlight" className="px-2 py-0.5 text-[11px]">
                  {pendingApprovalsCount}
                </Badge>
              )}
            </Link>

            <div className="hidden items-center gap-2 rounded-lg border border-[#D7E0D9] bg-[#F7F9F7] px-2.5 py-1.5 min-[380px]:flex sm:px-3">
              <CheckSquare className="hidden h-4 w-4 shrink-0 text-[#176B45] sm:block" aria-hidden="true" />
              <div className="text-right">
                <p className="hidden text-xs font-bold text-[#17231D] leading-tight sm:block">
                  {user.name}
                </p>
                <p className="text-[10px] font-semibold text-[#164B70] sm:text-[11px]">
                  {user.role}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
