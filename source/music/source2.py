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
 ('etc', 'world', 'world'), ('etc', 'newage', 'new_age'), ('etc', 'film', 'cinematic'), ('etc', 'drama', 'soundtrack'), ('etc', 'game', 'chiptune'), ('etc', 'world', 'reggae'),
]
BAD = re.compile(r'fuck|shit|bitch|nigg|sex|kill|drug|weed|porn|dick|ass\b|hell\b|satan', re.I)
cands = []
for cat, sub, tags in CC:
    u = 'https://ccmixter.org/api/query?' + urllib.parse.urlencode({'f': 'json', 'tags': tags, 'type': 'all', 'lic': 'by', 'limit': 30, 'sort': 'rank'})
    try: rows = get(u)
    except Exception as e: print('ERR', tags, e); continue
    for x in rows:
        f = next((f for f in x['files'] if f['file_format_info'].get('default-ext') == 'mp3'), None)
        if not f: continue
        d = secs(f['file_format_info'].get('ps', '0:00'))
        if not (100 <= d <= 330): continue
        if BAD.search(x['upload_name'] + ' ' + (x.get('upload_description_plain') or '')[:300]): continue
        if 'nsfw' in x['upload_extra'] and x['upload_extra']['nsfw']: continue
        vocal = any(t in x['upload_tags'] for t in ('vocals', 'female_vocals', 'male_vocals', 'rap', 'singing'))
        cands.append(dict(src='ccmixter', cat=cat, sub=sub, title=html.unescape(x['upload_name']).strip(), artist=(x.get('user_real_name') or x['user_name']).strip(), user=x['user_name'],
            dur=d, url=f['download_url'], page=x['file_page_url'], license=x['license_name'], license_url=x['license_url'], size=f.get('file_rawsize', 0), vocal=vocal, tags=x['upload_tags'][:200]))
    print(cat, sub, tags, len(rows), flush=True)
# Wikimedia Commons (클래식)
WM = [
 ('classical', 'piano', 'Musopen Chopin'), ('classical', 'piano', 'Musopen Beethoven piano sonata'), ('classical', 'piano', 'Debussy piano filetype:audio'),
 ('classical', 'violin', 'Bach partita violin filetype:audio'), ('classical', 'violin', 'violin sonata Musopen'),
 ('classical', 'cello', 'Bach cello suite filetype:audio'), ('classical', 'cello', 'cello sonata filetype:audio'),
 ('classical', 'orchestra', 'Musopen Symphony Orchestra'), ('classical', 'orchestra', 'overture orchestra filetype:audio'),
 ('classical', 'chamber', 'string quartet Musopen'), ('classical', 'chamber', 'piano trio filetype:audio'),
 ('classical', 'symphony', 'Symphony No. Musopen'), ('classical', 'symphony', 'symphony movement filetype:audio'),
 ('classical', 'concerto', 'concerto Musopen'), ('classical', 'concerto', 'violin concerto filetype:audio'),
 ('classical', 'baroque', 'Vivaldi filetype:audio'), ('classical', 'baroque', 'Handel filetype:audio'), ('classical', 'baroque', 'Brandenburg concerto filetype:audio'),
]
OKLIC = re.compile(r'^(CC0|Public domain|PD|CC BY(-SA)? ?\d|CC-BY)', re.I)
for cat, sub, q in WM:
    u = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({'action': 'query', 'format': 'json', 'generator': 'search', 'gsrsearch': q + ('' if 'filetype' in q else ' filetype:audio'), 'gsrnamespace': 6, 'gsrlimit': 30,
        'prop': 'imageinfo', 'iiprop': 'url|size|extmetadata', 'iiextmetadatafilter': 'LicenseShortName|Artist|ObjectName|LicenseUrl'})
    try: pages = get(u).get('query', {}).get('pages', {})
    except Exception as e: print('ERR', q, e); continue
    n = 0
    for pg in pages.values():
        ii = (pg.get('imageinfo') or [{}])[0]; md = ii.get('extmetadata', {})
        lic = md.get('LicenseShortName', {}).get('value', ''); d = ii.get('duration') or 0
        if not OKLIC.search(lic) or not (90 <= d <= 400): continue
        title = pg['title'][5:].rsplit('.', 1)[0]
        artist = re.sub('<[^>]+>', '', md.get('Artist', {}).get('value', '')).strip()[:80]
        cands.append(dict(src='wikimedia', cat=cat, sub=sub, title=title, artist=artist, dur=round(d), url=ii['url'].split('?')[0], page=ii.get('descriptionurl'),
            license=lic, license_url=md.get('LicenseUrl', {}).get('value', ''), size=ii.get('size', 0), vocal=False, tags=''))
        n += 1
    print(cat, sub, q, n, flush=True)
json.dump(cands, open('/tmp/src2/cands.json', 'w'), ensure_ascii=False, indent=0)
print('total', len(cands))
