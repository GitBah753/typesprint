# TypeSprint product and launch plan

Status: original local MVP built and verified on 2026-11-27. Public launch and monetary rewards are not authorized or configured.

## Product decision

TypeSprint is an original typing-practice game. It is not a clone of TypingBears, Web3Captcha, its branding, token, visual assets, copy, or code.

Research basis:
- PlayToEarn describes TypingBears as a BSC typing-speed game that planned $TYPN rewards and is now marked “Cancelled”.
- DappFinder also described it as a BSC/Web3Captcha type-to-earn game.
- No reliable public post-mortem establishes why it was cancelled. Any explanation based on token economics, fraud, regulation, or retention is an assumption.

Sources:
- https://playtoearn.com/blockchaingame/typingbears
- https://dappfinder.com/games/typingbears

## MVP promise

Players complete 30-second typing rounds and earn local-only prototype points. These points have no cash, redemption, transfer, token, marketplace, wallet, or payout value.

The MVP avoids an unsustainable “type a sentence, receive liquid money” promise. The immediate value is skills practice: speed, accuracy, and an improvement score.

## Current game loop

1. Player starts a 30-second round.
2. The browser selects one practice prompt.
3. Player types the prompt exactly.
4. The game calculates WPM, positional accuracy, and up to 50 prototype points.
5. The browser stores the score, best WPM, and daily usage locally.
6. A browser-local cap permits five completed rounds per calendar day.

## Product boundaries

Already implemented:
- Original TypeSprint identity and UI.
- No account, wallet, payment, or external tracking.
- Non-cash prototype-point disclosure in the visible interface.
- Browser-local score persistence.
- Soft client-side friction: no paste, focus-loss invalidation, trusted event checks, randomized prompts, and input-rate sanity checks.

Not implemented and explicitly not promised:
- Cash, crypto, gift cards, payouts, redemption, or prize draws.
- Player accounts or a backend.
- Server-authoritative scoring or a secure leaderboard.
- Identity, age, country, sanctions, tax, fraud, or payment handling.
- Any claim that client-side checks stop cheating.

## Reward roadmap: required gates

Do not enable monetary rewards because a score exists. Progress only in this order:

1. Validate retention without a cash incentive: observe voluntary returning players and completed rounds.
2. Build a server-authoritative game service: session prompts, signed timing events, scoring, rate limits, audit logs, and an abuse-review queue.
3. Publish privacy policy, terms, game rules, eligibility criteria, and an appeal path.
4. Obtain qualified legal review for the launch jurisdictions. Prize promotions, payment work, tax reporting, age rules, and consumer protection differ by location.
5. Fund a fixed sponsor-paid prize pool. Do not fund rewards through a token price, player deposits, or “guaranteed earnings” claims.
6. Add a compliant payout provider and manual review before releasing rewards.
7. Launch a limited, no-purchase-necessary test with clear geographic and age exclusions.

## Anti-abuse design for a real-reward version

Client-side checks in this repository are only user-experience signals. A real reward system needs:
- Server-generated prompts bound to a single short-lived session.
- Server timing based on received typed events, not browser-reported score alone.
- Input cadence and correction-pattern risk scoring, with no automatic denial based only on one weak signal.
- Per-account, per-device, and network-aware rate limits.
- Delayed leaderboard/prize settlement while suspicious runs are reviewed.
- Explainable disqualification notices and a human appeal channel.
- Minimal data collection, retention limits, and strict access controls.

## Launch paths

Path A — static prototype (recommended now): host this repository as a plain static site. It can show TypeSprint safely because its points are non-cash.

Path B — closed skills beta: add optional feedback collection with a privacy notice; still no payouts.

Path C — reward pilot: only after every reward gate above is complete. This is a product/legal/operations project, not a frontend toggle.

## Acceptance criteria for this artifact

- `python -m unittest discover -s tests -v` passes.
- `python -m http.server 8037 --bind 127.0.0.1` serves the site.
- A user can start a round, type a prompt, and see WPM, accuracy, points, and an updated local balance.
- Refresh retains local data.
- The visible page explains that the prototype points are not money and cannot be redeemed.

## External-launch decision required

Publishing requires a specific host account and destination. It has not been performed. Before publishing, choose one: GitHub Pages, Cloudflare Pages, Netlify, Vercel, or another host you control. A public launch also needs the public URL, owner, privacy contact, and an approval to publish the exact build.
