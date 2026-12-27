export type Category = "public" | "bank" | "mercantile";

export interface Names {
  en: string;
  si: string;
  ta: string;
}

export interface Source {
  id: string;
  type: "gazette" | "circular" | "labour-department";
  /** Notice number, for example "2438/22". Always present for a gazette or circular. */
  number?: string;
  issued: string;
  title: string;
  url: string;
}

export interface Amendment {
  /** Id of the source that made the change. */
  source: string;
  action: "added" | "moved" | "cancelled";
  /** The date before the change. Always present for "moved". */
  previousDate?: string;
  note?: string;
}

/** A one-off holiday announced at short notice, for example for a storm. */
export interface Special {
  reason: string;
  /** Exactly who the notice covers, for example "Government offices". */
  appliesTo: string;
}

export interface Holiday {
  id: string;
  /** Calendar date in Sri Lanka, YYYY-MM-DD. */
  date: string;
  names: Names;
  poya: boolean;
  /** Who gets the day off, and the id of the source that says so. */
  categories: Partial<Record<Category, string>>;
  status: "active" | "cancelled";
  /** Missing for normal yearly holidays. */
  special?: Special;
  amendments?: Amendment[];
}

export interface HolidayData {
  schemaVersion: 1;
  /** Years with data. A year missing here is unknown, not free of holidays. */
  years: number[];
  /** Years that a second person has not checked yet. Do not release apps with these. */
  uncheckedYears: number[];
  sources: Source[];
  holidays: Holiday[];
  cancelledHolidays: Holiday[];
}

export declare const schemaVersion: 1;
export declare const years: readonly number[];
export declare const uncheckedYears: readonly number[];
export declare const sources: readonly Source[];
/** Active holidays only, sorted by date. */
export declare const holidays: readonly Holiday[];
export declare const cancelledHolidays: readonly Holiday[];
