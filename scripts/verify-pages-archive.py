"""Verify an upload-pages-artifact v5.0.1 tar against an approved SHA256SUMS.json."""
import argparse
from hashlib import sha256
import json
from pathlib import Path, PurePosixPath
import tarfile


def verify(archive, manifest):
    seen = set()
    directories = {parent.as_posix() for name in manifest for parent in PurePosixPath(name).parents}
    with tarfile.open(archive, "r:*") as stream:
        for member in stream:
            name = member.name.removeprefix("./").rstrip("/")
            if member.isdir() and (name in directories or name == ""):
                continue
            if not member.isfile() or name not in manifest or name in seen:
                raise ValueError(f"Unexpected Pages tar entry: {member.name}")
            with stream.extractfile(member) as file:
                actual = {"bytes": member.size, "sha256": sha256(file.read()).hexdigest()}
            if actual != manifest[name]:
                raise ValueError(f"Pages archive bytes differ: {name}")
            seen.add(name)
    if seen != set(manifest):
        raise ValueError(f"Missing Pages tar entries: {sorted(set(manifest) - seen)}")
    return len(seen)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("manifest", type=Path)
    args = parser.parse_args()
    count = verify(args.archive, json.loads(args.manifest.read_text(encoding="utf-8")))
    print(f"Verified {count} Pages archive files")
