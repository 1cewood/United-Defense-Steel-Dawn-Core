"""Build a clean client .mrpack or a Forge server overlay from local release files."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parent
COMMON = ("config/", "defaultconfigs/", "kubejs/", "schematics/")


def tracked_overrides():
    names = subprocess.check_output(
        ["git", "ls-files", "-z", "--", "overrides"], cwd=ROOT
    ).decode("utf-8").split("\0")
    if not any(name.startswith("overrides/kubejs/") for name in names):
        raise SystemExit("Run this script in a Git clone of the pack.")
    for name in names:
        if name and not name.startswith("overrides/mods/"):
            yield name.removeprefix("overrides/")


def build(side, release, output):
    server = side == "server"
    prefix = "" if server else "overrides/"
    deps = json.loads((ROOT / "dependencies.json").read_bytes())
    index = (ROOT / "modrinth.index.json").read_bytes()
    indexed = {item["path"] for item in json.loads(index)["files"]}
    if {dep["path"] for dep in deps if dep["source"] == "index"} != indexed:
        raise ValueError("Index and dependency list differ")
    if output.exists():
        raise FileExistsError(output)
    names = list(tracked_overrides())
    with ZipFile(release) as source:
        payload = {}
        for dep in deps:
            path = dep["path"]
            if server and not dep["server"]:
                continue
            if not server and path in indexed:
                continue  # The launcher resolves these from modrinth.index.json.
            if dep["source"] == "repository":
                data = (ROOT / "overrides" / path).read_bytes()
            else:
                data = source.read(prefix + path)
            if hashlib.sha256(data).hexdigest() != dep["sha256"]:
                raise ValueError(f"Unexpected dependency version: {path}")
            payload[prefix + path] = data

    with ZipFile(output, "x", compression=ZIP_DEFLATED) as out:
        if server:
            for item in ("run.sh", "run.bat", "user_jvm_args.txt", "server.properties.example"):
                out.write(ROOT / "server" / item, item)
        else:
            out.writestr("modrinth.index.json", index)
        for name in names:
            if not server or name.startswith(COMMON):
                out.write(ROOT / "overrides" / name, prefix + name)
        for name, data in payload.items():
            out.writestr(name, data)
    print(f"{output} ({len(payload)} bundled dependencies)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("side", choices=("client", "server"))
    parser.add_argument("release", type=Path, help="Original 26 December ZIP for the selected side")
    parser.add_argument("output", type=Path, help="New .mrpack (client) or .zip (server)")
    build(**vars(parser.parse_args()))
