# Adding or correcting a holiday

1. Open the official Gazette or Labour Department notice. Do not copy dates from news sites or other calendars.
2. Edit `data/<year>.json`. Add the notice under `sources`, then point each category to its id.
3. Put your name in `review.enteredBy` and set `review.checkedBy` to `null`.
4. Run `pnpm check` and open a pull request.
5. A second person compares every entry with the notice, then adds their name to `review.checkedBy`.

## Format

```json
{
  "$schema": "../schema/year.schema.json",
  "year": 2099,
  "review": { "enteredBy": "name", "checkedBy": null },
  "sources": [
    {
      "id": "gazette-9999-01",
      "type": "gazette",
      "number": "9999/01",
      "issued": "2098-05-01",
      "title": "Title of the notice",
      "url": "https://example.com/notice.pdf"
    }
  ],
  "holidays": [
    {
      "id": "2099-example-day",
      "date": "2099-01-10",
      "names": { "en": "Example Day", "si": "උදාහරණ දිනය", "ta": "எடுத்துக்காட்டு தினம்" },
      "poya": false,
      "categories": { "public": "gazette-9999-01", "bank": "gazette-9999-01" },
      "status": "active"
    }
  ]
}
```

## Rules

- Two holidays on the same date are two entries.
- If a holiday falls on different dates for different categories, use one entry per date.
- When a notice changes a holiday, keep the entry and add to `amendments`. Use `added`, `moved` (with `previousDate`) or `cancelled`. For a cancelled holiday, also set `status` to `cancelled`.
