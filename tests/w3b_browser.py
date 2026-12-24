"""Run Playwright checks against verified dist. Set PORTFOLIO_CHROMIUM for a custom Chromium."""
from hashlib import sha256
import json
import os
from pathlib import Path
import subprocess
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.environ.get("PORTFOLIO_BROWSER_OUTPUT", ROOT / "docs/portfolio/w3b-screenshots"))
OUT.mkdir(parents=True, exist_ok=True)
FACTS = json.loads((ROOT / "src/content/project-facts.json").read_text(encoding="utf-8"))
PDFS = json.loads((ROOT / "src/content/public-assets.json").read_text(encoding="utf-8"))["pdfs"]
SLUGS = [p["slug"] for p in FACTS]
FEATURED = ["unisearch", "openpick", "shredly", "easysave", "chunkreader", "online-album-plugin"]
PAGES = ["", "projects/", "resume/", "privacy/"] + ["projects/" + slug + "/" for slug in SLUGS]


def check_matrix(browser, base):
    errors = []
    for width, height in [(320, 800), (390, 844), (1024, 768), (1440, 900)]:
        for theme in ("light", "dark"):
            context = browser.new_context(viewport={"width": width, "height": height},
                                          locale="en-US", color_scheme=theme, has_touch=width < 500, is_mobile=width < 500)
            page = context.new_page()
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
            page.on("response", lambda r: errors.append(f"{r.status} {r.url}") if r.status >= 400 else None)
            for lang in ("en", "fr", "zh-CN"):
                locale = lang.split("-")[0]
                prefix = "" if locale == "en" else locale + "/"
                for suffix in PAGES:
                    url = base + prefix + suffix
                    assert page.goto(url).status == 200 and page.url == url, url
                    expect(page.locator("html")).to_have_attribute("lang", lang)
                    expect(page.locator("html")).to_have_attribute("data-theme", theme)
                    expect(page.locator("h1")).to_have_count(1)
                    assert page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth"), (url, width)
                    broken = page.locator("main img[src]").evaluate_all(
                        "async imgs => (await Promise.all(imgs.map(async i => {"
                        "i.loading = 'eager'; try { await i.decode(); return null; } catch { return i.src; }"
                        "}))).filter(Boolean)")
                    assert not broken, (url, broken)
                    if suffix in ("", "projects/"):
                        listed = page.locator("[data-project]").evaluate_all("cards => cards.map(c => c.dataset.project)")
                        assert listed == (SLUGS if suffix else FEATURED), (url, listed)
                    if (width, locale, theme) in (
                        (1440, "en", "light"), (390, "en", "light"), (1440, "fr", "dark"),
                        (320, "fr", "light"), (390, "zh", "dark"), (1024, "zh", "light"),
                    ) and suffix in ("", "projects/", "resume/", "projects/unisearch/"):
                        label = suffix.strip("/").replace("/", "-") or "home"
                        page.screenshot(path=OUT / f"{label}-{locale}-{theme}-{width}.png", full_page=True)
            assert not errors, errors
            context.close()
            print(f"{width}×{height} {theme}: {len(PAGES) * 3} routes, language, viewport, decoded images, console passed", flush=True)


def language_link(page, locale):
    page.locator(".language-switch summary").click()
    page.locator(f".language-switch [data-language={locale}]").click()


