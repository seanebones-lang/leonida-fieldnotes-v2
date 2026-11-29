#!/usr/bin/env python3
"""Leonida Fieldnotes — GTADB daily refresh pipeline (durable rebuild, 2026-11-26).

Replaces the one-off research/refresh-gtadb-2026-11-26.py, whose inputs
(transform.json, our-matches.json, photo-ids.json) lived in /tmp and were
lost when the VM restarted. Everything this version needs is either fetched
fresh or kept in durable workspace paths:

- Upstream data: rolux/gtadb.org map/data/6/landmarks.json (CC BY 4.0),
  snapshotted to research/snapshots/ on every run.
- Matches: read from the gtadbId fields already carried by our records —
  the July-snapshot matching process never needs to run again.
- Transform (in-game metres -> Fieldnotes world grid): refit on every run
  from the records themselves (sourceCoordinates -> worldX/worldY pairs),
  global affine + IDW local residual correction (k=12), outliers >250
  units dropped before the final fit — the original method, re-derived.
- Photo coverage: research/photo-coverage.json ({gtadbId: [ig, rl]}),
  seeded from the 2026-11-26 sweep; only ids missing from the map are
  HEAD-checked live, and results are written back to the map.

Stability rules (hard, asserted before any write):
- Existing record ids and positions NEVER change. The transform is used
  only to place genuinely new upstream records.
- guides.json is never opened. Notebook keys (record ids) are forever.

Name rules (from research/fix-names-2026-11-26.py):
- upstream field 0 first segment is a real name -> nameKind 'game'
- else upstream field 3 (real-world counterpart) -> nameKind 'counterpart'
- else -> "Unnamed <type> · <area>", nameKind 'unnamed'

Usage: python3 scripts/refresh-gtadb.py [--dry-run]
"""
import json, math, os, re, shutil, sys, urllib.error, urllib.request
from datetime import date
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TODAY = date.today().isoformat()
UPSTREAM_URL = 'https://raw.githubusercontent.com/rolux/gtadb.org/main/map/data/6/landmarks.json'
PHOTO_BASE = 'https://raw.githubusercontent.com/rolux/gtadb.org/main/map/photos/6/'
DRY = '--dry-run' in sys.argv

# ---------------------------------------------------------------- fetch
snap_dir = os.path.join(ROOT, 'research', 'snapshots')
os.makedirs(snap_dir, exist_ok=True)
snap_path = os.path.join(snap_dir, f'landmarks-{TODAY}.json')
if not os.path.exists(snap_path):
    req = urllib.request.Request(UPSTREAM_URL, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, timeout=120) as r:
        raw = r.read()
    open(snap_path, 'wb').write(raw)
    print(f'fetched upstream snapshot -> {snap_path} ({len(raw)} bytes)')
else:
    print(f'using today\'s existing snapshot {snap_path}')
upstream = json.load(open(snap_path))

# ---------------------------------------------------------------- inputs
data_path = os.path.join(ROOT, 'dist', 'data', 'community.json')
data = json.load(open(data_path))
locs = data['locations']
by_gid = {}
for p in locs:
    gid = p.get('gtadbId')
    if gid and p.get('origin') == 'gtadb-2026':
        by_gid[gid] = p
print(f'current records: {len(locs)} | gtadb-2026: {len(by_gid)} | upstream: {len(upstream)}')

cov_path = os.path.join(ROOT, 'research', 'photo-coverage.json')
if not os.path.exists(cov_path):
    seed = os.path.join(ROOT, 'research', 'photo-sweep-2026-11-26.json')
    shutil.copy(seed, cov_path)
    print('photo coverage map seeded from the 2026-11-26 sweep')
coverage = {k: tuple(v) for k, v in json.load(open(cov_path)).items()}

# The seeded sweep map contains false negatives (HEAD timeouts counted as
# missing). A photo field already present in our data was verified when it
# was written, so current record state overrides the map.
for p in locs:
    gid = p.get('gtadbId')
    if not gid:
        continue
    ig, rl = coverage.get(gid, (False, False))
    coverage[gid] = (ig or bool(p.get('photo')), rl or bool(p.get('photoRl')))

def head_status(url):
    """HTTP status of a HEAD request, or None when the check itself failed.
    A failed check proves nothing — callers must treat None as 'unknown'."""
    req = urllib.request.Request(url, method='HEAD', headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req, timeout=12) as r:
            return r.status
    except urllib.error.HTTPError as e:
        return e.code
    except Exception:
        return None

def head_ok(url):
    return head_status(url) == 200

missing = [g for g in upstream if g not in coverage]
if missing:
    print(f'HEAD-checking photo coverage for {len(missing)} new upstream ids...')
    for g in missing:
        coverage[g] = (head_ok(PHOTO_BASE + g + ',ig.jpg'),
                       head_ok(PHOTO_BASE + g + ',rl.jpg'))
    json.dump({k: list(v) for k, v in coverage.items()}, open(cov_path, 'w'))
    print('photo coverage map updated')

