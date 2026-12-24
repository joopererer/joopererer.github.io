"""Prepare the exact published V2.0 tar from an explicitly selected source."""

import argparse
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import runpy


ROOT = Path(__file__).resolve().parents[1]
REPO = "joopererer/joopererer.github.io"
SOURCE_RUN = "51350942111"
SOURCE_ARTIFACT = "17669717798"
SOURCE_DEPLOYMENT = "8793085062"
ZIP_SHA = "af1a2a54d033c30d62b2a583080e920254e69b65fd72308072929a42b04b8629"
TAR_SHA = "7ad0b6ceb3c67d50a64b1e50474a82b88bee18bcce050568456afa86f1c8d91e"
MANIFEST_SHA = "b1b5a77ae61866f241cdf8911bcdefcc55638181a0ec8b0ffff876200dc53dfe"
MANIFEST = ROOT / "docs/portfolio/W4A1_PRODUCTION_SHA256SUMS.json"

downloader = runpy.run_path(ROOT / "scripts/download-pages-artifact.py")
verify_archive = runpy.run_path(ROOT / "scripts/verify-pages-archive.py")["verify"]


def prepare(output, evidence, *, local_zip=None, archive_asset_id=None, token=""):
    manifest = MANIFEST.read_bytes()
    if sha256(manifest).hexdigest() != MANIFEST_SHA:
        raise ValueError("V2.0 manifest differs from the reviewed original")
    output.mkdir(parents=True, exist_ok=False)
    if local_zip is not None or archive_asset_id:
        if local_zip is not None:
            data = local_zip.read_bytes()
            source = {"type": "local_original_zip"}
        else:
            if not token or not re.fullmatch(r"[1-9][0-9]*", archive_asset_id):
                raise ValueError("A numeric release asset ID and read token are required")
            headers = downloader["api_headers"](token)
            headers["Accept"] = "application/octet-stream"
            data = downloader["http_get_bytes"](
                downloader["build_opener"](),
                f"https://api.github.com/repos/{REPO}/releases/assets/{archive_asset_id}",
                headers, timeout=lambda: 30,
            )
            source = {"type": "archived_release_zip", "release_asset_id": archive_asset_id}
        original_zip = output / "original.zip"
        original_zip.write_bytes(data)
        downloader["extract_and_verify_zip"](original_zip, "sha256:" + ZIP_SHA, output)
        original_zip.unlink()
    else:
        downloader["download_with_retry"](
            repo=REPO, run_id_str=SOURCE_RUN, artifact_id_str=SOURCE_ARTIFACT,
            expected_name="github-pages", token=token, download_dir=output,
            pinned_digest="sha256:" + ZIP_SHA,
        )
        source = {"type": "original_actions_artifact"}

    tar = output / "artifact.tar"
    if sha256(tar.read_bytes()).hexdigest() != TAR_SHA:
        raise ValueError("V2.0 TAR differs from the reviewed original")
    print(f"Verified the original V2.0 TAR and {verify_archive(tar, json.loads(manifest))} files")
    evidence.mkdir(parents=True, exist_ok=True)
    (evidence / "SHA256SUMS.json").write_bytes(manifest)
    source.update(
        repository=REPO, run_id=SOURCE_RUN, artifact_id=SOURCE_ARTIFACT,
        deployment_id=SOURCE_DEPLOYMENT, zip_sha256=ZIP_SHA, tar_sha256=TAR_SHA, manifest_sha256=MANIFEST_SHA,
    )
    (evidence / "restore-source.json").write_text(json.dumps(source, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("evidence", type=Path)
    source = parser.add_mutually_exclusive_group()
    source.add_argument("--local-zip", type=Path, help="Local rehearsal only")
    source.add_argument("--archive-asset-id", help="Explicit alternative from this repository's release assets")
    args = parser.parse_args()
    prepare(args.output, args.evidence, local_zip=args.local_zip,
            archive_asset_id=args.archive_asset_id, token=os.environ.get("GH_TOKEN", ""))
