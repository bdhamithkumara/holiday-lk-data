# holiday-lk-data

Sri Lankan public, bank, mercantile and Poya holidays in English, Sinhala and Tamil. Every entry names the Gazette or Labour Department notice it comes from.

**Status:** there is no holiday data yet. The schema and checks are ready.

## Commands

```sh
pnpm install
pnpm check   # validate data/*.json
pnpm test
pnpm build   # write dist/
```

`pnpm build` creates the `@holiday-lk/data` package and `dist/v1/holidays.json`, a plain JSON file for any language.

Publishing is blocked until every year has been checked by a second person. See [CONTRIBUTING.md](CONTRIBUTING.md) to add or correct a date.

The apps that use this data are in the `holiday-lk` repository.
