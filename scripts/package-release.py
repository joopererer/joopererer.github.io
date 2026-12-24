"""Package the verified production tree as a deterministic, local-only release candidate."""
from hashlib import sha256
from pathlib import Path
import gzip
import json
import subprocess
import tarfile

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist-production"
OUT = ROOT / ".release-candidate"


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def main():
    subprocess.run(["node", "scripts/verify-dist.mjs", "--production"], cwd=ROOT, check=True)
    OUT.mkdir(exist_ok=True)
    files = sorted(path.relative_to(DIST).as_posix() for path in DIST.rglob("*") if path.is_file())
    manifest = {name: {"sha256": digest(DIST / name), "bytes": (DIST / name).stat().st_size} for name in files}
    archive = OUT / "portfolio-production.tar.gz"
    candidate = archive.with_suffix(".tmp")
    with candidate.open("wb") as target, gzip.GzipFile(filename="", mode="wb", fileobj=target, mtime=0) as compressed:
        with tarfile.open(fileobj=compressed, mode="w", format=tarfile.PAX_FORMAT) as tar:
            for name in files:
                info = tarfile.TarInfo(name)
                info.size = manifest[name]["bytes"]
                info.mode = 0o644
                with (DIST / name).open("rb") as source:
                    tar.addfile(info, source)
    with tarfile.open(candidate, mode="r:gz") as tar:
        assert tar.getnames() == files
        for member in tar:
            assert member.isfile()
            with tar.extractfile(member) as source:
                assert sha256(source.read()).hexdigest() == manifest[member.name]["sha256"]
    candidate.replace(archive)
    (OUT / "SHA256SUMS.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    (OUT / "portfolio-production.tar.gz.sha256").write_text(digest(archive) + "  " + archive.name + "\n", encoding="utf-8")
    print(f"{len(files)} verified archive entries · {archive.name} · SHA-256 {digest(archive)}")


if __name__ == "__main__":
    main()
