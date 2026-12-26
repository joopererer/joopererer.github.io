"""Repeatable Playwright verification for the W6-F.1 non-blocking consent banner.

All traffic to Umami Cloud is intercepted locally so no production analytics
data is ever polluted.
"""

import argparse
import mimetypes
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

ORIGIN = "https://joopererer.com"
SCRIPT = "https://cloud.umami.is/script.js"
COLLECTOR = "https://gateway.umami.is/api/send"
FAKE_TRACKER = """
window.umami = {
  track: (name, data) => {
    const fn = window.portfolioAnalyticsBeforeSend;
    const raw = name ? { name, data } : { referrer: document.referrer, language: navigator.language, screen: screen.width + 'x' + screen.height };
    const out = fn ? fn('event', raw) : raw;
    if (!out) return Promise.resolve();
    return fetch('https://gateway.umami.is/api/send', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ type: 'event', payload: out }),
    });
  },
  identify: () => Promise.resolve(),
};
"""


def make_route(dist, tracker_reqs, payloads, *, mode="ok"):
    def intercept(route):
        req = route.request
        url = urlsplit(req.url)
        if req.url == SCRIPT:
            tracker_reqs.append(req.url)
            if mode == "blocked":
                return route.abort("blockedbyclient")
            return route.fulfill(content_type="application/javascript", body=FAKE_TRACKER)
        if req.url == COLLECTOR:
            headers = {
                "Access-Control-Allow-Origin": ORIGIN,
                "Access-Control-Allow-Headers": "content-type",
                "Access-Control-Allow-Methods": "OPTIONS,POST",
            }
            if req.method == "OPTIONS":
                return route.fulfill(status=204, headers=headers)
            payloads.append(req.post_data_json)
            if mode == "offline":
                return route.abort("internetdisconnected")
            return route.fulfill(
                status=503 if mode == "error" else 200,
                headers=headers,
                content_type="application/json",
                body="{}",
            )
        if url.hostname in ("joopererer.com", "localhost", "127.0.0.1"):
            name = url.path.lstrip("/")
            if not name or name.endswith("/"):
                name += "index.html"
            path = (dist / name).resolve()
            if path.is_relative_to(dist) and path.is_file():
                mime = mimetypes.guess_type(name)[0] or "application/octet-stream"
                return route.fulfill(path=path, content_type=mime)
            return route.fulfill(status=404, path=dist / "404.html", content_type="text/html")
        return route.abort()

    return intercept


def new_ctx(browser, dist, *, vp=(1440, 900), locale="en-US", init="", mode="ok", theme=None, dsf=1):
    tracker_reqs, payloads, errors = [], [], []
    ctx = browser.new_context(
        viewport={"width": vp[0], "height": vp[1]},
        device_scale_factor=dsf,
        locale=locale,
        service_workers="block",
    )
    ctx.add_init_script("Object.defineProperty(navigator, 'webdriver', {value: false});")
    if theme:
        ctx.add_init_script(f"localStorage.setItem('portfolio-theme', '{theme}');")
    if init:
        ctx.add_init_script(init)
    ctx.route("**/*", make_route(dist, tracker_reqs, payloads, mode=mode))
    page = ctx.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    return ctx, page, tracker_reqs, payloads, errors


