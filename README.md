# Contracts Overview

Internal dashboard for three Oracle license contracts. It reads one Excel file and shows it as a report, in English or Arabic. The built-in data is made up.

## Run it

```
npm install
npm run dev
```

Then open http://localhost:3000.

## Excel layout

The first sheet needs one row per contract and these headings: Contract Number, Contract Title, Controlling Unit, Start Date, Expiry Date, and one column per month (such as `Jan 2026`). Optional: Contract Title (Arabic), Controlling Unit (Arabic). The Upload Excel page has an example file.

Uploaded data stays in the browser it was uploaded in. It is not shared with other users.

## Hijri dates

Hijri dates come from the Aladhan API (`api.aladhan.com`, Kuwait, method 9). Only the contract start and expiry dates are sent. The server needs internet access; without it the page says the Hijri date is not available.

## Checks

```
npm run typecheck
npm run lint
npm run build
```
