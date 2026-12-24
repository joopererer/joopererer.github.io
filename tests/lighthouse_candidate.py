"""Measure the verified production tree with an independently installed Lighthouse CLI."""
import argparse
import json
import os
from pathlib import Path
from statistics import median
import subprocess
from tempfile import TemporaryDirectory
from time import monotonic, sleep

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ROUTES = {"home-en": "", "catalog-fr": "fr/projects/", "detail-en": "projects/unisearch/",
          "resume-zh": "zh/resume/"}
CATEGORIES = ("performance", "accessibility", "seo")
METRICS = ("largest-contentful-paint", "cumulative-layout-shift", "first-contentful-paint", "total-blocking-time")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--resume", action="store_true", help="Reuse completed reports for the same build and settings")
    options = parser.parse_args()
    cli = Path(os.environ["PORTFOLIO_LIGHTHOUSE_CLI"])
    chrome = os.environ.get("CHROME_PATH")
    output = Path(os.environ["PORTFOLIO_LIGHTHOUSE_OUTPUT"])
    output.mkdir(parents=True, exist_ok=True)
    env = {**os.environ, "PORT": "0"}
    process = subprocess.Popen(
        ["node", "scripts/preview.mjs", "--production"], cwd=ROOT, env=env,
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
    )
    try:
        startup = process.stdout.readline().strip()
        assert startup.startswith("Portfolio preview: http://127.0.0.1:"), startup
        base = startup.split("preview: ", 1)[1]
        summary = {}
        with sync_playwright() as playwright:
            for profile in ("mobile", "desktop"):
                for name, path in ROUTES.items():
                    samples = []
                    for number in (1, 2, 3):
                        report = output / f"{profile}-{name}-{number}.json"
                        if not (options.resume and report.is_file()):
                            run_audit(playwright, chrome, output, cli, base + path, profile, report, env)
                        result = json.loads(report.read_text(encoding="utf-8"))
                        assert not result.get("runtimeError"), result.get("runtimeError")
                        score = {k: result["categories"][k]["score"] * 100 for k in CATEGORIES}
                        metrics = {k: result["audits"][k]["numericValue"] for k in METRICS}
                        samples.append({**score, **metrics})
                        print(profile, name, number, score, metrics, flush=True)
                    summary[f"{profile}-{name}"] = {k: median(s[k] for s in samples) for k in samples[0]}
        (output / "median.json").write_text(json.dumps(summary, indent=2) + "\n", encoding="utf-8")
    finally:
        process.terminate()
        process.wait(timeout=10)


def run_audit(playwright, chrome, output, cli, url, profile, report, env):
    with TemporaryDirectory(prefix="chrome-", dir=output) as user_data:
        context = playwright.chromium.launch_persistent_context(
            user_data, executable_path=chrome, locale="en-US",
            args=["--remote-debugging-port=0"],
        )
        try:
            port_file = Path(user_data) / "DevToolsActivePort"
            deadline = monotonic() + 10
            while not port_file.is_file() and monotonic() < deadline:
                sleep(0.1)
            port = port_file.read_text().splitlines()[0]
            args = [
                "node", str(cli), url, "--port=" + port,
                "--only-categories=" + ",".join(CATEGORIES),
                "--output=json", "--output-path=" + str(report),
                "--max-wait-for-load=15000",
            ]
            if profile == "desktop":
                args.append("--preset=desktop")
            subprocess.run(args, cwd=ROOT, env=env, check=True, timeout=90)
        finally:
            context.close()


if __name__ == "__main__":
    main()
