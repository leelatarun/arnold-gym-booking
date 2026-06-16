import * as XLSX from "xlsx";

export type RawRow = {
  rowNumber: number;
  name: string;
  phone: string;
  planText?: string;
  startDate?: Date;
  endDate?: Date;
  amount?: number;
  email?: string;
  issues: string[];
};

const HEADER_ALIASES: Record<keyof Omit<RawRow, "rowNumber" | "issues">, string[]> = {
  name: ["name", "fullname", "membername", "member", "customer"],
  phone: ["phone", "mobile", "contact", "number", "phoneno", "mobileno", "cell"],
  planText: ["plan", "package", "membership", "scheme", "type"],
  startDate: ["start", "startdate", "join", "joindate", "joiningdate", "from", "doj"],
  endDate: ["end", "enddate", "expiry", "expirydate", "validtill", "to", "due", "duedate"],
  amount: ["amount", "fees", "fee", "paid", "price", "amt"],
  email: ["email", "mail", "emailid"],
};

function normalize(h: string): string {
  return String(h).toLowerCase().replace(/[^a-z0-9]/g, "");
}

/** Build a header -> field map from the sheet's first row. */
function mapHeaders(headers: string[]): Record<string, keyof RawRow> {
  const map: Record<string, keyof RawRow> = {};
  for (const header of headers) {
    const norm = normalize(header);
    for (const [field, aliases] of Object.entries(HEADER_ALIASES)) {
      if (aliases.includes(norm)) {
        map[header] = field as keyof RawRow;
        break;
      }
    }
  }
  return map;
}

function toDate(value: unknown): Date | undefined {
  if (value instanceof Date && !isNaN(value.getTime())) return value;
  if (typeof value === "number") {
    // Excel serial date fallback
    const d = XLSX.SSF ? new Date(Math.round((value - 25569) * 86400 * 1000)) : undefined;
    return d && !isNaN(d.getTime()) ? d : undefined;
  }
  if (typeof value === "string" && value.trim()) {
    const d = new Date(value);
    return isNaN(d.getTime()) ? undefined : d;
  }
  return undefined;
}

function toAmount(value: unknown): number | undefined {
  if (typeof value === "number") return Math.round(value);
  if (typeof value === "string") {
    const n = Number(value.replace(/[^\d.]/g, ""));
    return isNaN(n) ? undefined : Math.round(n);
  }
  return undefined;
}

function cleanPhone(value: unknown): string {
  return String(value ?? "").replace(/\D/g, "").slice(-10);
}

export type ParseResult = {
  rows: RawRow[];
  detectedColumns: string[];
  totalRows: number;
};

/** Parse the first worksheet of an uploaded Excel/CSV file into normalized rows. */
export function parseWorkbook(buffer: Buffer): ParseResult {
  const wb = XLSX.read(buffer, { type: "buffer", cellDates: true });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
  });

  if (json.length === 0) {
    return { rows: [], detectedColumns: [], totalRows: 0 };
  }

  const headers = Object.keys(json[0]);
  const headerMap = mapHeaders(headers);
  const detectedColumns = Object.values(headerMap) as string[];

  const rows: RawRow[] = json.map((record, i) => {
    const row: RawRow = { rowNumber: i + 2, name: "", phone: "", issues: [] };

    for (const [header, field] of Object.entries(headerMap)) {
      const value = record[header];
      switch (field) {
        case "name":
          row.name = String(value ?? "").trim();
          break;
        case "phone":
          row.phone = cleanPhone(value);
          break;
        case "planText":
          row.planText = String(value ?? "").trim() || undefined;
          break;
        case "email":
          row.email = String(value ?? "").trim() || undefined;
          break;
        case "startDate":
          row.startDate = toDate(value);
          break;
        case "endDate":
          row.endDate = toDate(value);
          break;
        case "amount":
          row.amount = toAmount(value);
          break;
      }
    }

    if (!row.name) row.issues.push("Missing name");
    if (row.phone.length !== 10) row.issues.push("Invalid/missing phone");

    return row;
  });

  return { rows, detectedColumns, totalRows: json.length };
}
