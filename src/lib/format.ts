import { differenceInCalendarDays } from "date-fns";

/** ₹ formatting in the Indian numbering system. */
export function inr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export type EffectiveStatus = "active" | "expired" | "pending" | "cancelled" | "expiring";

/**
 * Resolve a subscription's real-world status from its stored status + dates.
 * "expiring" = active but ending within `withinDays`.
 */
export function effectiveStatus(
  sub: { status: string; endDate: Date | string },
  withinDays = 7,
): EffectiveStatus {
  if (sub.status === "cancelled") return "cancelled";
  if (sub.status === "pending") return "pending";
  const days = daysLeft(sub.endDate);
  if (days < 0) return "expired";
  if (days <= withinDays) return "expiring";
  return "active";
}

export function daysLeft(endDate: Date | string): number {
  const end = typeof endDate === "string" ? new Date(endDate) : endDate;
  return differenceInCalendarDays(end, new Date());
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export const statusColors: Record<EffectiveStatus, string> = {
  active: "bg-green-900/40 text-green-300 border-green-700/50",
  expiring: "bg-amber-900/40 text-amber-300 border-amber-700/50",
  expired: "bg-red-900/40 text-red-300 border-red-700/50",
  pending: "bg-blue-900/40 text-blue-300 border-blue-700/50",
  cancelled: "bg-zinc-800 text-zinc-400 border-zinc-700",
};
