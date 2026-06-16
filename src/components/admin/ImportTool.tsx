"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type PreviewRow = {
  rowNumber: number;
  name: string;
  phone: string;
  plan: string;
  start: string;
  end: string;
  amount: number;
  status: string;
  issues: string[];
  willImport: boolean;
};

type Preview = {
  detectedColumns: string[];
  totalRows: number;
  importable: number;
  rows: PreviewRow[];
};

export function ImportTool() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ imported: number; skipped: number } | null>(null);

  async function send(mode: "preview" | "commit") {
    if (!file) return;
    setBusy(true);
    setError(null);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("mode", mode);
    const res = await fetch("/api/admin/import", { method: "POST", body: fd });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Something went wrong.");
      return;
    }
    if (mode === "preview") setPreview(data);
    else {
      setResult(data);
      setPreview(null);
      router.refresh();
    }
  }

  function reset() {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
  }

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-sm border border-rust-500/50 bg-rust-900/30 px-4 py-2 text-sm text-rust-400">
          {error}
        </p>
      )}

      {result ? (
        <div className="iron-card rounded-sm p-6">
          <div className="display text-2xl text-brass-400">Import Complete</div>
          <p className="accent mt-2 text-paper-dim">
            Imported <strong className="text-green-400">{result.imported}</strong>{" "}
            members · skipped{" "}
            <strong className="text-rust-400">{result.skipped}</strong> rows with
            issues.
          </p>
          <button onClick={reset} className="btn-ghost mt-5 rounded-sm px-4 py-2 text-sm">
            Import Another File
          </button>
        </div>
      ) : (
        <div className="iron-card rounded-sm p-6">
          <label className="block">
            <span className="accent mb-2 block text-xs uppercase tracking-widest text-brass-500">
              Excel / CSV File
            </span>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={(e) => {
                setFile(e.target.files?.[0] ?? null);
                setPreview(null);
              }}
              className="block w-full text-sm text-paper-dim file:mr-4 file:rounded-sm file:border-0 file:bg-brass-500 file:px-4 file:py-2 file:font-[family-name:var(--font-heading)] file:uppercase file:tracking-wide file:text-iron-950"
            />
          </label>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={() => send("preview")}
              disabled={!file || busy}
              className="btn-iron rounded-sm px-5 py-2.5 text-sm disabled:opacity-50"
            >
              {busy && !preview ? "Reading…" : "Preview"}
            </button>
            <a
              href="/membership-template.csv"
              download
              className="btn-ghost rounded-sm px-5 py-2.5 text-sm"
            >
              Download Template
            </a>
          </div>
        </div>
      )}

      {preview && (
        <div className="iron-card rounded-sm p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="display text-xl text-paper">Preview</h3>
              <p className="accent text-sm text-paper-dim">
                {preview.totalRows} rows ·{" "}
                <span className="text-green-400">{preview.importable} ready</span> ·
                detected columns: {preview.detectedColumns.join(", ") || "none"}
              </p>
            </div>
            <button
              onClick={() => send("commit")}
              disabled={busy || preview.importable === 0}
              className="btn-iron rounded-sm px-5 py-2.5 text-sm disabled:opacity-50"
            >
              {busy ? "Importing…" : `Import ${preview.importable} Members`}
            </button>
          </div>

          <div className="mt-4 max-h-96 overflow-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-iron-900 accent uppercase tracking-widest text-brass-500">
                <tr className="border-b border-brass-600/20">
                  <th className="py-2 pr-3">#</th>
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">Phone</th>
                  <th className="py-2 pr-3">Plan</th>
                  <th className="py-2 pr-3">End</th>
                  <th className="py-2 pr-3">Amount</th>
                  <th className="py-2 pr-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {preview.rows.map((r) => (
                  <tr
                    key={r.rowNumber}
                    className={`border-b border-iron-800 ${
                      r.willImport ? "text-paper-dim" : "bg-rust-900/20 text-rust-400"
                    }`}
                  >
                    <td className="py-1.5 pr-3">{r.rowNumber}</td>
                    <td className="py-1.5 pr-3">{r.name}</td>
                    <td className="py-1.5 pr-3">{r.phone}</td>
                    <td className="py-1.5 pr-3">{r.plan}</td>
                    <td className="py-1.5 pr-3">{r.end.slice(0, 10)}</td>
                    <td className="py-1.5 pr-3">₹{r.amount}</td>
                    <td className="py-1.5 pr-3">
                      {r.issues.length ? r.issues.join(", ") : r.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
