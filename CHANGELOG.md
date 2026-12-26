# Changelog

All notable changes to the Joopererer Portfolio are documented in this file.

## [2.1.1] - 2026-12-26

### Added / Improved

- Added a lightweight, non-blocking first-visit analytics consent banner (`Analytics.astro`, `public/portfolio/analytics.js`).
- Improved discoverability of analytics privacy preferences across desktop, narrow mobile (`320px`), landscape, and `200%` browser zoom.
- Preserved explicit opt-in, equal-weight refuse/allow actions, 180-day preference persistence, cross-tab sync, DNT/GPC handling, maintainer exclusion, and anytime withdrawal via the footer.
- Supported English, French, and Chinese locales with light and dark themes.
- Added repeatable Playwright verification (`tests/analytics_banner_browser.py`) and unit tests for banner visibility (`tests/analytics.test.mjs`).

### Unchanged

- Analytics remains disabled by default until active visitor consent.
- No change to the 10 allowlisted business events, collected payload fields, or Umami Cloud EU (Frankfurt) configuration.

## [2.1.0] - 2026-12-26

### Added

- Integrated opt-in Umami Cloud analytics (Frankfurt, EU), 10 allowlisted business events, and trilingual privacy notices (`/privacy/`, `/fr/privacy/`, `/zh/privacy/`).
- Recorded confirmed Hobby plan, 6-month retention, terms/DPA, private sharing status, and privacy controller details (`Jiawei LI`, `joopererer@gmail.com`).
- Deployed via Run `51877955919` / Deployment `8853812396` (`f8d71906e7ef261168a8cb0a6dcd5456e747a219`).

## [2.0.0] - 2026-12-23

- Released multilingual static Portfolio V2.0 (115 verified files, including 5 protected baseline files and 5 public PDFs).
- Archived verified production ZIP under GitHub Release `v2.0.0` (asset ID `943782870`).

### Production Deployment (V2.1.1)

- Tag / Release: `v2.1.1` (asset ID `943968193`, public production archive only)
- Commit: `f450b7bae8f627b7314fbfdcd45554b45ab6b431`
- Run ID: `51881564157` · Deployment ID: `8854208040` · Artifact ID: `17885389379`
