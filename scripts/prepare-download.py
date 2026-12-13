#!/usr/bin/env python3
"""Prepare static download parts from an explicitly versioned, verified ZIP."""
from pathlib import Path
import argparse, hashlib, json, re
parser = argparse.ArgumentParser()
parser.add_argument('source', type=Path)
parser.add_argument('--version', required=True)
parser.add_argument('--build', required=True, type=int)
parser.add_argument('--output', type=Path, default=Path(__file__).resolve().parents[1] / 'dist/downloads')
args = parser.parse_args()
if not re.fullmatch(r'\d+\.\d+\.\d+', args.version) or args.build < 1:
    parser.error('Use a semantic version and a positive build number.')
source = args.source.resolve()
target = args.output.resolve()
target.mkdir(parents=True, exist_ok=True)
whole = hashlib.sha256()
parts = []
with source.open('rb') as file:
    for index in range(20):
        data = file.read(20 * 1024 * 1024)
        if not data:
            break
        name = f'droplet-{args.version}-{args.build}-{index:02}.bin'
        (target / name).write_bytes(data)
        whole.update(data)
        parts.append(dict(name=name, size=len(data), sha256=hashlib.sha256(data).hexdigest()))
    else:
        raise RuntimeError('Unexpectedly large installer')
if not parts:
    raise RuntimeError('The installer is empty')
manifest = dict(version=args.version, build=args.build, size=source.stat().st_size, sha256=whole.hexdigest(), parts=parts)
assert sum(part['size'] for part in parts) == manifest['size']
for stale in target.glob('droplet-*.bin'):
    if stale.name not in {part['name'] for part in parts}:
        stale.unlink()
(target / 'release.json').write_text(json.dumps(manifest, indent=2) + '\n')
print(f"Prepared {len(parts)} assets; complete ZIP SHA-256: {manifest['sha256']}")
