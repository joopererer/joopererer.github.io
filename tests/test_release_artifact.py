import importlib.util
import io
import json
import tempfile
import unittest
import urllib.error
import urllib.request
import zipfile
from hashlib import sha256
from pathlib import Path


path = Path(__file__).resolve().parents[1] / "scripts/download-pages-artifact.py"
spec = importlib.util.spec_from_file_location("download_pages", path)
download_pages = importlib.util.module_from_spec(spec)
spec.loader.exec_module(download_pages)

REPO = "joopererer/joopererer.github.io"
ROOT = f"https://api.github.com/repos/{REPO}"
LIST = f"{ROOT}/actions/runs/10/artifacts?per_page=100&page=1"
DOWNLOAD = f"{ROOT}/actions/artifacts/20/zip"
TAR = b"tar bytes"


def build_zip(name="artifact.tar"):
    data = io.BytesIO()
    with zipfile.ZipFile(data, "w") as archive:
        archive.writestr(name, TAR)
    return data.getvalue()


def metadata(data, **overrides):
    artifact = {
        "id": 20, "name": "github-pages", "expired": False, "workflow_run": {"id": 10},
        "archive_download_url": DOWNLOAD, "digest": "sha256:" + sha256(data).hexdigest(),
    } | overrides
    return json.dumps({"total_count": 1, "artifacts": [artifact]}).encode()


class StrictOpener:
    def __init__(self, script):
        self.script = list(script)
        self.timeouts = []

    def open(self, request, timeout):
        url, result = self.script.pop(0)
        assert request.full_url == url, request.full_url
        self.timeouts.append(timeout)
        if isinstance(result, int):
            raise urllib.error.HTTPError(url, result, "test response", {}, None)
        return io.BytesIO(result)


class ArtifactTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.output = Path(temp.name)
        self.waits = []
        self.elapsed = 0

    def download(self, script, **overrides):
        opener = StrictOpener(script)
        self.opener = opener

        def wait(seconds):
            self.waits.append(seconds)
            self.elapsed += seconds

        return download_pages.download_with_retry(**({
            "repo": REPO, "run_id_str": "10", "artifact_id_str": "20", "expected_name": "github-pages",
            "token": "test-token", "download_dir": self.output, "opener": opener,
            "sleep_fn": wait, "monotonic_fn": lambda: self.elapsed,
        } | overrides))

    def assert_no_artifact(self):
        self.assertFalse((self.output / "artifact.tar").exists())
        self.assertFalse((self.output / "artifact.zip").exists())

    def test_waits_for_visibility_and_a_transient_download_404(self):
        data = build_zip()
        empty = b'{"total_count":0,"artifacts":[]}'
        sha = self.download([(LIST, empty), (LIST, metadata(data)), (DOWNLOAD, 404),
                             (LIST, metadata(data)), (DOWNLOAD, data)])
        self.assertEqual(self.waits, [5, 10])
        self.assertEqual(sha, sha256(data).hexdigest())
        self.assertEqual((self.output / "artifact.tar").read_bytes(), TAR)
        self.assertEqual(self.opener.script, [])

    def test_run_id_name_expiration_and_download_url_must_match(self):
        data = build_zip()
        for field in ({"workflow_run": {"id": 99}}, {"name": "other"}, {"expired": True},
                      {"archive_download_url": ROOT + "/actions/artifacts/99/zip"}):
            with self.subTest(field=field), self.assertRaises(download_pages.FatalError):
                self.download([(LIST, metadata(data, **field))])
        self.assertEqual(self.waits, [])
        self.assert_no_artifact()

    def test_access_denied_and_bad_digest_are_terminal(self):
        data = build_zip()
        for response in (401, 403, data + b"tampered"):
            with self.subTest(response=response), self.assertRaises(download_pages.FatalError):
                self.download([(LIST, metadata(data)), (DOWNLOAD, response)])
        self.assertEqual(self.waits, [])
        self.assert_no_artifact()

    def test_only_the_real_artifact_tar_is_accepted(self):
        data = build_zip("other.tar")
        with self.assertRaises(download_pages.FatalError):
            self.download([(LIST, metadata(data)), (DOWNLOAD, data)])
        self.assertEqual(self.waits, [])
        self.assert_no_artifact()

    def test_restore_rejects_a_different_published_digest_before_download(self):
        data = build_zip()
        with self.assertRaisesRegex(download_pages.FatalError, "reviewed original"):
            self.download([(LIST, metadata(data))], pinned_digest="sha256:" + "0" * 64)
        self.assertEqual(self.waits, [])
        self.assert_no_artifact()

    def test_retry_budget_bounds_attempts_and_request_timeouts(self):
        script = [(LIST, 503), (LIST, 503)]
        with self.assertRaisesRegex(RuntimeError, "Exhausted retries"):
            self.download(script, max_retry_seconds=7)
        self.assertEqual(self.waits, [5, 2])
        self.assertEqual(self.opener.timeouts, [7, 2])
        self.assert_no_artifact()

    def test_redirect_strips_api_headers_and_rejects_plain_http(self):
        handler = download_pages.SafeRedirectHandler()
        request = urllib.request.Request(DOWNLOAD, headers=download_pages.api_headers("test-token"))
        args = (request, None, 302, "redirect", {})
        redirected = handler.redirect_request(*args, "https://storage.example.test/archive")
        self.assertIsNone(redirected.get_header("Authorization"))
        self.assertIsNone(redirected.get_header("X-github-api-version"))
        with self.assertRaises(download_pages.FatalError):
            handler.redirect_request(*args, "http://storage.example.test/archive")


if __name__ == "__main__":
    unittest.main()
