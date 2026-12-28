# W7-A — UniSearch Product Hub & Privacy Pages Report

**Status:** `UNISEARCH PRODUCT HUB IMPLEMENTED — LOCAL VERIFIED — PENDING OWNER APPROVAL`

> Strictly local implementation and verification. No commits, pushes, merges, tags, production deployments, store submissions, or edits to `uni_search_plugin` or `unisearch-docs`.

---

## 1. Baseline Audit

- **Repository / Worktree:** `D:\dev-cache\portfolio-v21-release`
- **Branch / HEAD:** `docs/w6g-final-release` at `8ea7497c4d6d280aaff451569a0a1ad185e5af92`
- **Accepted Production Baseline Tag:** `v2.1.1` → `f450b7bae8f627b7314fbfdcd45554b45ab6b431`
- **Existing Architecture:** Astro 7.5.3 static site with EN (root), FR (`/fr/`), ZH (`/zh/`), strict `artifact.mjs` allowlist, `public-assets.json` SHA-256 supply-chain verification, `legacy-baseline.json` protection for `/easysave/`, `/.well-known/assetlinks.json`, `CNAME`, `.nojekyll`, and existing Umami opt-in analytics with `isPrivacyPage` exemption.
- **Existing Android Privacy URL Check:** `https://joopererer.com/unisearch/privacy/` currently returns HTTP `404`; this task keeps Android and extension privacy policies strictly separate and does not invent or relocate any Android privacy URL.

---

## 2. Added and Modified Files

### Modified
- `src/content/public-assets.json` — registered 3 supplied v0.2.0 RC extension assets (`icon-128.png`, `promo-marquee-en.svg`, `promo-marquee-zh-CN.svg`) with exact byte sizes and SHA-256.
- `src/i18n/routes.ts` — added `unisearch-hub`, `unisearch-android`, `unisearch-extension`, `unisearch-support`, `unisearch-privacy-extension`, plus `isPrivacyPage()` and `pageLocales()` helpers.
- `src/i18n/static-paths.ts` — included the 14 new UniSearch routes (`59` total unique content routes).
- `src/i18n/seo.ts` — metadata and `hreflang` alternates (only `en`, `zh-CN`, and `x-default` for `unisearch-privacy-extension`).
- `src/components/LanguageSwitcher.astro` — uses `pageLocales(page)` so privacy pages never link to an unreviewed French legal translation.
- `src/layouts/BaseLayout.astro` — uses `isPrivacyPage(page)` to keep `/unisearch/privacy/extension/` and `/zh/unisearch/privacy/extension/` tracker-free and banner-free.
- `src/components/FoundationPage.astro` — narrowed `messages[locale][page.kind]` type.
- `scripts/prepare-pages-release.mjs` — uses `isPrivacyPage(page)` in analytics verification.
- `tests/foundation.test.mjs` — updated route count assertion (`45 → 59`) and added UniSearch route assertions.
- `tests/release.integration.mjs` — computed expected sitemap `<xhtml:link>` count dynamically from `alternateUrls(page).length` (`234`).

### Added
- `public/images/projects/unisearch-extension/{icon-128.png,promo-marquee-en.svg,promo-marquee-zh-CN.svg}`
- `src/i18n/unisearch-copy.ts` (EN / FR / ZH copy for Hub, Android, Extension, Support)
- `src/i18n/unisearch-privacy-copy.ts` (authoritative EN & zh-CN extension privacy policy)
- `src/components/UniSearch{Hub,Android,Extension,Support,PrivacyExtension}Page.astro`
- `src/pages/unisearch/{index,android/index,extension/index,support/index,privacy/extension/index}.astro`
- `src/pages/[locale]/unisearch/{index,android/index,extension/index,support/index}.astro`
- `src/pages/zh/unisearch/privacy/extension/index.astro`
- `docs/portfolio/w7a-screenshots/*.png` (8 desktop/mobile preview screenshots)

---

## 3. Route Inventory (14 New Routes)

| Route | Locales | Purpose |
| --- | --- | --- |
| `/unisearch/`, `/fr/unisearch/`, `/zh/unisearch/` | EN, FR, ZH | Unified UniSearch Product Hub |
| `/unisearch/android/`, `/fr/unisearch/android/`, `/zh/unisearch/android/` | EN, FR, ZH | Android app page (real screenshots, verified Google Play link) |
| `/unisearch/extension/`, `/fr/unisearch/extension/`, `/zh/unisearch/extension/` | EN, FR, ZH | Browser extension page (v0.2.0 RC, truthful Coming soon badges) |
| `/unisearch/support/`, `/fr/unisearch/support/`, `/zh/unisearch/support/` | EN, FR, ZH | Unified support page (docs, Issues, email, bug guide) |
| `/unisearch/privacy/extension/`, `/zh/unisearch/privacy/extension/` | EN, ZH only | Authoritative extension privacy policy (Chrome & Edge, no JS required, no analytics) |

