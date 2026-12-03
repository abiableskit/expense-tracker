export const CURRENCY = "BWP"; // Botswana pula

const money = new Intl.NumberFormat("en-BW", { style: "currency", currency: CURRENCY });

/** Format an amount as pula, written the usual way in Botswana: P1,234.50 */
export function formatMoney(value: string | number): string {
  // Intl puts a non-breaking space after the "P"; drop it to get "P1,234.50".
  return money.format(Number(value)).replace(/\u00a0/g, "");
}

export function formatDate(iso: string): string {
  // Parse as a local date so "2026-01-15" never shifts a day because of time zones.
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatMonth(yyyyMm: string): string {
  const [y, m] = yyyyMm.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-GB", { month: "short", year: "2-digit" });
}

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function todayIso(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
