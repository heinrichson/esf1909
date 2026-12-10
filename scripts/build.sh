#!/bin/sh
# Build the deployable site into dist/: everything in the repo's site/, functions/ etc.,
# but only the gallery photos listed in photos-public.txt.
# Usage: scripts/build.sh && (cd dist && npx wrangler pages deploy --branch main)
set -e
cd "$(dirname "$0")/.."
rm -rf dist && mkdir -p dist
rsync -a --exclude 'img/galleri/full' --exclude 'img/galleri/thumbs' --exclude 'img/galleri/galleri.json' site functions lib migrations wrangler.jsonc dist/
mkdir -p dist/site/img/galleri/full dist/site/img/galleri/thumbs
python3 -I - <<'PY'
import json, shutil
from pathlib import Path
allowed = {l.strip() for l in open('photos-public.txt') if l.strip() and not l.startswith('#')}
src = Path('site/img/galleri')
photos = json.loads((src / 'galleri.json').read_text()) if (src / 'galleri.json').exists() else []
public = [p for p in photos if p['id'] in allowed]
for p in public:
    for size in ('full', 'thumbs'):
        shutil.copy2(src / size / f"{p['id']}.jpg", Path('dist/site/img/galleri') / size / f"{p['id']}.jpg")
Path('dist/site/img/galleri/galleri.json').write_text(json.dumps(public, ensure_ascii=False, indent=1) + '\n')
missing = allowed - {p['id'] for p in public}
print(f"{len(public)} public photos" + (f", missing locally: {sorted(missing)}" if missing else ''))
PY
