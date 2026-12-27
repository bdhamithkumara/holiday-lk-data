import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { combine, loadYears } from "./lib.ts";

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

const { files, errors } = loadYears(path("../data"));
if (errors.length > 0) {
  for (const error of errors) console.error(`error: ${error}`);
  process.exit(1);
}

const data = combine(files);
const moduleText = Object.entries(data)
  .map(([name, value]) => `export const ${name} = ${JSON.stringify(value, null, 2)};\n`)
  .join("\n");

rmSync(path("../dist"), { recursive: true, force: true });
mkdirSync(path("../dist/v1"), { recursive: true });
writeFileSync(path("../dist/index.js"), moduleText);
copyFileSync(path("../src/index.d.ts"), path("../dist/index.d.ts"));
writeFileSync(path("../dist/v1/holidays.json"), `${JSON.stringify(data, null, 2)}\n`);
console.log(`Built ${data.holidays.length} active holiday(s) for ${data.years.length} year(s).`);