def run_checks(dist_enabled: Path, dist_disabled: Path, *, executable_path=None):
    with sync_playwright() as pw:
        launch_kwargs = {"args": ["--disable-background-networking"]}
        if executable_path:
            launch_kwargs["executable_path"] = executable_path
        browser = pw.chromium.launch(**launch_kwargs)

        # 1. Core viewports including 320px French, mobile landscape (844x390), and 200% zoom (720x450)
        for label, path, locale, vp, theme, dsf in (
            ("desktop-zh-light", "/zh/", "zh-CN", (1440, 900), "light", 1),
            ("desktop-zh-dark", "/zh/", "zh-CN", (1440, 900), "dark", 1),
            ("desktop-en-light", "/", "en-US", (1440, 900), "light", 1),
            ("desktop-fr-light", "/fr/", "fr-FR", (1440, 900), "light", 1),
            ("mobile-zh-light", "/zh/", "zh-CN", (390, 844), "light", 1),
            ("mobile-zh-dark", "/zh/", "zh-CN", (390, 844), "dark", 1),
            ("narrow-320-fr", "/fr/", "fr-FR", (320, 640), "light", 1),
            ("narrow-320-fr-resume", "/fr/resume/", "fr-FR", (320, 640), "dark", 1),
            ("landscape-844x390-fr", "/fr/", "fr-FR", (844, 390), "light", 1),
            ("zoom-200-desktop-fr", "/fr/resume/", "fr-FR", (720, 450), "light", 2),
        ):
            ctx, page, treq, pay, errs = new_ctx(browser, dist_enabled, vp=vp, locale=locale, theme=theme, dsf=dsf)
            page.goto(ORIGIN + path)
            banner = page.locator("[data-analytics-banner]")
            expect(banner).to_be_visible()
            assert not treq and not pay and not errs, (label, treq, pay, errs)
            assert page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth"), (
                f"Horizontal overflow on {label}"
            )
            deny_box = banner.locator('[data-analytics-choice="deny"]').bounding_box()
            allow_box = banner.locator('[data-analytics-choice="allow"]').bounding_box()
            assert abs(deny_box["width"] - allow_box["width"]) <= 1.5, (label, deny_box, allow_box)
            assert abs(deny_box["height"] - allow_box["height"]) <= 1.5, (label, deny_box, allow_box)
            page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
            page.wait_for_timeout(100)
            foot_box = page.locator("footer [data-privacy-link]").bounding_box()
            ban_box = banner.bounding_box()
            assert foot_box["y"] + foot_box["height"] <= ban_box["y"] + 2, (
                f"Banner overlaps footer on {label}: {foot_box} vs {ban_box}"
            )
            if path.endswith("/resume/"):
                dl_btn = page.locator("#download")
                dl_btn.scroll_into_view_if_needed()
                page.wait_for_timeout(80)
                dl_box = dl_btn.bounding_box()
                ban_box = banner.bounding_box()
                assert dl_box["y"] + dl_box["height"] <= ban_box["y"] + 2 or dl_box["y"] >= ban_box["y"] + ban_box["height"], (
                    f"Banner overlaps resume download on {label}: {dl_box} vs {ban_box}"
                )
            ctx.close()
        print("[PASS] 10 viewport/locale/theme/zoom cases (incl. 320px FR, landscape, 200% zoom) passed")

        # 2. First visit -> Refuse -> persists across reload with zero requests
        ctx, page, treq, pay, errs = new_ctx(browser, dist_enabled, locale="zh-CN")
        page.goto(ORIGIN + "/zh/")
        page.locator('[data-analytics-banner] [data-analytics-choice="deny"]').click()
        expect(page.locator("[data-analytics-banner]")).to_be_hidden()
        page.reload()
        expect(page.locator("[data-analytics-banner]")).to_be_hidden()
        assert not treq and not pay and not errs
        ctx.close()

        # 3. First visit -> Allow -> loads tracker & pageview -> persists
        ctx, page, treq, pay, errs = new_ctx(browser, dist_enabled, locale="en-US")
        page.goto(ORIGIN + "/projects/unisearch/")
        page.locator('[data-analytics-banner] [data-analytics-choice="allow"]').click()
        expect(page.locator("[data-analytics-banner]")).to_be_hidden()
        page.wait_for_timeout(400)
        assert len(treq) == 1 and len(pay) >= 1 and not errs, (treq, pay, errs)
        page.reload()
        expect(page.locator("[data-analytics-banner]")).to_be_hidden()
        ctx.close()

        # 4. Expired choice re-prompts; valid stored choice stays hidden
        expired = "localStorage.setItem('portfolio-analytics-v1', JSON.stringify({choice:'deny', expires: 1}));"
        ctx, page, treq, pay, errs = new_ctx(browser, dist_enabled, init=expired)
        page.goto(ORIGIN + "/")
        expect(page.locator("[data-analytics-banner]")).to_be_visible()
        assert not treq and not pay
        ctx.close()
        valid = "localStorage.setItem('portfolio-analytics-v1', JSON.stringify({choice:'allow', expires: Date.now() + 60000}));"
        ctx, page, treq, pay, errs = new_ctx(browser, dist_enabled, init=valid)
        page.goto(ORIGIN + "/")
        expect(page.locator("[data-analytics-banner]")).to_be_hidden()
        ctx.close()

        # 5. GPC, DNT, maintainer exclusion, privacy page, localhost, disabled build
        for label, dist, path, init, base in (
            ("GPC", dist_enabled, "/", "Object.defineProperty(navigator,'globalPrivacyControl',{value:true});", ORIGIN),
            ("DNT", dist_enabled, "/", "Object.defineProperty(navigator,'doNotTrack',{value:'1'});", ORIGIN),
            ("excluded", dist_enabled, "/", "localStorage.setItem('umami.disabled','1');", ORIGIN),
            ("privacy", dist_enabled, "/zh/privacy/", "", ORIGIN),
            ("localhost", dist_enabled, "/", "", "http://localhost:4321"),
            ("disabled-build", dist_disabled, "/zh/", "", ORIGIN),
        ):
            ctx, page, treq, pay, errs = new_ctx(browser, dist, init=init)
            page.goto(base + path)
            locator = page.locator("[data-analytics-banner]")
            expect(locator).to_have_count(0) if label in ("privacy", "disabled-build") else expect(locator).to_be_hidden()
            assert not treq and not pay and not errs, (label, treq, pay, errs)
            ctx.close()

        # 6. Cross-tab sync & footer withdrawal
        ctx, page_a, treq, pay, errs = new_ctx(browser, dist_enabled)
        page_a.goto(ORIGIN + "/projects/")
        page_b = ctx.new_page()
        page_b.goto(ORIGIN + "/resume/")
        expect(page_a.locator("[data-analytics-banner]")).to_be_visible()
        expect(page_b.locator("[data-analytics-banner]")).to_be_visible()
        page_a.locator('[data-analytics-banner] [data-analytics-choice="allow"]').click()
        expect(page_b.locator("[data-analytics-banner]")).to_be_hidden()
        page_b.locator("footer [data-analytics-page] summary").click()
        page_b.locator('footer [data-analytics-page] [data-analytics-choice="deny"]').click()
        expect(page_a.locator("[data-analytics-status]")).to_have_text("Analytics off.")
        ctx.close()

        # 7. Keyboard navigation & resilient browsing when tracker blocked
        ctx, page, treq, pay, errs = new_ctx(browser, dist_enabled, mode="blocked")
        page.goto(ORIGIN + "/")
        page.locator('[data-analytics-banner] a').focus()
        page.keyboard.press("Tab")
        expect(page.locator('[data-analytics-banner] [data-analytics-choice="deny"]')).to_be_focused()
        page.keyboard.press("Tab")
        expect(page.locator('[data-analytics-banner] [data-analytics-choice="allow"]')).to_be_focused()
        page.keyboard.press("Enter")
        expect(page.locator("[data-analytics-banner]")).to_be_hidden()
        assert not errs
        page.locator('a[href="/projects/"]').first.click()
        expect(page).to_have_url(ORIGIN + "/projects/")
        ctx.close()

        browser.close()
    print("ALL REPEATABLE CONSENT BANNER BROWSER CHECKS PASSED!")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dist-enabled", type=Path, required=True)
    parser.add_argument("--dist-disabled", type=Path, required=True)
    parser.add_argument("--chromium", help="Optional path to a local Chromium/Chrome executable")
    args = parser.parse_args()
    run_checks(args.dist_enabled.resolve(), args.dist_disabled.resolve(), executable_path=args.chromium)


if __name__ == "__main__":
    main()
