/* ===================== 내 음악 (사용자 업로드) =====================
   - 음원 파일·앨범 이미지는 IndexedDB('myday-music')에 Blob 그대로 저장해요. (localStorage 에는 넣지 않아요)
   - localStorage(myday.v1)에는 '오늘의 음악' 기록처럼 곡 ID·제목·아티스트만 남아요.
   - IndexedDB 를 쓸 수 없는 환경(일부 사생활 보호 모드)에서는 이번 방문 동안만 재생하고, 새로고침하면 사라진다고 안내해요. */
const MM = { db: null, ok: null, loaded: false, busy: false, est: null, urls: {} };
const MM_MAX_FILE = 50 * 1024 * 1024;      // 파일 1개 최대 60MB
const MM_MAX_TOTAL = 1024 * 1024 * 1024;   // 내 음악 전체 1GB 권장 상한
const MM_EXT = { mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4', aac: 'audio/aac', mp4: 'audio/mp4' };
const DEFAULT_COVER = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#EAF0FF"/><g fill="none" stroke="#4263EB" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M50 80V40l34-7v40"/><circle cx="42" cy="80" r="8"/><circle cx="76" cy="73" r="8"/></g></svg>');

/* ---------- IndexedDB ---------- */
function mmOpen() {
  if (MM.db) return Promise.resolve(MM.db);
  return new Promise((res, rej) => {
    if (!window.indexedDB) return rej(new Error('no-idb'));
    let req;
    try { req = indexedDB.open('myday-music', 1); } catch (e) { return rej(e); }
    req.onupgradeneeded = () => { const db = req.result; if (!db.objectStoreNames.contains('tracks')) db.createObjectStore('tracks', { keyPath: 'id' }); };
    req.onsuccess = () => { MM.db = req.result; MM.db.onversionchange = () => MM.db.close(); res(MM.db); };
    req.onerror = () => rej(req.error); req.onblocked = () => rej(new Error('blocked'));
  });
}
function mmTx(mode, fn) {
  return mmOpen().then(db => new Promise((res, rej) => {
    const tx = db.transaction('tracks', mode), st = tx.objectStore('tracks'); let out;
    Promise.resolve(fn(st)).then(v => { out = v; });
    tx.oncomplete = () => res(out); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error || new Error('abort'));
  }));
}
const idbReq = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });

/* ---------- 곡 객체 (TRACKS 와 같은 모양) ---------- */
function mmUrl(key, blob) { if (!blob) return null; if (!MM.urls[key]) MM.urls[key] = URL.createObjectURL(blob); return MM.urls[key]; }
function mmRevoke(id) { [id, id + ':c'].forEach(k => { if (MM.urls[k]) { URL.revokeObjectURL(MM.urls[k]); delete MM.urls[k]; } }); }
function mmTrack(r) {
  const cat = MCAT(r.cat) ? r.cat : (OLD_CAT[r.cat] || 'etc'), sub = MCAT(cat) && MCAT(cat).subs.some(v => v.id === r.sub) ? r.sub : '';
  return {
    id: r.id, title: r.title || '제목 없음', artist: r.artist || '알 수 없는 아티스트', album: r.album || '', genre: 'mine', cat,
    sub, subLabel: sub ? subLabel(cat, sub) : '', genreLabel: catLabel(cat), style: '내 음악 · ' + (r.ext || '').toUpperCase(), situ: r.situ || [], mood: [], tags: [],
    dur: Math.round(r.dur || 0), len: r.dur ? fmtTime(r.dur) : '-', src: mmUrl(r.id, r.blob), cover: r.cover ? mmUrl(r.id + ':c', r.cover) : DEFAULT_COVER,
    hasCover: !!r.cover, size: r.size, fileName: r.name, addedAt: r.addedAt, mine: true, temp: !!r.temp,
    source: '내가 업로드한 파일', license: '내 기기에서 올린 파일 · 이 브라우저에만 저장돼요 (다른 사람과 공유되지 않아요)'
  };
}
const MM_MEM = {}; // IndexedDB 를 못 쓸 때 임시 보관
function mmLoad() {
  return mmTx('readonly', st => idbReq(st.getAll())).then(rows => {
    MM.ok = true;
    MYTRACKS = rows.sort((a, b) => b.addedAt - a.addedAt).map(mmTrack);
  }).catch(() => { MM.ok = false; MYTRACKS = Object.values(MM_MEM).sort((a, b) => b.addedAt - a.addedAt).map(mmTrack); })
    .then(() => { MM.loaded = true; mmEstimate(); });
}
function mmEstimate() {
  const mine = MYTRACKS.reduce((s, t) => s + (t.size || 0), 0);
  const done = e => { MM.est = { mine, usage: e && e.usage, quota: e && e.quota }; const el = $('#mm-usage'); if (el) el.innerHTML = mmUsageText(); };
  if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then(done, () => done(null)); else done(null);
}
const fmtBytes = b => b >= 1073741824 ? +(b / 1073741824).toFixed(1) + 'GB' : b >= 1048576 ? +(b / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.round(b / 1024)) + 'KB';
function mmUsageText() {
  const e = MM.est || { mine: 0 };
  if (MM.ok === false) return `${ic('info')} 이 브라우저는 파일 저장소를 쓸 수 없어 <b>새로고침하면 업로드한 곡이 사라져요</b>.`;
  const free = e.quota ? ` · 남은 저장 공간 약 ${fmtBytes(Math.max(0, e.quota - (e.usage || 0)))}` : '';
  return `${MYTRACKS.length}곡 · ${fmtBytes(e.mine || 0)} 사용${free}`;
}