def check_languages(browser, base):
    for locale, prefix in [("fr-FR", "fr/"), ("zh-CN", "zh/"), ("en-US", "")]:
        context = browser.new_context(locale=locale)
        page = context.new_page()
        page.goto(base)
        expect(page).to_have_url(base + prefix)
        context.close()
    context = browser.new_context(locale="fr-FR")
    page = context.new_page()
    page.goto(base + "fr/projects/unisearch/?review=1")
    language_link(page, "zh")
    expect(page).to_have_url(base + "zh/projects/unisearch/?review=1")
    page.go_back()
    expect(page).to_have_url(base + "fr/projects/unisearch/?review=1")
    page.go_forward()
    expect(page).to_have_url(base + "zh/projects/unisearch/?review=1")
    page.goto(base)
    expect(page).to_have_url(base + "zh/")
    language_link(page, "en")
    page.reload()
    expect(page).to_have_url(base)
    for path in ["fr/projects/unisearch/", "projects/unisearch/", "easysave/privacy/"]:
        page.goto(base + path)
        expect(page).to_have_url(base + path)
    context.close()

    context = browser.new_context(locale="fr-FR")
    context.add_init_script("Object.defineProperty(window, 'localStorage', { get() { throw new Error('test denied storage'); } });")
    page = context.new_page()
    page.goto(base)
    expect(page).to_have_url(base + "fr/")
    language_link(page, "en")
    expect(page).to_have_url(base)
    context.close()

    context = browser.new_context(locale="zh-CN", java_script_enabled=False)
    page = context.new_page()
    for suffix in PAGES:
        assert page.goto(base + suffix).status == 200
        expect(page.locator("h1")).to_be_visible()
        for locale in ("fr", "zh"):
            language_link(page, locale)
            expect(page).to_have_url(base + locale + "/" + suffix)
            expect(page.locator("h1")).to_be_visible()
    page.goto(base + "fr/resume/")
    expect(page.locator("noscript a[download]")).to_have_count(3)
    expect(page.locator("noscript a[target=_blank]")).to_have_count(3)
    context.close()
    print(f"Language detection, preferences, history, blocked storage and {len(PAGES) * 3} no-JS routes passed.", flush=True)


def check_controls(browser, base):
    context = browser.new_context(color_scheme="dark", viewport={"width": 1440, "height": 900}, accept_downloads=True)
    page = context.new_page()
    page.goto(base + "fr/projects/")
    expect(page.locator("#theme")).to_have_attribute("aria-pressed", "true")
    page.emulate_media(color_scheme="light")
    expect(page.locator("html")).to_have_attribute("data-theme", "light")
    page.locator("#theme").click()
    page.reload()
    expect(page.locator("html")).to_have_attribute("data-theme", "dark")
    page.locator("[data-category=Mobile]").click()
    assert page.locator("[data-project]:visible").count() == sum(p["category"] == "Mobile" for p in FACTS)
    page.locator("#status").select_option("Released")
    assert page.locator("[data-project]:visible").count() == sum(p["category"] == "Mobile" and p["status"] == "Released" for p in FACTS)
    page.locator("#search").fill("no matching project here")
    expect(page.locator(".empty")).to_be_visible()
    page.locator("#reset").click()
    expect(page.locator("#search")).to_be_focused()
    expect(page.locator("[data-project]:visible")).to_have_count(11)
    page.locator("#search").fill("chunkreader")
    expect(page.locator("[data-project]:visible")).to_have_count(1)

    page.goto(base + "projects/unisearch/")
    trigger = page.locator(".cover-button")
    trigger.click()
    dialog = page.locator("dialog")
    expect(dialog.locator("[data-prev]")).to_be_disabled()
    dialog.locator("[data-next]").click()
    page.keyboard.press("ArrowRight")
    expect(dialog.locator(".media-nav")).to_contain_text("3 /")
    page.keyboard.press("ArrowLeft")
    expect(dialog.locator(".media-nav")).to_contain_text("2 /")
    page.screenshot(path=OUT / "gallery-en-dark-1440.png")
    page.keyboard.press("Escape")
    expect(trigger).to_be_focused()
    trigger.click()
    page.mouse.click(5, 5)
    expect(dialog).not_to_be_visible()
    expect(trigger).to_be_focused()
    trigger.click()
    dialog.locator("[data-close]").click()
    expect(trigger).to_be_focused()
    page.goto(base + "projects/easysave/")
    page.locator(".cover-button").click()
    expect(dialog.locator("[data-next]")).not_to_be_visible()
    expect(dialog.locator(".media-nav")).to_contain_text("1 / 1")
    page.goto(base + "projects/video-clip-manager/")
    expect(page.locator("[data-slide]")).to_have_count(0)

    page.goto(base + "projects/shredly/")
    video = page.locator("video")
    assert video.evaluate("v => v.controls && v.muted && v.paused && !v.autoplay")
    video.scroll_into_view_if_needed()
    video.focus()
    page.keyboard.press("Space")
    page.wait_for_function("document.querySelector('video').currentTime > .1")
    page.screenshot(path=OUT / "video-en-dark-1440.png")
    page.route("**/demo-silent.mp4", lambda route: route.abort())
    page.reload()
    video.focus()
    page.keyboard.press("Space")
    expect(page.locator("[data-video-error]")).to_be_visible()
    page.unroute("**/demo-silent.mp4")

    for key, entry in PDFS.items():
        prefix = "" if key == "en" else "zh/" if key == "zh" else "fr/"
        page.goto(base + prefix + "resume/")
        if prefix == "fr/":
            page.locator("#track").select_option(entry["path"])
        with page.expect_download() as downloaded:
            page.locator("#download").click()
        download = downloaded.value
        assert download.suggested_filename == Path(entry["path"]).name
        assert sha256(download.path().read_bytes()).hexdigest() == entry["sha256"]
    page.evaluate("window.print = () => document.body.dataset.printInvoked = 'true'")
    page.locator("#print").click()
    expect(page.locator("body")).to_have_attribute("data-print-invoked", "true")
    page.emulate_media(media="print")
    expect(page.locator(".bar")).not_to_be_visible()
    expect(page.locator(".resume-card")).to_be_visible()
    context.close()
    print("Theme, catalog, keyboard gallery, video playback and failure, 5 downloads and print passed.", flush=True)


