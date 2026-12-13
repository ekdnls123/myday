# -*- coding: utf-8 -*-
"""앨범 커버 — 장르별 규칙으로 직접 그리는 제너레이티브 아트 (텍스트 없음)."""
import json, os, sys, math, random
from PIL import Image, ImageDraw, ImageFilter
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
PAL = {
 'piano': [('#ECEFF3', '#252A32', '#4263EB'), ('#F3F1EC', '#2F3A4A', '#9AA9C9'), ('#E6EAF0', '#1E2530', '#C9D3E6')],
 'jazz': [('#1E2740', '#E0A458', '#F4E9D8'), ('#2A1F2D', '#D98E5F', '#F1D9B5'), ('#13263A', '#5FA8D3', '#F2C14E')],
 'lofi': [('#3B3355', '#F4A38C', '#FFD6A5'), ('#2E3A4F', '#9FB4C7', '#F6C177'), ('#4A3F5C', '#E7A3B5', '#C8B6E2')],
 'acoustic': [('#F6E7C8', '#E07A3F', '#3E7C59'), ('#E8F1E4', '#F2B134', '#4A7C59'), ('#FBEFE3', '#D96C4F', '#6A994E')],
 'healing': [('#DCEDEA', '#5E9C95', '#F7FBFA'), ('#E3E8F4', '#7C8FC7', '#FFFFFF'), ('#E5EFE6', '#7FA88B', '#FDFDF8')],
 'electronic': [('#0F1226', '#4263EB', '#FF4FA3'), ('#111827', '#22D3EE', '#A855F7'), ('#12101F', '#F97316', '#4263EB')],
}
def grain(im, amt=10, seed=0):
    rnd = random.Random(seed); px = im.load(); w, h = im.size
    for _ in range(w * h // 6):
        x, y = rnd.randrange(w), rnd.randrange(h); r, g, b = px[x, y][:3]; d = rnd.randint(-amt, amt)
        px[x, y] = (max(0, min(255, r + d)), max(0, min(255, g + d)), max(0, min(255, b + d)))
    return im
def draw(tr):
    S = 720; g = tr.get('coverStyle') or tr['genre']; rnd = random.Random(tr['seed'])
    bg, c1, c2 = PAL[g][rnd.randrange(len(PAL[g]))]
    im = Image.new('RGB', (S, S), bg); d = ImageDraw.Draw(im, 'RGBA')
    if g == 'piano':
        n = rnd.randint(9, 15)
        for i in range(n):
            y = 80 + i * (560 / n); w = rnd.randint(160, 560); x = rnd.choice([80, S - 80 - w])
            d.rectangle([x, y, x + w, y + 560 / n * .35], fill=c1 if i % 4 else c2)
        d.ellipse([S - 230, 90, S - 110, 210], fill=c2)
    elif g == 'jazz':
        cx, cy = rnd.randint(260, 460), rnd.randint(260, 460)
        for r, col in ((300, c1), (220, bg), (150, c2), (40, bg)):
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col)
        for i in range(6):
            r = 160 + i * 24; d.arc([cx - r, cy - r, cx + r, cy + r], rnd.randint(0, 90), rnd.randint(180, 300), fill=bg, width=3)
        d.rectangle([60, S - 140, 60 + rnd.randint(120, 260), S - 128], fill=c2)
    elif g == 'lofi':
        d.ellipse([S - 300, 90, S - 140, 250], fill=c2)
        for i in range(7):
            y = 330 + i * 52; d.rectangle([0, y, S, y + 52], fill=tuple(int(c1.lstrip('#')[k:k + 2], 16) for k in (0, 2, 4)) + (40 + i * 25,))
        d.rectangle([90, 300, 330, 560], outline=c2, width=10)
        d.line([210, 300, 210, 560], fill=c2, width=8); d.line([90, 430, 330, 430], fill=c2, width=8)
    elif g == 'acoustic':
        sx, sy = rnd.randint(200, 520), rnd.randint(170, 280)
        d.ellipse([sx - 120, sy - 120, sx + 120, sy + 120], fill=c1)
        for i in range(4):
            y = 400 + i * 70; pts = [(x, y + 26 * math.sin(x / 70 + i + tr['seed'])) for x in range(0, S + 10, 10)]
            d.polygon(pts + [(S, S), (0, S)], fill=c2 + ['55', '88', 'BB', 'FF'][i])
    elif g == 'healing':
        cx, cy = S / 2 + rnd.randint(-80, 80), S / 2 + rnd.randint(-80, 80)
        for i in range(10, 0, -1):
            r = i * 34; a = int(25 + (10 - i) * 18)
            col = tuple(int(c1.lstrip('#')[k:k + 2], 16) for k in (0, 2, 4)) + (min(255, a),)
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col)
        d.ellipse([cx - 40, cy - 40, cx + 40, cy + 40], fill=c2)
        im = im.filter(ImageFilter.GaussianBlur(6)); d = ImageDraw.Draw(im, 'RGBA')
    elif g == 'electronic':
        for i in range(-S, S * 2, 46):
            d.line([i, 0, i - S, S], fill=c1 + ('FF' if (i // 46) % 3 == 0 else '55'), width=16)
        r = rnd.randint(120, 190); cx, cy = rnd.randint(220, 500), rnd.randint(220, 500)
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=c2)
        d.ellipse([cx - r + 30, cy - r + 30, cx + r - 30, cy + r - 30], outline=bg, width=6)
    im = grain(im, 8, tr['seed']).resize((360, 360), Image.LANCZOS)
    im.save(os.path.join(OUT, tr['id'] + '.webp'), quality=82)
here = os.path.dirname(os.path.abspath(__file__))
only = set(sys.argv[2:])
for name in ('tracks.json', 'library.json', 'catalog.json'):
    p = os.path.join(here, name)
    if not os.path.exists(p): continue
    data = json.load(open(p, encoding='utf-8'))
    for tr in (data['tracks'] if isinstance(data, dict) else data):
        if not only or tr['id'] in only: draw(tr)
print('covers done')
