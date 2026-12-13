# -*- coding: utf-8 -*-
"""v2.3 음악 카탈로그 생성 → music/catalog.json (+ legacy.json: 정리된 곡의 제목 기록)
- 장르(대분류·세부) 정의는 GENRES 한 곳에서 관리 → 새 장르/세부 장르는 여기만 추가하면 돼요.
- 곡 출처: ① 외부 무료 음원(ccMixter · Wikimedia Commons, /tmp/src2/final.json) ② Kevin MacLeod 일부 ③ MY DAY 자체 제작 m1~m9"""
import json, os, re, sys
here = os.path.dirname(os.path.abspath(__file__))
GENRES = [
 ['classical', '클래식', [['piano', '피아노 독주'], ['violin', '바이올린'], ['cello', '첼로'], ['orchestra', '오케스트라'], ['chamber', '실내악'], ['symphony', '교향곡'], ['concerto', '협주곡'], ['baroque', '바로크 음악']]],
 ['jazz', '재즈', [['swing', '스윙 재즈'], ['bossa', '보사노바'], ['smooth', '스무스 재즈'], ['cool', '쿨 재즈'], ['piano', '재즈 피아노']]],
 ['pop', '팝 음악', [['pop', '팝'], ['synth', '신스팝'], ['indie', '인디팝'], ['city', '시티팝'], ['retro', '레트로팝']]],
 ['hiphop', '힙합', [['oldschool', '올드스쿨'], ['boombap', '붐뱁'], ['trap', '트랩'], ['jazzhop', '재즈힙합'], ['lofi', '로파이 힙합']]],
 ['acoustic', '어쿠스틱', [['guitar', '어쿠스틱 기타'], ['folk', '포크'], ['piano', '어쿠스틱 피아노'], ['ssw', '싱어송라이터']]],
 ['inst', '연주곡', [['piano', '피아노'], ['guitar', '기타'], ['violin', '바이올린'], ['cello', '첼로'], ['other', '기타 악기 연주']]],
 ['electronic', '전자음악', [['edm', 'EDM'], ['house', '하우스'], ['ambient', '앰비언트'], ['trance', '트랜스'], ['synthwave', '신스웨이브']]],
 ['etc', '기타', [['world', '월드뮤직'], ['newage', '뉴에이지'], ['film', '영화 OST'], ['drama', '드라마 OST'], ['game', '게임 음악']]],
]
# 기분·상황 기본값 (장르별) — 곡마다 덮어쓸 수 있어요
MOOD = {'classical': ['calm', 'angry'], 'jazz': ['calm', 'happy'], 'pop': ['happy', 'excited'], 'hiphop': ['excited'], 'acoustic': ['happy', 'calm'],
        'inst': ['calm', 'sad'], 'electronic': ['excited'], 'etc': ['calm']}
SUBMOOD = {('hiphop', 'lofi'): ['tired', 'calm'], ('hiphop', 'jazzhop'): ['tired', 'calm'], ('electronic', 'ambient'): ['tired', 'calm', 'angry'], ('etc', 'newage'): ['calm', 'angry', 'sad'],
           ('etc', 'film'): ['sad', 'calm'], ('acoustic', 'piano'): ['sad', 'calm'], ('acoustic', 'ssw'): ['sad', 'calm'], ('inst', 'piano'): ['calm', 'sad', 'tired'], ('inst', 'cello'): ['sad', 'calm'],
           ('etc', 'game'): ['happy', 'excited'], ('etc', 'world'): ['happy', 'calm'], ('jazz', 'bossa'): ['happy', 'calm'], ('classical', 'piano'): ['calm', 'sad', 'angry']}
SITU = {'classical': ['focus', 'relax'], 'jazz': ['relax', 'night'], 'pop': ['walking', 'morning'], 'hiphop': ['walking'], 'acoustic': ['morning', 'relax'],
        'inst': ['focus', 'healing'], 'electronic': ['exercise'], 'etc': ['relax']}
SUBSITU = {('hiphop', 'lofi'): ['focus', 'night', 'relax'], ('hiphop', 'jazzhop'): ['focus', 'night'], ('hiphop', 'trap'): ['exercise', 'night'], ('hiphop', 'boombap'): ['walking', 'exercise'],
           ('electronic', 'ambient'): ['focus', 'healing', 'night'], ('electronic', 'synthwave'): ['night', 'walking'], ('electronic', 'house'): ['exercise', 'walking'],
           ('jazz', 'bossa'): ['morning', 'relax'], ('jazz', 'swing'): ['morning', 'walking'], ('classical', 'orchestra'): ['morning', 'focus'], ('classical', 'symphony'): ['focus'],
           ('etc', 'newage'): ['healing', 'night'], ('etc', 'film'): ['night', 'healing'], ('etc', 'game'): ['focus', 'exercise'], ('etc', 'world'): ['walking', 'relax'],
           ('acoustic', 'folk'): ['walking', 'morning'], ('acoustic', 'ssw'): ['night', 'healing'], ('acoustic', 'piano'): ['healing', 'night'], ('pop', 'synth'): ['exercise', 'night'], ('pop', 'city'): ['night', 'walking'],
           ('inst', 'guitar'): ['relax', 'morning'], ('inst', 'violin'): ['healing', 'relax'], ('inst', 'piano'): ['focus', 'night', 'healing']}
