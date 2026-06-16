import { NextRequest, NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseWorkbook, type RawRow } from "@/lib/excel";
import { addDays } from "@/lib/format";

type Plan = { id: string; name: string; slug: string; priceInr: number; durationDays: number };

function norm(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/** Pick the best plan for a row: by name, then price, then duration, else first. */
function resolvePlan(plans: Plan[], row: RawRow): Plan {
  if (row.planText) {
    const n = norm(row.planText);
    const byName = plans.find((p) => norm(p.name) === n || norm(p.slug) === n);
    if (byName) return byName;
    const partial = plans.find((p) => n.includes(norm(p.name)) || norm(p.name).includes(n));
    if (partial) return partial;
  }
  if (row.amount) {
    const byPrice = plans.find((p) => p.priceInr === row.amount);
    if (byPrice) return byPrice;
  }
  if (row.startDate && row.endDate) {
    const days = Math.round(
      (row.endDate.getTime() - row.startDate.getTime()) / 86400000,
    );
    return [...plans].sort(
      (a, b) => Math.abs(a.durationDays - days) - Math.abs(b.durationDays - days),
    )[0];
  }
  return plans[0];
}

function buildRow(plans: Plan[], row: RawRow) {
  const plan = resolvePlan(plans, row);
  const start = row.startDate ?? new Date();
  const end = row.endDate ?? addDays(start, plan.durationDays);
  const status = end < new Date() ? "expired" : "active";
  const amount = row.amount ?? plan.priceInr;
  const blocking = row.issues.length > 0;
  return { plan, start, end, status, amount, blocking };
}

export async function POST(req: NextRequest) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await req.formData();
  const file = form.get("file");
  const mode = String(form.get("mode") || "preview");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
  }
  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ error: "File too large (max 5MB)." }, { status: 400 });
  }

  let parsed;
  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    parsed = parseWorkbook(buffer);
  } catch {
    return NextResponse.json(
      { error: "Could not read that file. Use .xlsx, .xls or .csv." },
      { status: 400 },
    );
  }

  if (parsed.totalRows === 0) {
    return NextResponse.json({ error: "The sheet is empty." }, { status: 400 });
  }

  const plans = (await prisma.plan.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
  })) as Plan[];

  if (plans.length === 0) {
    return NextResponse.json({ error: "No plans configured." }, { status: 400 });
  }

  // ── Preview ──────────────────────────────────────────────────────────────
  if (mode === "preview") {
    const preview = parsed.rows.map((row) => {
      const b = buildRow(plans, row);
      return {
        rowNumber: row.rowNumber,
        name: row.name || "—",
        phone: row.phone || "—",
        plan: b.plan.name,
        start: b.start.toISOString(),
        end: b.end.toISOString(),
        amount: b.amount,
        status: b.status,
        issues: row.issues,
        willImport: !b.blocking,
      };
    });
    return NextResponse.json({
      detectedColumns: parsed.detectedColumns,
      totalRows: parsed.totalRows,
      importable: preview.filter((p) => p.willImport).length,
      rows: preview,
    });
  }

  // ── Commit ───────────────────────────────────────────────────────────────
  let imported = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (const row of parsed.rows) {
    const b = buildRow(plans, row);
    if (b.blocking) {
      skipped++;
      continue;
    }
    try {
      const member = await prisma.member.upsert({
        where: { phone: row.phone },
        update: { fullName: row.name, email: row.email },
        create: { fullName: row.name, phone: row.phone, email: row.email, joinedAt: b.start },
      });
      await prisma.subscription.create({
        data: {
          memberId: member.id,
          planId: b.plan.id,
          startDate: b.start,
          endDate: b.end,
          amountInr: b.amount,
          status: b.status,
          source: "import",
          payments: {
            create: {
              amountInr: b.amount,
              method: "cash",
              status: "paid",
              paidAt: b.start,
            },
          },
        },
      });
      imported++;
    } catch (e) {
      skipped++;
      errors.push(`Row ${row.rowNumber} (${row.name}): failed to import`);
      console.error("Import row failed", e);
    }
  }

  return NextResponse.json({ imported, skipped, errors });
}
