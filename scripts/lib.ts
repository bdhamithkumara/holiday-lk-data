import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Ajv2020 } from "ajv/dist/2020.js";
import type { Holiday, HolidayData, Source } from "../src/index.d.ts";

export interface YearFile {
  year: number;
  review: { enteredBy: string; checkedBy: string | null };
  sources: Source[];
  holidays: Holiday[];
}

export interface LoadResult {
  files: YearFile[];
  errors: string[];
}

const schema = JSON.parse(readFileSync(new URL("../schema/year.schema.json", import.meta.url), "utf8"));
const matchesSchema = new Ajv2020({ allErrors: true, strictRequired: false }).compile<YearFile>(schema);

function isRealDate(date: string): boolean {
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

/** Returns every problem in one year file. An empty list means it is valid. */
export function validateYear(value: unknown, expectedYear: number, release = false): string[] {
  if (!matchesSchema(value)) {
    return (matchesSchema.errors ?? []).map((e) => `${e.instancePath || "/"} ${e.message}`);
  }

  const errors: string[] = [];
  const { year, review, sources, holidays } = value;
  if (year !== expectedYear) errors.push(`year is ${year}, but the file is named ${expectedYear}.json`);

  if (review.checkedBy !== null && review.checkedBy.trim().toLowerCase() === review.enteredBy.trim().toLowerCase()) {
    errors.push("review.checkedBy must be a different person from review.enteredBy");
  }
  if (release && review.checkedBy === null) errors.push("review.checkedBy is empty: a second person must check this year");

  const sourceIds = new Set<string>();
  const circulars = new Set(sources.filter((s) => s.type === "circular").map((s) => s.id));
  for (const source of sources) {
    if (sourceIds.has(source.id)) errors.push(`source id "${source.id}" is used twice`);
    sourceIds.add(source.id);
    if (!isRealDate(source.issued)) errors.push(`source ${source.id}: ${source.issued} is not a real date`);
  }

  const holidayIds = new Set<string>();
  let previousDate = "";
  for (const { id, date, categories, status, special, amendments = [] } of holidays) {
    if (holidayIds.has(id)) errors.push(`holiday id "${id}" is used twice`);
    holidayIds.add(id);
    if (!isRealDate(date)) errors.push(`${id}: ${date} is not a real date`);
    if (!date.startsWith(`${year}-`)) errors.push(`${id}: ${date} is not in ${year}`);
    if (date < previousDate) errors.push(`${id}: holidays must be in date order`);
    previousDate = date;

    for (const ref of [...Object.values(categories), ...amendments.map((a) => a.source)]) {
      if (!sourceIds.has(ref)) errors.push(`${id}: source "${ref}" is not listed in sources`);
    }
    if (!special && Object.values(categories).some((ref) => circulars.has(ref))) {
      errors.push(`${id}: a holiday declared by a circular must have "special" with its reason and who it covers`);
    }
    const moves = amendments.filter((a) => a.action === "moved");
    for (const { previousDate: before } of amendments) {
      if (before !== undefined && !isRealDate(before)) errors.push(`${id}: ${before} is not a real date`);
    }
    // Each move ends where the next one starts. The last one ends at the current date.
    for (const [i, { previousDate: before }] of moves.entries()) {
      if (before === (moves[i + 1]?.previousDate ?? date)) errors.push(`${id}: moved from ${before} to the same date`);
    }
    if ((status === "cancelled") !== (amendments.at(-1)?.action === "cancelled")) {
      errors.push(`${id}: status and the last amendment disagree about whether it is cancelled`);
    }
  }
  return errors;
}

/** With release, the current and later years must be checked. Past years no longer block a release. */
export function loadYears(dataDir: string, release = false): LoadResult {
  const files: YearFile[] = [];
  const errors: string[] = [];
  const holidayIds = new Set<string>();
  const sourcesById = new Map<string, string>();

  for (const name of readdirSync(dataDir).filter((n) => n.endsWith(".json")).sort()) {
    if (!/^\d{4}\.json$/.test(name)) {
      errors.push(`${name}: file name must be a year, for example 2027.json`);
      continue;
    }
    let value: unknown;
    try {
      value = JSON.parse(readFileSync(join(dataDir, name), "utf8"));
    } catch (error) {
      errors.push(`${name}: not valid JSON (${(error as Error).message})`);
      continue;
    }
    const year = Number(name.slice(0, 4));
    const problems = validateYear(value, year, release && year >= new Date().getFullYear());
    errors.push(...problems.map((p) => `${name}: ${p}`));
    if (problems.length > 0) continue;

    const file = value as YearFile;
    for (const { id } of file.holidays) {
      if (holidayIds.has(id)) errors.push(`${name}: holiday id "${id}" is already used by another year`);
      holidayIds.add(id);
    }
    for (const source of file.sources) {
      const text = JSON.stringify(source, Object.keys(source).sort());
      if ((sourcesById.get(source.id) ?? text) !== text) {
        errors.push(`${name}: source "${source.id}" has different details in another year`);
      }
      sourcesById.set(source.id, text);
    }
    files.push(file);
  }

  if (release && files.length === 0 && errors.length === 0) errors.push("there is no holiday data to release");
  return { files, errors };
}

export function combine(files: YearFile[]): HolidayData {
  const all = files.flatMap((f) => f.holidays);
  const sources = new Map(files.flatMap((f) => f.sources).map((s) => [s.id, s]));
  return {
    schemaVersion: 1,
    years: files.map((f) => f.year),
    uncheckedYears: files.filter((f) => f.review.checkedBy === null).map((f) => f.year),
    sources: [...sources.values()],
    holidays: all.filter((h) => h.status === "active"),
    cancelledHolidays: all.filter((h) => h.status === "cancelled"),
  };
}