---

## 4. Privacy Policy Provenance & Public Support Link Verification

- **Source Documents Read:**
  - `D:\workspace\CursorProjects\uni_search_plugin\docs\store-assets\privacy\PRIVACY_POLICY_EN.md`
  - `D:\workspace\CursorProjects\uni_search_plugin\docs\store-assets\privacy\PRIVACY_POLICY_ZH_CN.md`
  - `D:\workspace\CursorProjects\uni_search_plugin\docs\store-assets\privacy\PRIVACY_DATA_DISCLOSURE_MATRIX.md`
  - `D:\workspace\CursorProjects\uni_search_plugin\docs\store-assets\listing\STORE_LISTING_{EN,ZH_CN}.md`
  - `D:\workspace\CursorProjects\uni_search_plugin\docs\store-assets\WEBSITE_HANDOFF.md`
  - `D:\workspace\CursorProjects\uni_search_plugin\docs\store-assets\ASSET_MANIFEST.md`
- **Public Support Verification (`gh api`):**
  - `https://github.com/joopererer/unisearch-docs` — `private: false`, `visibility: "public"` ✅
  - `https://github.com/joopererer/unisearch-docs/issues` — `has_issues: true`, API returns `0` open issues ✅
  - Old private URL `https://github.com/joopererer/uni_search_plugin/issues` was **replaced everywhere** with `https://github.com/joopererer/unisearch-docs/issues`.
- **Third-Party Policy Links (live check):**
  - `https://imgbb.com/privacy` — HTTP `200` ✅
  - `https://imgbb.com/tos` — HTTP `200` ✅
  - `https://basepic.com/` — HTTP `200` ✅ (direct policy sub-URLs not invented)

---

## 5. Effective-Date Decision Pending Owner Confirmation

- Local preview pages display a clear draft notice: **Effective Date: Pending owner confirmation (recommended: public policy publication date)**.
- No raw bracket placeholder (`[Official public release date]` / `[正式公开发布日期]`) remains in the built HTML.
- **Before production deployment and store submission**, confirm the exact effective date string (e.g., `2026-12-28`) and remove the pre-release draft banner.

---

## 6. Verification & Build Results

- `npm run check` (49 files): **0 errors / 0 warnings / 0 hints**
- `npm test`: **20 passed / 0 failed** (1 Unix-shell test skipped on Windows; runs in Linux CI)
- `npm run build` & `npm run test:preview`: **PASS**
- `npm run build:production` & `npm run verify:production`: **136 verified files** (119 baseline + 14 routes + 3 extension assets)
- `npm run test:release`: **PASS** (all internal links, canonical URLs, hreflang alternates, sitemap `234` `<xhtml:link>` entries, robots, image HEAD checks, and 404 checks)
- `scripts/prepare-pages-release.mjs false`: **PASS** (136 fingerprints written)
- **Protected-route & baseline regression:** `CNAME`, `.nojekyll`, `.well-known/assetlinks.json`, `easysave/index.html`, `easysave/privacy/index.html`, and all 5 public PDFs verified byte-identical by `verify-dist.mjs`.
- **Playwright checks:**
  - Static HTML audit: zero `uni_search_plugin` links, zero fabricated store URLs, zero bracket placeholders.
  - Both `/unisearch/privacy/extension/` and `/zh/unisearch/privacy/extension/` render completely with `java_script_enabled=False` (6-row deletion matrix table intact).
  - Zero horizontal overflow and zero JS errors across all 8 captures (including `320×640` French Hub after wrapping `.status` badges).

---

## 7. Screenshots

- [desktop-hub-en.png](portfolio/w7a-screenshots/desktop-hub-en.png)
- [mobile-hub-zh.png](portfolio/w7a-screenshots/mobile-hub-zh.png)
- [desktop-extension-en.png](portfolio/w7a-screenshots/desktop-extension-en.png)
- [mobile-extension-zh.png](portfolio/w7a-screenshots/mobile-extension-zh.png)
- [desktop-privacy-en.png](portfolio/w7a-screenshots/desktop-privacy-en.png)
- [mobile-privacy-zh.png](portfolio/w7a-screenshots/mobile-privacy-zh.png)
- [desktop-support-en.png](portfolio/w7a-screenshots/desktop-support-en.png)
- [narrow-320-hub-fr.png](portfolio/w7a-screenshots/narrow-320-hub-fr.png)

---

## 8. Remaining Deployment Prerequisites

1. Owner visual review and approval of the new pages and copy.
2. Owner confirmation of the final privacy-policy **Effective Date** and removal of the pre-release draft notice banner.
3. Optional owner capture of `1280 × 800` browser extension store screenshots.
4. Once approved: create PR → pass Linux dual-mode CI → merge to `master` → deploy via `portfolio-release.yml` with maintainer approval.
