import type { PaymentStatus } from "./types";

// One hue per status, shared by badges and charts.
// Validated with the dataviz palette checker on #fff (all pairs pass CVD + normal-vision floors).
export const STATUS_COLORS: Record<PaymentStatus, string> = {
  paid: "#079455", // green
  partial: "#e0a100", // amber
  unpaid: "#f04438", // red
  overdue: "#6941c6", // violet
};

// Tinted badge styles: clearly coloured background, dark text of the same hue.
export const STATUS_BADGE: Record<PaymentStatus, { bg: string; fg: string }> = {
  paid: { bg: "#dcfae6", fg: "#067647" },
  partial: { bg: "#fef0c7", fg: "#93370d" },
  unpaid: { bg: "#fee4e2", fg: "#b42318" },
  overdue: { bg: "#ebe9fe", fg: "#5925dc" },
};
