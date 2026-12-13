"""MY DAY 빌드: src/ 를 합쳐 myday/index.html 을 만들고, 상품 사진·음원·앨범 커버를 myday/assets/ 로 복사합니다.
- data-catalog.js : catalog.py(상품 200개) 에서 생성
- data-music.js   : ../music/tracks.json + assets/audio/*.mp3 에서 생성 (재생 시간은 실제 파일에서 측정)
"""
import pathlib, json, shutil, subprocess, sys, zlib
src = pathlib.Path(__file__).parent
sys.path.insert(0, str(src))
out = src.parent if src.name == 'source' else src.parent / 'myday'
out.mkdir(exist_ok=True)

aroot = src / 'assets' if (src / 'assets' / 'products').exists() else out / 'assets'

# ---------- 상품 카탈로그 ----------
import catalog
ICON = {'food': 'food', 'cafe': 'cafe', 'shop': 'shirt', 'beauty': 'drop', 'digital': 'device', 'home': 'sofa', 'hobby': 'palette', 'travel': 'travel'}
VERB = {'food': '주문하기', 'cafe': '구매하기', 'travel': '예약하기', 'hobby': '구매하기'}
MSG = {
 'food': '맛있게 드세요! 상상 속 배달이 출발했어요.', 'cafe': '달콤한 휴식을 나에게 선물했어요.',
 'shop': '새로운 아이템이 나의 소유함에 들어왔어요.', 'beauty': '나를 가꾸는 시간을 가상으로 선물했어요.',
 'digital': '갖고 싶던 기기를 마음속에 먼저 들였어요.', 'home': '내 공간이 한결 아늑해졌다고 상상해 보세요.',
 'hobby': '새로운 취미의 첫 페이지를 열었어요.', 'travel': '즐거운 여행 되세요! 마음만은 이미 그곳에 있어요.'}
EMO = {'food': '🍜', 'cafe': '☕', 'shop': '🛍️', 'beauty': '💄', 'digital': '🎧', 'home': '🛋️', 'hobby': '🎨', 'travel': '✈️'}
OLD_EMOJI = {'f1': '🍕', 'f2': '🍣', 'f3': '🍔', 'f4': '🍗', 'f5': '🍜', 'f6': '🥗', 'f7': '🌮', 'f8': '🥘', 'c1': '☕', 'c2': '🍰', 'c3': '🥐', 'c4': '🧋', 'c5': '🍮', 'c6': '🍩', 'c7': '🍨', 'c8': '🍵',
             's1': '👜', 's2': '👟', 's3': '🧥', 's4': '⌚', 's5': '🎧', 's6': '🕯️', 's7': '💄', 's8': '📷', 't1': '🗼', 't2': '🏝️', 't3': '⛩️', 't4': '🌌', 't5': '🍊', 't6': '🏰', 't7': '🌺', 't8': '🏔️'}
cats = {c: {'label': l, 'icon': ICON[c], 'emoji': EMO[c], 'verb': VERB.get(c, '구매하기'), 'msg': MSG[c], 'subs': subs} for c, l, subs in catalog.CATS}
items = []
for it in catalog.parse():
    h = zlib.crc32(it['id'].encode())
    old = it['id'] in OLD_EMOJI
    o = {k: it[k] for k in ('id', 'cat', 'sub', 'name', 'price', 'desc', 'features', 'meta')}
    for k in ('set', 'parts', 'retired', 'splitInto'):
        if k in it: o[k] = it[k]
    o['pop'] = 120 + h % 4800                       # 인기 지표(시연용 가상 구매 수)
    o['days'] = 60 + h % 140 if old else h % 75     # 등록 후 지난 날 (최신순 정렬용)
    o['emoji'] = OLD_EMOJI.get(it['id'], '')
    if 'code' in it: o['code'], o['city'] = it['code'], it['city']
    items.append(o)
cat_js = ('/* 자동 생성 파일 (build.py · catalog.py) — 직접 수정하지 마세요 */\n'
          f'const CATS = {json.dumps(cats, ensure_ascii=False)};\n'
          f'const ITEMS = {json.dumps(items, ensure_ascii=False)};\n'
          f'const PHOTO_CREDITS = {json.dumps(json.load(open(src / "photo_credits.json", encoding="utf-8")) if (src / "photo_credits.json").exists() else {}, ensure_ascii=False)};\n')
(src / 'data-catalog.js').write_text(cat_js, encoding='utf-8')

