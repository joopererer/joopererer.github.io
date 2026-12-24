"""Verify W6-B against the real tracker with all network traffic intercepted."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

from analytics_browser import ALLOW, ORIGIN, Fixture


ROOT = Path(__file__).resolve().parents[1]
PROJECTS = json.loads((ROOT / "src/content/project-facts.json").read_text(encoding="utf-8"))
PDFS = json.loads((ROOT / "src/content/public-assets.json").read_text(encoding="utf-8"))["pdfs"]


def event(fixture, name, data):
    payload = fixture.events[-1]
    assert payload["name"] == name and payload["data"] == data, payload
    assert set(payload) == {"website", "hostname", "url", "referrer", "name", "data"}, payload
    assert payload["hostname"] == "joopererer.com" and payload["referrer"] == "", payload
    assert not any(c in payload["url"] for c in ("?", "#", "@")), payload


def verify_projects(browser, dist, tracker):
    urls = (urlsplit(link["url"]) for project in PROJECTS for link in project["links"])
    destinations = [url._replace(path=url.path or "/").geturl() for url in urls]
    fixture = Fixture(browser, dist, tracker, init=ALLOW, allowed_links=destinations)
    pages = events = 0
    link_types = set()
    audited = 0
    for locale, prefix in (("en", ""), ("fr", "fr/"), ("zh", "zh/")):
        for project in PROJECTS:
            fixture.open(f"/{prefix}projects/{project['slug']}/?search=secret@example.test#private")
            pages += 1
            events += 1
            fixture.settle(scripts=pages, payloads=pages, events=events)
            data = {"project_id": project["slug"], "locale": locale}
            event(fixture, "project_view", data)
            if locale != "en":
                continue
            rendered = fixture.page.locator("[data-project-event]")
            assert rendered.count() == len(project["links"]), project["slug"]
            for index, link in enumerate(rendered.all()):
                url = link.evaluate("anchor => anchor.href")
                name = link.get_attribute("data-project-event")
                platform = link.get_attribute("data-platform")
                host = urlsplit(url).hostname
                expected_platform = {"play.google.com": "android", "chromewebstore.google.com": "chrome"}.get(host)
                expected_name = ("project_store_click" if expected_platform else
                                 "project_github_click" if host == "github.com" else "project_website_click")
                assert (name, platform) == (expected_name, expected_platform), (url, name, platform)
                audited += 1
                if (name, platform) in link_types:
                    continue
                expect(link).to_have_attribute("target", "_blank")
                # Exercise the native navigation without invoking browser-specific store handlers.
                landing = ORIGIN + "/mock-outbound/"
                outgoing = Fixture(browser, dist, tracker, init=ALLOW, allowed_links=[landing])
                outgoing.open(f"/projects/{project['slug']}/")
                outgoing.settle(scripts=1, payloads=1, events=1)
                mock_link = outgoing.page.locator("[data-project-event]").nth(index)
                mock_link.evaluate("(anchor, landing) => { anchor.href = landing; anchor.target = '_self'; }", landing)
                mock_link.click()
                expect(outgoing.page).to_have_url(landing)
                assert outgoing.visited_links == [landing]
                outgoing.settle(scripts=1, payloads=1, events=2)
                event(outgoing, name, {**data, **({"platform": platform} if platform else {})})
                if platform == "android":
                    print("Mock project store payload:", outgoing.events[-1])
                outgoing.close()
                link_types.add((name, platform))
    assert link_types == {
        ("project_github_click", None), ("project_website_click", None),
        ("project_store_click", "android"), ("project_store_click", "chrome"),
    }
    fixture.close()
    print(f"33 localized project documents, {audited} CTA mappings and {len(link_types)} intercepted link activations passed.")


def verify_cvs(browser, dist, tracker):
    fixture = Fixture(browser, dist, tracker, init=ALLOW)
    pages = events = 0
    for locale, path, keys in (
        ("en", "/resume/", ["en"]), ("zh", "/zh/resume/", ["zh"]),
        ("fr", "/fr/resume/", ["mobile", "systems", "web"]),
    ):
        fixture.open(path)
        pages += 1
        events += 1
        fixture.settle(scripts=pages, payloads=pages, events=events)
        event(fixture, "resume_view", {"locale": locale})
        for key in keys:
            pdf = PDFS[key]
            if locale == "fr":
                fixture.page.locator("#track").select_option(pdf["path"])
            data = {"cv_id": f"general-{key}" if key in ("en", "zh") else key,
                    "cv_revision": pdf["sha256"][:16], "locale": locale}
            preview = fixture.page.locator("#preview-pdf")
            expect(preview).to_have_attribute("href", pdf["path"])
            expect(preview).to_have_attribute("target", "_blank")
            assert preview.get_attribute("download") is None
            with fixture.context.expect_page() as opened:
                preview.click()
            popup = opened.value
            expect(popup).to_have_url(ORIGIN + pdf["path"])
            popup.wait_for_load_state()
            assert fixture.visited_links[-1] == ORIGIN + pdf["path"]
            popup.close()
            fixture.page.bring_to_front()
            events += 1
            fixture.settle(scripts=pages, payloads=pages, events=events)
            event(fixture, "cv_preview", data)
            with fixture.page.expect_download() as downloaded:
                fixture.page.locator("#download").click()
            download = downloaded.value
            assert download.suggested_filename == Path(pdf["path"]).name
            assert sha256(download.path().read_bytes()).hexdigest() == pdf["sha256"]
            events += 1
            fixture.settle(scripts=pages, payloads=pages, events=events)
            event(fixture, "cv_download", data)
    print("Mock CV payload:", fixture.events[-1])
    fixture.close()
    print("Three online resume visits, five PDF previews and five byte-verified downloads passed.")


def verify_interactions(browser, dist, tracker):
    fixture = Fixture(browser, dist, tracker, init=ALLOW)
    fixture.open("/projects/")
    page = fixture.page
    page.locator("#search").fill("someone@example.test")
    page.locator("#reset").click()
    page.locator("#theme").click()
    fixture.settle(scripts=1, payloads=1, events=0)
    page.locator("[data-project=unisearch] a").first.click()
    expect(page).to_have_url(ORIGIN + "/projects/unisearch/")
    fixture.settle(scripts=2, payloads=2, events=1)
    page.locator(".cover-button").click()
    dialog = page.locator("dialog")
    expect(dialog).to_be_visible()
    fixture.settle(scripts=2, payloads=2, events=2)
    event(fixture, "gallery_open", {"project_id": "unisearch", "locale": "en"})
    dialog.locator("[data-next]").click()
    page.keyboard.press("Escape")
    page.evaluate("""() => {
      history.replaceState(null, '', '?ignore=second#fragment');
      window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted:true}));
      return window.umami.track('project_view', {project_id:'unisearch',locale:'en',email:'secret@example.test'});
    }""")
    fixture.settle(scripts=2, payloads=2, events=2)
    page.reload()
    fixture.settle(scripts=3, payloads=3, events=3)
    event(fixture, "project_view", {"project_id": "unisearch", "locale": "en"})

    fixture.open("/projects/shredly/")
    video = page.locator("video")
    fixture.settle(scripts=4, payloads=4, events=4)
    assert video.evaluate("el => el.paused && !el.autoplay")
    video.evaluate("el => el.play()")
    page.wait_for_function("document.querySelector('video').currentTime > 0.1")
    video.evaluate("el => { el.pause(); el.currentTime = 0; }")
    fixture.settle(scripts=4, payloads=4, events=4)
    video.focus()
    page.keyboard.press("Space")
    page.wait_for_function("document.querySelector('video').currentTime > 0.1")
    fixture.settle(scripts=4, payloads=4, events=5)
    event(fixture, "demo_play", {"project_id": "shredly", "locale": "en"})
    page.keyboard.press("Space")
    page.keyboard.press("Space")
    fixture.settle(scripts=4, payloads=4, events=5)

    # Leave the native click intact for the client's document listener, but avoid the OS mail handler.
    page.evaluate("""() => window.addEventListener('click', event => {
      if (event.target.closest('a[data-contact]')) event.preventDefault();
    })""")
    page.locator("a[data-contact=email]").dblclick()
    fixture.settle(scripts=4, payloads=4, events=6)
    event(fixture, "contact_click", {"channel": "email"})
    print("Mock contact payload:", fixture.events[-1])
    fixture.close()

    fixture = Fixture(browser, dist, tracker, init=ALLOW, viewport={"width": 390, "height": 844},
                      is_mobile=True, has_touch=True, locale="zh-CN")
    fixture.open("/zh/projects/unisearch/")
    fixture.page.locator(".cover-button").tap()
    expect(fixture.page.locator("dialog")).to_be_visible()
    fixture.settle(scripts=1, payloads=1, events=2)
    event(fixture, "gallery_open", {"project_id": "unisearch", "locale": "zh"})
    fixture.close()
    print("Catalog, search privacy, gallery/touch, playback, rapid click, refresh and history checks passed.")


def verify_consent(browser, dist, tracker):
    fixture = Fixture(browser, dist, tracker, init=ALLOW + """
      Object.defineProperty(document, 'prerendering', {value:true, configurable:true});
    """)
    fixture.open("/projects/unisearch/")
    fixture.settle(events=0)
    fixture.page.evaluate("""() => {
      Object.defineProperty(document, 'prerendering', {value:false});
      document.dispatchEvent(new Event('prerenderingchange'));
    }""")
    fixture.settle(scripts=1, payloads=1, events=1)
    fixture.close()

    fixture = Fixture(browser, dist, tracker)
    fixture.open("/projects/unisearch/")
    page = fixture.page
    page.locator(".cover-button").click()
    page.keyboard.press("Escape")
    fixture.choice("deny")
    fixture.settle(events=0)
    fixture.choice("allow")
    fixture.settle(scripts=1, payloads=1, events=1)
    event(fixture, "project_view", {"project_id": "unisearch", "locale": "en"})
    fixture.choice("deny")
    fixture.choice("allow")
    fixture.settle(scripts=1, payloads=1, events=1)
    fixture.open("/projects/unisearch/")
    fixture.settle(scripts=2, payloads=2, events=2)
    other_tab = fixture.context.new_page()
    other_tab.goto(ORIGIN + "/resume/")
    fixture.settle(scripts=3, payloads=3, events=3)
    other_tab.locator("[data-analytics-page] summary").click()
    other_tab.locator('[data-analytics-choice="deny"]').click()
    expect(page.locator("[data-analytics-status]")).to_have_text("Analytics off.")
    page.bring_to_front()
    page.locator(".cover-button").click()
    expect(page.locator("dialog")).to_be_visible()
    fixture.settle(scripts=3, payloads=3, events=3)
    fixture.close()

    fixture = Fixture(browser, dist, tracker)
    fixture.open("/fr/resume/")
    with fixture.page.expect_download():
        fixture.page.locator("#download").click()
    fixture.settle(events=0)
    fixture.choice("allow")
    fixture.settle(scripts=1, payloads=1, events=1)
    event(fixture, "resume_view", {"locale": "fr"})
    fixture.choice("deny")
    fixture.choice("allow")
    fixture.settle(scripts=1, payloads=1, events=1)
    fixture.close()

    fixture = Fixture(browser, dist, tracker)
    fixture.open("/projects/shredly/")
    video = fixture.page.locator("video")
    video.focus()
    fixture.page.keyboard.press("Space")
    fixture.page.wait_for_function("document.querySelector('video').currentTime > 0.1")
    fixture.settle(events=0)
    fixture.choice("allow")
    fixture.settle(scripts=1, payloads=1, events=1)
    event(fixture, "project_view", {"project_id": "shredly", "locale": "en"})
    fixture.close()

    for mode in ("script-blocked", "offline", "http-error"):
        fixture = Fixture(browser, dist, tracker, mode=mode, init=ALLOW)
        fixture.open("/resume/")
        hosted = 0 if mode == "script-blocked" else 1
        fixture.settle(scripts=1, payloads=hosted, events=hosted)
        with fixture.context.expect_page() as opened:
            fixture.page.locator("#preview-pdf").click()
        popup = opened.value
        expect(popup).to_have_url(ORIGIN + PDFS["en"]["path"])
        popup.close()
        fixture.page.bring_to_front()
        with fixture.page.expect_download() as downloaded:
            fixture.page.locator("#download").click()
        assert downloaded.value.suggested_filename == Path(PDFS["en"]["path"]).name
        fixture.settle(scripts=1, payloads=hosted, events=hosted * 3)
        fixture.close()
    print("Prerender activation, no replay after opt-in, cross-tab withdrawal, and tracker failures passed.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dist", type=Path, required=True)
    parser.add_argument("--tracker", type=Path, required=True)
    parser.add_argument("--chromium")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium, args=["--disable-background-networking"])
        for verify in (verify_projects, verify_cvs, verify_interactions, verify_consent):
            verify(browser, args.dist.resolve(), args.tracker.read_bytes())
        browser.close()


if __name__ == "__main__":
    main()
