# Adding or correcting a holiday

1. Open the official Gazette, ministry circular or Labour Department notice. Do not copy dates from news sites or other calendars.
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

## Special holidays

Use `special` for a one-off holiday announced at short notice, for example for a storm:

```json
"categories": { "public": "circular-30-2098" },
"special": { "reason": "Severe weather", "appliesTo": "Government offices" }
```

- Add it only after an official Gazette or circular is published. For a circular, use the source type `circular`.
- List only the categories the notice names. A holiday for government offices is not a bank or mercantile holiday.
- Do not add school closures or special leave for individuals.

## Rules

- Two holidays on the same date are two entries.
- If a holiday falls on different dates for different categories, use one entry per date.
- When a notice changes a holiday, keep the entry and add to `amendments`. Use `added`, `moved` (with `previousDate`) or `cancelled`. For a cancelled holiday, also set `status` to `cancelled`.
