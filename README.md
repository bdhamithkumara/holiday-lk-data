# holiday-lk-data

Sri Lankan public, bank, mercantile and Poya holidays in English, Sinhala and Tamil. Every entry names the Gazette or Labour Department notice it comes from.

**Status:** public and bank holidays for 2026 and 2027 are entered, but a second person has not checked them yet.

Known gaps:

- Mercantile holidays are missing until we have the official Labour Department list.
- Gazette 2485/14 (April 2026) is reported to move the public holiday for the day after Vesak 2026. It is not applied, because we have not read it yet.

## Commands

```sh
pnpm install
pnpm check   # validate data/*.json
pnpm test
pnpm build   # write dist/
```

`pnpm build` creates the `@holiday-lk/data` package and `dist/v1/holidays.json`, a plain JSON file for any language.

Publishing is blocked until every year has been checked by a second person. See [CONTRIBUTING.md](CONTRIBUTING.md) to add or correct a date.

The apps that use this data are in the [holiday-lk](https://github.com/bdhamithkumara/holiday-lk) repository.
