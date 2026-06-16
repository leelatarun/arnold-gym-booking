import { getMembers } from "@/lib/admin";
import { getPlans } from "@/lib/data";
import { inr, formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { AddWalkInForm } from "@/components/admin/AddWalkInForm";
import { renewMember } from "../actions";
import { site } from "@/lib/config";

export const metadata = { title: `Members — ${site.name}` };
export const dynamic = "force-dynamic";

export default async function MembersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const [members, plans] = await Promise.all([getMembers(q), getPlans()]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-3xl text-paper">Members</h1>
          <p className="accent text-sm text-paper-dim">
            {members.length} shown{q ? ` for “${q}”` : ""}.
          </p>
        </div>
        <form className="flex gap-2" action="/admin/members">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search name or phone…"
            className="field !w-64"
          />
          <button className="btn-ghost rounded-sm px-4 py-2 text-sm">Search</button>
        </form>
      </div>

      <section>
        <h2 className="accent mb-2 text-xs uppercase tracking-widest text-brass-500">
          Add Walk-in Member
        </h2>
        <AddWalkInForm plans={plans} />
      </section>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="accent text-xs uppercase tracking-widest text-brass-500">
            <tr className="border-b border-brass-600/20">
              <th className="py-2 pr-4">Member</th>
              <th className="py-2 pr-4">Current Plan</th>
              <th className="py-2 pr-4">Ends</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2 pr-4">Renew</th>
            </tr>
          </thead>
          <tbody className="text-paper-dim">
            {members.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-paper-dim/60">
                  No members found.
                </td>
              </tr>
            )}
            {members.map((m) => (
              <tr key={m.id} className="border-b border-iron-800 align-top">
                <td className="py-3 pr-4 text-paper">
                  {m.fullName}
                  <span className="block text-xs text-paper-dim/70">
                    {m.phone}
                    {m.email ? ` · ${m.email}` : ""}
                  </span>
                </td>
                <td className="py-3 pr-4">
                  {m.current ? (
                    <>
                      {m.current.plan.name}
                      <span className="block text-xs text-paper-dim/70">
                        {inr(m.current.amountInr)} · {m.current.source}
                      </span>
                    </>
                  ) : (
                    <span className="text-paper-dim/50">—</span>
                  )}
                </td>
                <td className="py-3 pr-4">
                  {m.current ? formatDate(m.current.endDate) : "—"}
                </td>
                <td className="py-3 pr-4">
                  {m.current ? (
                    <StatusBadge
                      status={m.current.status}
                      endDate={m.current.endDate}
                    />
                  ) : (
                    <span className="text-paper-dim/50">No plan</span>
                  )}
                </td>
                <td className="py-3 pr-4">
                  <details className="group">
                    <summary className="cursor-pointer list-none text-brass-300 hover:underline">
                      Renew ▾
                    </summary>
                    <form
                      action={renewMember}
                      className="mt-2 flex flex-col gap-2 rounded-sm border border-brass-600/20 bg-iron-950 p-3"
                    >
                      <input type="hidden" name="memberId" value={m.id} />
                      <select name="planId" className="field !py-1.5 text-xs" defaultValue={plans[0]?.id}>
                        {plans.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} — {inr(p.priceInr)}
                          </option>
                        ))}
                      </select>
                      <select name="method" className="field !py-1.5 text-xs" defaultValue="cash">
                        <option value="cash">Cash</option>
                        <option value="upi">UPI</option>
                        <option value="card">Card</option>
                      </select>
                      <button className="btn-iron rounded-sm px-3 py-1.5 text-xs">
                        Confirm Renewal
                      </button>
                    </form>
                  </details>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