/* ---------- 메타데이터 읽기 (ID3 · MP4 · WAV) ---------- */
const td8 = new TextDecoder('utf-8');
function decStr(bytes, enc) {
  try {
    if (enc === 1 || enc === 2) {
      let le = enc === 1 ? true : false, i = 0;
      if (bytes[0] === 0xFF && bytes[1] === 0xFE) { le = true; i = 2; } else if (bytes[0] === 0xFE && bytes[1] === 0xFF) { le = false; i = 2; }
      return new TextDecoder(le ? 'utf-16le' : 'utf-16be').decode(bytes.subarray(i)).replace(/\0+$/g, '').split('\0')[0].trim();
    }
    if (enc === 0) return new TextDecoder('latin1').decode(bytes).split('\0')[0].trim();
    return td8.decode(bytes).split('\0')[0].trim();
  } catch (e) { return ''; }
}
const syncsafe = (b, o) => (b[o] & 127) << 21 | (b[o + 1] & 127) << 14 | (b[o + 2] & 127) << 7 | (b[o + 3] & 127);
function parseID3(b) {
  if (!(b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33)) return null;
  const ver = b[3], size = syncsafe(b, 6) + 10, out = {};
  let p = 10;
  if (b[5] & 0x40) p += ver === 4 ? syncsafe(b, 10) : ((b[10] << 24 | b[11] << 16 | b[12] << 8 | b[13]) + 4);
  const end = Math.min(size, b.length), idLen = ver === 2 ? 3 : 4, hLen = ver === 2 ? 6 : 10;
  const MAP = { TIT2: 'title', TT2: 'title', TPE1: 'artist', TP1: 'artist', TALB: 'album', TAL: 'album' };
  while (p + hLen < end) {
    const id = String.fromCharCode(...b.subarray(p, p + idLen));
    if (!/^[A-Z0-9]+$/.test(id)) break;
    const fs = ver === 2 ? (b[p + 3] << 16 | b[p + 4] << 8 | b[p + 5]) : ver === 4 ? syncsafe(b, p + 4) : (b[p + 4] << 24 | b[p + 5] << 16 | b[p + 6] << 8 | b[p + 7]) >>> 0;
    const d = b.subarray(p + hLen, p + hLen + fs);
    if (MAP[id] && !out[MAP[id]]) out[MAP[id]] = decStr(d.subarray(1), d[0]);
    if ((id === 'APIC' || id === 'PIC') && !out.cover && fs > 20) {
      const enc = d[0]; let i = 1, mime;
      if (id === 'PIC') { mime = 'image/' + String.fromCharCode(...d.subarray(1, 4)).toLowerCase().replace('jpg', 'jpeg'); i = 4; }
      else { const z = d.indexOf(0, 1); mime = td8.decode(d.subarray(1, z)) || 'image/jpeg'; i = z + 1; }
      i += 1; // picture type
      if (enc === 1 || enc === 2) { while (i + 1 < d.length && !(d[i] === 0 && d[i + 1] === 0)) i += 2; i += 2; }
      else { while (i < d.length && d[i] !== 0) i++; i++; }
      if (!/^image\//.test(mime)) mime = 'image/jpeg';
      out.cover = new Blob([d.slice(i)], { type: mime });
    }
    p += hLen + fs;
  }
  return out;
}
function parseID3v1(b) {
  if (b.length < 128 || String.fromCharCode(b[0], b[1], b[2]) !== 'TAG') return null;
  const s = (o, n) => new TextDecoder('latin1').decode(b.subarray(o, o + n)).replace(/\0.*$/, '').trim();
  return { title: s(3, 30), artist: s(33, 30), album: s(63, 30) };
}
async function parseMP4(file) {
  const out = {}, rd = async (o, n) => new Uint8Array(await file.slice(o, o + n).arrayBuffer());
  const u32 = (b, o) => (b[o] << 24 | b[o + 1] << 16 | b[o + 2] << 8 | b[o + 3]) >>> 0;
  let off = 0, moov = null;
  for (let guard = 0; off + 8 <= file.size && guard < 64; guard++) {   // 최상위 상자에서 moov 찾기 (파일 끝에 있을 수도 있어요)
    const h = await rd(off, 16); let sz = u32(h, 0); const ty = String.fromCharCode(...h.subarray(4, 8));
    if (sz === 1) sz = u32(h, 8) * 4294967296 + u32(h, 12); if (sz === 0) sz = file.size - off; if (sz < 8) break;
    if (ty === 'moov') { if (sz > 40 * 1048576) break; moov = await rd(off, sz); break; }
    off += sz;
  }
  if (!moov) return out;
  const KEY = { '©nam': 'title', '©ART': 'artist', 'aART': 'artist2', '©alb': 'album' };
  const walk = (b, s, e, depth) => {
    let p = s;
    while (p + 8 <= e) {
      const sz = u32(b, p), ty = new TextDecoder('latin1').decode(b.subarray(p + 4, p + 8));
      if (sz < 8 || p + sz > e) break;
      if (['moov', 'udta', 'ilst', 'trak', 'mdia'].includes(ty)) walk(b, p + 8, p + sz, depth + 1);
      else if (ty === 'meta') walk(b, p + 12, p + sz, depth + 1);
      else if (KEY[ty] || ty === 'covr') {
        const dsz = u32(b, p + 8), dtype = u32(b, p + 16) & 0xFFFFFF, data = b.subarray(p + 24, p + 8 + dsz);
        if (ty === 'covr') out.cover = new Blob([data.slice()], { type: dtype === 14 ? 'image/png' : 'image/jpeg' });
        else if (!out[KEY[ty]]) out[KEY[ty]] = td8.decode(data).trim();
      }
      p += sz;
    }
  };
  walk(moov, 0, moov.length, 0);
  if (!out.artist && out.artist2) out.artist = out.artist2;
  return out;
}
async function parseWAV(b) {
  const out = {}; if (String.fromCharCode(...b.subarray(0, 4)) !== 'RIFF') return out;
  const u = (o) => b[o] | b[o + 1] << 8 | b[o + 2] << 16 | b[o + 3] << 24;
  let p = 12;
  while (p + 8 < b.length) {
    const id = String.fromCharCode(...b.subarray(p, p + 4)), sz = u(p + 4);
    if (id === 'LIST' && String.fromCharCode(...b.subarray(p + 8, p + 12)) === 'INFO') {
      let q = p + 12;
      while (q + 8 < p + 8 + sz) {
        const k = String.fromCharCode(...b.subarray(q, q + 4)), n = u(q + 4), v = td8.decode(b.subarray(q + 8, q + 8 + n)).replace(/\0+$/, '').trim();
        if (k === 'INAM') out.title = v; if (k === 'IART') out.artist = v; if (k === 'IPRD') out.album = v;
        q += 8 + n + (n & 1);
      }
    }
    if ((id === 'id3 ' || id === 'ID3 ') && !out.title) Object.assign(out, parseID3(b.subarray(p + 8, p + 8 + sz)) || {});
    if (id === 'data') { p += 8 + sz + (sz & 1); continue; }
    p += 8 + sz + (sz & 1);
  }
  return out;
}
async function readTags(file, ext) {
  let out = {};
  try {
    if (ext === 'm4a' || ext === 'mp4') out = await parseMP4(file);
    else {
      let head = new Uint8Array(await file.slice(0, 256 * 1024).arrayBuffer());
      if (ext === 'wav') {
        // WAV 는 LIST 가 데이터 뒤에 올 때가 많아 앞부분 + 끝부분을 함께 봐요
        const tail = file.size > 262144 ? new Uint8Array(await file.slice(file.size - 131072).arrayBuffer()) : null;
        out = await parseWAV(head);
        if (!out.title && tail) { for (let k = 0; k < tail.length - 12; k++) if (tail[k] === 0x4C && tail[k + 1] === 0x49 && tail[k + 2] === 0x53 && tail[k + 3] === 0x54) { const fake = new Uint8Array(12 + tail.length - k); fake.set([82, 73, 70, 70, 0, 0, 0, 0, 87, 65, 86, 69]); fake.set(tail.subarray(k), 12); Object.assign(out, await parseWAV(fake)); break; } }
      } else {
        if (head[0] === 0x49 && head[1] === 0x44 && head[2] === 0x33) {
          const need = syncsafe(head, 6) + 10;
          if (need > head.length && need < 12 * 1048576) head = new Uint8Array(await file.slice(0, need).arrayBuffer());
          out = parseID3(head) || {};
        }
        if (!out.title && file.size > 128) out = Object.assign(parseID3v1(new Uint8Array(await file.slice(file.size - 128).arrayBuffer())) || {}, out);
      }
    }
  } catch (e) { console.warn('MY DAY: 태그 읽기 실패', e); }
  ['title', 'artist', 'album'].forEach(k => { if (out[k]) out[k] = String(out[k]).replace(/[\u0000-\u001f]/g, '').slice(0, 80); });
  return out;
}
function guessFromName(name) {
  const base = name.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').replace(/^\d{1,3}[\s.\-_]+/, '').trim();
  const m = base.match(/^(.+?)\s+-\s+(.+)$/);
  return m ? { artist: m[1].trim(), title: m[2].trim() } : { title: base };
}
function audioDuration(url) {
  return new Promise((res, rej) => {
    const a = new Audio(); let done = false;
    const fin = (ok, v) => { if (done) return; done = true; a.removeAttribute('src'); a.load(); ok ? res(v) : rej(v); };
    a.preload = 'metadata';
    a.onloadedmetadata = () => {
      if (isFinite(a.duration) && a.duration > 0) fin(true, a.duration);
      else { a.currentTime = 1e7; a.ontimeupdate = () => { a.ontimeupdate = null; fin(true, a.duration || 0); }; }
    };
    a.onerror = () => fin(false, new Error('decode'));
    setTimeout(() => fin(false, new Error('timeout')), 15000);
    a.src = url;
  });
}
async function shrinkImage(blob, max = 500) {
  try {
    const url = URL.createObjectURL(blob), img = new Image();
    await new Promise((r, j) => { img.onload = r; img.onerror = j; img.src = url; });
    const s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    return await new Promise(r => c.toBlob(b => r(b || blob), 'image/jpeg', .82));
  } catch (e) { return null; }
}

/* ---------- 업로드 ---------- */
function mmSupport() {
  const a = document.createElement('audio');
  const c = t => (a.canPlayType(t) || '').replace('no', '');
  return { mp3: c('audio/mpeg'), wav: c('audio/wav'), m4a: c('audio/mp4; codecs="mp4a.40.2"') || c('audio/mp4'), aac: c('audio/aac') || c('audio/mp4; codecs="mp4a.40.2"') };
}
async function mmAddFiles(files) {
  if (MM.busy) return; MM.busy = true;
  const list = Array.from(files || []); let added = 0; const fails = [];
  const note = $('#mm-progress');
  for (let i = 0; i < list.length; i++) {
    const f = list[i], ext = (f.name.split('.').pop() || '').toLowerCase();
    if (note) note.textContent = `${i + 1} / ${list.length} 불러오는 중 · ${f.name}`;
    if (!MM_EXT[ext]) { fails.push(`${f.name}: 지원하지 않는 형식 (MP3·WAV·M4A·AAC만 가능)`); continue; }
    if (f.size > MM_MAX_FILE) { fails.push(`${f.name}: 파일이 너무 커요 (최대 ${fmtBytes(MM_MAX_FILE)})`); continue; }
    if (MYTRACKS.some(t => t.fileName === f.name && t.size === f.size)) { fails.push(`${f.name}: 이미 추가된 곡이에요`); continue; }
    const total = MYTRACKS.reduce((s, t) => s + (t.size || 0), 0);
    if (total + f.size > MM_MAX_TOTAL) { fails.push(`${f.name}: 내 음악 저장 한도(${fmtBytes(MM_MAX_TOTAL)})를 넘어요`); continue; }
    const blob = f.type ? f : new Blob([f], { type: MM_EXT[ext] });
    const tmp = URL.createObjectURL(blob);
    let dur;
    try { dur = await audioDuration(tmp); }
    catch (e) { URL.revokeObjectURL(tmp); fails.push(`${f.name}: 이 브라우저에서 재생할 수 없는 파일이에요`); continue; }
    URL.revokeObjectURL(tmp);
    const tags = await readTags(f, ext), guess = guessFromName(f.name);
    const cover = tags.cover ? await shrinkImage(tags.cover) : null;
    const rec = { id: 'u_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: tags.title || guess.title, artist: tags.artist || guess.artist || '', album: tags.album || '',
      cat: 'etc', situ: [], ext, name: f.name, size: f.size, mime: blob.type || MM_EXT[ext], dur, addedAt: Date.now() + i, blob, cover, autoTags: !!(tags.title || tags.artist) };
    try { await mmTx('readwrite', st => st.put(rec)); }
    catch (e) {
      if (e && (e.name === 'QuotaExceededError' || /quota/i.test(e.message || ''))) { fails.push(`${f.name}: 브라우저 저장 공간이 부족해요`); continue; }
      MM.ok = false; rec.temp = true; MM_MEM[rec.id] = rec;   // 저장소를 못 쓰면 이번 방문 동안만
    }
    MYTRACKS.unshift(mmTrack(rec)); added++;
  }
  MM.busy = false;
  if (added && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if (added) UI.mlist = 'mine'; render(); mmEstimate();
  if (fails.length) setTimeout(() => alert('일부 파일을 추가하지 못했어요\n\n' + fails.join('\n')), 50);
  if (added) {
    toast(`${added}곡을 내 음악에 추가했어요`);
    if (added === 1) { const t = MYTRACKS[0]; if (!t.temp && !(t.title && t.artist && t.artist !== '알 수 없는 아티스트')) setTimeout(() => openMyTrackEdit(t.id, true), 300); }
  }
}

/* ---------- 수정 · 삭제 ---------- */
function myTrackSheetHTML(t, fresh) {
  return `<h2>${fresh ? '곡 정보 입력' : '곡 정보 수정'}</h2>
  <p class="sub">${fresh ? '파일에서 곡 정보를 찾지 못했어요. 직접 입력해 주세요.' : '제목·아티스트·앨범 이미지를 바꿀 수 있어요.'}</p>
  <form data-form="mytrack" class="mm-edit">
    <input type="hidden" name="id" value="${t.id}">
    <div class="mm-cover-edit">
      <div class="mm-cover"><img src="${t.cover}" alt="앨범 이미지" id="mm-cover-img"></div>
      <div class="stack" style="gap:8px">
        <label class="btn sm ghost">${ic('image')} ${t.hasCover ? '앨범 이미지 변경' : '앨범 이미지 등록'}<input type="file" accept="image/*" id="mm-cover-file" data-id="${t.id}" hidden></label>
        ${t.hasCover ? `<button type="button" class="btn sm ghost" data-action="mm-cover-del" data-id="${t.id}">이미지 삭제</button>` : ''}
        <small class="muted">${esc(t.fileName || '')} · ${fmtBytes(t.size || 0)} · ${t.len}</small>
      </div>
    </div>
    <label class="field"><span>곡 제목</span><input class="input" name="title" value="${esc(t.title)}" maxlength="80" required></label>
    <label class="field"><span>아티스트</span><input class="input" name="artist" value="${esc(t.artist === '알 수 없는 아티스트' ? '' : t.artist)}" maxlength="80" placeholder="예: 아이유"></label>
    <label class="field"><span>앨범</span><input class="input" name="album" value="${esc(t.album || '')}" maxlength="80"></label>
    <label class="field"><span>음악 종류</span><select class="input" name="genre">${MUSIC_CATS.map(g => `<optgroup label="${g.label}"><option value="${g.id}:" ${t.cat === g.id && !t.sub ? 'selected' : ''}>${g.label} (세부 없음)</option>${g.subs.map(v => `<option value="${g.id}:${v.id}" ${t.cat === g.id && t.sub === v.id ? 'selected' : ''}>${g.label} › ${v.label}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <div class="field"><span>어울리는 상황</span><div class="chips wrap">${SITUATIONS.map(([k, l, ko]) => `<label class="chip check"><input type="checkbox" name="situ" value="${k}" ${t.situ.includes(k) ? 'checked' : ''}>${l}<small>${ko}</small></label>`).join('')}</div></div>
    <div class="row" style="justify-content:space-between;margin-top:6px">
      <button type="button" class="btn sm ghost danger" data-action="mm-del" data-id="${t.id}">${ic('trash')} 곡 삭제</button>
      <button class="btn sm primary">저장</button>
    </div>
  </form>`;
}
function openMyTrackEdit(id, fresh) { const t = MYTRACKS.find(x => x.id === id); if (!t) return; UI.sheet = 'mytrack'; openSheet(myTrackSheetHTML(t, fresh)); }
function mmUpdate(id, patch) {
  const apply = rec => { Object.assign(rec, patch); return rec; };
  const p = MM.ok && !MM_MEM[id]
    ? mmTx('readwrite', st => idbReq(st.get(id)).then(rec => { if (rec) st.put(apply(rec)); return rec; }))
    : Promise.resolve(MM_MEM[id] ? apply(MM_MEM[id]) : null);
  return p.then(rec => {
    if (!rec) return null;
    if ('cover' in patch && MM.urls[id + ':c']) { URL.revokeObjectURL(MM.urls[id + ':c']); delete MM.urls[id + ':c']; }
    const i = MYTRACKS.findIndex(t => t.id === id), nt = mmTrack(rec);   // 오디오 URL 은 그대로라 재생이 끊기지 않아요
    if (i >= 0) MYTRACKS[i] = nt;
    return nt;
  });
}
function mmDelete(id) {
  const t = MYTRACKS.find(x => x.id === id); if (!t) return Promise.resolve();
  if (P.id === id) { const next = P.queue.filter(x => x !== id); if (next.length && UI.playing) { P.queue = next; stepTrack(1); } else stopMusic(); }
  P.queue = P.queue.filter(x => x !== id);
  return (MM.ok && !MM_MEM[id] ? mmTx('readwrite', st => st.delete(id)) : Promise.resolve(delete MM_MEM[id])).then(() => {
    mmRevoke(id); MYTRACKS = MYTRACKS.filter(x => x.id !== id);
    // '오늘의 음악' 기록은 지우지 않고 제목만 남겨요 (재생은 불가)
    Object.values(S.days || {}).forEach(d => { if (d.music && d.music.id === id) d.music = { title: t.title, artist: t.artist, deleted: true }; });
    S.musicFav = favs().filter(x => x !== id); playlists().forEach(p => { p.ids = p.ids.filter(x => x !== id); });
    save(); mmEstimate();
  });
}
function mmClearAll() {
  stopMusic(); Object.keys(MM.urls).forEach(k => URL.revokeObjectURL(MM.urls[k])); MM.urls = {};
  Object.keys(MM_MEM).forEach(k => delete MM_MEM[k]);
  const ids = MYTRACKS.map(t => t.id); MYTRACKS = [];
  S.musicFav = favs().filter(x => !ids.includes(x)); playlists().forEach(p => { p.ids = p.ids.filter(x => !ids.includes(x)); }); save();
  return (MM.ok ? mmTx('readwrite', st => st.clear()) : Promise.resolve()).catch(() => {}).then(() => { mmEstimate(); return ids.length; });
}

/* ---------- 이벤트 ---------- */
document.addEventListener('change', async e => {
  if (e.target.id === 'mm-file') { const fs = e.target.files; await mmAddFiles(fs); e.target.value = ''; }
  if (e.target.id === 'mm-cover-file') {
    const f = e.target.files && e.target.files[0], id = e.target.dataset.id; if (!f) return;
    const small = await shrinkImage(f); if (!small) { toast('이미지를 읽지 못했어요'); return; }
    let nt; try { nt = await mmUpdate(id, { cover: small }); } catch (err) { toast('이미지를 저장하지 못했어요'); return; }
    // 입력 중인 제목·아티스트가 지워지지 않게 이미지 부분만 바꿔요
    const img = $('#mm-cover-img'); if (img && nt) img.src = nt.cover;
    render(); toast('앨범 이미지를 바꿨어요');
  }
});
mmLoad().then(() => { if (UI.route === 'life') render(); });

/* 끌어다 놓기로 추가 (PC) */
['dragenter', 'dragover'].forEach(ev => document.addEventListener(ev, e => { const z = e.target.closest && e.target.closest('#mm-drop'); if (z) { e.preventDefault(); z.classList.add('over'); } }));
document.addEventListener('dragleave', e => { const z = e.target.closest && e.target.closest('#mm-drop'); if (z) z.classList.remove('over'); });
document.addEventListener('drop', e => { const z = e.target.closest && e.target.closest('#mm-drop'); if (!z) return; e.preventDefault(); z.classList.remove('over'); if (e.dataTransfer && e.dataTransfer.files.length) mmAddFiles(e.dataTransfer.files); });
