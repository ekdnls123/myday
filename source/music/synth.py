# -*- coding: utf-8 -*-
"""MY DAY Original Music — 알고리즘 작곡 + 디지털 합성으로 직접 만든 음원 (CC0).
외부 음원·샘플을 사용하지 않습니다. 모든 소리는 numpy 로 계산해 만듭니다.
사용: python3 synth.py <out_dir>   (tracks.json 을 읽어 mp3 생성)"""
import numpy as np, json, os, sys, subprocess, functools, math

SR = 32000
OUT = sys.argv[1] if len(sys.argv) > 1 else 'out'

def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)

# ---------------- instruments (mono, cached) ----------------
@functools.lru_cache(maxsize=4096)
def piano(m, dur, vel):
    f = mtof(m); tail = 1.6; n = int((dur + tail) * SR); t = np.arange(n) / SR
    out = np.zeros(n); base = 0.9 + f / 500
    for k in range(1, 9):
        fk = k * f * math.sqrt(1 + 0.0004 * k * k)
        if fk > SR / 2.2: break
        out += (1 / k ** 1.4) * np.sin(2 * np.pi * fk * t + k) * np.exp(-t * base * (1 + 0.5 * k))
    out *= np.minimum(1, t / 0.004)
    rel = np.ones(n); i0 = int(dur * SR); rel[i0:] = np.exp(-(t[i0:] - dur) * 6)
    return (out * rel * vel * 0.35).astype(np.float32)

@functools.lru_cache(maxsize=4096)
def epiano(m, dur, vel):
    f = mtof(m); n = int((dur + 1.0) * SR); t = np.arange(n) / SR
    out = np.sin(2 * np.pi * f * t) + 0.22 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3)
    out += 0.12 * np.sin(2 * np.pi * 7.02 * f * t) * np.exp(-t * 25)
    out *= np.exp(-t * (0.9 + f / 900)) * np.minimum(1, t / 0.003)
    rel = np.ones(n); i0 = int(dur * SR); rel[i0:] = np.exp(-(t[i0:] - dur) * 7)
    return (out * rel * vel * 0.3).astype(np.float32)

@functools.lru_cache(maxsize=2048)
def pad(m, dur, vel):
    f = mtof(m); n = int((dur + 2.0) * SR); t = np.arange(n) / SR
    out = np.zeros(n)
    for det in (-0.12, 0.0, 0.11):
        ff = f * 2 ** (det / 12)
        for k in range(1, 10):
            if k * ff > 5000: break
            out += (1 / k ** 1.8) * np.sin(2 * np.pi * k * ff * t + det * 40 + k)
    a = np.minimum(1, t / 1.2); i0 = int(dur * SR)
    r = np.ones(n); r[i0:] = np.exp(-(t[i0:] - dur) * 2.2)
    return (out * a * r * vel * 0.09).astype(np.float32)

@functools.lru_cache(maxsize=4096)
def pluck(m, dur, vel, seed=0):
    f = mtof(m); L = int((dur + 1.2) * SR)
    N = max(2, int(SR / f)); rng = np.random.default_rng(int(m * 7 + seed))
    buf = rng.uniform(-1, 1, N); buf = (buf + np.roll(buf, 1) + np.roll(buf, 2)) / 3
    periods = L // N + 2; out = np.empty(periods * N)
    damp = 0.996 if f < 300 else 0.993
    for i in range(periods):
        out[i * N:(i + 1) * N] = buf
        buf = damp * 0.5 * (buf + np.roll(buf, -1))
    # 정확한 음정으로 재샘플링
    ratio = N / (SR / f)
    idx = np.arange(L) * ratio
    out = np.interp(idx, np.arange(len(out)), out)
    t = np.arange(L) / SR; i0 = int(dur * SR); r = np.ones(L); r[i0:] = np.exp(-(t[i0:] - dur) * 9)
    return (out * r * vel * 0.5).astype(np.float32)

@functools.lru_cache(maxsize=2048)
def bass(m, dur, vel):
    f = mtof(m); n = int((dur + 0.3) * SR); t = np.arange(n) / SR
    out = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 4)
    out = np.tanh(out * 1.4) * (0.55 + 0.45 * np.exp(-t * 3)) * np.minimum(1, t / 0.008)
    i0 = int(dur * SR); r = np.ones(n); r[i0:] = np.exp(-(t[i0:] - dur) * 25)
    return (out * r * vel * 0.42).astype(np.float32)

