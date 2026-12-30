# Contracts Overview

Internal dashboard for three Oracle license contracts. It saves uploaded Excel files in Supabase and shows them as a report, in English or Arabic. The built-in data is made up.

## Run it

```
npm install
npm run dev
```

Before the first run, copy `.env.example` to `.env.local` and add the Supabase address, publishable key and secret key. The secret key is only used on the server. Never share it.

`npm run dev` only opens on your computer. The `main` branch is also published on the internet by Vercel, which needs the same three values in its environment variables.

Then open http://localhost:3000.

## Sign in

Every screen needs sign in with an email and password. Without the publishable key nobody can sign in, and without the secret key nobody can sign up.

- Supabase Auth keeps the email and the scrambled password. The `profiles` table keeps the name and role, and each user can read only their own row.
- Public sign up is off in Supabase. The app's server creates the accounts, so people can only join through the sign up page. Emails are not confirmed.
- Only accounts whose role is `admin` or `user` can enter. New accounts have no role: they wait until an admin gives them one on the Users page.
- A `user` can view and export. An `admin` can also upload files and change roles on the Users page. To make the first admin, set `role` to `admin` in the `profiles` table in Supabase.
- Contract notes are not shown in the app. The old ones are still in the `contracts` table.
- Deleting an account removes the user and their profile. Contracts stay.
- Profile photos are in the private `profile-photos` bucket. The browser makes them small first. The app shows a photo only to its owner and to admins.
- An admin can block someone on the Users page and unblock them later. The account and role are kept.
- There is no "forgot password" page. An admin can set a new password for someone else on the Users page.
- The database change is recorded in `supabase/migrations`.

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