def check_touch(browser, base):
    context = browser.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True,
                                  locale="zh-CN", reduced_motion="reduce")
    page = context.new_page()
    page.goto(base + "zh/projects/unisearch/")
    page.locator(".cover-button").tap()
    image = page.locator(".media-preview")
    image.evaluate("img => img.decode()")
    box = image.bounding_box()
    x, y = box["x"] + box["width"] * .75, box["y"] + box["height"] * .5
    session = context.new_cdp_session(page)
    session.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
    for distance in (20, 45, 70):
        session.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x - distance, "y": y}]})
    session.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    expect(page.locator(".media-nav")).to_contain_text("2 /")
    page.screenshot(path=OUT / "gallery-zh-light-390.png")
    close = page.locator("[data-close]").bounding_box()
    point = {"x": close["x"] + close["width"] / 2, "y": close["y"] + close["height"] / 2}
    session.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [point]})
    session.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    expect(page.locator("dialog")).not_to_be_visible()
    expect(page.locator(".cover-button")).to_be_focused()
    context.close()
    print("Mobile touch swipe, reduced motion and focus restoration passed.", flush=True)


def check_accessibility(browser, base, axe_path):
    for theme in ("light", "dark"):
        context = browser.new_context(color_scheme=theme, viewport={"width": 390, "height": 844},
                                      locale="en-US", is_mobile=True, has_touch=True)
        page = context.new_page()
        for prefix in ("", "fr/", "zh/"):
            for path in ("", "projects/", "resume/", "projects/unisearch/"):
                page.goto(base + prefix + path)
                page.add_script_tag(path=axe_path)
                result = page.evaluate("""async () => {
                    const result = await axe.run({runOnly: {
                        type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']
                    }});
                    return result.violations.map(v => [v.id, v.nodes.map(node => node.target)]);
                }""")
                assert not result, (theme, prefix + path, result)
        context.close()
    print("Axe WCAG A/AA: 24 page, locale and theme combinations passed.", flush=True)


def main():
    process = subprocess.Popen(
        ["node.exe", "scripts/preview.mjs"], cwd=ROOT, env={**os.environ, "PORT": "0"},
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
    )
    try:
        line = process.stdout.readline().strip()
        assert line.startswith("Portfolio preview: http://127.0.0.1:"), line
        base = line.split("preview: ", 1)[1]
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(executable_path=os.environ.get("PORTFOLIO_CHROMIUM"))
            check_languages(browser, base)
            check_controls(browser, base)
            check_touch(browser, base)
            check_matrix(browser, base)
            if axe_path := os.environ.get("PORTFOLIO_AXE_PATH"):
                check_accessibility(browser, base, axe_path)
            browser.close()
    finally:
        process.terminate()
        process.wait(timeout=10)


if __name__ == "__main__":
    main()