@functools.lru_cache(maxsize=2048)
def bell(m, dur, vel):
    f = mtof(m); n = int((dur + 3.0) * SR); t = np.arange(n) / SR
    idx = 2.2 * np.exp(-t * 2.5)
    out = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * 3.5 * f * t)) * np.exp(-t * 1.1)
    out += 0.3 * np.sin(2 * np.pi * 2.01 * f * t) * np.exp(-t * 2.2)
    return (out * np.minimum(1, t / 0.002) * vel * 0.22).astype(np.float32)

@functools.lru_cache(maxsize=2048)
def lead(m, dur, vel):
    f = mtof(m); n = int((dur + 0.4) * SR); t = np.arange(n) / SR
    out = np.zeros(n)
    for k in range(1, 16):
        if k * f > 7000: break
        out += (1 / k ** 1.25) * np.sin(2 * np.pi * k * f * t * (1.0015 if k % 2 else 1))
    e = np.minimum(1, t / 0.006) * (0.65 + 0.35 * np.exp(-t * 6))
    i0 = int(dur * SR); r = np.ones(n); r[i0:] = np.exp(-(t[i0:] - dur) * 14)
    return (out * e * r * vel * 0.12).astype(np.float32)

_noise = np.random.default_rng(7).uniform(-1, 1, SR * 2).astype(np.float32)
@functools.lru_cache(maxsize=64)
def drum(kind, vel):
    if kind == 'kick':
        n = int(.45 * SR); t = np.arange(n) / SR
        ph = 2 * np.pi * np.cumsum(45 + 95 * np.exp(-t * 28)) / SR
        out = np.sin(ph) * np.exp(-t * 7) * 1.1
    elif kind == 'snare':
        n = int(.3 * SR); t = np.arange(n) / SR
        nz = _noise[:n]; nz = nz - np.concatenate([[0], nz[:-1]]) * .6
        out = nz * np.exp(-t * 17) * .55 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 22) * .5
    elif kind == 'rim':
        n = int(.08 * SR); t = np.arange(n) / SR
        out = np.sin(2 * np.pi * 820 * t) * np.exp(-t * 70) * .6 + _noise[:n] * np.exp(-t * 90) * .3
    elif kind in ('hat', 'ohat'):
        n = int((.08 if kind == 'hat' else .35) * SR); t = np.arange(n) / SR
        nz = np.diff(_noise[1000:1000 + n + 1]); out = nz * np.exp(-t * (55 if kind == 'hat' else 9)) * .25
    elif kind == 'brush':
        n = int(.25 * SR); t = np.arange(n) / SR
        nz = np.convolve(_noise[5000:5000 + n], np.ones(6) / 6, 'same'); out = nz * np.exp(-t * 9) * np.minimum(1, t / .02) * .35
    elif kind == 'shaker':
        n = int(.12 * SR); t = np.arange(n) / SR
        nz = np.diff(_noise[9000:9000 + n + 1]); out = nz * np.sin(np.pi * t / t[-1]) * .12
    return (out * vel).astype(np.float32)

INST = {'piano': piano, 'epiano': epiano, 'pad': pad, 'pluck': pluck, 'bass': bass, 'bell': bell, 'lead': lead}

