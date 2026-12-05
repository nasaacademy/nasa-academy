import type { PaymentStatus } from "./types";

// One hue per status: green paid, orange partial, red unpaid, purple overdue.
// `dot` is also used for the Overview bar, so badge and chart always match.
export const STATUS_TONES: Record<PaymentStatus, { dot: string; text: string; bg: string }> = {
  paid: { dot: "#16a34a", text: "#15803d", bg: "#dcfce7" },
  partial: { dot: "#f97316", text: "#c2410c", bg: "#ffedd5" },
  unpaid: { dot: "#ef4444", text: "#b42318", bg: "#fee4e2" },
  overdue: { dot: "#7c3aed", text: "#6d28d9", bg: "#ede9fe" },
};

export const STATUS_COLORS: Record<PaymentStatus, string> = {
  paid: STATUS_TONES.paid.dot,
  partial: STATUS_TONES.partial.dot,
  unpaid: STATUS_TONES.unpaid.dot,
  overdue: STATUS_TONES.overdue.dot,
};

export const STATUS_LABELS: Record<PaymentStatus, string> = {
  paid: "Paid",
  partial: "Partial",
  unpaid: "Unpaid",
  overdue: "Overdue",
};
