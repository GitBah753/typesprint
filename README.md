# TypeSprint MVP

A zero-dependency, browser-only type-to-earn prototype. It has **no server-side scoring, identity, fraud controls, payments, or payout mechanism**. “Prototype points” are non-cash local counters only.

## File architecture

```text
index.html                 # Accessible game structure and user-facing product boundaries
styles.css                 # Responsive visual system; no framework/assets
app.js                     # Round lifecycle, scoring, persistence, local bot-resistance baseline
tests/test_acceptance.py   # Standard-library static/server acceptance checks
README.md                  # Run instructions, scoring, acceptance tests, MVP constraints
```

## Run on Windows — Python only

From the project directory:

```bat
python -m http.server 8000
```

Open `http://127.0.0.1:8000` in a modern browser. Do not open the HTML file directly if you want production-like static serving.

## Scoring contract

- A round runs for **30 seconds**. It can finish early only when the full prompt is exactly typed.
- WPM = `floor((typed characters / 5) / elapsed minutes)`.
- Accuracy = correctly positioned typed characters ÷ typed characters, from 0–100%.
- Points = `floor(WPM × accuracy as a decimal)`, capped at **50** per round.
- A browser-local calendar day permits **5 completed rounds**. No local browser data leaves the device.

## Client-side anti-bot-friendly baseline

The MVP uses only soft, explainable friction: randomized prompt choice via Web Crypto; one focused editable input; paste prevention; visibility-loss ending; trusted-event checks; and length/input-rate sanity checks. These are UX signals, **not security controls**—a user can modify client code and local storage. Real rewards would require explicit terms, server-authoritative event validation, abuse review, rate limiting, identity/eligibility controls, privacy work, and a compliant payout provider.

## Exact acceptance tests

Run:

```bat
python -m unittest discover -s tests -v
```

The suite verifies:

1. Python’s built-in static server returns `index.html`, `styles.css`, and `app.js` with expected content.
2. The page exposes round controls, timer, daily counter, results area, reset control, and unambiguous non-cash/no-payout copy.
3. The game source declares the 30-second round, 5-round daily cap, 50-point cap, WPM/accuracy/points functions, local persistence, randomized prompts, and baseline anti-bot hooks.
4. The runtime has no external script/style dependency and no package manifest.

### Manual browser acceptance checklist

1. Start a round; the input receives focus and countdown ticks from 00:30.
2. Type a prompt exactly; result appears with WPM, accuracy, points, and the dashboard updates.
3. Refresh; points, best WPM, and daily count persist.
4. Complete five rounds; start is disabled with a daily-limit message.
5. During a round, try paste or switch tabs; the round ends as invalid with zero points.
6. Click reset; confirm data clears and a fresh five-round allowance returns.
