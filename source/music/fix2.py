import json, re
P = json.load(open('/tmp/src2/picks.json')); W = json.load(open('/tmp/src2/wm.json'))
def wfind(s):
    for c in W:
        if s.lower() in c['title'].lower(): return dict(c)
    raise SystemExit('not found ' + s)
CL = [  # (검색어, sub, 표시 제목, 표시 아티스트)
 ('Chopin - Mazurka-op-50', 'piano', '쇼팽 · 마주르카 Op.50 No.2', 'Frédéric Chopin'),
 ('Chopin-tarantelle-op43', 'piano', '쇼팽 · 타란텔라 Op.43', 'Olga Gurevich (연주)'),
 ('Bach Partita 2 - Allemanda', 'violin', '바흐 · 무반주 바이올린 파르티타 2번 알르망드', 'J.S. Bach'),
 ('partita No.3 Gavotte', 'violin', '바흐 · 무반주 바이올린 파르티타 3번 가보트', 'Vicond (연주)'),
 ('JOHN MICHEL CELLO', 'cello', '바흐 · 무반주 첼로 모음곡', 'John Michel (연주)'),
 ('Musopen - Morning', 'orchestra', '그리그 · 페르 귄트 「아침」', 'Musopen Symphony Orchestra'),
 ('In the Hall Of The Mountain King', 'orchestra', '그리그 · 산속 마왕의 궁전에서', 'Musopen Symphony Orchestra'),
 ('Brahms Clarinet Trio 3', 'chamber', '브람스 · 클라리넷 트리오 3악장', 'Paul Pitman 외 (연주)'),
 ('Corelli-Trio Sonata 11-2', 'chamber', '코렐리 · 트리오 소나타 11-2', 'RP & E Goldstein (연주)'),
 ('Dvořák Symphony no. 9', 'symphony', '드보르자크 · 교향곡 9번 「신세계로부터」 1악장 (발췌)', 'hr-Sinfonieorchester'),
 ('Symphony No. 41 3rd Movement', 'symphony', '모차르트 · 교향곡 41번 「주피터」 3악장', 'W.A. Mozart'),
 ('Violin Concerto no. 1 in B flat', 'concerto', '모차르트 · 바이올린 협주곡 1번 1악장', 'European Archive'),
 ('Mozart Concerto No.1 in F major II', 'concerto', '모차르트 · 협주곡 1번 F장조 2악장', 'European Archive'),
 ('Vivaldi - Four Seasons 3 Autumn', 'baroque', '비발디 · 사계 중 「가을」', 'Antonio Vivaldi'),
 ('Antonio Vivaldi - concerto for rec', 'baroque', '비발디 · 리코더 협주곡', 'Antonio Vivaldi'),
]
out = [p for p in P if p['cat'] != 'classical']
for q, sub, t, a in CL:
    c = wfind(q); c.update(cat='classical', sub=sub, title=t, artist=a, orig_title=c['title']); out.append(c)
for i, p in enumerate(out): p['id'] = ('w' if p['src'] == 'wikimedia' else 'x') + f'{i + 1:03d}'
json.dump(out, open('/tmp/src2/final.json', 'w'), ensure_ascii=False, indent=0)
print(len(out))
