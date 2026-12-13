# -*- coding: utf-8 -*-
"""후보에서 세부 장르별로 서로 다른 아티스트의 곡을 고릅니다 → /tmp/src2/picks.json"""
import json, re, collections
old = [c for c in json.load(open('/tmp/src2/cands.json')) if c['src'] == 'ccmixter']
new = json.load(open('/tmp/src2/cc.json'))
wm = json.load(open('/tmp/src2/wm.json'))
C = old + new + wm
SKIP = re.compile(r'acappella|a_cappella|sample|loops|stems|parts|_pells|spoken_word', re.I)
QUOTA = {  # (cat, sub): 곡 수
 ('classical', 'piano'): 2, ('classical', 'violin'): 2, ('classical', 'cello'): 2, ('classical', 'orchestra'): 1, ('classical', 'chamber'): 2,
 ('classical', 'symphony'): 1, ('classical', 'concerto'): 2, ('classical', 'baroque'): 2,
 ('jazz', 'swing'): 2, ('jazz', 'bossa'): 2, ('jazz', 'smooth'): 2, ('jazz', 'cool'): 2, ('jazz', 'piano'): 2,
 ('pop', 'pop'): 3, ('pop', 'synth'): 2, ('pop', 'indie'): 1, ('pop', 'city'): 2, ('pop', 'retro'): 1,
 ('hiphop', 'oldschool'): 0, ('hiphop', 'boombap'): 3, ('hiphop', 'trap'): 2, ('hiphop', 'jazzhop'): 2, ('hiphop', 'lofi'): 3,
 ('acoustic', 'guitar'): 3, ('acoustic', 'folk'): 2, ('acoustic', 'piano'): 2, ('acoustic', 'ssw'): 2,
 ('inst', 'piano'): 2, ('inst', 'guitar'): 2, ('inst', 'violin'): 2, ('inst', 'cello'): 2, ('inst', 'other'): 2,
 ('electronic', 'edm'): 2, ('electronic', 'house'): 2, ('electronic', 'ambient'): 2, ('electronic', 'trance'): 2, ('electronic', 'synthwave'): 2,
 ('etc', 'world'): 3, ('etc', 'newage'): 2, ('etc', 'film'): 1, ('etc', 'drama'): 0, ('etc', 'game'): 2,
}
norm = lambda t: re.sub(r'[^a-z0-9가-힣]+', '', t.lower())
used_titles, by_artist, by_cat_artist = set(), collections.Counter(), collections.Counter()
picks = []
for (cat, sub), q in QUOTA.items():
    pool = [c for c in C if c['cat'] == cat and c['sub'] == sub]
    if cat == 'classical':
        pool = [c for c in pool if re.search(r'\.(ogg|oga|mp3|opus)$', c['url'], re.I) and c['size'] < 14e6]
        pool.sort(key=lambda c: (0 if 'Musopen' in c['title'] or 'European Archive' in c['title'] else 1, abs(c['dur'] - 200)))
    if cat in ('inst', 'classical'):
        pool = [c for c in pool if not c['vocal']] or pool
    if cat in ('pop', 'acoustic') and sub in ('pop', 'folk', 'ssw', 'indie'):
        pool.sort(key=lambda c: 0 if c['vocal'] else 1)
    n = 0
    for c in pool:
        if n >= q: break
        if c.get('tags') and SKIP.search(c['tags']): continue
        key = norm(c['title'])[:40]
        a = norm(c['artist'] or c.get('user', '?'))
        if key in used_titles: continue
        if cat != 'classical' and (by_artist[a] >= 2 or by_cat_artist[(cat, a)] >= 1): continue
        used_titles.add(key); by_artist[a] += 1; by_cat_artist[(cat, a)] += 1
        picks.append(c); n += 1
    print(f'{cat:10} {sub:9} {n}/{q}  ' + ' | '.join(f"{p['title'][:34]} — {p['artist'][:18]} ({p['dur']}s{', 보컬' if p['vocal'] else ''})" for p in picks[-n:] if n))
for i, p in enumerate(picks): p['id'] = ('w' if p['src'] == 'wikimedia' else 'x') + f'{i + 1:03d}'
json.dump(picks, open('/tmp/src2/picks.json', 'w'), ensure_ascii=False, indent=0)
print('picked', len(picks), 'artists', len(by_artist), 'est MB', round(sum(p['dur'] for p in picks) * 56 / 8 / 1024, 1))
