# Static prototype deployment

This is a non-cash static site. It has no account system, database, backend, or secret configuration.

## Preflight

Run from this directory:

```bat
python -m unittest discover -s tests -v
python -m http.server 8037 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8037` and complete one typing round.

## Safe hosting scope

A static host may publish only these files:

- `index.html`
- `styles.css`
- `app.js`
- `README.md` (optional documentation)

Do not add payout copy, an earnings promise, payment links, a token contract, wallet connection, or a leaderboard claim without a reviewed backend and the reward gates in `PLAN.md`.

## Public page requirements

Before public deployment, retain visible language that prototype points:

- are not cash;
- cannot be redeemed or transferred;
- have no monetary value; and
- are not a promise of earnings.

Add a public privacy contact before collecting feedback, analytics, emails, or accounts. Do not add third-party analytics without updating the privacy notice.

## Deployment choices

- GitHub Pages: repository-based static hosting.
- Cloudflare Pages: static project connected to a repository or direct upload.
- Netlify: direct static deployment or repository connection.
- Vercel: static project deployment.

No host was selected and no deployment has occurred. Publishing is an external action and needs the account owner and exact target URL.

## Post-deploy checks

1. Visit the final HTTPS URL in an incognito/private window.
2. Confirm browser console has no loading errors.
3. Start and complete a round.
4. Refresh and confirm local balance remains on the same browser.
5. Confirm the non-cash disclosure is visible before gameplay.
6. Capture the final URL and version/commit used for release records.