COVER = {'classical': 'piano', 'jazz': 'jazz', 'pop': 'electronic', 'hiphop': 'lofi', 'acoustic': 'acoustic', 'inst': 'piano', 'electronic': 'electronic', 'etc': 'healing'}
out = []
def add(**t):
    c, s = t['cat'], t['sub']
    t.setdefault('moods', SUBMOOD.get((c, s), MOOD[c])); t.setdefault('situ', SUBSITU.get((c, s), SITU[c])); t.setdefault('coverStyle', COVER[c])
    out.append(t)
# ① 외부 무료 음원
LICNAME = lambda l: re.sub(r'^Attribution', 'CC BY', l).replace('(', '').replace(')', '').strip()
picks = json.load(open('/tmp/src2/final.json')) if os.path.exists('/tmp/src2/final.json') else json.load(open(os.path.join(here, 'catalog.json')))['_ext']
ext = []
for i, p in enumerate(picks):
    title = p['title']
    if p['src'] == 'wikimedia' and 'Mazurka-op-50-no-1' in p.get('orig_title', p['url']): title = '쇼팽 · 마주르카 Op.50 No.1'
    lic = LICNAME(p['license']) if p['src'] == 'ccmixter' else p['license']
    srcname = 'ccMixter' if p['src'] == 'ccmixter' else 'Wikimedia Commons'
    add(id=p['id'], title=title, artist=p['artist'], cat=p['cat'], sub=p['sub'], vocal=bool(p.get('vocal')), seed=1000 + i * 17,
        source=srcname, page=p['page'], url=p['url'], license=lic, licenseUrl=p.get('license_url', ''),
        credit=f'"{title}" — {p["artist"]} · {srcname} · {lic}')
    ext.append(p)
# ② Kevin MacLeod (incompetech) — 빈 세부 장르를 채우는 용도로 9곡만 유지
old = {x['title']: x for x in json.load(open(os.path.join(here, 'library.json')))}
KEEP_K = [('Study And Relax', 'jazz', 'smooth'), ('Night in Venice', 'jazz', 'smooth'), ('Montauk Point', 'pop', 'indie'), ('Bummin on Tremelo', 'pop', 'retro'),
          ('Aerosol of my Love', 'pop', 'synth'), ('Carefree', 'acoustic', 'folk'), ('Bittersweet', 'etc', 'film'), ('Floating Cities', 'etc', 'film'), ('Calmant', 'etc', 'newage')]
for t, c, s in KEEP_K:
    x = old[t]
    add(id=x['id'], title=t, artist='Kevin MacLeod', cat=c, sub=s, vocal=False, seed=x['seed'], source='incompetech.com', page=x['source'], url=x['source'],
        license='CC BY 4.0', licenseUrl='https://creativecommons.org/licenses/by/4.0/', credit=x['credit'])
# ③ MY DAY 자체 제작 (v1 부터 쓰던 m1~m9 만 유지: 예전 기록 호환)
own = {x['id']: x for x in json.load(open(os.path.join(here, 'tracks.json')))}
KEEP_M = [('m1', 'inst', 'piano'), ('m4', 'inst', 'piano'), ('m2', 'acoustic', 'guitar'), ('m7', 'acoustic', 'guitar'), ('m3', 'electronic', 'synthwave'),
          ('m5', 'jazz', 'bossa'), ('m8', 'jazz', 'cool'), ('m6', 'electronic', 'ambient'), ('m9', 'etc', 'newage')]
for i, c, s in KEEP_M:
    x = own[i]
    add(id=i, title=x['title'], artist=x['artist'], cat=c, sub=s, vocal=False, seed=x['seed'], source='MY DAY Original', page='', url='',
        license='CC0 1.0', licenseUrl='https://creativecommons.org/publicdomain/zero/1.0/', credit=f'"{x["title"]}" — MY DAY Original (자체 제작) · CC0 1.0', coverStyle=x['genre'])
kept = {t['id'] for t in out}
legacy = {x['id']: [x['title'], x['artist']] for x in list(own.values()) + list(old.values()) if x['id'] not in kept}
json.dump({'genres': GENRES, 'tracks': out, '_ext': ext}, open(os.path.join(here, 'catalog.json'), 'w'), ensure_ascii=False, indent=0)
json.dump(legacy, open(os.path.join(here, 'legacy.json'), 'w'), ensure_ascii=False)
from collections import Counter
print(len(out), 'tracks ·', len({t['artist'] for t in out}), 'artists ·', len(legacy), 'retired')
print(Counter(t['cat'] for t in out)); print(Counter(t['artist'] for t in out).most_common(4))
