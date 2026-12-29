# Contracts Overview

Internal dashboard for three Oracle license contracts. It saves uploaded Excel files in Supabase and shows them as a report, in English or Arabic. The built-in data is made up.

## Run it

```
npm install
npm run dev
```

Before the first run, copy `.env.example` to `.env.local` and add the Supabase address and secret key. The key is only used on the server. Never share it.

There is no sign in, so the app only opens on the computer it runs on.

Then open http://localhost:3000.

Without the secret key, the app can only show the three made-up `SAMPLE-` contracts. It reads them with `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, which has access to those rows only.

## Excel layout

The first sheet needs one row per contract and these headings: Contract Number, Contract Title, Controlling Unit, Start Date, Expiry Date, and one column per month (such as `Jan 2026`). A blank month keeps the amount already saved; type 0 to change it to zero. The Upload Excel page has an example file.

Uploads update contracts with the same number and add new ones. Nothing is deleted. Everyone who opens the app sees the same contracts; settings stay in each browser.

## Hijri dates

Hijri dates come from the Aladhan API (`api.aladhan.com`, Kuwait, method 9). Only the contract start and expiry dates are sent. The server needs internet access; without it the page says the Hijri date is not available.

## Checks

```
npm run typecheck
npm run lint
npm run build
```
