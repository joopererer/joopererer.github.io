"""Verify an enabled or disabled build with all browser traffic intercepted."""

import argparse
import mimetypes
from pathlib import Path
from time import monotonic
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


ORIGIN = "https://joopererer.com"
SCRIPT = "https://cloud.umami.is/script.js"
COLLECTOR = "https://gateway.umami.is/api/send"
ALLOW = """localStorage.setItem('portfolio-analytics-v1',
  JSON.stringify({choice:'allow', expires: Date.now() + 100000}));"""


class Fixture:
    def __init__(self, browser, dist, tracker, *, mode="ok", automation=False, locale="en-US", init="",
                 allowed_links=(), **context_options):
        self.tracker_requests = []
        self.payloads = []
        self.unexpected = []
        self.errors = []
        self.visited_links = []
        self.context = browser.new_context(locale=locale, service_workers="block", **context_options)
        # Model a visitor in positive tests. The default automated browser is tested separately.
        if not automation:
            self.context.add_init_script("Object.defineProperty(navigator, 'webdriver', {value: false});")
        if init:
            self.context.add_init_script(init)
        self.page = self.context.new_page()
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))

        def intercept(route):
            request = route.request
            url = urlsplit(request.url)
            if request.url == SCRIPT:
                self.tracker_requests.append(request.headers)
                if mode == "script-blocked":
                    return route.abort("blockedbyclient")
                return route.fulfill(content_type="application/javascript", body=tracker)
            if request.url == COLLECTOR:
                headers = {
                    "Access-Control-Allow-Origin": ORIGIN,
                    "Access-Control-Allow-Headers": "content-type,x-umami-website-id,x-umami-hostname,x-umami-cache",
                    "Access-Control-Allow-Methods": "OPTIONS,POST",
                }
                if request.method == "OPTIONS":
                    return route.fulfill(status=204, headers=headers)
                self.payloads.append(request.post_data_json)
                if mode == "offline":
                    return route.abort("internetdisconnected")
                return route.fulfill(
                    status=503 if mode == "http-error" else 200, headers=headers,
                    content_type="application/json", body="{}",
                )
            if request.url in allowed_links:
                self.visited_links.append(request.url)
                return route.fulfill(content_type="text/html", body="Intercepted external navigation")
            if url.hostname in ("joopererer.com", "www.joopererer.com", "127.0.0.1", "localhost"):
                name = url.path.lstrip("/")
                if not name or name.endswith("/"):
                    name += "index.html"
                path = (dist / name).resolve()
                if path.is_relative_to(dist) and path.is_file():
                    mime = mimetypes.guess_type(name)[0] or "application/octet-stream"
                    if mime == "application/pdf":
                        self.visited_links.append(request.url)
                    if mime == "video/mp4" and request.headers.get("range"):
                        data = path.read_bytes()
                        start, _, end = request.headers["range"].removeprefix("bytes=").partition("-")
                        start, end = int(start), min(int(end or len(data) - 1), len(data) - 1)
                        return route.fulfill(status=206, content_type=mime, body=data[start:end + 1], headers={
                            "Content-Range": f"bytes {start}-{end}/{len(data)}", "Accept-Ranges": "bytes",
                        })
                    return route.fulfill(path=path, content_type=mime)
                return route.fulfill(status=404, path=dist / "404.html", content_type="text/html")
            self.unexpected.append(request.url)
            return route.abort()

        self.context.route("**/*", intercept)

    def open(self, path, *, base=ORIGIN, referer=None):
        response = self.page.goto(base + path, referer=referer)
        assert response.status == 200 and not self.errors, (path, self.errors)

    def choice(self, value):
        details = self.page.locator("[data-analytics-page]")
        if details.get_attribute("open") is None:
            details.locator("summary").click()
        details.locator(f'[data-analytics-choice="{value}"]').click()

    @property
    def views(self):
        return [event for event in self.payloads if "name" not in event["payload"]]

    @property
    def events(self):
        return [event["payload"] for event in self.payloads if "name" in event["payload"]]

    def settle(self, *, scripts=0, payloads=0, events=None):
        deadline = monotonic() + 8
        while (len(self.tracker_requests) < scripts or len(self.views) < payloads or
               (events is not None and len(self.events) < events)) and monotonic() < deadline:
            self.page.wait_for_timeout(50)
        self.page.wait_for_timeout(150)
        assert not self.errors and not self.unexpected, (self.errors, self.unexpected)
        assert (len(self.tracker_requests), len(self.views)) == (scripts, payloads), (
            self.page.url, self.tracker_requests, self.payloads, scripts, payloads
        )
        if events is not None:
            assert len(self.events) == events, (self.page.url, self.events, events)

    def close(self):
        self.context.close()


def verify_disabled(browser, dist, tracker):
    with_fixture = Fixture(browser, dist, tracker, init=ALLOW)
    for path in ("/", "/fr/", "/zh/", "/easysave/", "/easysave/privacy/"):
        with_fixture.open(path)
        expect(with_fixture.page.locator("[data-analytics-page]")).to_have_count(0)
    with_fixture.settle()
    assert not with_fixture.tracker_requests and not with_fixture.payloads
    with_fixture.close()
    print("Default production / preview: no analytics markup or requests in three languages or EasySave.")


