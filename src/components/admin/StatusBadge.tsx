import { effectiveStatus, statusColors, daysLeft } from "@/lib/format";

export function StatusBadge({
  status,
  endDate,
}: {
  status: string;
  endDate: Date | string;
}) {
  const eff = effectiveStatus({ status, endDate });
  const left = daysLeft(endDate);
  const label =
    eff === "expiring"
      ? `Expires in ${left}d`
      : eff.charAt(0).toUpperCase() + eff.slice(1);

  return (
    <span
      className={`inline-block whitespace-nowrap rounded-sm border px-2 py-0.5 text-xs font-medium uppercase tracking-wide ${statusColors[eff]}`}
    >
      {label}
    </span>
  );
}
