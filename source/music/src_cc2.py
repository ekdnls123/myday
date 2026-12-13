# -*- coding: utf-8 -*-
"""v2.3 음원 후보 수집: ccMixter(CC BY) + Wikimedia Commons(PD/CC0/CC BY/BY-SA).
출력: /tmp/src2/cands.json (세부 장르별 후보 목록)"""
import json, urllib.request, urllib.parse, re, os, html
os.makedirs('/tmp/src2', exist_ok=True)
UA = {'User-Agent': 'MYDAY-demo/1.0 (non-commercial demo app)'}
import subprocess
def get(u):
    r = subprocess.run(['curl', '-s', '-m', '60', '-A', UA['User-Agent'], u], capture_output=True)
    return json.loads(r.stdout.decode('utf-8', 'replace'), strict=False)
def secs(ps):
    try:
        p = [int(x) for x in ps.split(':')]; return p[0] * 60 + p[1] if len(p) == 2 else p[0] * 3600 + p[1] * 60 + p[2]
    except Exception: return 0
# (cat, sub, ccmixter tags)
CC = [
 ('jazz', 'swing', 'swing'), ('jazz', 'bossa', 'bossa_nova'), ('jazz', 'smooth', 'smooth_jazz'), ('jazz', 'cool', 'jazz,trumpet'), ('jazz', 'piano', 'jazz,piano'), ('jazz', 'swing', 'jazz,saxophone'),
 ('pop', 'pop', 'pop,female_vocals'), ('pop', 'synth', 'synthpop'), ('pop', 'indie', 'indie_pop'), ('pop', 'city', 'funk,pop'), ('pop', 'retro', 'retro'), ('pop', 'pop', 'pop,male_vocals'),
 ('hiphop', 'oldschool', 'old_school'), ('hiphop', 'boombap', 'boom_bap'), ('hiphop', 'trap', 'trap'), ('hiphop', 'jazzhop', 'jazz,hip_hop'), ('hiphop', 'lofi', 'lo_fi'), ('hiphop', 'boombap', 'hip_hop,instrumental'),
 ('acoustic', 'guitar', 'acoustic_guitar'), ('acoustic', 'folk', 'folk'), ('acoustic', 'piano', 'piano,acoustic'), ('acoustic', 'ssw', 'singer_songwriter'), ('acoustic', 'folk', 'acoustic,female_vocals'),
 ('inst', 'piano', 'piano,instrumental'), ('inst', 'guitar', 'guitar,instrumental'), ('inst', 'violin', 'violin'), ('inst', 'cello', 'cello'), ('inst', 'other', 'harp'), ('inst', 'other', 'flute'),
 ('electronic', 'edm', 'edm'), ('electronic', 'house', 'house'), ('electronic', 'ambient', 'ambient,instrumental'), ('electronic', 'trance', 'trance'), ('electronic', 'synthwave', 'synthwave'), ('electronic', 'synthwave', 'chillwave'),
 ('etc', 'world', 'world'), ('etc', 'newage', 'new_age'), ('etc', 'film', 'cinematic'), ('etc', 'drama', 'soundtrack'), ('etc', 'game', 'chiptune'), ('etc', 'world', 'reggae'), ('pop', 'city', 'funk'), ('etc', 'film', 'film_score'), ('etc', 'game', 'video_game'), ('hiphop', 'oldschool', 'hip_hop,old_school'), ('hiphop', 'boombap', 'hip_hop,beats'), ('electronic', 'trance', 'trance,instrumental'), ('electronic', 'edm', 'dance,instrumental'),
]
BAD = re.compile(r'fuck|shit|bitch|nigg|sex|kill|drug|weed|porn|dick|ass\b|hell\b|satan', re.I)
import time
cands = []
MISSING = {'jazz,piano','retro','hip_hop,old_school','old_school','jazz,hip_hop','folk','piano,acoustic','piano,instrumental','guitar,instrumental','violin','cello','flute','trance','trance,instrumental','reggae','film_score','video_game','funk','dance,instrumental','hip_hop,beats'}
CC = [c for c in CC if c[2] in MISSING]
import concurrent.futures as cf
def fetch(c):
    u = 'https://ccmixter.org/api/query?' + urllib.parse.urlencode({'f': 'json', 'tags': c[2], 'type': 'all', 'lic': 'by', 'limit': 20, 'sort': 'rank'})
    for a in range(2):
        try: return c, get(u)
        except Exception: time.sleep(2)
    return c, []

ex = cf.ThreadPoolExecutor(6)
for (cat, sub, tags), rows in ex.map(fetch, CC):
    for x in rows:
      try:
          f = next((f for f in x['files'] if f['file_format_info'].get('default-ext') == 'mp3'), None)
          if not f: continue
          d = secs(f['file_format_info'].get('ps', '0:00'))
          if not (100 <= d <= 330): continue
          if BAD.search(x['upload_name'] + ' ' + (x.get('upload_description_plain') or '')[:300]): continue
          if 'nsfw' in x['upload_extra'] and x['upload_extra']['nsfw']: continue
          vocal = any(t in x['upload_tags'] for t in ('vocals', 'female_vocals', 'male_vocals', 'rap', 'singing'))
          cands.append(dict(src='ccmixter', cat=cat, sub=sub, title=html.unescape(x['upload_name']).strip(), artist=(x.get('user_real_name') or x['user_name']).strip(), user=x['user_name'],
              dur=d, url=f['download_url'], page=x['file_page_url'], license=x['license_name'], license_url=x['license_url'], size=f.get('file_rawsize', 0), vocal=vocal, tags=x['upload_tags'][:200]))
      except Exception as e: pass
    print(cat, sub, tags, len(rows), flush=True)

    json.dump(cands, open('/tmp/src2/cc.json', 'w'), ensure_ascii=False)