def verify_privacy(browser, dist, tracker, enabled):
    for locale, prefix, title in (
        ("en-US", "", "Portfolio privacy notice"),
        ("fr-FR", "fr/", "Confidentialité du portfolio"),
        ("zh-CN", "zh/", "作品集隐私说明"),
    ):
        width = {"en-US": 1440, "fr-FR": 320, "zh-CN": 390}[locale]
        fixture = Fixture(browser, dist, tracker, locale=locale, viewport={"width": width, "height": 844})
        path = f"/{prefix}privacy/"
        fixture.open(f"/{prefix}projects/")
        link = fixture.page.locator("footer [data-privacy-link]")
        expect(link).to_have_attribute("href", path)
        if enabled:
            link.click()
            expect(fixture.page).to_have_url(ORIGIN + path)
        else:
            preferences = path + "#analytics-preferences"
            fixture.page.locator(f'footer a[href="{preferences}"]').click()
            expect(fixture.page).to_have_url(ORIGIN + preferences)
            expect(fixture.page.locator("#analytics-preferences")).to_have_attribute("open", "")
        expect(fixture.page.locator("h1")).to_have_text(title)
        expect(fixture.page.locator('link[rel="canonical"]')).to_have_attribute("href", ORIGIN + path)
        expect(fixture.page.locator('link[rel="alternate"][hreflang]')).to_have_count(4)
        expect(fixture.page.locator("main a[href^='mailto:']")).to_have_count(1)
        if enabled:
            fixture.choice("allow")
            fixture.settle(events=0)
            assert fixture.page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth")
            fixture.open(f"/{prefix}resume/")
            fixture.settle(scripts=1, payloads=1, events=1)
            assert fixture.events[-1]["name"] == "resume_view"
            fixture.open(path)
            fixture.choice("deny")
            fixture.open(f"/{prefix}projects/unisearch/")
            fixture.settle(scripts=1, payloads=1, events=1)
        else:
            expect(fixture.page.locator("[data-analytics-page]")).to_have_attribute("data-analytics-enabled", "false")
            expect(fixture.page.locator('[data-analytics-choice="allow"]')).to_have_count(0)
            fixture.page.evaluate(f"() => {{ {ALLOW} }}")
            fixture.choice("deny")
            assert fixture.page.evaluate("JSON.parse(localStorage.getItem('portfolio-analytics-v1')).choice") == "deny"
            fixture.settle(events=0)
            assert fixture.page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth")
        fixture.close()
    print("Three privacy notices, footer links, canonical/hreflang and tracker-free preferences passed.")


