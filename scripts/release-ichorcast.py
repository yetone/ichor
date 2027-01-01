#!/usr/bin/env python3
"""Sign and verify trusted local release assets before publishing a draft."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

SCRIPTS = Path(__file__).resolve().parent
REPO = 'yetone/ichor'
SUMS = 'SHA256SUMS.txt'


def require(ok, message):
    if not ok:
        raise SystemExit(message)


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def gh(*args):
    return subprocess.check_output(['gh', 'release', *args, '--repo', REPO])


def check_remote(tag, assets, draft):
    data = json.loads(gh('view', tag, '--json', 'isDraft,assets,tagName'))
    require(data['tagName'] == tag and data['isDraft'] == draft, 'Unexpected release state')
    actual = {item['name']: item['digest'] for item in data['assets']}
    require(actual == {p.name: 'sha256:' + digest(p) for p in assets}, 'Remote asset mismatch')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('tag')
    parser.add_argument('directory', type=Path)
    parser.add_argument('--publish', type=Path, metavar='NOTES')
    parser.add_argument('--verify-only', action='store_true')
    args = parser.parse_args()
    require(re.fullmatch(r'v\d+\.\d+\.\d+', args.tag), 'Expected vX.Y.Z')
    version = args.tag[1:]
    name = f'IchorCast-{version}-arm64.dmg'
    root = args.directory.resolve()
    manifest = root / SUMS
    inputs = {}
    for line in manifest.read_text().splitlines():
        match = re.fullmatch(r'([0-9a-f]{64})  ([A-Za-z0-9_][A-Za-z0-9_.-]*)', line)
        require(match, 'Invalid manifest entry')
        sha, filename = match.groups()
        path = root / filename
        require(filename not in inputs and filename != SUMS, 'Duplicate or recursive entry')
        require(not path.is_symlink() and path.is_file() and digest(path) == sha, f'Bad input {filename}')
        inputs[filename] = path
    require([n for n in inputs if n.lower().endswith('.dmg')] == [name], 'Expected one matching DMG')
    require({p.name for p in root.iterdir()} == set(inputs) | {SUMS}, 'Unlisted release files')
    if args.verify_only:
        require(not args.publish, 'Verification cannot publish')
        subprocess.run(['bash', SCRIPTS / 'verify-ichorcast.sh', inputs[name], version], check=True)
        return
    with tempfile.TemporaryDirectory(dir=Path.cwd()) as temp:
        stage = Path(temp)
        for filename, path in inputs.items():
            shutil.copyfile(path, stage / filename)
        image = stage / name
        subprocess.run(['bash', SCRIPTS / 'sign-ichorcast.sh', image, digest(inputs[name]), version], check=True)
        image.with_name(image.stem + '-notarized.dmg').replace(image)
        (stage / SUMS).write_text(''.join(f'{digest(stage / n)}  {n}\n' for n in inputs))
        assets = sorted(stage.iterdir())
        if not args.publish:
            shutil.copytree(stage, root.with_name(root.name + '-signed'))
            return
        gh('create', args.tag, '--verify-tag', '--draft', '--notes-file', args.publish, *assets)
        check_remote(args.tag, assets, True)
        gh('edit', args.tag, '--draft=false')
        check_remote(args.tag, assets, False)


if __name__ == '__main__':
    main()
