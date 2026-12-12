"use client";

import React, { useMemo } from "react";
import { Building, Info, Mail, Phone, UserCheck } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { pickLocalized } from "@/lib/i18n/dictionary";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Employee } from "@/types/cms";

export function TeamDirectory({ employees }: { employees: Employee[] }) {
  const { lang, t } = useLanguage();

  // Group employees strictly by organizational hierarchy level
  const hierarchyGroups = useMemo(() => {
    const grouped = new Map<number, Employee[]>();
    for (const emp of employees) {
      const list = grouped.get(emp.hierarchy_level) ?? [];
      list.push(emp);
      grouped.set(emp.hierarchy_level, list);
    }
    return Array.from(grouped.entries()).sort((a, b) => a[0] - b[0]);
  }, [employees]);

  if (employees.length === 0) {
    return (
      <Card>
        <CardContent className="flex items-center gap-3 p-8 text-[#526259]">
          <Info className="h-5 w-5 shrink-0" aria-hidden="true" />
          <p>{t.team.empty}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      {hierarchyGroups.map(([level, members]) => {
        const headingDesignation = pickLocalized(
          members[0] as unknown as Record<string, unknown>,
          "designation",
          lang
        );

        return (
          <section key={level} className="space-y-4">
            <div className="flex items-center gap-3 border-b border-[#D7E0D9] pb-2">
              <Badge variant={level <= 2 ? "default" : "secondary"}>
                Level {level}
              </Badge>
              <h2 className="text-lg font-bold text-[#17231D] sm:text-xl">
                {headingDesignation}
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {members.map((emp) => (
                <Card key={emp.id} className="flex flex-col justify-between">
                  <CardContent className="space-y-4 p-5">
                    <div className="flex items-start gap-4">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#D7E0D9] bg-[#E6F2EC] text-[#176B45]">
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
                          <UserCheck className="h-7 w-7" aria-hidden="true" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-[#17231D] sm:text-lg">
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

                    <div className="rounded-lg bg-[#F7F9F7] p-3.5 text-sm text-[#526259]">
                      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[#176B45]">
                        {t.team.responsibilities}
                      </p>
                      <p>
                        {pickLocalized(
                          emp as unknown as Record<string, unknown>,
                          "responsibilities",
                          lang
                        )}
                      </p>
                    </div>

                    {(emp.official_phone || emp.official_email) && (
                      <div className="space-y-1.5 border-t border-[#EEF2EE] pt-3 text-sm">
                        {emp.official_phone && (
                          <a
                            href={`tel:${emp.official_phone}`}
                            className="flex items-center gap-2 font-medium text-[#17231D] hover:text-[#176B45] hover:underline"
                          >
                            <Phone className="h-4 w-4 text-[#176B45]" aria-hidden="true" />
                            <span>{emp.official_phone}</span>
                          </a>
                        )}
                        {emp.official_email && (
                          <a
                            href={`mailto:${emp.official_email}`}
                            className="flex items-center gap-2 text-[#526259] hover:text-[#164B70] hover:underline break-all"
                          >
                            <Mail className="h-4 w-4 shrink-0 text-[#164B70]" aria-hidden="true" />
                            <span>{emp.official_email}</span>
                          </a>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
