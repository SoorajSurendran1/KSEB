"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { BilingualField } from "@/components/admin/bilingual-field";
import { StatusBanner, type FeedbackState } from "@/components/admin/status-banner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { OfficeSettings, UserRole } from "@/types/cms";

export function SettingsManager({
  initialSettings,
  userRole,
}: {
  initialSettings: OfficeSettings;
  userRole: UserRole;
}) {
  const router = useRouter();
  const isSuperAdmin = userRole === "SUPER_ADMIN";

  const [form, setForm] = useState(initialSettings);
  const [msg, setMsg] = useState<FeedbackState>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(initialSettings);
  }, [initialSettings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: "office_settings",
          data: form,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setMsg({ text: json.error || "Update failed", kind: "error" });
        return;
      }
      setMsg({ text: "Office settings updated.", kind: "success" });
      router.refresh();
    } catch {
      setMsg({ text: "Network error. Failed to update office settings.", kind: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Office Configuration & Official Links</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className="space-y-4">
          <StatusBanner message={msg} />
          <BilingualField
            label="Office Name"
            mlValue={form.office_name_ml}
            enValue={form.office_name_en}
            onMlChange={(v) => setForm({ ...form, office_name_ml: v })}
            onEnChange={(v) => setForm({ ...form, office_name_en: v })}
            required
          />
          <BilingualField
            label="Tagline"
            mlValue={form.tagline_ml}
            enValue={form.tagline_en}
            onMlChange={(v) => setForm({ ...form, tagline_ml: v })}
            onEnChange={(v) => setForm({ ...form, tagline_en: v })}
            required
          />
          <BilingualField
            label="Office Address"
            mlValue={form.address_ml}
            enValue={form.address_en}
            onMlChange={(v) => setForm({ ...form, address_ml: v })}
            onEnChange={(v) => setForm({ ...form, address_en: v })}
            multiline
            required
          />
          <BilingualField
            label="Working Hours"
            mlValue={form.working_hours_ml}
            enValue={form.working_hours_en}
            onMlChange={(v) => setForm({ ...form, working_hours_ml: v })}
            onEnChange={(v) => setForm({ ...form, working_hours_en: v })}
            required
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1">
              <label htmlFor="setting-office-code" className="block text-xs font-semibold">Office Code</label>
              <Input
                id="setting-office-code"
                value={form.office_code}
                onChange={(e) => setForm({ ...form, office_code: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="setting-phone-primary" className="block text-xs font-semibold">Primary Phone</label>
              <Input
                id="setting-phone-primary"
                value={form.phone_primary}
                onChange={(e) => setForm({ ...form, phone_primary: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="setting-phone-emergency" className="block text-xs font-semibold">Emergency Phone</label>
              <Input
                id="setting-phone-emergency"
                value={form.phone_emergency}
                onChange={(e) => setForm({ ...form, phone_emergency: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="setting-email" className="block text-xs font-semibold">Official Email</label>
              <Input
                id="setting-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="setting-logo-url" className="block text-xs font-semibold">
                Official Logo URL (e.g. /images/kseb-official-logo.svg or Directus asset URL)
              </label>
              <Input
                id="setting-logo-url"
                value={form.logo_url ?? ""}
                placeholder="/images/kseb-official-logo.svg"
                onChange={(e) =>
                  setForm({ ...form, logo_url: e.target.value || null })
                }
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="setting-map-url" className="block text-xs font-semibold">
                Map Embed URL (OpenStreetMap Embed)
              </label>
              <Input
                id="setting-map-url"
                type="url"
                value={form.map_embed_url ?? ""}
                placeholder="https://www.openstreetmap.org/export/embed.html?..."
                onChange={(e) =>
                  setForm({ ...form, map_embed_url: e.target.value || null })
                }
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-1">
              <label htmlFor="setting-consumer-url" className="block text-xs font-semibold">Official Consumer Portal URL</label>
              <Input
                id="setting-consumer-url"
                type="url"
                value={form.official_consumer_portal_url}
                onChange={(e) =>
                  setForm({ ...form, official_consumer_portal_url: e.target.value })
                }
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="setting-bill-url" className="block text-xs font-semibold">Official Bill Payment URL</label>
              <Input
                id="setting-bill-url"
                type="url"
                value={form.official_bill_payment_url}
                onChange={(e) =>
                  setForm({ ...form, official_bill_payment_url: e.target.value })
                }
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="setting-complaint-url" className="block text-xs font-semibold">Official Complaint URL</label>
              <Input
                id="setting-complaint-url"
                type="url"
                value={form.official_complaint_url}
                onChange={(e) =>
                  setForm({ ...form, official_complaint_url: e.target.value })
                }
              />
            </div>
          </div>

          {isSuperAdmin ? (
            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{saving ? "Saving..." : "Save Settings"}</span>
            </Button>
          ) : (
            <p className="text-xs text-[#B54708]">
              Only Super Admins can modify office settings.
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
