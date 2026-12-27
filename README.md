# holiday-lk-data

Sri Lankan public, bank, mercantile and Poya holidays in English, Sinhala and Tamil. Every entry names the Gazette or Labour Department notice it comes from.

**Status:** public and bank holidays for 2026 and 2027 are entered. A second person has checked 2027, but not 2026.

Known gaps:

- Mercantile holidays are missing until we have the official Labour Department list.

## Commands

```sh
pnpm install
pnpm check   # validate data/*.json
pnpm test
pnpm build   # write dist/
```

`pnpm build` creates the `@holiday-lk/data` package and `dist/v1/holidays.json`, a plain JSON file for any language.

## Online file

Every change on `main` is published at <https://bdhamithkumara.github.io/holiday-lk-data/v1/holidays.json>. The apps ignore years listed in its `uncheckedYears`, so a correction reaches users only after the second check.

## Release rule

Publishing the npm package is blocked until a second person has checked the current year and any later years. See [CONTRIBUTING.md](CONTRIBUTING.md) to add or correct a date.

The apps that use this data are in the [holiday-lk](https://github.com/bdhamithkumara/holiday-lk) repository.
