const number = new Intl.NumberFormat("en-US");

export function formatMoney(value: number) {
  return number.format(Math.round(value));
}

export function fullName(p: { first_name: string; last_name: string }) {
  return `${p.first_name} ${p.last_name}`.trim();
}

export function initials(p: { first_name: string; last_name: string }) {
  return `${p.first_name[0] ?? ""}${p.last_name[0] ?? ""}`.toUpperCase();
}

export function schedule(g: { days: string[]; start_time: string }) {
  const days = g.days.join(", ");
  if (!days) return g.start_time || "No schedule";
  return g.start_time ? `${days} · ${g.start_time}` : days;
}

export function currentMonth() {
  return new Date().toISOString().slice(0, 7); // "2026-11"
}

export function monthLabel(month: string) {
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export function matches(query: string, ...fields: (string | null | undefined)[]) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return fields.some((f) => f?.toLowerCase().includes(q));
}
