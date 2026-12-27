import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { combine, loadYears, validateYear, type YearFile } from "../scripts/lib.ts";

// Invented holidays and sources. Never copy these into data/.
function sample(year = 2099): YearFile {
  const holiday = (id: string, date: string) => ({
    id: `${year}-${id}`,
    date: `${year}-${date}`,
    names: { en: "Test Day", si: "පරීක්ෂණ දිනය", ta: "சோதனை தினம்" },
    poya: false,
    categories: { public: "gazette-test", mercantile: "labour-test" },
    status: "active" as const,
  });
  return {
    year,
    review: { enteredBy: "first", checkedBy: "second" },
    sources: [
      { id: "gazette-test", type: "gazette", number: "9999/01", issued: "2098-05-01", title: "Test", url: "https://example.com/a" },
      { id: "labour-test", type: "labour-department", issued: "2098-05-02", title: "Test", url: "https://example.com/b" },
    ],
    holidays: [holiday("one", "01-10"), holiday("two", "01-10"), holiday("three", "03-05")],
  };
}

function rejects(change: (file: any) => void, message: RegExp, release = false) {
  const file = sample();
  change(file);
  assert.match(validateYear(file, 2099, release).join("\n"), message);
}

test("accepts a valid year, including two holidays on one date", () => {
  assert.deepEqual(validateYear(sample(), 2099, true), []);
});

test("rejects bad dates", () => {
  rejects((f) => (f.holidays[2].date = "2099-02-30"), /not a real date/);
  rejects((f) => (f.holidays[2].date = "2098-03-05"), /not in 2099/);
  rejects((f) => f.holidays.reverse(), /date order/);
});

test("requires a source for every category", () => {
  rejects((f) => (f.holidays[0].categories.bank = "missing"), /"missing" is not listed/);
  rejects((f) => (f.holidays[0].categories = {}), /categories/);
  rejects((f) => delete f.sources[0].number, /number/);
});

test("catches Sinhala and Tamil names that are missing or swapped", () => {
  rejects((f) => (f.holidays[0].names.si = f.holidays[0].names.ta), /names\/si/);
  rejects((f) => (f.holidays[0].names.ta = "Test Day"), /names\/ta/);
});

test("requires a different second person before release", () => {
  rejects((f) => (f.review.checkedBy = "First "), /different person/);
  rejects((f) => (f.review.checkedBy = null), /second person must check/, true);
  const unchecked = sample();
  unchecked.review.checkedBy = null;
  assert.deepEqual(validateYear(unchecked, 2099), []);
});

test("keeps amendments consistent with status", () => {
  rejects((f) => (f.holidays[0].status = "cancelled"), /disagree/);
  rejects((f) => (f.holidays[0].amendments = [{ source: "gazette-test", action: "cancelled" }]), /disagree/);
  rejects((f) => (f.holidays[0].amendments = [{ source: "gazette-test", action: "moved" }]), /previousDate/);
});

test("a move must change the date, but may later be reversed", () => {
  const move = (previousDate: string) => ({ source: "gazette-test", action: "moved" as const, previousDate });
  rejects((f) => (f.holidays[0].amendments = [move("2099-01-10")]), /moved from 2099-01-10 to the same date/);
  rejects((f) => (f.holidays[0].amendments = [move("2099-01-09"), move("2099-01-09")]), /to the same date/);
  const reversed = sample();
  reversed.holidays[0]!.amendments = [move("2099-01-10"), move("2099-01-11")];
  assert.deepEqual(validateYear(reversed, 2099), []);
});

test("a special holiday can use a circular, but must say why and for whom", () => {
  const withCircular = (f: any) => {
    f.sources.push({ id: "circular-test", type: "circular", number: "30/2098", issued: "2098-11-27", title: "Test", url: "https://example.com/c" });
    f.holidays[0].categories = { public: "circular-test" };
  };
  const special = sample();
  withCircular(special);
  special.holidays[0]!.special = { reason: "Storm", appliesTo: "Government offices" };
  assert.deepEqual(validateYear(special, 2099), []);
  assert.deepEqual(combine([special]).holidays[0]?.special, { reason: "Storm", appliesTo: "Government offices" });
  rejects(withCircular, /must have "special"/);
  rejects((f) => (f.holidays[0].special = { reason: "Storm" }), /appliesTo/);
  rejects((f) => { withCircular(f); delete f.sources[2].number; }, /number/);
});

test("rejects duplicate ids and a wrong file name", () => {
  rejects((f) => (f.holidays[1].id = f.holidays[0].id), /used twice/);
  assert.match(validateYear(sample(), 2098).join(), /named 2098\.json/);
});

test("combine separates cancelled holidays from active ones", () => {
  const file = sample();
  Object.assign(file.holidays[0]!, { status: "cancelled", amendments: [{ source: "gazette-test", action: "cancelled" }] });
  assert.deepEqual(validateYear(file, 2099), []);
  const data = combine([file]);
  assert.equal(data.holidays.length, 2);
  assert.equal(data.cancelledHolidays.length, 1);
});

test("combine lists the years nobody has checked", () => {
  const unchecked = sample(2100);
  unchecked.review.checkedBy = null;
  assert.deepEqual(combine([sample(2099), unchecked]).uncheckedYears, [2100]);
});

test("loadYears reports problems across files and refuses an empty release", () => {
  const dir = mkdtempSync(join(tmpdir(), "holiday-lk-"));
  try {
    assert.deepEqual(loadYears(dir).errors, []);
    assert.match(loadYears(dir, true).errors.join(), /no holiday data/);
    writeFileSync(join(dir, "2099.json"), JSON.stringify(sample(2099)));
    writeFileSync(join(dir, "2100.json"), JSON.stringify(sample(2100)));
    assert.deepEqual(loadYears(dir, true).errors, []);
    const past = sample(2000);
    past.review.checkedBy = null;
    writeFileSync(join(dir, "2000.json"), JSON.stringify(past));
    assert.deepEqual(loadYears(dir, true).errors, []);
    const future = sample(2100);
    future.review.checkedBy = null;
    writeFileSync(join(dir, "2100.json"), JSON.stringify(future));
    assert.match(loadYears(dir, true).errors.join(), /2100\.json: .*second person/);
    const clash = sample(2100);
    clash.sources[0]!.number = "9999/02";
    clash.holidays[0]!.id = "2099-one";
    writeFileSync(join(dir, "2100.json"), JSON.stringify(clash));
    writeFileSync(join(dir, "notes.json"), "{}");
    writeFileSync(join(dir, "2098.json"), "{ broken");
    const text = loadYears(dir).errors.join("\n");
    for (const expected of [/different details/, /already used by another year/, /must be a year/, /not valid JSON/]) {
      assert.match(text, expected);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
