# W7-B — UniSearch Privacy Finalization & Production Release Readiness Report

**Status:** `UNISEARCH WEBSITE RELEASE READY — PENDING OWNER DEPLOYMENT APPROVAL`

> Strictly local finalization and verification. No commits, pushes, merges, tags, production deployments, store submissions, or modifications to `uni_search_plugin`, UniSearch Android, or `unisearch-docs`.

---

## 1. Privacy Policy Amendments & Bilingual Parity (P0)

All requested disclosures were applied consistently to both EN and zh-CN in [src/i18n/unisearch-privacy-copy.ts](../src/i18n/unisearch-privacy-copy.ts) and exported as standalone Markdown sync copies:

- **Sync copies (not written to plugin repo):**
  - [docs/portfolio/w7b-privacy-sync/PRIVACY_POLICY_EN.md](portfolio/w7b-privacy-sync/PRIVACY_POLICY_EN.md)
  - [docs/portfolio/w7b-privacy-sync/PRIVACY_POLICY_ZH_CN.md](portfolio/w7b-privacy-sync/PRIVACY_POLICY_ZH_CN.md)
- **Key amendments (symmetric in EN & zh-CN):**
  - Clearly distinguishes passive local **Hover Chip** webpage image detection (zero bytes uploaded until clicked) from user-initiated uploads/searches.
  - Explicitly discloses **remote history thumbnail requests** when opening History/Popup (`uploadedImageUrl`), noting that authorization revocation stops future reuse but does not block rendering an already-stored thumbnail URL while the link remains live.
  - Explicitly covers **Google Chrome and Microsoft Edge** editions.
  - Semantically equivalent **built-in & custom search engine** disclosures, HTTPS-only validation, and credential/origin restrictions.
  - Describes UniSearch's actual implementation (temporary public image URLs passed to selected engines; **authorized cache reuse** avoids new uploads) without claiming every search engine universally requires public URLs.
  - Warns users **not** to upload sensitive/private/confidential images to public image hosting services.
  - Explains that third-party hosting providers and search engines may receive **IP address, User-Agent, and ordinary request metadata**.
  - Explains **applicable privacy rights** and local-only deletion without unsupported legal compliance claims.
  - Preserves **local storage security limitation** (`chrome.storage.local` is not OS-keychain-encrypted) and **remote deletion limitation** (third-party deletion is not guaranteed).
  - Advises users **not** to include API keys, credentials, sensitive screenshots, or private image URLs in public GitHub Issues.

---

## 2. Effective Date Decision

- **Status:** **Explicitly pending owner confirmation** before production deployment.
- **Recommended value:** Actual public policy publication date (e.g., `2026-12-28`).
- Internal bracket placeholders (`[Official public release date]` / `[正式公开发布日期]`) have been completely removed from the built HTML. Before deploying, replace the single effective-date line and remove the brief notice banner once confirmed.

---

## 3. Third-Party Policy Link Verification (No Uploads Performed)

| Service / Link | HTTP Status | Verification Note |
| --- | :---: | --- |
| `https://imgbb.com/privacy` | `200` | Verified live `2026-12-28` |
| `https://imgbb.com/tos` | `200` | Verified live `2026-12-28` |
| `https://basepic.com/privacy` | `200` | Linked from `basepic.com` footer; title `Privacy Policy \| BasePic` (`133,276` B) |
| `https://basepic.com/terms` | `200` | Linked from `basepic.com` footer; title `Terms of Use \| BasePic` (`120,496` B) |
| `https://basepic.com/privacy-policy` | `404` | Not used |
| `https://basepic.com/tos` | `404` | Not used |

---

## 4. Android Privacy URL Audit

- Inspected live Google Play listing `https://play.google.com/store/apps/details?id=com.joopererer.unisearch&hl=en`.
- **Actual Android privacy policy URL on Google Play:** `https://joopererer.github.io/unisearch-docs/privacy.html`
- **Live check:** Redirects to `https://joopererer.com/unisearch-docs/privacy.html` → **HTTP `200`**, `13,595` B, `<title>Privacy Policy - UniSearch</title>`.
- Linked separately (as the cross-origin Google Play URL verbatim) on `/unisearch/android/` and `/unisearch/support/`. Android and browser extension policies remain completely separate; existing Android policy URLs were **not** modified or relocated.

---

## 5. Minor Product Page Improvements (P2)

- Added the supplied promotional banner (`promo-marquee-en.svg` / `promo-marquee-zh-CN.svg`) to the Extension card on the unified Product Hub with `object-fit: contain; height: auto` for clean side-by-side balance with the Android card.
- Replaced internal delivery wording (`"Supplied artwork & media"`) with user-facing copy (`"Preview & graphics"` / `"Aperçu et visuels"` / `"界面与宣传图"`).
- Added a `UniSearch Hub →` button on existing `/projects/unisearch/` portfolio project pages (`src/components/ProjectDetail.astro`).
- Added direct link to Android's verified Google Play privacy policy on `/unisearch/android/` and `/unisearch/support/`.
- Chrome Web Store and Microsoft Edge Add-ons remain truthfully marked **Coming soon** (no invented listing URLs or IDs).

