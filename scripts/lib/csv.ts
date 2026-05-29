import fs from "node:fs";
import Papa from "papaparse";

export function readCsv<T = Record<string, string>>(absPath: string): T[] {
  let text = fs.readFileSync(absPath, "utf8");
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1); // strip BOM
  const parsed = Papa.parse<T>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });
  return (parsed.data ?? []).filter(Boolean);
}

export function toBool(v: unknown): boolean {
  if (typeof v === "boolean") return v;
  if (v == null) return false;
  return String(v).trim().toLowerCase() === "true";
}

export function toNum(v: unknown): number | null {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export function writeJson(absPath: string, data: unknown) {
  fs.mkdirSync(absPath.replace(/\/[^/]+$/, ""), { recursive: true });
  fs.writeFileSync(absPath, JSON.stringify(data, null, 2));
  // eslint-disable-next-line no-console
  console.log(`✓ wrote ${absPath}`);
}
