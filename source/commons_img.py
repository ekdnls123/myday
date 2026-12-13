# -*- coding: utf-8 -*-
"""단품 상품 사진: Wikimedia Commons 의 실제 사진(CC/퍼블릭 도메인)을 찾아 480×480 WebP 로 저장하고 출처를 기록합니다.
사용: python3 commons_img.py <out_dir> [id ...]"""
import json, subprocess, urllib.parse, re, sys, os, io, time
from PIL import Image
OUT = sys.argv[1]; ONLY = set(sys.argv[2:]); os.makedirs(OUT, exist_ok=True)
UA = 'MYDAY-demo/1.0 (non-commercial demo app; contact: demo@example.org)'
Q = {
 'f26': ['Kimchi-jjigae', 'Kimchi jjigae'], 'f27': ['Gyeran-mari', 'Korean rolled omelette'], 'f28': ['Gambas al ajillo'], 'f29': ['Baguette bread'],
 'f30': ['Jajangmyeon'], 'f31': ['Tangsuyuk'], 'f32': ['Bulgogi burger', 'Hamburger'], 'f33': ['French fries'], 'f34': ['Tteokbokki'], 'f35': ['Twigim', 'Korean fried snacks twigim'],
 'f36': ['Gimbap'], 'f37': ['Rabokki', 'Ra-bokki'],
 'c26': ['Shio pan', 'Salt bread roll'], 'c27': ['Croffle'], 'c28': ['Vanilla ice cream scoop'], 'c29': ['Glazed doughnut'], 'c30': ['Egg tart'],
 'fa22': ['White t-shirt', 'T-shirt plain'], 'fa23': ['Track jacket'], 'fa24': ['Sweatpants', 'Jogger pants'],
 'be25': ['Lipstick'], 'be26': ['Hand cream tube'], 'be27': ['Shower gel bottle'], 'be28': ['Body lotion bottle'], 'be29': ['Toothpaste tube'], 'be30': ['Mouthwash bottle'],
 'be31': ['Laundry detergent bottle'], 'be32': ['Dish soap bottle', 'Dishwashing liquid'], 'be33': ['Nail polish bottle'],
 'ho25': ['Coffee dripper', 'Pour-over coffee dripper'], 'hb26': ['Book cover paperback', 'Paperback book'],
}
OKLIC = re.compile(r'^(CC0|Public domain|PD|CC BY(-SA)? ?\d|CC-BY)', re.I)
def api(q):
    u = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({'action': 'query', 'format': 'json', 'generator': 'search', 'gsrsearch': q + ' filetype:bitmap', 'gsrnamespace': 6, 'gsrlimit': 15,
        'prop': 'imageinfo', 'iiprop': 'url|size|extmetadata|mime', 'iiurlwidth': 900, 'iiextmetadatafilter': 'LicenseShortName|Artist|LicenseUrl'})
    r = subprocess.run(['curl', '-s', '-m', '40', '-A', UA, u], capture_output=True)
    return json.loads(r.stdout or b'{}').get('query', {}).get('pages', {})
credits = json.load(open(os.path.join(OUT, '_credits.json'))) if os.path.exists(os.path.join(OUT, '_credits.json')) else {}
for pid, qs in Q.items():
    if ONLY and pid not in ONLY: continue
    done = False
    for q in qs:
        pages = sorted(api(q).values(), key=lambda p: p.get('index', 99))
        for pg in pages:
            ii = (pg.get('imageinfo') or [{}])[0]; md = ii.get('extmetadata', {})
            lic = md.get('LicenseShortName', {}).get('value', '')
            if not OKLIC.search(lic) or ii.get('mime') not in ('image/jpeg', 'image/png', 'image/webp'): continue
            w, h = ii.get('width', 0), ii.get('height', 0)
            if min(w, h) < 500 or max(w, h) / max(1, min(w, h)) > 1.8: continue
            if re.search(r'logo|map|diagram|icon|drawing|svg|menu|sign|chart', pg['title'], re.I): continue
            r = subprocess.run(['curl', '-s', '-m', '60', '-A', UA, ii['thumburl']], capture_output=True)
            try: im = Image.open(io.BytesIO(r.stdout)).convert('RGB')
            except Exception: continue
            s = min(im.size); l = (im.width - s) // 2; t = (im.height - s) // 2
            im.crop((l, t, l + s, t + s)).resize((480, 480), Image.LANCZOS).save(os.path.join(OUT, pid + '.webp'), quality=80)
            artist = re.sub('<[^>]+>', '', md.get('Artist', {}).get('value', '')).strip()[:80]
            credits[pid] = {'file': pg['title'], 'page': ii.get('descriptionurl', ''), 'artist': artist, 'license': lic, 'query': q}
            print(pid, '←', pg['title'][:70], '|', lic, flush=True); done = True; break
        if done: break
        time.sleep(1)
    if not done: print(pid, 'NOT FOUND', flush=True)
    json.dump(credits, open(os.path.join(OUT, '_credits.json'), 'w'), ensure_ascii=False, indent=0)
    time.sleep(1)
