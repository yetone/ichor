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
REPO_ROOT = SCRIPTS.parent
REPO = 'yetone/ichor'
SUMS = 'SHA256SUMS.txt'
SIG = 'SHA256SUMS.txt.sig'
DEFAULT_SEED = Path.home() / '.config' / 'ichor' / 'release_ed25519.seed'

# RFC 8032 pure-Python Ed25519 (zero external dependencies)
_P = (1 << 255) - 19
_L = (1 << 252) + 27742317777372353535851937790883648493
_D = (-121665 * pow(121666, _P - 2, _P)) % _P
_I = pow(2, (_P - 1) // 4, _P)


def _ed_xrecover(y):
    xx = (y * y - 1) * pow(_D * y * y + 1, _P - 2, _P) % _P
    x = pow(xx, (_P + 3) // 8, _P)
    if (x * x - xx) % _P != 0:
        x = (x * _I) % _P
    if (x * x - xx) % _P != 0:
        return None
    return _P - x if (x & 1) else x


_BY = (4 * pow(5, _P - 2, _P)) % _P
_BX = _ed_xrecover(_BY)
_B = (_BX, _BY, 1, (_BX * _BY) % _P)


def _ed_add(p1, p2):
    x1, y1, z1, t1 = p1
    x2, y2, z2, t2 = p2
    a = ((y1 - x1) * (y2 - x2)) % _P
    b = ((y1 + x1) * (y2 + x2)) % _P
    c = (t1 * 2 * _D * t2) % _P
    d = (z1 * 2 * z2) % _P
    e, f, g, h = (b - a) % _P, (d - c) % _P, (d + c) % _P, (b + a) % _P
    return ((e * f) % _P, (g * h) % _P, (f * g) % _P, (e * h) % _P)


def _ed_mul(pt, s):
    acc = (0, 1, 1, 0)
    cur = pt
    while s > 0:
        if s & 1:
            acc = _ed_add(acc, cur)
        cur = _ed_add(cur, cur)
        s >>= 1
    return acc


def _ed_encode(pt):
    x, y, z, _ = pt
    zi = pow(z, _P - 2, _P)
    x = (x * zi) % _P
    y = (y * zi) % _P
    out = bytearray(y.to_bytes(32, 'little'))
    out[31] |= (x & 1) << 7
    return bytes(out)


def _ed_decode(raw):
    if len(raw) != 32:
        return None
    sign = (raw[31] >> 7) & 1
    y = int.from_bytes(raw, 'little') & ((1 << 255) - 1)
    if y >= _P:
        return None
    x = _ed_xrecover(y)
    if x is None:
        return None
    if x == 0 and sign == 1:
        return None
    if (x & 1) != sign:
        x = _P - x
    return (x, y, 1, (x * y) % _P)


def ed25519_pubkey(seed_hex):
    seed = bytes.fromhex(seed_hex.strip())
    require(len(seed) == 32, 'Expected 32-byte Ed25519 seed')
    h = bytearray(hashlib.sha512(seed).digest())
    h[0] &= 248
    h[31] = (h[31] & 127) | 64
    a = int.from_bytes(h[:32], 'little')
    return _ed_encode(_ed_mul(_B, a)).hex()


def ed25519_sign(seed_hex, msg):
    seed = bytes.fromhex(seed_hex.strip())
    require(len(seed) == 32, 'Expected 32-byte Ed25519 seed')
    h = bytearray(hashlib.sha512(seed).digest())
    h[0] &= 248
    h[31] = (h[31] & 127) | 64
    a = int.from_bytes(h[:32], 'little')
    prefix = bytes(h[32:])
    pub = _ed_encode(_ed_mul(_B, a))
    r = int.from_bytes(hashlib.sha512(prefix + msg).digest(), 'little') % _L
    rb = _ed_encode(_ed_mul(_B, r))
    k = int.from_bytes(hashlib.sha512(rb + pub + msg).digest(), 'little') % _L
    s = (r + k * a) % _L
    return (rb + s.to_bytes(32, 'little')).hex()


def ed25519_verify(pub_hex, msg, sig_hex):
    pub_s, sig_s = pub_hex.strip().lower(), sig_hex.strip().lower()
    if not re.fullmatch(r'[0-9a-f]{64}', pub_s) or not re.fullmatch(r'[0-9a-f]{128}', sig_s):
        return False
    pub, sig = bytes.fromhex(pub_s), bytes.fromhex(sig_s)
    pt_a = _ed_decode(pub)
    pt_r = _ed_decode(sig[:32])
    s = int.from_bytes(sig[32:], 'little')
    if pt_a is None or pt_r is None or s >= _L:
        return False
    k = int.from_bytes(hashlib.sha512(sig[:32] + pub + msg).digest(), 'little') % _L
    lhs = _ed_mul(_B, (8 * s) % _L)
    rhs = _ed_add(_ed_mul(pt_r, 8), _ed_mul(pt_a, (8 * k) % _L))
    return _ed_encode(lhs) == _ed_encode(rhs)


def pinned_pubkey():
    app = REPO_ROOT / 'raycast' / 'app.ichor'
    if not app.is_file():
        return ''
    m = re.search(r'set_signing_public_key\("([0-9a-fA-F]{64})"\)', app.read_text())
    return m.group(1).lower() if m else ''


def version_tuple(ver):
    return tuple(int(x) for x in ver.split('.'))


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
    parser.add_argument('--title', default='')
    parser.add_argument('--verify-only', action='store_true')
    parser.add_argument('--ed25519-seed', type=Path, default=DEFAULT_SEED)
    parser.add_argument('--ed25519-pub', default='')
    args = parser.parse_args()
    require(re.fullmatch(r'v\d+\.\d+\.\d+', args.tag), 'Expected vX.Y.Z')
    version = args.tag[1:]
    require_sig = version_tuple(version) >= (0, 36, 0)
    pub_hex = (args.ed25519_pub or pinned_pubkey()).strip().lower()
    name = f'IchorCast-{version}-arm64.dmg'
    root = args.directory.resolve()
    manifest = root / SUMS
    inputs = {}
    for line in manifest.read_text().splitlines():
        match = re.fullmatch(r'([0-9a-f]{64})  ([A-Za-z0-9_][A-Za-z0-9_.-]*)', line)
        require(match, 'Invalid manifest entry')
        sha, filename = match.groups()
        path = root / filename
        require(filename not in inputs and filename not in (SUMS, SIG), 'Duplicate or recursive entry')
        require(not path.is_symlink() and path.is_file() and digest(path) == sha, f'Bad input {filename}')
        inputs[filename] = path
    require([n for n in inputs if n.lower().endswith('.dmg')] == [name], 'Expected one matching DMG')
    present = {p.name for p in root.iterdir()}
    sig_present = SIG in present
    allowed = set(inputs) | {SUMS} | ({SIG} if sig_present else set())
    require(present == allowed, 'Unlisted release files')
    if args.verify_only:
        require(not args.publish, 'Verification cannot publish')
        if require_sig or sig_present:
            require(sig_present, f'Missing detached Ed25519 signature {SIG}')
            require(re.fullmatch(r'[0-9a-f]{64}', pub_hex), 'Missing pinned Ed25519 public key')
            sig_path = root / SIG
            require(not sig_path.is_symlink() and sig_path.is_file(), f'Invalid {SIG}')
            require(
                ed25519_verify(pub_hex, manifest.read_bytes(), sig_path.read_text()),
                f'Ed25519 signature verification failed for {SIG}',
            )
        subprocess.run(['bash', SCRIPTS / 'verify-ichorcast.sh', inputs[name], version], check=True)
        return
    with tempfile.TemporaryDirectory(dir=Path.cwd()) as temp:
        stage = Path(temp)
        for filename, path in inputs.items():
            shutil.copyfile(path, stage / filename)
        image = stage / name
        subprocess.run(['bash', SCRIPTS / 'sign-ichorcast.sh', image, digest(inputs[name]), version], check=True)
        image.with_name(image.stem + '-notarized.dmg').replace(image)
        sums_bytes = ''.join(f'{digest(stage / n)}  {n}\n' for n in inputs).encode()
        (stage / SUMS).write_bytes(sums_bytes)
        if require_sig or args.ed25519_seed.is_file():
            require(args.ed25519_seed.is_file(), f'Missing Ed25519 release seed: {args.ed25519_seed}')
            seed_hex = args.ed25519_seed.read_text().strip()
            derived_pub = ed25519_pubkey(seed_hex)
            if pub_hex:
                require(derived_pub == pub_hex, 'Ed25519 seed does not match pinned raycast/app.ichor public key')
            sig_hex = ed25519_sign(seed_hex, sums_bytes)
            require(ed25519_verify(derived_pub, sums_bytes, sig_hex), 'Self-check of Ed25519 signature failed')
            (stage / SIG).write_text(sig_hex + '\n')
        assets = sorted(stage.iterdir())
        if not args.publish:
            shutil.copytree(stage, root.with_name(root.name + '-signed'))
            return
        create_args = ['create', args.tag, '--verify-tag', '--draft', '--notes-file', args.publish]
        if args.title:
            create_args.extend(['--title', args.title])
        gh(*create_args, *assets)
        check_remote(args.tag, assets, True)
        gh('edit', args.tag, '--draft=false', '--latest')
        check_remote(args.tag, assets, False)


if __name__ == '__main__':
    main()
