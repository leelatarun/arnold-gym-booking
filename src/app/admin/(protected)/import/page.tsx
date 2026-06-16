import { ImportTool } from "@/components/admin/ImportTool";
import { site } from "@/lib/config";

export const metadata = { title: `Import Excel — ${site.name}` };

export default function ImportPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="display text-3xl text-paper">Import From Excel</h1>
        <p className="accent text-sm text-paper-dim">
          Move your old gym sheet online. Upload, preview, then import.
        </p>
      </div>

      <div className="iron-card rounded-sm p-5">
        <h2 className="accent text-xs uppercase tracking-widest text-brass-500">
          How it works
        </h2>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-paper-dim">
          <li>
            Columns are auto-detected. Use headers like{" "}
            <span className="text-brass-300">Name, Phone, Plan, Start Date, End Date, Amount</span>.
          </li>
          <li>
            Plan is matched by name, then amount, then date range — falling back
            to your first plan.
          </li>
          <li>
            Rows without a name or valid 10-digit phone are flagged and skipped.
          </li>
          <li>
            Members are matched by phone, so re-importing updates rather than
            duplicates.
          </li>
        </ol>
      </div>

      <ImportTool />
    </div>
  );
}
