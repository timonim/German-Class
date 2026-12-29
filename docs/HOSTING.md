# The hosted site

The course is static files. The hosted version adds optional accounts: sign in with a code by email, and progress follows you to every device. It runs on Cloudflare.

| Part | Where |
|---|---|
| Build: picks the public files, adds the hosted-only parts, sets the domain | `tools/build.mjs` → `dist/` |
| API | `server/worker.js` |
| Database tables | `server/migrations/` (add a new numbered file; never edit one that has run) |
| Security headers, 404 page, `/` rule | `server/public/` |
| Account page and sync | `assets/account.js`, `assets/account-merge.js` |
| Cloudflare settings | `wrangler.jsonc` |
| Tests | `tests/`, run on every push by `.github/workflows/check.yml` |

Hosted-only parts of a page are written as `<!--hosted ... -->`, so the GitHub Pages version ignores them.

## Work on it

```sh
npm install
npm run dev        # http://localhost:8766, with a local database
npm test
```

`npm run dev` sends no email. The code appears in its terminal output. It needs a `.dev.vars` file with `AUTH_SECRET=` and any long random text. After changing a page or asset, run `node tools/build.mjs --draft` again.

## Put it online the first time

1. Register the domain in Cloudflare. The settings assume `wortbahn.app`. For another one, change `EMAIL_FROM` and `routes` in `wrangler.jsonc` and the default `SITE` in `tools/build.mjs`.
2. Switch the Cloudflare account to Workers Paid (5 dollars a month). The free plan sends email only to addresses you have verified yourself. The paid plan includes 3,000 emails a month, then 0.35 dollars per 1,000. Email Sending is still marked beta.
3. In the dashboard, under Email Sending, add the domain and let it create the DNS records.
4. Fill in the yellow marks in `impressum.html` and `privacy.html`. They hold a home address, so they stay out of the public repository.
5. Accept Cloudflare's data processing addendum and check that `privacy.html` matches the account's settings (database location, log and recovery periods).
6. Then:

```sh
npx wrangler login
npx wrangler d1 create wortbahn --location weur   # put the id it prints into wrangler.jsonc
npx wrangler secret put AUTH_SECRET               # paste the output of: openssl rand -hex 32
# uncomment "routes" in wrangler.jsonc
npm run deploy
```

7. Open `/api/health`, then sign in with a Gmail and an Outlook address and check that the code doesn't land in spam.

After that, `npm run deploy` runs the checks, tests, build, database changes and upload.

## Run it

- **How many people:** `npm run stats`.
- **Logs:** `npx wrangler tail`, or the dashboard. Addresses and codes are never logged.
- **Something broke after a deploy:** `npx wrangler rollback`.
- **Lost or damaged data:** `npx wrangler d1 time-travel restore wortbahn --timestamp=...` goes back up to 30 days on the paid plan. It restores accounts that were deleted since then, so delete those again.
- **"Hourly email limit reached" in the logs:** either Wortbahn got popular or a bot found the form. Raise `EMAILS_PER_HOUR`, or add Cloudflare Turnstile to the form.

## How sync works

- The course reads and writes the browser's storage, as before. The account holds the same key/value pairs as a backup file, plus a revision number.
- `account.js` syncs on opening, on leaving and coming back, and every minute when something changed. It sends the revision it started from. If another device saved first, the server refuses; the page then fetches, merges and tries again.
- `account-merge.js` compares both sides with the last synced copy. If only one side changed something, that side wins. If both did, lists are joined, the higher number stays, and a flashcard keeps the schedule with more reviews. Two different versions of the same written text can't be joined: the device that syncs last wins, and on the first sign-in the account's text wins.
- New saved data needs no server change, as long as its key starts with `sprechen-` and its value is JSON.
- Changes from another device need a reload, because the views keep progress in memory. That happens only on Today and the account page, never during an exercise.
