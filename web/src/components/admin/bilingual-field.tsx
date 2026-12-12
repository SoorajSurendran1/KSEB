"use client";

import React, { useId } from "react";
import { Languages } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

export function BilingualField({
  label,
  mlValue,
  enValue,
  onMlChange,
  onEnChange,
  multiline = false,
  required = false,
}: {
  label: string;
  mlValue: string;
  enValue: string;
  onMlChange: (val: string) => void;
  onEnChange: (val: string) => void;
  multiline?: boolean;
  required?: boolean;
}) {
  const baseId = useId();
  const mlId = `${baseId}-ml`;
  const enId = `${baseId}-en`;
  const complete = mlValue.trim().length > 0 && enValue.trim().length > 0;

  return (
    <div className="space-y-2 rounded-lg border border-[#D7E0D9] bg-[#F7F9F7] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-sm font-semibold text-[#17231D]">
          <Languages className="h-4 w-4 text-[#176B45]" aria-hidden="true" />
          <span>{label}</span>
        </span>
        <Badge variant={complete ? "default" : "highlight"}>
          {complete ? "ML + EN Ready" : "Needs Bilingual Review"}
        </Badge>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1">
          <label htmlFor={mlId} className="block text-xs font-semibold text-[#526259]">
            മലയാളം (Malayalam)
          </label>
          {multiline ? (
            <Textarea
              id={mlId}
              value={mlValue}
              onChange={(e) => onMlChange(e.target.value)}
              required={required}
              lang="ml"
              placeholder="മലയാളത്തിൽ രേഖപ്പെടുത്തുക..."
            />
          ) : (
            <Input
              id={mlId}
              value={mlValue}
              onChange={(e) => onMlChange(e.target.value)}
              required={required}
              lang="ml"
              placeholder="മലയാളത്തിൽ രേഖപ്പെടുത്തുക..."
            />
          )}
        </div>
        <div className="space-y-1">
          <label htmlFor={enId} className="block text-xs font-semibold text-[#526259]">
            English
          </label>
          {multiline ? (
            <Textarea
              id={enId}
              value={enValue}
              onChange={(e) => onEnChange(e.target.value)}
              required={required}
              lang="en"
              placeholder="Enter English version..."
            />
          ) : (
            <Input
              id={enId}
              value={enValue}
              onChange={(e) => onEnChange(e.target.value)}
              required={required}
              lang="en"
              placeholder="Enter English version..."
            />
          )}
        </div>
      </div>
    </div>
  );
}
