# Privacy Policy — UniSearch – Image & Screenshot Search (Browser Extension)

- **Product:** UniSearch – Image & Screenshot Search (`v0.2.0`)
- **Platforms:** Google Chrome & Microsoft Edge (Chromium)
- **Canonical URL:** `https://joopererer.com/unisearch/privacy/extension/`
- **Operator:** James LI
- **Contact:** `joopererer@gmail.com`
- **Public Support:** `https://github.com/joopererer/unisearch-docs/issues`
- **Effective Date:** `2026-12-28`

This Privacy Policy applies solely to the **UniSearch – Image & Screenshot Search** Chromium browser extension (Google Chrome and Microsoft Edge editions). It does not apply to the separate UniSearch Android application.

## 1. Data Accessed by the Extension

UniSearch distinguishes passive local UI scanning from user-initiated uploads and searches:

- **Local Hover Chip detection (no upload):** When Hover Chip is enabled, the extension scans HTTP(S) images inside the current webpage locally in your browser to position the hover button. Zero image bytes are uploaded or transmitted until you click the Hover Chip or another search action.
- **User-selected images or cropped screenshots:** Bytes are processed in memory only when you invoke right-click image search, click the Hover Chip, or trigger Screenshot Search (Quick or Interactive).
- **Source page URL / image URL:** Used locally to fetch the selected image and display source links in search history (for screenshots, only the label `screenshot:` is stored, never page contents).
- **Returned public image URL:** Returned by your authorized upload provider (`ImgBB` or `BasePic`) and sent to the search engines you select. When authorized cache reuse is available and still valid, UniSearch reuses the cached public URL without performing a new upload.
- **Personal ImgBB API key (optional):** Entered directly by you in Options if you choose to use ImgBB.
- **Extension settings & preferences:** Selected hosting policy (`Auto` / `ImgBB` / `BasePic`), ImgBB retention setting, default engine, custom search engines, Hover Chip toggle, language preference (`en` / `zh-CN`), and authorization state.

## 2. Local Storage, Search History & Remote Thumbnails

All persisted data is stored locally in your browser via `chrome.storage.local` (restricted to `TRUSTED_CONTEXTS` on Chrome 102+ so website content scripts cannot directly read it):

- **No full-resolution image bytes or Base64 thumbnails** are persisted locally.
- **Search history** stores: entry ID, SHA-256 image hash, source URL or `screenshot:` label, returned public image URL, selected engine IDs, creation/expiry timestamps, reuse flag, and non-secret Hosting V2 provenance metadata.
- **Remote history thumbnail requests:** When you open the History page or Popup, your browser requests thumbnails directly from the stored remote `uploadedImageUrl`. Revoking extension authorization stops future reuse for new searches, but does not prevent the browser from loading an already-stored thumbnail URL while that remote link remains live.
- **Scoped upload cache** stores: SHA-256 image hash, provider ID, authorization scope, security fingerprint, provider/credential generations, epoch, returned public image URL, and conservative expiry timestamp.
- **Error diagnostics:** Only the most recent sanitized error message and timestamp (`uni.lastError`).

> **Storage Security Limitation:** Browser `chrome.storage.local` is **not** an OS-keychain-encrypted vault at rest.

## 3. Third-Party Image Hosting & Public URL Exposure

In its current implementation, UniSearch uses temporary public image URLs from an authorized hosting provider to pass selected images to search engines. When an upload is authorized (or a new upload is needed instead of cache reuse):

- **ImgBB (`https://api.imgbb.com/1/upload`):** Requires your personal API key. Default requested expiration is `600` seconds (configurable in Options). Returned image host: `i.ibb.co`.
- **BasePic (`https://basepic.com/api/v1/images`):** No account or API key required. Fixed requested retention is `86,400` seconds (24 hours). Returned hosts: `basepic.com` / `www.basepic.com`.
- **Public URL exposure:** Anyone who possesses the returned public image URL can access the uploaded image while the link remains live. Do not upload sensitive, private, or confidential images to public image hosting services.
- **Network metadata:** Like ordinary web requests, third-party hosting providers and search engines may receive your IP address, browser user agent, and standard request metadata.
- **Retention limits:** Configured expiration durations are requested values only. UniSearch cannot verify or guarantee actual third-party deletion.

## 4. Built-in & Custom Search Engines

After you confirm a search, the extension opens tabs for your selected built-in engines (such as Google Lens, Bing, Yandex, TinEye) or custom engines, passing only the encoded public image URL.

Custom search engine URL templates are strictly validated to require `https://` without embedded credentials or origin-changing placeholders.

## 5. Authorization, Consent & Control

- **First-use consent dialog** shows the provider, upload host, retention label, image preview, and selected engines before uploading.
- Choices: **Allow Once**, **Always Allow**, **Use another eligible provider** (in Auto mode), and **Cancel**.
- You may enable **Always Ask** (prompts even on cache reuse), revoke authorization per provider, or reset all authorizations at any time in Options.

## 6. User Data Deletion Controls & Limitations

| Action | What It Deletes Locally | Deletes Remote Image? |
| --- | --- | --- |
| Delete one history entry | Removes that entry from `uni.history` | **No** |
| Clear history | Empties `uni.history` | **No** |
| Revoke provider authorization | Removes remembered grant, bumps provider generation, invalidates provider cache rows | **No** |
| Reset all authorizations | Clears all remembered grants, bumps global epoch, invalidates cache rows | **No** |
| Remove ImgBB API key | Deletes stored key from `uni.hosting.v2.creds` | **No** |
| Uninstall extension | Browser removes all local extension storage | **No** |

*(Deleting local data never deletes images already uploaded to ImgBB or BasePic.)*

## 7. Analytics, Advertising & Data Sale

- **Zero** developer-operated analytics, telemetry, crash reporting, or advertising SDKs.
- **Zero** sale, rental, or transfer of user data to data brokers or advertising networks.
- **Zero** remote executable code or signed remote configuration fetching (disabled in `v0.2.0`).

## 8. Store User Data Policy & Limited Use

The use of information received from Google/Chrome APIs adheres to the Chrome Web Store User Data Policy, including the Limited Use requirements. The same data-minimization and explicit-consent controls apply to the Microsoft Edge edition.

## 9. Third-Party Policies

- ImgBB Privacy Policy: https://imgbb.com/privacy *(verified HTTP 200 on 2026-12-28)*
- ImgBB Terms of Service: https://imgbb.com/tos *(verified HTTP 200 on 2026-12-28)*
- BasePic Privacy Policy: https://basepic.com/privacy *(verified HTTP 200 on 2026-12-28)*
- BasePic Terms of Use: https://basepic.com/terms *(verified HTTP 200 on 2026-12-28)*

Your selected search engines are governed by their own privacy policies and terms.

## 10. Applicable Privacy Rights, Updates & Contact

Depending on your jurisdiction, you may have rights regarding access, correction, deletion, or objection to processing of personal data. Because UniSearch stores settings and history locally on your browser and does not operate a developer-hosted user database, most data can be viewed or removed directly inside the extension. For data already sent to third-party hosting providers or search engines, requests are subject to those providers’ own policies.

Updates to this policy will be posted at `https://joopererer.com/unisearch/privacy/extension/`. For privacy questions or requests, contact **James LI** at `joopererer@gmail.com` or open a public issue at `https://github.com/joopererer/unisearch-docs/issues`.

> **Safety reminder:** Do not include API keys, credentials, sensitive screenshots, or private image URLs in public GitHub Issues. Send sensitive details directly by email instead.
