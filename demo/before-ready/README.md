# Runtime evidence before “ready for review”

Devin was asked to add a Puppeteer smoke test that opens the README in headless Chrome and checks for an `<h1>`. It opened [PR #22](https://github.com/garnet-labs/ghaw-garnet-reference/pull/22) as a draft, used the Garnet record to explain an unexpected Chrome download, and put the final evidence in the PR description before marking it ready.

| Branch push (UTC) | Garnet’s verdict and what changed |
| --- | --- |
| [`46015e6`](https://github.com/garnet-labs/ghaw-garnet-reference/commit/46015e66c8644bc3833be71ef03648445a2d9189)<br>06:17:54<br>[CI failed](https://github.com/garnet-labs/ghaw-garnet-reference/actions/runs/42173569203) | “Runtime behavior changed · 1 of 1 recorded job changed” · 58&nbsp;s to first record<br>`bash › node › dash › node` → `storage.googleapis[.]com`. Puppeteer 24.37.3 downloaded Chrome during install; the browser then failed to launch: “No usable sandbox.” |
| [`f979055`](https://github.com/garnet-labs/ghaw-garnet-reference/commit/f979055ac05e842164a582f4589802c9385c7119)<br>06:21:07<br>[CI passed](https://github.com/garnet-labs/ghaw-garnet-reference/actions/runs/42173880797) | “Nothing new recorded · 0 of 1 recorded job changed” · 41&nbsp;s to first record<br>The download destination no longer appears. `.puppeteerrc.cjs` sets `skipDownload: true`; the test launches the runner’s Chrome with `channel: "chrome"`. |

**Branch push → first record:** 58&nbsp;s and 41&nbsp;s, using GitHub’s branch-creation/push events and Garnet’s record timestamps (06:18:52 and 06:21:48 UTC on November 6, 2026). **Finalized comment edits:** 06:19:27 and 06:22:00 UTC, respectively. Both verdicts compare `CI / test` with recent `main` runs (nine runs; PR base [`4916bee`](https://github.com/garnet-labs/ghaw-garnet-reference/commit/4916beef41f27247884de07ca96eebc7ad35baca)).

**Why it matters:** The reviewer gets a CI trace explaining why the implementation changed, right in the PR.

[Reproduce it](REPRODUCE.md) · [Copy the prompt](PROMPT.md) · [First CI profile](https://app.garnet.ai/public/runs/42173569203?profile=01a1af82-95b9-7a9d-bb73-45fe4dd8b462) · [Final CI profile](https://app.garnet.ai/public/runs/42173880797?profile=01a1af85-5e04-7e06-8c1d-be1dc232e238)

**See the evidence:** [Garnet’s PR comment](https://github.com/garnet-labs/ghaw-garnet-reference/pull/22#issuecomment-6678536224) is sticky: it now shows the [final head](garnet-final.png); its **edited** menu retains the [first head](garnet-first-head.png). [PR description screenshot](pr-runtime-evidence.png).

**Capture limits:** The passing profile records no connection attributed to the runner’s Chrome. Capture is best-effort; the profile does not establish whether it was complete or partial. The demo excludes the local session receipt, which included Devin platform traffic ([receipt follow-up, restricted access](https://github.com/garnet-labs/garnet-runtime-review-mcp/pull/118)). A [separate workflow’s tooling warning](https://github.com/garnet-labs/ghaw-garnet-reference/pull/22#issuecomment-6678752538) is collapsed as outdated.