# ---------------------------------------------------------------- transform refit
pairs = [(p['sourceCoordinates'], (p['worldX'], p['worldY']))
         for p in by_gid.values()
         if isinstance(p.get('sourceCoordinates'), list) and len(p['sourceCoordinates']) == 2
         and isinstance(p.get('worldX'), (int, float)) and isinstance(p.get('worldY'), (int, float))]
SRC = np.array([s for s, _ in pairs], float)
DST = np.array([d for _, d in pairs], float)

def fit_affine(src, dst):
    A = np.c_[src, np.ones(len(src))]
    coef, *_ = np.linalg.lstsq(A, dst, rcond=None)
    return coef

A = fit_affine(SRC, DST)
resid = np.linalg.norm(DST - (np.c_[SRC, np.ones(len(SRC))] @ A), axis=1)
keep = resid <= 250.0
CN, CO = SRC[keep], DST[keep]
A = fit_affine(CN, CO)
CRES = CO - (np.c_[CN, np.ones(len(CN))] @ A)
resid2 = np.linalg.norm(CRES, axis=1)
print(f'transform: {len(pairs)} pairs -> {keep.sum()} control points '
      f'(median resid {np.median(resid2):.1f}, p90 {np.percentile(resid2, 90):.1f} units)')

def convert(nx, ny):
    base = np.array([nx, ny, 1.0]) @ A
    d = np.hypot(CN[:, 0] - nx, CN[:, 1] - ny)
    idx = np.argsort(d)[:12]
    w = 1.0 / (d[idx] + 25.0) ** 2
    corr = (CRES[idx] * w[:, None]).sum(axis=0) / w.sum()
    out = base + corr
    return int(round(out[0])), int(round(out[1]))

# ---------------------------------------------------------------- field logic
CAT_PRIORITY = ['landmark', 'hotel', 'restaurant', 'retail', 'transportation',
                'leisure', 'government', 'public', 'utilities', 'industrial',
                'office', 'natural', 'residential', 'agriculture']
FOLD = {'supermarket': 'retail', 'fastfood': 'restaurant', 'church': 'public',
        'recreation': 'leisure', 'point-of-interest': 'landmark', 'service': 'utilities'}
LABEL = {'hotel': 'hotel', 'residential': 'residence', 'retail': 'shop',
         'restaurant': 'restaurant', 'landmark': 'landmark',
         'transportation': 'transport point', 'leisure': 'leisure spot',
         'government': 'government building', 'public': 'public place',
         'utilities': 'utility site', 'industrial': 'industrial site',
         'office': 'office', 'natural': 'natural spot',
         'agriculture': 'farm', 'service': 'service', 'vehicle': 'vehicle spot',
         'garage': 'garage', 'money': 'money spot', 'collectible': 'collectible spot',
         'hidden': 'hidden place', 'easter': 'Easter egg'}

def clean_tags(raw):
    tags = []
    for t in raw or []:
        if t.startswith('//') or t.startswith('/') or t.startswith('@'):
            continue
        if re.fullmatch(r'l\d+', t):
            continue
        tags.append(t[1:] if t.startswith('#') else t)
    return tags

def category_of(tags):
    folded = [FOLD.get(t, t) for t in tags]
    for c in CAT_PRIORITY:
        if c in folded:
            return c
    return 'landmark'

def name_for(v, cat, region):
    """Return (name, nameKind, named) from an upstream record."""
    label = v[0] or ''
    game = label.split(',')[0].strip().strip('"')
    if game and game != '?':
        return game, 'game', True
    if len(v) > 3 and (v[3] or '').strip():
        return v[3].split(',')[0].strip().strip('"'), 'counterpart', False
    parts = [s.strip() for s in label.split(',')]
    area = parts[1] if len(parts) > 1 and parts[1] else (region or '')
    word = LABEL.get(cat, cat or 'landmark')
    return (f'Unnamed {word}' + (f' · {area}' if area else '')), 'unnamed', False

# ---------------------------------------------------------------- refresh
stats = {'matched': 0, 'renamed': 0, 'kind_changed': 0, 'photo_gained': 0,
         'photo_lost': 0, 'added': 0, 'vanished_kept': 0, 'moved_upstream': 0,
         'skipped_nocoords': 0}