---

## 6. Verification Results

- `npm run check` (49 files): **0 errors / 0 warnings / 0 hints**
- `npm test`: **20 passed / 0 failed** (1 Unix-shell test skipped on Windows — must pass in Linux CI before merge/deploy)
- `npm run build` & `npm run test:preview`: **PASS**
- `npm run build:production` & `npm run verify:production`: **136 verified files** (119 V2.1.1 baseline + 14 UniSearch routes + 3 extension assets)
- `npm run test:release`: **PASS** (all internal links, canonical URLs, `hreflang` alternates, sitemap `234` `<xhtml:link>` entries, robots, image HEAD checks, 404 checks)
- `git diff --check`: flagged only inherited CRLF line endings in `src/content/public-assets.json` (no trailing spaces or syntax issues)
- **Playwright verification:**
  - Zero private repo links (`uni_search_plugin`), zero fabricated store links, zero bracket placeholders.
  - Both `/unisearch/privacy/extension/` and `/zh/unisearch/privacy/extension/` render completely with `java_script_enabled=False` (6-row deletion matrix intact, zero analytics scripts, zero consent banners).
  - Zero horizontal overflow and zero JS errors across all **8 updated screenshots** (including `320×640` French Hub).
- **Protected baseline files:** `CNAME`, `.nojekyll`, `.well-known/assetlinks.json`, `easysave/index.html`, `easysave/privacy/index.html`, and all 5 public PDFs verified byte-identical by `verify-dist.mjs`.

### Updated Screenshots

- [desktop-hub-en.png](portfolio/w7a-screenshots/desktop-hub-en.png) · [mobile-hub-zh.png](portfolio/w7a-screenshots/mobile-hub-zh.png)
- [desktop-extension-en.png](portfolio/w7a-screenshots/desktop-extension-en.png) · [mobile-extension-zh.png](portfolio/w7a-screenshots/mobile-extension-zh.png)
- [desktop-privacy-en.png](portfolio/w7a-screenshots/desktop-privacy-en.png) · [mobile-privacy-zh.png](portfolio/w7a-screenshots/mobile-privacy-zh.png)
- [desktop-support-en.png](portfolio/w7a-screenshots/desktop-support-en.png) · [narrow-320-hub-fr.png](portfolio/w7a-screenshots/narrow-320-hub-fr.png)

---

## 7. Production Release Preparation (`v2.2.0` Website Candidate)

- **Recommended Website Version:** `v2.2.0` (does **not** change UniSearch extension version `v0.2.0`).
- **PR Description Draft:**
  - Adds UniSearch Product Hub (`/unisearch/`, `/unisearch/android/`, `/unisearch/extension/`, `/unisearch/support/` in EN/FR/ZH) and authoritative Extension Privacy Policy (`/unisearch/privacy/extension/`, `/zh/unisearch/privacy/extension/`).
  - Links existing `/projects/unisearch/` to `/unisearch/` and links Android's verified Google Play privacy policy (`https://joopererer.github.io/unisearch-docs/privacy.html`).
  - Zero changes to protected `/easysave/`, `/.well-known/assetlinks.json`, `CNAME`, `.nojekyll`, 5 PDFs, DNS, HTTPS, or deployment approval gates.
- **Deployment Checklist:**
  1. Owner confirms final **Effective Date** and removes the 1-line notice banner in `unisearch-privacy-copy.ts`.
  2. Commit to a clean branch from latest `master`, open PR, confirm **Linux dual-mode CI** passes (including the Unix shell deployment gate test skipped on Windows).
  3. Merge PR → confirm final `master` full SHA → update `PORTFOLIO_ANALYTICS_APPROVED_SHA` if deploying with `analytics_enabled=true`.
  4. Dispatch `portfolio-release.yml` (`deploy=true`, `analytics_enabled=true`) → verify artifact (136 files) → maintainer approves at `Waiting for review`.
  5. Post-deploy verify `/unisearch/privacy/extension/` HTTP `200`, zero analytics on privacy pages, protected routes, and tag `v2.2.0` on the deployed source commit.
- **Rollback Plan:**
  - Instant rollback to V2.1.1 via Release `v2.1.1` (Asset ID `943968193`) or V2.0.0 via `portfolio-release.yml` (`restore_v20=true`, `restore_archive_asset_id=943782870`).

---

## 8. Remaining Blockers

1. Owner confirmation of the final **Effective Date** for `/unisearch/privacy/extension/` (recommended: actual publication date).
2. Owner deployment approval (and PR merge + Linux CI run for the Unix shell test skipped on Windows).
3. Optional: capture `1280 × 800` extension store screenshots when ready (does not block privacy policy deployment).
