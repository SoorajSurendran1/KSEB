import type { ApprovalRequest } from "@/types/cms";

export function toLocalDateTimeInput(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export async function submitApprovalRequest(params: {
  entity_type: ApprovalRequest["entity_type"];
  entity_id: string;
  entity_title: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const res = await fetch("/api/admin/approvals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "submit",
        ...params,
      }),
    });
    if (!res.ok) {
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      return {
        ok: false,
        error: json.error || "Saved item, but approval queue submission failed.",
      };
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Saved item, but network error occurred while submitting for approval.",
    };
  }
}