# ---------- 음악 ----------
mdir = src.parent / 'music' if (src.parent / 'music').exists() else src / 'music'
cat_data = json.load(open(mdir / 'catalog.json', encoding='utf-8'))
GEN = cat_data['genres']
legacy = json.load(open(mdir / 'legacy.json', encoding='utf-8')) if (mdir / 'legacy.json').exists() else {}
MCATS = [{'id': g, 'label': l, 'subs': [{'id': k, 'label': v} for k, v in subs]} for g, l, subs in GEN]
SITUS = [['morning', 'Morning', '아침'], ['focus', 'Focus', '집중'], ['relax', 'Relax', '휴식'], ['walking', 'Walking', '산책'],
         ['exercise', 'Exercise', '운동'], ['healing', 'Healing', '힐링'], ['night', 'Night', '밤']]
CL = {g: l for g, l, _ in GEN}; SL = {(g, k): v for g, _, subs in GEN for k, v in subs}
def dur_of(f):
    if not f.exists(): return 0
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)], capture_output=True, text=True)
    try: return float(r.stdout.strip())
    except ValueError: return 0
tr_out = []
for t in cat_data['tracks']:
    dur = dur_of(aroot / 'audio' / (t['id'] + '.mp3'))
    tr_out.append({'id': t['id'], 'title': t['title'], 'artist': t['artist'], 'genre': t['cat'], 'cat': t['cat'], 'sub': t['sub'],
                   'genreLabel': CL[t['cat']], 'subLabel': SL[(t['cat'], t['sub'])], 'style': SL[(t['cat'], t['sub'])] + (' · 보컬' if t.get('vocal') else ' · 연주곡'),
                   'situ': t['situ'], 'mood': t['moods'], 'tags': [], 'vocal': bool(t.get('vocal')),
                   'dur': round(dur), 'len': f"{int(dur // 60)}:{int(dur % 60):02d}" if dur else '-',
                   'src': f'assets/audio/{t["id"]}.mp3' if dur else None, 'cover': f'assets/covers/{t["id"]}.webp',
                   'source': t['source'], 'page': t.get('page', ''), 'license': t['credit'], 'licenseShort': t['license'], 'licenseUrl': t['licenseUrl']})
(src / 'data-music.js').write_text('/* 자동 생성 파일 (build.py · music/catalog.json) — 장르는 MUSIC_CATS 에 추가하면 확장돼요 */\n'
                                   f'const MUSIC_CATS = {json.dumps(MCATS, ensure_ascii=False)};\n'
                                   f'const SITUATIONS = {json.dumps(SITUS, ensure_ascii=False)};\n'
                                   f'const TRACKS = {json.dumps(tr_out, ensure_ascii=False)};\n'
                                   f'/* 정리(삭제)된 예전 곡: 지난 기록에 제목을 보여주기 위한 목록 */\nconst LEGACY_TRACKS = {json.dumps(legacy, ensure_ascii=False)};\n', encoding='utf-8')

# ---------- HTML ----------
css = (src / 'style.css').read_text(encoding='utf-8')
files = ['data.js', 'data-catalog.js', 'data-music.js', 'core.js', 'views-life.js', 'views-virtual.js', 'views-money.js', 'music.js', 'mymusic.js', 'main.js']
js = "\n".join((src / f).read_text(encoding='utf-8') for f in files)
prod = sorted(p.stem for p in (aroot / 'products').glob('*.webp'))
img = {k: f'assets/products/{k}.webp' for k in prod}
html = (src / 'index.template.html').read_text(encoding='utf-8')
html = html.replace('/*__CSS__*/', css).replace('/*__ASSETS__*/', 'const IMG = ' + json.dumps(img) + ';').replace('/*__JS__*/', js)
(out / 'index.html').write_text(html, encoding='utf-8')
if aroot.resolve() != (out / 'assets').resolve():
    keep = {t['id'] for t in tr_out}
    for sub in ('products', 'audio', 'covers'):
        d = out / 'assets' / sub
        if d.exists(): shutil.rmtree(d)
        if sub == 'products': shutil.copytree(aroot / sub, d); continue
        d.mkdir(parents=True)
        for f in (aroot / sub).iterdir():
            if f.stem in keep: shutil.copy2(f, d / f.name)   # 정리된 곡 파일은 배포본에서 빼요
print('built', out / 'index.html', len(html), 'bytes ·', len(items), 'items ·', sum(1 for t in tr_out if t['src']), '/', len(tr_out), 'tracks playable')
