import hashlib
import json
import os
import re
import shutil
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import zipfile
from pathlib import Path

BACKOFF_SECONDS = (5, 10, 20, 30, 45)
MAX_RETRY_SECONDS = 180
REQUEST_TIMEOUT = 30
RETRYABLE_HTTP = {404, 408, 429, 500, 502, 503, 504}
SHA256_RE = re.compile(r"^sha256:([0-9a-f]{64})$")


class FatalError(RuntimeError):
    """Non-retryable verification, identity, permission, or integrity error."""


class RetryableError(RuntimeError):
    """Transient visibility, network, or server error eligible for bounded retry."""


class SafeRedirectHandler(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        destination = urllib.parse.urlparse(newurl)
        if destination.scheme != "https" or destination.port not in (443, None) or destination.username is not None:
            raise FatalError("Artifact download redirected to an unsafe URL")
        new_req = super().redirect_request(req, fp, code, msg, headers, newurl)
        if new_req is None:
            return None
        old_host = urllib.parse.urlparse(req.full_url).hostname
        new_host = destination.hostname
        if old_host != new_host:
            new_req.remove_header("Authorization")
            new_req.remove_header("X-github-api-version")
        return new_req


def build_opener():
    return urllib.request.build_opener(SafeRedirectHandler())


def api_headers(token):
    return {
        "Accept": "application/vnd.github+json",
        "Authorization": f"Bearer {token}",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "joopererer-portfolio-release-verify",
    }


def http_get_bytes(opener, url, headers, *, timeout):
    req = urllib.request.Request(url, headers=headers, method="GET")
    try:
        with opener.open(req, timeout=timeout()) as resp:
            return resp.read()
    except urllib.error.HTTPError as exc:
        if exc.code in RETRYABLE_HTTP:
            raise RetryableError(f"HTTP {exc.code} from {url}") from exc
        raise FatalError(f"Non-retryable HTTP {exc.code} from {url}") from exc
    except (urllib.error.URLError, TimeoutError, OSError) as exc:
        raise RetryableError(f"Network error accessing {url}: {exc}") from exc


def find_artifact_in_run(opener, repo, run_id, artifact_id, expected_name, token, timeout):
    headers = api_headers(token)
    expected_url = (
        f"https://api.github.com/repos/{repo}/actions/artifacts/{artifact_id}/zip"
    )
    page = 1
    while True:
        list_url = (
            f"https://api.github.com/repos/{repo}/actions/runs/{run_id}"
            f"/artifacts?per_page=100&page={page}"
        )
        raw = http_get_bytes(opener, list_url, headers, timeout=timeout)
        try:
            data = json.loads(raw.decode("utf-8"))
        except Exception as exc:
            raise FatalError(f"Invalid JSON from artifacts API: {exc}") from exc
        if not isinstance(data, dict) or not isinstance(data.get("artifacts"), list):
            raise FatalError("Unexpected artifacts API response shape")
        artifacts = data["artifacts"]
        total_count = data.get("total_count", len(artifacts))
        for item in artifacts:
            if not isinstance(item, dict):
                continue
            if item.get("id") == artifact_id:
                if item.get("name") != expected_name:
                    raise FatalError(
                        f"Artifact name mismatch: expected {expected_name!r}, got {item.get('name')!r}"
                    )
                if item.get("expired") is not False:
                    raise FatalError(f"Artifact {artifact_id} is expired or missing flag")
                wf_run = item.get("workflow_run") or {}
                if wf_run.get("id") != run_id:
                    raise FatalError(
                        f"Artifact workflow_run.id mismatch: expected {run_id}, got {wf_run.get('id')!r}"
                    )
                digest = item.get("digest") or ""
                if not SHA256_RE.match(digest):
                    raise FatalError(f"Missing or invalid artifact digest: {digest!r}")
                dl_url = item.get("archive_download_url") or ""
                if dl_url != expected_url:
                    raise FatalError(
                        f"Unexpected archive_download_url: {dl_url!r} (expected {expected_url!r})"
                    )
                return item
        if page * 100 >= total_count or not artifacts:
            break
        page += 1
    raise RetryableError(
        f"Artifact ID {artifact_id} not yet visible in run {run_id}"
    )


def extract_and_verify_zip(zip_path, expected_digest, download_dir):
    match = SHA256_RE.match(expected_digest)
    if not match:
        raise FatalError(f"Invalid expected digest format: {expected_digest!r}")
    expected_hex = match.group(1)
    actual_hex = hashlib.sha256(zip_path.read_bytes()).hexdigest()
    if actual_hex != expected_hex:
        raise FatalError(
            f"Artifact ZIP SHA-256 mismatch: expected {expected_hex}, got {actual_hex}"
        )
    try:
        with zipfile.ZipFile(zip_path, "r") as zf:
            names = zf.namelist()
            if names != ["artifact.tar"]:
                raise FatalError(
                    f"Unexpected ZIP entries: {names!r} (expected ['artifact.tar'])"
                )
            info = zf.getinfo("artifact.tar")
            if (info.external_attr >> 16) & 0o170000 == 0o120000:
                raise FatalError("Refusing symlink artifact.tar inside ZIP")
            tar_path = download_dir / "artifact.tar"
            with zf.open(info, "r") as src, open(tar_path, "wb") as dst:
                shutil.copyfileobj(src, dst)
    except zipfile.BadZipFile as exc:
        raise FatalError(f"Corrupt artifact ZIP: {exc}") from exc
    return actual_hex


def download_with_retry(
    *,
    repo,
    run_id_str,
    artifact_id_str,
    expected_name,
    token,
    download_dir,
    opener=None,
    sleep_fn=time.sleep,
    monotonic_fn=time.monotonic,
    backoff_seconds=BACKOFF_SECONDS,
    max_retry_seconds=MAX_RETRY_SECONDS,
    pinned_digest=None,
):
    if repo != "joopererer/joopererer.github.io":
        raise FatalError(f"Unexpected repository: {repo!r}")
    if not re.fullmatch(r"[0-9]+", run_id_str or ""):
        raise FatalError(f"Invalid GITHUB_RUN_ID: {run_id_str!r}")
    if not re.fullmatch(r"[0-9]+", artifact_id_str or ""):
        raise FatalError(f"Invalid PAGES_ARTIFACT_ID: {artifact_id_str!r}")
    if not token:
        raise FatalError("GH_TOKEN is empty")

    run_id = int(run_id_str)
    artifact_id = int(artifact_id_str)
    opener = opener or build_opener()
    download_dir = Path(download_dir)
    download_dir.mkdir(parents=True, exist_ok=True)
    zip_path = download_dir / "artifact.zip"

    start = monotonic_fn()

    def request_timeout():
        remaining = max_retry_seconds - (monotonic_fn() - start)
        if remaining <= 0:
            raise RetryableError("Artifact retry deadline reached")
        return min(REQUEST_TIMEOUT, remaining)

    max_attempts = len(backoff_seconds) + 1
    for attempt in range(1, max_attempts + 1):
        try:
            artifact = find_artifact_in_run(
                opener, repo, run_id, artifact_id, expected_name, token, request_timeout
            )
            if pinned_digest is not None and artifact["digest"] != pinned_digest:
                raise FatalError("Artifact metadata digest differs from the reviewed original")
            print(
                f"Attempt {attempt}/{max_attempts}: found artifact "
                f"{artifact_id} ({artifact['name']}, {artifact.get('size_in_bytes')} bytes, "
                f"digest={artifact['digest']})"
            )
            zip_bytes = http_get_bytes(
                opener,
                artifact["archive_download_url"],
                api_headers(token),
                timeout=request_timeout,
            )
            zip_path.write_bytes(zip_bytes)
            actual_zip_sha = extract_and_verify_zip(
                zip_path, artifact["digest"], download_dir
            )
            zip_path.unlink(missing_ok=True)
            print(
                f"Artifact ZIP SHA-256 verified: {actual_zip_sha} "
                f"(attempt {attempt}/{max_attempts})"
            )
            return actual_zip_sha
        except FatalError:
            zip_path.unlink(missing_ok=True)
            raise
        except RetryableError as exc:
            zip_path.unlink(missing_ok=True)
            elapsed = monotonic_fn() - start
            if attempt >= max_attempts or elapsed >= max_retry_seconds:
                raise RuntimeError(
                    f"Exhausted retries after {attempt} attempt(s) "
                    f"({elapsed:.1f}s elapsed): {exc}"
                ) from exc
            wait_s = min(backoff_seconds[attempt - 1], max(0.0, max_retry_seconds - elapsed))
            print(
                f"Attempt {attempt}/{max_attempts} transient error: {exc}; "
                f"retrying in {wait_s:.1f}s (elapsed {elapsed:.1f}s/{max_retry_seconds}s)",
                flush=True,
            )
            sleep_fn(wait_s)


def main():
    digest = download_with_retry(
        repo=os.environ.get("GITHUB_REPOSITORY", ""),
        run_id_str=os.environ.get("GITHUB_RUN_ID", ""),
        artifact_id_str=os.environ.get("PAGES_ARTIFACT_ID", ""),
        expected_name=os.environ.get("EXPECTED_ARTIFACT_NAME", "github-pages"),
        token=os.environ.get("GH_TOKEN", ""),
        download_dir=os.environ.get("DOWNLOAD_DIR", ""),
    )
    if output := os.environ.get("GITHUB_OUTPUT"):
        with open(output, "a", encoding="utf-8") as file:
            file.write(f"zip_sha256={digest}\n")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"::error::{exc}", file=sys.stderr)
        sys.exit(1)