seen_gids = set()
for p in locs:
    gid = p.get('gtadbId')
    if p.get('origin') != 'gtadb-2026' or not gid:
        continue
    seen_gids.add(gid)
    v = upstream.get(gid)
    if v is None:
        stats['vanished_kept'] += 1
        continue
    stats['matched'] += 1
    label = v[0] or ''
    parts = [s.strip() for s in label.split(',') if s.strip()]
    region = parts[-1] if parts else 'Leonida'
    tags = clean_tags(v[6] if len(v) > 6 else [])
    cat = category_of(tags)
    name, kind, named = name_for(v, cat, region)
    if p.get('name') != name:
        stats['renamed'] += 1
    if p.get('nameKind') != kind:
        stats['kind_changed'] += 1
    p['name'] = name
    p['nameKind'] = kind
    p['named'] = named
    if named:
        p['hiddenByDefault'] = False
    p['sourceName'] = label
    p['region'] = region
    p['tags'] = tags
    p['category'] = cat
    if len(v) > 6 and 'unconfirmed' in (v[6] or []):
        p['coordinateConfidence'] = 'unconfirmed'
    if len(v) > 8 and v[8]:
        p['sourceUpdatedAt'] = max(p.get('sourceUpdatedAt') or 0, max(v[8]))
    if isinstance(v[1], list) and len(v[1]) == 2 and p.get('sourceCoordinates') != v[1]:
        stats['moved_upstream'] += 1  # position kept (stability); noted only
    ig, rl = coverage.get(gid, (False, False))
    for field, has in (('photo', ig), ('photoRl', rl)):
        url = PHOTO_BASE + gid + (',ig.jpg' if field == 'photo' else ',rl.jpg')
        if has and p.get(field) != url:
            p[field] = url
            stats['photo_gained'] += 1
        elif not has and field in p:
            # Remove only on a definitive upstream 404 — a flaky check
            # (timeout, proxy error) never strips a verified photo.
            if head_status(url) == 404:
                del p[field]
                stats['photo_lost'] += 1

new_records = []
for gid, v in upstream.items():
    if gid in seen_gids:
        continue
    if not (isinstance(v[1], list) and len(v[1]) == 2):
        stats['skipped_nocoords'] += 1
        continue
    label = v[0] or ''
    parts = [s.strip() for s in label.split(',') if s.strip()]
    region = parts[-1] if parts else 'Leonida'
    tags = clean_tags(v[6] if len(v) > 6 else [])
    cat = category_of(tags)
    name, kind, named = name_for(v, cat, region)
    wx, wy = convert(v[1][0], v[1][1])
    rec = {'id': 'gtadb-' + gid.lower(), 'sourceId': gid, 'gtadbId': gid,
           'origin': 'gtadb-2026', 'name': name, 'nameKind': kind,
           'sourceName': label, 'region': region, 'worldX': wx, 'worldY': wy,
           'sourceCoordinates': v[1], 'tags': tags, 'category': cat,
           'named': named, 'hiddenByDefault': not named,
           'confidence': 'community-dataset-approximate',
           'coordinateConfidence': 'unconfirmed' if 'unconfirmed' in tags else 'approximate'}
    if len(v) > 8 and v[8]:
        rec['sourceUpdatedAt'] = max(v[8])
    ig, rl = coverage.get(gid, (False, False))
    if ig:
        rec['photo'] = PHOTO_BASE + gid + ',ig.jpg'
    if rl:
        rec['photoRl'] = PHOTO_BASE + gid + ',rl.jpg'
    new_records.append(rec)
    stats['added'] += 1

out_locs = locs + new_records

# ---------------------------------------------------------------- safety assertions
before = {p['id']: (p.get('worldX'), p.get('worldY')) for p in json.load(open(data_path))['locations']}
after = {p['id']: (p.get('worldX'), p.get('worldY')) for p in out_locs}
assert set(before) <= set(after), 'an existing record id vanished'
moved = [i for i in before if before[i] != after[i]]
assert not moved, f'POSITIONS CHANGED for {len(moved)} records: {moved[:5]}'
placeholders = [p['id'] for p in out_locs if p['name'].startswith('Unnamed community landmark')]
assert not placeholders, f'placeholder names reappeared: {placeholders[:5]}'
print('safety assertions passed: ids stable, positions untouched, no placeholders')

# ---------------------------------------------------------------- write
data['locations'] = out_locs
if data.get('source'):
    data['source']['snapshotDate'] = TODAY
    data['source']['recordsTotal'] = len(upstream)
if DRY:
    out_path = os.path.join(ROOT, 'research', f'refresh-candidate-{TODAY}.json')
else:
    backup = os.path.join(ROOT, 'research', f'community-pre-refresh-{TODAY}.json')
    if not os.path.exists(backup):
        shutil.copy(data_path, backup)
        print(f'backup -> {backup}')
    out_path = data_path
json.dump(data, open(out_path, 'w'), ensure_ascii=False, separators=(',', ':'))
print(json.dumps(stats))
print(f'total locations: {len(out_locs)} (was {len(before)})')
print(f'ig photos: {sum(1 for p in out_locs if p.get("photo"))} | '
      f'rl photos: {sum(1 for p in out_locs if p.get("photoRl"))} | '
      f'game-named: {sum(1 for p in out_locs if p.get("nameKind") == "game")}')
print(f'wrote {out_path}')
