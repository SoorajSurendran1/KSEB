"use client";

import React, { useMemo, useState } from "react";
import { Activity, Search } from "lucide-react";
import { formatTimestampIST } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ActivityLog } from "@/types/cms";

export function ActivityLogsBrowser({ logs }: { logs: ActivityLog[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter((log) =>
      [
        log.action,
        log.entity_type,
        log.summary,
        log.actor_name,
        log.actor_role,
        log.ip_address,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [logs, query]);

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-[#164B70]" aria-hidden="true" />
          <span>
            System Audit & Activity Logs ({filtered.length} / {logs.length})
          </span>
        </CardTitle>
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64736A]"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter actor, action, IP..."
            aria-label="Filter activity logs"
            className="pl-10"
          />
        </div>
      </CardHeader>
      <CardContent>
        {filtered.length === 0 ? (
          <p className="py-6 text-sm text-[#526259]">
            No activity logs match your filter.
          </p>
        ) : (
          <div className="divide-y divide-[#EEF2EE]">
            {filtered.map((log) => (
              <div
                key={log.id}
                className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{log.action}</Badge>
                    <Badge variant="muted">{log.entity_type}</Badge>
                  </div>
                  <p className="text-sm font-semibold text-[#17231D]">
                    {log.summary}
                  </p>
                  <p className="text-xs text-[#526259]">
                    Actor: {log.actor_name} ({log.actor_role}) • IP: {log.ip_address}
                  </p>
                </div>
                <span className="text-xs font-medium text-[#526259]">
                  {formatTimestampIST(log.created_at)}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
