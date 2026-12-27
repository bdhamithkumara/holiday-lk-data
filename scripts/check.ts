import { fileURLToPath } from "node:url";
import { loadYears } from "./lib.ts";

const release = process.argv.includes("--release");
const { files, errors } = loadYears(fileURLToPath(new URL("../data", import.meta.url)), release);

for (const error of errors) console.error(`error: ${error}`);
for (const file of files.filter((f) => f.review.checkedBy === null)) {
  console.warn(`warning: ${file.year} has not been checked by a second person`);
}
if (errors.length > 0) process.exitCode = 1;
else console.log(`Checked ${files.length} year file(s), no errors.`);
