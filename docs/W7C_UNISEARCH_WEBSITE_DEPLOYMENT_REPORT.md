# W7-C — UniSearch Website Production Release `v2.2.0` Report

**Status:** `DEPLOYED & VERIFIED — RELEASE v2.2.0 PUBLISHED`

---

## 1. Release Summary

| Field | Value |
| --- | --- |
| Website Version Tag | [`v2.2.0`](https://github.com/joopererer/joopererer.github.io/releases/tag/v2.2.0) (annotated, exact deployed source commit) |
| Effective Date (Extension Privacy Policy) | **`2026-12-28`** |
| Pull Request | [`#4`](https://github.com/joopererer/joopererer.github.io/pull/4) (`release/v2.2.0-unisearch-hub` → `master`) |
| Deployed `master` Commit SHA | `d585158ef004cf40ab7d49b1a864e3873f9333ae` |
| Actions Deployment Run | [`52220681237`](https://github.com/joopererer/joopererer.github.io/actions/runs/52220681237) (`completed / success`) |
| Deployment ID | `8894200175` (`state: success`, `2026-12-28T04:06:00Z`) |
| Maintainer Approval | `joopererer` — `approved` (`github-pages` environment `13276129309`) |
| Artifact `github-pages` | ID `18020765798` (`5,365,490` bytes) |
| Artifact `pages-release-evidence` | ID `18020860587` (`7,452` bytes) |
| GitHub Release Asset (`v2.2.0`) | `artifact.zip` (Asset ID `956110042`, public 136-file archive only) |

> Note: Initial dispatch `52220515638` hit a transient anonymous GitHub API `403` rate limit on the shared runner before checkout; after confirming environment rules intact, fresh dispatch `52220681237` succeeded completely.

---

## 2. Linux Dual-Mode CI Results

- PR `#4` runs: [`52220320617`](https://github.com/joopererer/joopererer.github.io/actions/runs/52220320617) (push) & [`52220331755`](https://github.com/joopererer/joopererer.github.io/actions/runs/52220331755) (PR).
- `checks (false)` and `checks (true)`: **all passed**.
- Previously Windows-skipped Unix shell deployment gate test: **passed in Ubuntu 24.04 CI (`pass 21`, 0 skipped)**.

---

## 3. Production Artifact Integrity

- Local long-term archive: `D:\dev-cache\portfolio-v22-archive\run-52220681237\`
- `artifact.zip` SHA-256: `6e16ee2780091672c6b9bea7bc2fbce6a81fd28afd9637bae7ed22246d72193e`
- `artifact.tar` SHA-256: `386fd69b7b1c06b0c843a0ee5a877b735ab1ddd310da5b8f03d8f27aeaeeb902`
- `SHA256SUMS.json` SHA-256: `c8c2e7a36019c2955e1188c4c7f7b9eb5add88eddb65f790a31d6ddf3c5a3e08`
- Independent verification: **136/136 files** passed (59 content routes + 3 extension assets + protected baseline + 5 PDFs).

---

## 4. Live HTTP Verification

All 14 new UniSearch routes verified **HTTP `200`** with exact SHA-256 match against `SHA256SUMS.json`:

- `/unisearch/`, `/fr/unisearch/`, `/zh/unisearch/`
- `/unisearch/android/`, `/fr/unisearch/android/`, `/zh/unisearch/android/`
- `/unisearch/extension/`, `/fr/unisearch/extension/`, `/zh/unisearch/extension/`
- `/unisearch/support/`, `/fr/unisearch/support/`, `/zh/unisearch/support/`
- `/unisearch/privacy/extension/` (`22,164` B), `/zh/unisearch/privacy/extension/` (`21,382` B)

### Privacy-Page & Support Verification

- Effective date `2026-12-28` confirmed on both EN and zh-CN extension privacy pages.
- No pre-release draft notice (`role="note"` absent).
- Readable without JavaScript (verified in Playwright with `java_script_enabled=False`).
- Zero Umami analytics scripts (`cloud.umami.is/script.js` absent) and zero consent banners on privacy pages.
- Zero private repository links (`uni_search_plugin`) and zero fabricated Chrome/Edge store links.
- Existing Android privacy policy live: `https://joopererer.com/unisearch-docs/privacy.html` → HTTP `200` (`13,595` B).
- Public issue tracker live: `https://github.com/joopererer/unisearch-docs/issues` → HTTP `200`.

### Existing Routes & Protected Assets Regression

- `/`, `/fr/`, `/zh/`, `/projects/unisearch/`, `/resume/`, `/privacy/`, `/zh/privacy/`: all HTTP `200`.
- Protected files (all HTTP `200`, byte-identical to baseline): `CNAME` (14B), `.nojekyll` (1B), `.well-known/assetlinks.json` (311B, `application/json`), `easysave/index.html` (6,643B), `easysave/privacy/index.html` (13,189B).
- All 5 public PDFs (`General_EN`, `General_ZH`, `Mobile`, `Systems`, `Web`): all HTTP `200`, byte-identical to baseline.

---

## 5. Release & Rollback Information

- Current live Release: [`v2.2.0`](https://github.com/joopererer/joopererer.github.io/releases/tag/v2.2.0) (Asset ID `956110042`)
- Previous Releases preserved:
  - [`v2.1.1`](https://github.com/joopererer/joopererer.github.io/releases/tag/v2.1.1) (Asset ID `943968193`)
  - [`v2.0.0`](https://github.com/joopererer/joopererer.github.io/releases/tag/v2.0.0) (Asset ID `943782870`, supported by `restore_v20=true`)
- Frozen UniSearch Plugin `v0.2.0` RC, Android app, and `unisearch-docs` were **not** modified.

---

## 6. Remaining Limitations

- Chrome Web Store and Microsoft Edge Add-ons buttons remain truthfully marked **Coming soon** until store listings are published.
- Extension store screenshots (`1280 × 800`) remain optional / pending owner capture.
- Sync copies in `docs/portfolio/w7b-privacy-sync/` can be manually copied back to `uni_search_plugin` when desired.
