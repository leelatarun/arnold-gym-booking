import { getStats, getPendingRequests, getExpiringSoon } from "@/lib/admin";
import { inr, formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { approveRequest, cancelSubscription } from "./actions";
import { site, whatsappLink } from "@/lib/config";

export const metadata = { title: `Dashboard — ${site.name}` };
export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const [stats, pending, expiring] = await Promise.all([
    getStats(),
    getPendingRequests(),
    getExpiringSoon(),
  ]);

  const cards = [
    { label: "Total Members", value: stats.totalMembers },
    { label: "Active Now", value: stats.active },
    { label: "Expiring (7d)", value: stats.expiringSoon },
    { label: "Pending Requests", value: stats.pending },
    { label: "Revenue (This Month)", value: inr(stats.revenueThisMonth) },
  ];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="display text-3xl text-paper">Dashboard</h1>
        <p className="accent text-sm text-paper-dim">
          The floor at a glance.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {cards.map((c) => (
          <div key={c.label} className="iron-card rounded-sm p-4">
            <div className="display text-3xl text-brass-400">{c.value}</div>
            <div className="accent mt-1 text-[0.7rem] uppercase tracking-widest text-paper-dim">
              {c.label}
            </div>
          </div>
        ))}
      </div>

      {/* Pending website requests */}
      <section>
        <h2 className="display mb-3 text-xl text-paper">
          Pending Requests{" "}
          <span className="text-brass-500">({pending.length})</span>
        </h2>
        {pending.length === 0 ? (
          <p className="accent text-sm text-paper-dim/70">
            No pending requests. New website sign-ups land here.
          </p>
        ) : (
          <div className="space-y-3">
            {pending.map((s) => (
              <div
                key={s.id}
                className="iron-card flex flex-wrap items-center justify-between gap-3 rounded-sm p-4"
              >
                <div>
                  <div className="font-[family-name:var(--font-heading)] text-lg uppercase tracking-wide text-paper">
                    {s.member.fullName}
                  </div>
                  <div className="accent text-sm text-paper-dim">
                    {s.member.phone} · {s.plan.name} · {inr(s.amountInr)}
                    {s.member.notes ? ` · “${s.member.notes}”` : ""}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={whatsappLink(
                      `Hi ${s.member.fullName}, welcome to ${site.name}! Your ${s.plan.name} membership is confirmed.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost rounded-sm px-3 py-1.5 text-xs"
                  >
                    WhatsApp
                  </a>
                  <form action={approveRequest} className="flex items-center gap-1">
                    <input type="hidden" name="subscriptionId" value={s.id} />
                    <select name="method" className="field !w-auto !py-1.5 text-xs">
                      <option value="cash">Cash</option>
                      <option value="upi">UPI</option>
                      <option value="card">Card</option>
                    </select>
                    <button className="btn-iron rounded-sm px-3 py-1.5 text-xs">
                      Approve
                    </button>
                  </form>
                  <form action={cancelSubscription}>
                    <input type="hidden" name="subscriptionId" value={s.id} />
                    <button className="rounded-sm border border-zinc-600 px-3 py-1.5 text-xs uppercase tracking-wide text-zinc-400 hover:bg-zinc-800">
                      Reject
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Expiring soon */}
      <section>
        <h2 className="display mb-3 text-xl text-paper">
          Expiring Soon{" "}
          <span className="text-brass-500">({expiring.length})</span>
        </h2>
        {expiring.length === 0 ? (
          <p className="accent text-sm text-paper-dim/70">
            Nobody&apos;s membership ends in the next two weeks.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="accent text-xs uppercase tracking-widest text-brass-500">
                <tr className="border-b border-brass-600/20">
                  <th className="py-2 pr-4">Member</th>
                  <th className="py-2 pr-4">Plan</th>
                  <th className="py-2 pr-4">Ends</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Reach Out</th>
                </tr>
              </thead>
              <tbody className="text-paper-dim">
                {expiring.map((s) => (
                  <tr key={s.id} className="border-b border-iron-800">
                    <td className="py-2.5 pr-4 text-paper">
                      {s.member.fullName}
                      <span className="block text-xs text-paper-dim/70">
                        {s.member.phone}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4">{s.plan.name}</td>
                    <td className="py-2.5 pr-4">{formatDate(s.endDate)}</td>
                    <td className="py-2.5 pr-4">
                      <StatusBadge status={s.status} endDate={s.endDate} />
                    </td>
                    <td className="py-2.5 pr-4">
                      <a
                        href={whatsappLink(
                          `Hi ${s.member.fullName}, your ${site.name} membership ends on ${formatDate(s.endDate)}. Want to renew?`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brass-300 underline-offset-2 hover:underline"
                      >
                        Remind
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
