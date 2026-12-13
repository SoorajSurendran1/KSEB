"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Briefcase,
  Building,
  Info,
  Mail,
  Phone,
  Search,
  ShieldAlert,
  Users,
} from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { pickLocalized } from "@/lib/i18n/dictionary";
import { toTelHref } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Employee } from "@/types/cms";

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "K";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

function getDepartmentAccent(departmentId: string) {
  if (departmentId === "d-maint") {
    return {
      strip: "bg-[#164B70]",
      avatar: "bg-[#E7EFF5] text-[#164B70] border-[#C0D5E4]",
      badge: "secondary" as const,
    };
  }
  if (departmentId === "d-rev") {
    return {
      strip: "bg-[#E8B84A]",
      avatar: "bg-[#FDF5DE] text-[#805B07] border-[#E8B84A]/60",
      badge: "highlight" as const,
    };
  }
  return {
    strip: "bg-[#176B45]",
    avatar: "bg-[#E6F2EC] text-[#176B45] border-[#BFE0CE]",
    badge: "default" as const,
  };
}

export function TeamDirectory({ employees }: { employees: Employee[] }) {
  const { lang, t } = useLanguage();
  const [selectedDept, setSelectedDept] = useState<string>("all");
  const [search, setSearch] = useState("");

  const departments = useMemo(() => {
    const map = new Map<string, { id: string; label: string; count: number }>();
    for (const emp of employees) {
      const label = pickLocalized(
        emp as unknown as Record<string, unknown>,
        "department",
        lang
      );
      const existing = map.get(emp.department_id);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(emp.department_id, { id: emp.department_id, label, count: 1 });
      }
    }
    return Array.from(map.values());
  }, [employees, lang]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...employees]
      .sort((a, b) => a.hierarchy_level - b.hierarchy_level || a.display_order - b.display_order)
      .filter((emp) => {
        if (selectedDept !== "all" && emp.department_id !== selectedDept) return false;
        if (!q) return true;
        const haystack = [
          emp.name_en,
          emp.name_ml,
          emp.designation_en,
          emp.designation_ml,
          emp.department_en,
          emp.department_ml,
          emp.responsibilities_en,
          emp.responsibilities_ml,
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      });
  }, [employees, selectedDept, search]);

  if (employees.length === 0) {
    return (
      <Card className="rounded-2xl border-[#D7E0D9]">
        <CardContent className="flex items-center gap-3 p-8 text-[#526259]">
          <Info className="h-5 w-5 shrink-0" aria-hidden="true" />
          <p>{t.team.empty}</p>
        </CardContent>
      </Card>
    );
  }

  // Feature Level 1 officer as full-width Section Head leadership spotlight when showing all or admin
  const showSpotlight =
    filtered.length > 1 && filtered[0]?.hierarchy_level === 1;
  const sectionHead = showSpotlight ? filtered[0] : null;
  const teamMembers = showSpotlight ? filtered.slice(1) : filtered;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Unified Department Filter + Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#D7E0D9] bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label={t.team.department}>
          <button
            type="button"
            aria-pressed={selectedDept === "all"}
            onClick={() => setSelectedDept("all")}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition-all cursor-pointer xl:min-h-[40px] ${
              selectedDept === "all"
                ? "bg-[#176B45] text-white shadow-xs"
                : "bg-[#F7F9F7] text-[#526259] hover:bg-[#DCE6D3] hover:text-[#17231D]"
            }`}
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>{t.team.allDepartments}</span>
            <span
              className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-xs font-bold ${
                selectedDept === "all"
                  ? "bg-white/20 text-white"
                  : "bg-[#E6ECE8] text-[#17231D]"
              }`}
            >
              {employees.length}
            </span>
          </button>

          {departments.map((dept) => {
            const selected = selectedDept === dept.id;
            return (
              <button
                key={dept.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setSelectedDept(dept.id)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition-all cursor-pointer xl:min-h-[40px] ${
                  selected
                    ? "bg-[#176B45] text-white shadow-xs"
                    : "bg-[#F7F9F7] text-[#526259] hover:bg-[#DCE6D3] hover:text-[#17231D]"
                }`}
              >
                <span>{dept.label}</span>
                <span
                  className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-xs font-bold ${
                    selected
                      ? "bg-white/20 text-white"
                      : "bg-[#E6ECE8] text-[#17231D]"
                  }`}
                >
                  {dept.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:max-w-xs">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64736A]"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.team.searchPlaceholder}
            aria-label={t.team.searchPlaceholder}
            className="rounded-full pl-11"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="rounded-2xl border-[#D7E0D9]">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-8 text-[#526259]">
            <div className="flex items-center gap-3">
              <Info className="h-5 w-5 shrink-0" aria-hidden="true" />
              <p>{t.team.empty}</p>
            </div>
            {(search || selectedDept !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedDept("all");
                }}
                className="inline-flex min-h-[40px] items-center rounded-full bg-[#DCE6D3] px-4 py-1.5 text-xs font-semibold text-[#17231D] hover:bg-[#C8D7BC] cursor-pointer"
              >
                {lang === "ml" ? "ഫിൽട്ടറുകൾ മാറ്റുക" : "Reset Filters"}
              </button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {/* Leadership Spotlight Card (Level 1 — Section Head) */}
          {sectionHead && (
            <div className="kseb-primary-gradient relative overflow-hidden rounded-3xl border border-white/15 p-6 text-white shadow-sm sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full blur-3xl"
                style={{
                  background:
                    "radial-gradient(circle, rgba(232,184,74,0.2) 0%, rgba(232,184,74,0) 70%)",
                }}
              />

              <div className="relative z-10 grid gap-6 lg:grid-cols-12 lg:items-center">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center lg:col-span-7">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#E8B84A] bg-white/15 text-2xl font-extrabold text-[#E8B84A] shadow-sm sm:h-24 sm:w-24">
                    {sectionHead.photo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={sectionHead.photo_url}
                        alt={pickLocalized(
                          sectionHead as unknown as Record<string, unknown>,
                          "name",
                          lang
                        )}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>{getInitials(sectionHead.name_en)}</span>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8B84A] px-3 py-0.5 text-xs font-bold text-[#17231D]">
                        <Award className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {t.team.sectionHead} • {t.team.levelLabel} {sectionHead.hierarchy_level}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-xs font-medium text-white/95">
                        <Building className="h-3.5 w-3.5 text-[#97DCB8]" aria-hidden="true" />
                        <span>
                          {pickLocalized(
                            sectionHead as unknown as Record<string, unknown>,
                            "department",
                            lang
                          )}
                        </span>
                      </span>
                    </div>

                    <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                      {pickLocalized(
                        sectionHead as unknown as Record<string, unknown>,
                        "name",
                        lang
                      )}
                    </h2>
                    <p className="text-sm font-semibold text-[#DCE6D3] sm:text-base">
                      {pickLocalized(
                        sectionHead as unknown as Record<string, unknown>,
                        "designation",
                        lang
                      )}
                    </p>
                  </div>
                </div>

                <div className="space-y-4 lg:col-span-5">
                  <div className="kseb-glass-surface rounded-2xl p-4 text-sm text-white/90">
                    <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E8B84A]">
                      <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.team.responsibilities}</span>
                    </p>
                    <p className="leading-relaxed">
                      {pickLocalized(
                        sectionHead as unknown as Record<string, unknown>,
                        "responsibilities",
                        lang
                      )}
                    </p>
                  </div>

                  {(sectionHead.official_phone || sectionHead.official_email) && (
                    <div className="flex flex-wrap gap-2.5">
                      {sectionHead.official_phone && (
                        <a
                          href={toTelHref(sectionHead.official_phone)}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#DCE6D3] px-4 py-2 text-xs font-bold text-[#17231D] transition-colors hover:bg-white sm:text-sm xl:min-h-[40px]"
                        >
                          <Phone className="h-4 w-4 text-[#176B45]" aria-hidden="true" />
                          <span>{sectionHead.official_phone}</span>
                        </a>
                      )}
                      {sectionHead.official_email && (
                        <a
                          href={`mailto:${sectionHead.official_email}`}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20 sm:text-sm xl:min-h-[40px]"
                        >
                          <Mail className="h-4 w-4 text-[#E8B84A]" aria-hidden="true" />
                          <span className="break-all">{sectionHead.official_email}</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Balanced Multi-Column Section Team Grid */}
          {teamMembers.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D7E0D9] pb-3">
                <h2 className="text-lg font-bold tracking-tight text-[#17231D] sm:text-xl">
                  {t.team.directoryTitle}
                </h2>
                <span className="rounded-full bg-[#DCE6D3] px-3 py-1 text-xs font-bold text-[#17231D]">
                  {teamMembers.length}
                </span>
              </div>

              <div
                className={`grid gap-6 ${
                  teamMembers.length === 1
                    ? "grid-cols-1"
                    : teamMembers.length === 2 || teamMembers.length === 4
                    ? "md:grid-cols-2"
                    : "md:grid-cols-2 lg:grid-cols-3"
                }`}
              >
                {teamMembers.map((emp) => {
                  const accent = getDepartmentAccent(emp.department_id);
                  return (
                    <Card
                      key={emp.id}
                      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border-[#D7E0D9] bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#176B45]/45 hover:shadow-md"
                    >
                      {/* Top Department Color Strip */}
                      <div className={`h-1.5 w-full ${accent.strip}`} aria-hidden="true" />

                      <CardContent className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
                        <div className="space-y-4">
                          <div className="flex flex-col gap-2.5 min-[400px]:flex-row min-[400px]:items-start min-[400px]:justify-between min-[400px]:gap-3">
                            <div className="flex items-start gap-4 min-w-0">
                              <div
                                className={`flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 text-base font-extrabold shadow-xs ${accent.avatar}`}
                              >
                                {emp.photo_url ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={emp.photo_url}
                                    alt={pickLocalized(
                                      emp as unknown as Record<string, unknown>,
                                      "name",
                                      lang
                                    )}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <span>{getInitials(emp.name_en)}</span>
                                )}
                              </div>
                              <div className="min-w-0">
                                <h3 className="text-lg font-bold tracking-tight text-[#17231D] group-hover:text-[#176B45] transition-colors">
                                  {pickLocalized(
                                    emp as unknown as Record<string, unknown>,
                                    "name",
                                    lang
                                  )}
                                </h3>
                                <p className="text-sm font-semibold text-[#164B70]">
                                  {pickLocalized(
                                    emp as unknown as Record<string, unknown>,
                                    "designation",
                                    lang
                                  )}
                                </p>
                                <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#526259]">
                                  <Building className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span>
                                    {pickLocalized(
                                      emp as unknown as Record<string, unknown>,
                                      "department",
                                      lang
                                    )}
                                  </span>
                                </p>
                              </div>
                            </div>

                            <Badge
                              variant={accent.badge}
                              className="self-start shrink-0 rounded-full px-2.5 py-0.5"
                            >
                              {t.team.levelLabel} {emp.hierarchy_level}
                            </Badge>
                          </div>

                          <div className="rounded-xl border border-[#EEF2EE] bg-[#F7F9F7] p-3.5 text-sm text-[#526259]">
                            <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#176B45]">
                              <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t.team.responsibilities}</span>
                            </p>
                            <p className="leading-relaxed text-[#17231D]">
                              {pickLocalized(
                                emp as unknown as Record<string, unknown>,
                                "responsibilities",
                                lang
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 border-t border-[#EEF2EE] pt-3">
                          {emp.official_phone ? (
                            <a
                              href={toTelHref(emp.official_phone)}
                              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#E6F2EC] px-3.5 py-1.5 text-xs font-bold text-[#176B45] transition-colors hover:bg-[#176B45] hover:text-white xl:min-h-[38px]"
                            >
                              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{emp.official_phone}</span>
                            </a>
                          ) : (
                            <a
                              href="tel:1912"
                              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#FDF5DE] px-3.5 py-1.5 text-xs font-bold text-[#805B07] transition-colors hover:bg-[#E8B84A] hover:text-[#17231D] xl:min-h-[38px]"
                            >
                              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t.site.emergencyLabel}: 1912</span>
                            </a>
                          )}

                          {emp.official_email && (
                            <a
                              href={`mailto:${emp.official_email}`}
                              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#D7E0D9] bg-[#F7F9F7] px-3.5 py-1.5 text-xs font-semibold text-[#164B70] transition-colors hover:border-[#164B70]/40 hover:bg-[#E7EFF5] xl:min-h-[38px]"
                            >
                              <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span className="break-all">{emp.official_email}</span>
                            </a>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bottom Contact Escalation Strip */}
          <div className="flex flex-col gap-3 rounded-2xl border border-[#D7E0D9] bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="space-y-0.5">
              <p className="text-sm font-bold text-[#17231D]">
                {lang === "ml"
                  ? "അടിയന്തര വൈദ്യുതി തടസ്സങ്ങൾക്കോ ഫീൽഡ് സഹായത്തിനോ 1912-ൽ വിളിക്കുക"
                  : "Need urgent field assistance or escalation?"}
              </p>
              <p className="text-xs text-[#526259]">
                {lang === "ml"
                  ? "സെക്ഷൻ ഓഫീസ് കോൺടാക്റ്റ് വിവരങ്ങളും മാപ്പും ഇവിടെ ലഭ്യമാണ്."
                  : "View section office timings, phone numbers, and directions on the Contact & Help page."}
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 self-start rounded-full bg-[#DCE6D3] px-4 py-2 text-xs font-bold text-[#17231D] transition-colors hover:bg-[#C8D7BC] sm:self-center sm:text-sm xl:min-h-[40px]"
            >
              <span>{t.home.viewContact}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