def verify_enabled(browser, dist, tracker):
    assert sum(b"data-analytics-page=" in path.read_bytes() for path in dist.rglob("*.html")) == 45
    for prefix, lang, label in (
        ("", "en", "Analytics privacy"), ("fr/", "fr", "Confidentialité des statistiques"),
        ("zh/", "zh-CN", "统计隐私设置"),
    ):
        fixture = Fixture(browser, dist, tracker, locale=lang)
        path = f"/{prefix}projects/unisearch/"
        fixture.open(path + "?person=someone@example.test#private",
                     referer="https://referrer.example/private?q=secret")
        expect(fixture.page.locator("html")).to_have_attribute("lang", lang)
        expect(fixture.page.locator("[data-analytics-page] summary")).to_have_text(label)
        fixture.choice("deny")
        fixture.settle()
        fixture.choice("allow")
        fixture.settle(scripts=1, payloads=1, events=1)
        assert fixture.events[-1]["name"] == "project_view"
        assert "referer" not in fixture.tracker_requests[0]
        payload = fixture.views[0]
        assert payload["type"] == "event"
        assert payload["payload"]["url"] == path
        # A browser can suppress the synthetic referrer entirely before the tracker sees it.
        referrer = "https://referrer.example" if fixture.page.evaluate("document.referrer") else ""
        assert payload["payload"]["referrer"] == referrer
        assert set(payload["payload"]) == {"website", "hostname", "url", "referrer", "language", "screen"}
        assert payload["payload"]["website"] == "c48056b0-210d-45d0-b5be-f532ac6533f2"
        fixture.page.evaluate("""() => {
          history.replaceState(null, '', '?ignore=second#fragment');
          window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted:true}));
          return Promise.all([window.umami.track(), window.umami.identify('blocked'), window.umami.track('blocked')]);
        }""")
        fixture.choice("deny")
        fixture.choice("allow")
        fixture.settle(scripts=1, payloads=1, events=1)
        fixture.open(f"/{prefix}resume/")
        fixture.settle(scripts=2, payloads=2, events=2)  # A separate document is a new pageview.
        fixture.choice("deny")
        fixture.page.evaluate("window.umami.track()")
        fixture.open(f"/{prefix}projects/")
        fixture.settle(scripts=2, payloads=2)
        fixture.close()
    print("English, French and Chinese: opt-in, denial, withdrawal, payload allowlist and one pageview per document.")

    for init, automation, base in (
        (ALLOW, True, ORIGIN),
        (ALLOW, False, "https://www.joopererer.com"),
        (ALLOW, False, "http://localhost:4321"),
        (ALLOW, False, "http://127.0.0.1:4321"),
        (ALLOW + "localStorage.setItem('umami.disabled','1');", False, ORIGIN),
        (ALLOW + "Object.defineProperty(navigator,'globalPrivacyControl',{value:true});", False, ORIGIN),
        (ALLOW + "Object.defineProperty(navigator,'doNotTrack',{value:'1'});", False, ORIGIN),
        ("Object.defineProperty(window,'localStorage',{get(){throw Error('disabled')}});", False, ORIGIN),
        ("""localStorage.setItem('portfolio-analytics-v1','{"choice":"allow","expires":1}');""", False, ORIGIN),
    ):
        fixture = Fixture(browser, dist, tracker, automation=automation, init=init)
        fixture.open("/", base=base)
        if "throw Error" in init:
            fixture.choice("allow")
        fixture.settle()
        assert not fixture.tracker_requests and not fixture.payloads, (init, automation, base)
        fixture.close()
    print("Automation, localhost, preview hosts, maintainer exclusion, GPC/DNT and invalid storage fail closed.")

    fixture = Fixture(browser, dist, tracker, init=ALLOW, locale="fr-FR")
    fixture.open("/")
    expect(fixture.page).to_have_url(ORIGIN + "/fr/")
    fixture.settle(scripts=1, payloads=1)
    assert [event["payload"]["url"] for event in fixture.views] == ["/fr/"]
    for path in ("/easysave/", "/easysave/privacy/", "/missing-test-route/"):
        fixture.page.goto(ORIGIN + path)
        expect(fixture.page.locator("[data-analytics-page]")).to_have_count(0)
    fixture.settle(scripts=1, payloads=1)
    fixture.close()
    print("Only the final system-language landing is counted. Legacy routes and 404 do not load analytics.")

    fixture = Fixture(browser, dist, tracker)
    fixture.open("/projects/")
    fixture.choice("allow")
    fixture.settle(scripts=1, payloads=1)
    other_tab = fixture.context.new_page()
    other_tab.goto(ORIGIN + "/resume/")
    fixture.settle(scripts=2, payloads=2)
    other_tab.locator("[data-analytics-page] summary").click()
    other_tab.locator('[data-analytics-choice="deny"]').click()
    expect(fixture.page.locator("[data-analytics-status]")).to_have_text("Analytics off.")
    fixture.page.evaluate("window.umami.track()")
    fixture.settle(scripts=2, payloads=2)
    fixture.close()
    print("Withdrawal reaches other open documents in the same browser.")

    for mode in ("script-blocked", "offline", "http-error"):
        fixture = Fixture(browser, dist, tracker, init=ALLOW, mode=mode)
        fixture.open("/projects/unisearch/")
        payloads = 0 if mode == "script-blocked" else 1
        fixture.settle(scripts=1, payloads=payloads)
        fixture.page.locator(".cover-button").click()
        expect(fixture.page.locator("dialog")).to_be_visible()
        fixture.page.keyboard.press("Escape")
        fixture.page.locator(".language-switch summary").click()
        fixture.page.locator(".language-switch [data-language=fr]").click()
        expect(fixture.page).to_have_url(ORIGIN + "/fr/projects/unisearch/")
        fixture.settle(scripts=2, payloads=payloads * 2)
        fixture.open("/fr/resume/")
        fixture.page.locator("#track").select_option(index=2)
        with fixture.page.expect_download() as downloaded:
            fixture.page.locator("#download").click()
        assert downloaded.value.suggested_filename == "CV_Jiawei_LI_Public_Web.pdf"
        fixture.settle(scripts=3, payloads=payloads * 3)
        fixture.close()
    print("Script blocked, collector offline and collector 503: gallery, language navigation and PDF download passed.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dist", type=Path, required=True)
    parser.add_argument("--tracker", type=Path, required=True, help="Local copy of the public Cloud tracker JS")
    parser.add_argument("--chromium", help="Path to a local Chromium executable")
    parser.add_argument("--browser", choices=("chromium", "firefox"), default="chromium")
    parser.add_argument("--disabled", action="store_true", help="Expected for a default build or a preview build")
    args = parser.parse_args()
    with sync_playwright() as pw:
        if args.browser == "firefox":
            browser = pw.firefox.launch()
        else:
            browser = pw.chromium.launch(executable_path=args.chromium, args=["--disable-background-networking"])
        verify = verify_disabled if args.disabled else verify_enabled
        dist, tracker = args.dist.resolve(), args.tracker.read_bytes()
        verify(browser, dist, tracker)
        verify_privacy(browser, dist, tracker, not args.disabled)
        browser.close()


if __name__ == "__main__":
    main()
