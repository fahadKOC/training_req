# Contracts Overview

Internal dashboard for three Oracle license contracts. It reads one Excel file and shows it as a report, in English or Arabic. The built-in data is made up.

## Run it

```
npm install
npm run dev
```

Then open http://localhost:3000.

## Logo

Save the official logo as `public/koc-logo.svg` (or `.png` / `.webp`). It replaces the text name in the header. Build again if you use `npm start`.

## Excel layout

The first sheet needs one row per contract and these headings: Contract Number, Contract Title, Controlling Unit, Start Date, Expiry Date, and one column per month (such as `Jan 2026`). Optional: Contract Title (Arabic), Controlling Unit (Arabic). The Upload Excel page has an example file.

Uploaded data stays in the browser it was uploaded in. It is not sent to a server or shared with other users.

## Checks

```
npm run typecheck
npm run lint
npm run build
```
