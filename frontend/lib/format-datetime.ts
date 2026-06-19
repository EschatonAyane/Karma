/** Stable date formatting for SSR/client hydration (always UTC). */
export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "Unknown time";

  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;

    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC",
      hour12: false,
    }).format(date);
  } catch {
    return iso;
  }
}