# ---------------- theory ----------------
MODES = {'major': [0, 2, 4, 5, 7, 9, 11], 'minor': [0, 2, 3, 5, 7, 8, 10], 'dorian': [0, 2, 3, 5, 7, 9, 10], 'lydian': [0, 2, 4, 6, 7, 9, 11]}
PROG = {
 'major': [[1, 5, 6, 4], [1, 6, 4, 5], [4, 1, 5, 6], [1, 3, 4, 5], [6, 4, 1, 5], [1, 4, 6, 5], [2, 5, 1, 6], [4, 5, 3, 6]],
 'minor': [[1, 6, 3, 7], [1, 4, 7, 3], [1, 7, 6, 7], [6, 7, 1, 1], [1, 4, 5, 1], [4, 1, 6, 7]],
 'dorian': [[1, 4, 1, 4], [1, 2, 4, 1], [1, 7, 4, 1]],
 'lydian': [[1, 2, 1, 2], [1, 2, 5, 1]],
}
def chord(root, mode, deg, n=3, inv=0):
    sc = MODES[mode]; d = deg - 1
    notes = [root + sc[(d + 2 * i) % 7] + 12 * ((d + 2 * i) // 7) for i in range(n)]
    for _ in range(inv): notes = notes[1:] + [notes[0] + 12]
    return notes
def scale_notes(root, mode, lo, hi, penta=False):
    sc = MODES[mode]
    if penta: sc = [0, 2, 4, 7, 9] if mode in ('major', 'lydian') else [0, 3, 5, 7, 10]
    return [m for m in range(lo, hi + 1) if (m - root) % 12 in sc]

def melody(rng, root, mode, chords_per_bar, beats, bar_len, lo, hi, density=.6, penta=False, motif_bars=2):
    """모티프 반복 + 변형 방식의 멜로디 생성. returns list of (beat_pos, midi, dur_beats, vel)"""
    pool = scale_notes(root, mode, lo, hi, penta)
    nbars = len(chords_per_bar)
    rhythms = [[1, 1, 1, 1], [1.5, .5, 1, 1], [2, 1, 1], [1, .5, .5, 2], [.5, .5, 1, 2], [3, 1], [2, 2], [1, 1, 2], [.5, .5, .5, .5, 2]]
    motif = [rhythms[rng.integers(len(rhythms))] for _ in range(motif_bars)]
    out = []; cur = pool[len(pool) // 2]
    contour = None
    for b in range(nbars):
        rh = motif[b % motif_bars] if rng.random() > .25 else rhythms[rng.integers(len(rhythms))]
        ch = [c % 12 for c in chords_per_bar[b]]
        pos = 0.0
        if rng.random() > density + .25 and b % 4 != 0:
            continue
        for i, d in enumerate(rh):
            if rng.random() > density + .3 and i > 0: pos += d; continue
            strong = pos in (0, 2)
            cands = [p for p in pool if abs(p - cur) <= (4 if strong else 3)]
            if strong:
                ct = [p for p in cands if p % 12 in ch]; cands = ct or cands
            if contour is None or rng.random() < .3: contour = rng.choice([-1, 1])
            pref = [p for p in cands if (p - cur) * contour >= 0] or cands
            cur = int(rng.choice(pref))
            if cur >= hi - 2: contour = -1
            if cur <= lo + 2: contour = 1
            out.append((b * bar_len + pos, cur, d * .95, .55 + .3 * rng.random() + (.1 if strong else 0)))
            pos += d
    return out

def reverb(x, secs, mix, seed):
    rng = np.random.default_rng(seed); n = int(secs * SR)
    t = np.arange(n) / SR
    irs = []
    for c in range(2):
        ir = rng.normal(0, 1, n) * np.exp(-t * 6.9 / secs)
        ir[:int(.012 * SR)] *= np.linspace(0, 1, int(.012 * SR))
        irs.append(ir / np.sqrt(np.sum(ir ** 2)))
    L = len(x[0]) + n; F = 1 << int(np.ceil(np.log2(L)))
    out = np.zeros((2, L))
    for c in range(2):
        out[c] = np.fft.irfft(np.fft.rfft(x[c], F) * np.fft.rfft(irs[c], F), F)[:L]
    dry = np.zeros((2, L)); dry[:, :len(x[0])] = x
    return dry * (1 - mix * .5) + out * mix

def lowpass_fft(x, fc, q=1.0):
    F = np.fft.rfft(x, axis=1); fr = np.fft.rfftfreq(x.shape[1], 1 / SR)
    F *= 1 / np.sqrt(1 + (fr / fc) ** (4 * q))
    return np.fft.irfft(F, x.shape[1], axis=1)

# ---------------- genre composers ----------------
def compose(tr):
    g = tr['genre']; rng = np.random.default_rng(tr['seed'])
    ev = []  # (t_sec, kind, midi_or_drum, dur_sec, vel, pan)
    mode = tr['mode']; root = tr['root']; bpm = tr['bpm']; spb = 60 / bpm; bar = 4 * spb
    target = tr.get('len', 60)
    nbars = max(12, int(round(target / bar / 4)) * 4)
    prog = PROG[mode][rng.integers(len(PROG[mode]))]
    prog2 = PROG[mode][rng.integers(len(PROG[mode]))]
    seven = g in ('jazz', 'lofi')
    bars_chords = []
    for b in range(nbars):
        p = prog if (b // 8) % 2 == 0 else prog2
        per = 2 if g in ('piano', 'healing') and bpm < 80 else 1
        deg = p[(b // per) % len(p)]
        bars_chords.append(chord(root, mode, deg, 4 if seven else 3, inv=int(rng.integers(0, 2)) if seven else 0))
    def add(beat, kind, m, dur_beats, vel, pan=0.0):
        ev.append((beat * spb, kind, m, dur_beats * spb, vel, pan))
    swing = .12 if g in ('jazz', 'lofi') else 0
    def sw(pos):  # 8분음표 스윙
        return pos + (swing if (pos % 1) == .5 else 0)
    intro = 2; outro_start = nbars - 2

    if g == 'piano':
        patt = rng.integers(3)
        for b, ch in enumerate(bars_chords):
            r = ch[0] - 12 if ch[0] - 12 >= 36 else ch[0]
            if patt == 0:   # 아르페지오
                seq = [r, r + 7, ch[1] + 12 - 12 if ch[1] < r + 7 else ch[1], ch[2] + 12, ch[1] + 12, r + 7 + 12, ch[2], r + 7]
                for i, m in enumerate(seq): add(b * 4 + i * .5, 'piano', m, 1.4, .45 + .1 * (i == 0))
            elif patt == 1: # 블록 코드
                add(b * 4, 'piano', r, 3.8, .55)
                for m in ch: add(b * 4 + 1, 'piano', m + 12, 2.8, .35)
                add(b * 4 + 3, 'piano', ch[1] + 12, 1, .28)
            else:           # 왈츠풍 분산
                add(b * 4, 'piano', r, 2, .55)
                for i, m in enumerate(ch): add(b * 4 + 1 + i, 'piano', m + 12, 1.2, .32)
        mel = melody(rng, root, mode, bars_chords[intro:outro_start], 4, 4, root + 19, root + 36, .55)
        for pos, m, d, v in mel: add(intro * 4 + pos, 'piano', m, d * 1.1, v * .8, .1)
        rv, mix = 3.2, .38
    elif g == 'jazz':
        bossa = tr.get('bossa', False)
        for b, ch in enumerate(bars_chords):
            r = ch[0] - 12 if ch[0] >= 48 else ch[0]
            while r >= 48: r -= 12
            if bossa:
                for pos, mm in ((0, r), (1.5, r + 7), (2, r + 7), (3.5, r)): add(b * 4 + pos, 'bass', mm, .9, .8)
                for pos in (.5, 1.5, 2.5, 3.5) if b % 2 else (0, 1, 2.5, 3):
                    for m in ch: add(b * 4 + pos, 'epiano', m + 12, .45, .32, -.2)
                for i in range(8): add(b * 4 + i * .5, 'shaker' if i % 2 else 'rim' if i in (3,) else 'shaker', 'd', 0, .6)
            else:
                walk = [r, r + 2 + (rng.integers(2)), r + 4 if mode == 'major' else r + 3, r + 7]
                for i, mm in enumerate(walk): add(b * 4 + i, 'bass', mm, .9, .75)
                for pos in ((0, 2.5) if b % 2 == 0 else (.5, 2)):
                    for m in ch: add(b * 4 + sw(pos), 'epiano', m + 12, 1.4, .32, -.2)
                for i in range(4):
                    add(b * 4 + i, 'brush', 'd', 0, .8)
                    if i in (1, 3): add(b * 4 + i + .5 + swing, 'brush', 'd', 0, .45)
        mel = melody(rng, root, mode, bars_chords[intro:outro_start], 4, 4, root + 19, root + 34, .6)
        for pos, m, d, v in mel: add(intro * 4 + sw(pos), 'epiano' if rng.random() > .3 else 'piano', m, d, v * .85, .25)
        rv, mix = 2.0, .25
    elif g == 'lofi':
        for b, ch in enumerate(bars_chords):
            r = ch[0]
            while r >= 48: r -= 12
            add(b * 4, 'bass', r, 1.8, .75); add(b * 4 + 2.5 + swing, 'bass', r + (7 if b % 2 else 0), 1.2, .6)
            for m in ch: add(b * 4, 'epiano', m + 12, 3.6, .3, -.15)
            if b >= 1 and b < outro_start + 1:
                add(b * 4, 'kick', 'd', 0, 1); add(b * 4 + 2.5 + swing, 'kick', 'd', 0, .8)
                add(b * 4 + 1, 'snare', 'd', 0, .7); add(b * 4 + 3, 'snare', 'd', 0, .7)
                for i in range(8): add(b * 4 + sw(i * .5), 'hat', 'd', 0, .55 if i % 2 == 0 else .35)
        mel = melody(rng, root, mode, bars_chords[intro:outro_start], 4, 4, root + 19, root + 31, .45, penta=True)
        for pos, m, d, v in mel: add(intro * 4 + sw(pos), 'bell' if tr['seed'] % 2 else 'epiano', m, d, v * .6, .3)
        rv, mix = 1.6, .22
    elif g == 'acoustic':
        strum = [(0, 1, .8), (1, .5, .5), (1.5, .5, .55), (2.5, .5, .5), (3, 1, .6)]
        for b, ch in enumerate(bars_chords):
            r = ch[0]
            while r >= 52: r -= 12
            voicing = [r] + [m + 12 for m in ch] + [ch[0] + 24]
            for pos, d, v in strum:
                for i, m in enumerate(voicing if pos in (0, 2.5) else voicing[1:]):
                    add(b * 4 + pos + i * .025, 'pluck', m, d + .3, v * .55, -.3 + .1 * i)
            add(b * 4, 'bass', r - 12 if r >= 40 else r, 1.8, .55); add(b * 4 + 2, 'bass', r - 12 + 7 if r >= 40 else r + 7, 1.8, .5)
            if intro <= b < outro_start:
                add(b * 4, 'kick', 'd', 0, .7); add(b * 4 + 2, 'kick', 'd', 0, .55)
                add(b * 4 + 1, 'rim', 'd', 0, .6); add(b * 4 + 3, 'rim', 'd', 0, .6)
                for i in range(8): add(b * 4 + i * .5, 'shaker', 'd', 0, .7)
        mel = melody(rng, root, mode, bars_chords[intro:outro_start], 4, 4, root + 19, root + 33, .65)
        for pos, m, d, v in mel: add(intro * 4 + pos, 'bell' if tr['seed'] % 3 == 0 else 'piano', m, d, v * .75, .2)
        rv, mix = 1.8, .22
    elif g == 'healing':
        penta = scale_notes(root, mode, root + 24, root + 40, penta=True)
        for b, ch in enumerate(bars_chords):
            if b % 2 == 0:
                for m in ch: add(b * 4, 'pad', m + 12, 8.2, .55, (-.4, 0, .4)[ch.index(m) % 3])
                add(b * 4, 'pad', ch[0] - 12, 8.2, .45)
        t = 2.0
        while t < nbars * 4 - 4:
            add(t, 'bell', int(rng.choice(penta)), 2, .35 + .25 * rng.random(), float(rng.uniform(-.6, .6)))
            t += float(rng.choice([1.5, 2, 3, 4]))
        rv, mix = 4.5, .5
    elif g == 'electronic':
        for b, ch in enumerate(bars_chords):
            r = ch[0]
            while r >= 48: r -= 12
            build = b < 2
            for i in range(4):
                if not build or i % 2 == 0: add(b * 4 + i, 'kick', 'd', 0, 1)
                add(b * 4 + i + .5, 'ohat' if i % 2 else 'hat', 'd', 0, .7)
                add(b * 4 + i + .5, 'bass', r if i % 2 == 0 else r + 12, .45, .7)
            if not build:
                add(b * 4 + 1, 'snare', 'd', 0, .5); add(b * 4 + 3, 'snare', 'd', 0, .55)
            for m in ch: add(b * 4, 'pad', m + 12, 3.8, .5)
            arp = [ch[0] + 24, ch[1] + 24, ch[2] + 24, ch[1] + 36]
            if b >= 4 and b < outro_start:
                for i in range(8): add(b * 4 + i * .5, 'lead', arp[i % 4], .35, .45, (-.3, .3)[i % 2])
        mel = melody(rng, root, mode, bars_chords[8:outro_start], 4, 4, root + 24, root + 38, .6)
        for pos, m, d, v in mel: add(8 * 4 + pos, 'lead', m, d, v * .7, 0)
        rv, mix = 1.6, .2
    return ev, nbars * bar, rv, mix

def render(tr):
    ev, total, rv, mix = compose(tr)
    n = int((total + 3) * SR); buf = np.zeros((2, n), np.float32)
    side = {'pad': 1.0, 'bass': 1.0}
    for (t0, kind, m, dur, vel, pan) in ev:
        if vel <= 0: continue
        if kind in INST:
            x = INST[kind](int(m), round(dur, 2), round(vel, 2))
        else:
            x = drum(kind, round(vel, 2))
        i0 = int(t0 * SR); i1 = min(n, i0 + len(x)); x = x[:i1 - i0]
        a = (pan + 1) * np.pi / 4
        buf[0, i0:i1] += x * np.cos(a); buf[1, i0:i1] += x * np.sin(a)
    if tr['genre'] == 'electronic':  # 사이드체인 느낌의 펌핑
        spb = 60 / tr['bpm']; t = np.arange(n) / SR; ph = (t % spb) / spb
        buf *= (0.55 + 0.45 * np.minimum(1, ph * 4)).astype(np.float32)
    out = reverb(buf, rv, mix, tr['seed'])
    if tr['genre'] == 'lofi':
        out = lowpass_fft(out, 3200)
        rng = np.random.default_rng(tr['seed']); L = out.shape[1]
        crackle = np.zeros(L); idx = rng.integers(0, L, int(L / SR * 12)); crackle[idx] = rng.uniform(-.35, .35, len(idx))
        hiss = rng.normal(0, .004, L)
        out += crackle * .25 + hiss
    if tr['genre'] == 'healing':
        rng = np.random.default_rng(tr['seed'] + 1); L = out.shape[1]
        nz = rng.normal(0, 1, L); nz = lowpass_fft(np.vstack([nz, np.roll(nz, 999)]), 600)
        swell = .5 + .5 * np.sin(2 * np.pi * np.arange(L) / SR / 9.0)
        out += nz * .02 * swell
    out = out[:, :int((total + 2.5) * SR)]
    # 마스터링: RMS 정규화 → 소프트 클립 → 페이드
    rms = np.sqrt(np.mean(out ** 2)) + 1e-9
    out = out * (0.12 / rms); out = np.tanh(out * 1.1) / np.tanh(1.1)
    out = out / max(1e-9, np.max(np.abs(out))) * 0.92
    L = out.shape[1]; fi = int(.4 * SR); fo = int(3.0 * SR)
    out[:, :fi] *= np.linspace(0, 1, fi); out[:, -fo:] *= np.linspace(1, 0, fo) ** 1.5
    return out

def write_mp3(x, path):
    pcm = (np.clip(x.T, -1, 1) * 32767).astype('<i2').tobytes()
    p = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-',
                        '-codec:a', 'libmp3lame', '-b:a', '80k', '-ar', '32000', path], input=pcm)
    return p.returncode == 0

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    tracks = json.load(open(os.path.join(os.path.dirname(__file__), 'tracks.json')))
    only = set(sys.argv[2:])
    meta = {}
    for tr in tracks:
        if only and tr['id'] not in only: continue
        p = os.path.join(OUT, tr['id'] + '.mp3')
        if os.path.exists(p) and not only: continue
        x = render(tr)
        write_mp3(x, p)
        print(tr['id'], round(x.shape[1] / SR, 1), flush=True)
        piano.cache_clear(); epiano.cache_clear(); pad.cache_clear(); pluck.cache_clear(); bass.cache_clear(); bell.cache_clear(); lead.cache_clear()
