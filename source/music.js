/* ===================== 음악 플레이어 (HTML5 Audio API) =====================
   - 실제 음원: assets/audio/*.mp3 (MY DAY 자체 제작 · CC0)
   - 음원 파일이 없는 곡(src: null)은 '미리듣기 준비 중'으로 표시하고 재생하지 않아요. */
const MOOD_GENRES = {
  happy: ['acoustic', 'jazz', 'electronic'],   // 밝고 경쾌한
  calm: ['piano', 'jazz', 'healing'],          // 피아노·재즈
  sad: ['acoustic', 'healing', 'piano'],       // 어쿠스틱·힐링
  tired: ['lofi', 'piano', 'healing'],         // 로파이·잔잔한
  excited: ['electronic', 'acoustic'],         // 팝·일렉트로닉
  angry: ['healing', 'piano', 'lofi']          // 차분한·명상
};
/* v2.2: 장르(11) · 상황(7) 분류. 기분 추천은 새 장르 기준으로 골라요 */
const MOOD_CATS = {
  happy: ['pop', 'acoustic', 'jazz', 'etc'],          // 밝고 경쾌한
  calm: ['classical', 'jazz', 'inst'],               // 피아노·재즈·클래식
  sad: ['acoustic', 'inst', 'classical'],            // 어쿠스틱·잔잔한 연주
  tired: ['hiphop', 'inst', 'electronic'],           // 로파이·앰비언트
  excited: ['electronic', 'pop', 'hiphop'],          // 팝·전자음악
  angry: ['classical', 'electronic', 'etc']          // 차분한 곡·명상(앰비언트·뉴에이지)
};
const GENRES = [];   // (호환용) 기존 자체 제작곡 장르
TRACKS.forEach(t => { if (!GENRES.find(g => g[0] === t.genre)) GENRES.push([t.genre, t.genreLabel]); });
let MYTRACKS = [];   // 내 음악 (mymusic.js 가 IndexedDB 에서 채워요)
const allTracks = () => TRACKS.concat(MYTRACKS);
const trackById = id => TRACKS.find(t => t.id === id) || MYTRACKS.find(t => t.id === id);
const MCAT = id => MUSIC_CATS.find(c => c.id === id);
const catLabel = k => (MCAT(k) || { label: '기타' }).label;
const subLabel = (c, s) => { const g = MCAT(c), x = g && g.subs.find(v => v.id === s); return x ? x.label : ''; };
/* 예전 장르(v2.2) → 새 장르 */
const OLD_CAT = { kpop: 'pop', ballad: 'pop', rnb: 'pop', indie: 'pop', ost: 'etc', piano: 'inst', healing: 'etc', lofi: 'hiphop' };
const legacyTrack = id => LEGACY_TRACKS[id] ? { id, title: LEGACY_TRACKS[id][0], artist: LEGACY_TRACKS[id][1], retired: true } : null;
const favs = () => (S.musicFav = Array.isArray(S.musicFav) ? S.musicFav : []);
const playlists = () => (S.playlists = Array.isArray(S.playlists) ? S.playlists : []);
const isFav = id => favs().includes(id);
const situOf = k => SITUATIONS.find(s => s[0] === k);
const playable = t => !!(t && t.src);
const fmtTime = s => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${pad(s % 60)}`; };

function recommendFor(mood) {
  const cats = MOOD_CATS[mood];
  if (!cats) return MUSIC_CATS.map(({ id: k }) => allTracks().filter(t => t.cat === k && t.src)[0]).filter(Boolean).concat(TRACKS.filter(t => t.cat === 'pop').slice(1, 3)).slice(0, 12);
  const lists = cats.map(c => { const all = allTracks().filter(t => t.cat === c); return all.filter(t => t.mood.includes(mood)).concat(all.filter(t => !t.mood.includes(mood))); });
  const out = [];
  for (let i = 0; out.length < 12 && i < 40; i++) lists.forEach(l => { if (l[i] && out.length < 12) out.push(l[i]); });
  return out;
}
function musicList(key, mood) {
  key = key || 'rec';
  let list;
  if (key === 'rec') list = recommendFor(mood);
  else if (key === 'all') list = allTracks();
  else if (key === 'mine' || key === 'add') list = MYTRACKS.slice();
  else if (key === 'fav') list = favs().map(trackById).filter(Boolean);
  else if (key === 'pl') list = [];
  else if (key.startsWith('pl:')) { const p = playlists().find(x => x.id === key.slice(3)); list = p ? p.ids.map(trackById).filter(Boolean) : []; }
  else if (key.startsWith('g:')) { const [, c, sb] = key.split(':'); list = allTracks().filter(t => t.cat === c && (!sb || t.sub === sb)); }
  else if (key.startsWith('s:')) list = allTracks().filter(t => t.situ.includes(key.slice(2)));
  else list = TRACKS.filter(t => t.genre === key);          // 예전 장르 키 호환
  const q = (UI.mq || '').trim().toLowerCase();
  if (q && key !== 'rec') list = list.filter(t => `${t.title} ${t.artist} ${t.album || ''} ${t.genreLabel} ${t.style}`.toLowerCase().includes(q));
  return list;
}
const mtabOf = key => !key || key === 'rec' ? 'rec' : key === 'all' ? 'all' : ['mine', 'fav', 'pl', 'add'].includes(key) || key.startsWith('pl:') ? 'my' : key.startsWith('s:') ? 'situ' : 'genre';

/* ---------- 재생 엔진 ---------- */
const P = { audio: null, id: null, queue: [], seeking: false, failed: {} };
function pset() {
  S.settings.player = Object.assign({ vol: 0.8, shuffle: false, repeat: 'all' }, S.settings.player || {});
  return S.settings.player;
}
function audioEl() {
  if (P.audio) return P.audio;
  const a = new Audio(); a.preload = 'metadata'; a.volume = pset().vol;
  a.addEventListener('timeupdate', syncProgress);
  a.addEventListener('loadedmetadata', syncProgress);
  a.addEventListener('play', syncPlayer);
  a.addEventListener('pause', syncPlayer);
  a.addEventListener('ended', onTrackEnd);
  a.addEventListener('error', () => {
    if (!P.id) return;
    P.failed[P.id] = true; toast('음원 파일을 불러오지 못했어요. assets/audio 폴더가 함께 있는지 확인해 주세요');
    syncPlayer();
  });
  P.audio = a; return a;
}
Object.defineProperty(UI, 'playing', {
  configurable: true,
  get: () => !!(P.audio && !P.audio.paused && P.id),
  set: v => { if (!v && P.audio) P.audio.pause(); }
});
function playTrack(id, queue) {
  const t = trackById(id);
  if (!playable(t)) { toast('미리듣기 준비 중인 곡이에요'); return; }
  const a = audioEl();
  if (queue && queue.length) P.queue = queue.filter(x => playable(trackById(x)));
  if (!P.queue.includes(id)) P.queue = [id].concat(P.queue);
  if (P.id !== id) { P.id = id; a.src = t.src; }
  a.play().catch(err => { if (err && err.name !== 'AbortError') toast('브라우저가 재생을 막았어요. 재생 버튼을 한 번 더 눌러 주세요'); syncPlayer(); });
  syncPlayer(true);
}
function togglePlay(fallbackQueue) {
  const a = audioEl();
  if (!P.id) { const q = (fallbackQueue || []).filter(x => playable(trackById(x))); if (q.length) playTrack(q[0], q); return; }
  if (a.paused) a.play().catch(() => toast('재생을 시작하지 못했어요')); else a.pause();
}
function stepTrack(dir, auto) {
  if (!P.id) return;
  const q = P.queue.length ? P.queue : [P.id], i = q.indexOf(P.id), set = pset();
  let ni;
  if (set.shuffle && q.length > 1) { do { ni = Math.floor(Math.random() * q.length); } while (ni === i); }
  else ni = i + dir;
  if (ni >= q.length || ni < 0) {
    if (auto && set.repeat === 'off') { P.audio.pause(); P.audio.currentTime = 0; syncPlayer(); return; }
    ni = (ni + q.length) % q.length;
  }
  playTrack(q[ni]);
}
function prevTrack() { const a = audioEl(); if (a.currentTime > 3) { a.currentTime = 0; return; } stepTrack(-1); }
function onTrackEnd() {
  if (pset().repeat === 'one') { P.audio.currentTime = 0; P.audio.play().catch(() => {}); return; }
  stepTrack(1, true);
}
function stopMusic() { if (P.audio) { P.audio.pause(); P.audio.removeAttribute('src'); P.audio.load(); } P.id = null; syncPlayer(true); }

/* ---------- 화면 동기화 (전체 렌더 없이 필요한 부분만) ---------- */
function syncProgress() {
  const a = P.audio; if (!a) return;
  const d = a.duration || (trackById(P.id) || {}).dur || 0, c = a.currentTime || 0;
  const r = d ? c / d : 0;
  if (!P.seeking) { const s = $('#pl-seek'); if (s) { s.value = Math.round(r * 1000); s.style.setProperty('--p', (r * 100) + '%'); } const cur = $('#pl-cur'); if (cur) cur.textContent = fmtTime(c); }
  const du = $('#pl-dur'); if (du && d) du.textContent = fmtTime(d);
  const mb = $('#mini-prog'); if (mb) mb.style.width = (r * 100) + '%';
}
function syncPlayer(trackChanged) {
  if (UI.route === 'life' && $('#life-music')) {
    if (trackChanged) render();
    else {
      const on = UI.playing;
      $$('[data-pl-play]').forEach(b => { b.innerHTML = ic(on ? 'pause' : 'play'); b.setAttribute('aria-label', on ? '일시정지' : '재생'); });
      const box = $('#life-player'); if (box) box.classList.toggle('playing', on);
      $$('.track').forEach(r => r.classList.toggle('playing', on && r.dataset.id === P.id));
    }
  }
  renderMini();
  syncProgress();
}

/* ---------- 마크업 ---------- */
function trackRow(t, i, key) {
  const cur = P.id === t.id, ok = playable(t) && !P.failed[t.id], fav = isFav(t.id), inPl = key && key.startsWith('pl:');
  const row = `<button class="track ${cur ? 'on' : ''} ${cur && UI.playing ? 'playing' : ''} ${ok ? '' : 'off'}" data-action="music-play" data-id="${t.id}" data-list="${key}" ${ok ? '' : 'aria-disabled="true"'}>
    <span class="no">${i + 1}</span><span class="tcov"><img src="${t.cover}" alt="">${cur ? '<i class="eqm"><b></b><b></b><b></b></i>' : ''}</span>
    <span class="tx"><b>${esc(t.title)}</b><small>${t.mine ? '<em class="mine-tag">내 음악</em>' : ''}${esc(t.artist)} · ${esc(t.mine ? t.genreLabel : t.subLabel || t.genreLabel)}</small></span>
    <span class="len">${ok ? t.len : P.failed[t.id] ? '재생 불가' : '미리듣기 준비 중'}</span></button>`;
  return `<div class="track-wrap">${row}
    <button class="mp-b sm fav ${fav ? 'on' : ''}" data-action="music-fav" data-id="${t.id}" aria-pressed="${fav}" aria-label="${esc(t.title)} 즐겨찾기" title="즐겨찾기">${ic('heart')}</button>
    ${inPl ? `<button class="mp-b sm" data-action="pl-remove" data-pl="${key.slice(3)}" data-id="${t.id}" aria-label="플레이리스트에서 빼기" title="플레이리스트에서 빼기">${ic('close')}</button>`
      : `<button class="mp-b sm" data-action="pl-pick" data-id="${t.id}" aria-label="${esc(t.title)} 플레이리스트에 담기" title="플레이리스트에 담기">${ic('plus')}</button>`}
    ${t.mine ? `<button class="mp-b sm" data-action="mm-edit" data-id="${t.id}" aria-label="${esc(t.title)} 정보 수정" title="정보 수정">${ic('pen')}</button>` : ''}</div>`;
}
function libraryHTML(key, mood, list) {
  const tab = mtabOf(key), counts = {};
  allTracks().forEach(t => { counts['g:' + t.cat] = (counts['g:' + t.cat] || 0) + 1; counts['g:' + t.cat + ':' + t.sub] = (counts['g:' + t.cat + ':' + t.sub] || 0) + 1; t.situ.forEach(x => counts['s:' + x] = (counts['s:' + x] || 0) + 1); });
  const T = (k, label, target) => `<button class="${tab === k ? 'on' : ''}" data-action="music-list" data-g="${target}">${label}</button>`;
  const lastG = UI.mlastG || 'g:classical', lastS = UI.mlastS || 's:morning', lastM = UI.mlastM || 'mine';
  let sub = '', head = '', empty = '';
  if (tab === 'genre') {
    const [, c, sb] = key.split(':'), g = MCAT(c);
    sub = `<div class="chips mp-tabs">${MUSIC_CATS.map(x => `<button class="chip ${c === x.id ? 'on' : ''}" data-action="music-list" data-g="g:${x.id}">${x.label}<small>${counts['g:' + x.id] || 0}</small></button>`).join('')}</div>
      ${g ? `<div class="chips sub-chips mp-subs"><button class="sub ${!sb ? 'on' : ''}" data-action="music-list" data-g="g:${c}">전체</button>${g.subs.map(v => `<button class="sub ${sb === v.id ? 'on' : ''} ${counts['g:' + c + ':' + v.id] ? '' : 'zero'}" data-action="music-list" data-g="g:${c}:${v.id}">${v.label}<small>${counts['g:' + c + ':' + v.id] || 0}</small></button>`).join('')}</div>` : ''}`;
  }
  if (tab === 'situ') sub = `<div class="chips mp-tabs">${SITUATIONS.map(([k, l, ko]) => `<button class="chip ${key === 's:' + k ? 'on' : ''}" data-action="music-list" data-g="s:${k}">${l}<small>${ko}</small></button>`).join('')}</div>`;
  if (tab === 'my') sub = `<div class="chips mp-tabs my-tabs">
      <button class="chip ${key === 'mine' ? 'on' : ''}" data-action="music-list" data-g="mine">${ic('folder')}내가 추가한 음악<small>${MYTRACKS.length}</small></button>
      <button class="chip ${key === 'fav' ? 'on' : ''}" data-action="music-list" data-g="fav">${ic('heart')}즐겨찾기<small>${favs().filter(trackById).length}</small></button>
      <button class="chip ${key === 'pl' || key.startsWith('pl:') ? 'on' : ''}" data-action="music-list" data-g="pl">${ic('music')}내 플레이리스트<small>${playlists().length}</small></button>
      <button class="chip ${key === 'add' ? 'on' : ''}" data-action="music-list" data-g="add">${ic('upload')}음악 추가</button></div>`;
  if (tab === 'rec') head = `<p class="hint">${mood ? `'${mood.label}' 기분에 맞춰 ${MOOD_CATS[mood.id].map(catLabel).join(' · ')} 위주로 골랐어요` : '기분을 고르면 어울리는 곡으로 바뀌어요'}</p>`;
  if (tab === 'situ') { const s = situOf(key.slice(2)); head = `<p class="hint">${s[1]} · ${s[2]}에 어울리는 곡 ${list.length}곡</p>`; }
  if (key === 'add') head = myMusicPanelHTML(true);
  if (key === 'mine') head = `<div class="mm-bar"><span id="mm-usage">${mmUsageText()}</span><button class="btn xs ghost" data-action="music-list" data-g="add">${ic('upload')} 음악 추가</button></div>`;
  if (key === 'pl') head = playlistsHTML();
  if (key.startsWith('pl:')) head = playlistHeadHTML(key.slice(3), list);
  if (!list.length && key !== 'pl') {
    if (UI.mq && tab !== 'rec') empty = emptyBox('search', `'${esc(UI.mq)}'에 맞는 곡이 없어요`);
    else if (key === 'mine') empty = `<div class="mm-empty">${ic('folder')}<b>아직 추가한 음악이 없어요</b><p>가지고 있는 MP3·WAV·M4A 파일을 올리면 여기에서 바로 들을 수 있어요.</p><button class="btn sm ghost" data-action="music-list" data-g="add">${ic('upload')} 음악 추가</button></div>`;
    else if (key === 'fav') empty = `<div class="mm-empty">${ic('heart')}<b>즐겨찾기한 곡이 없어요</b><p>곡 옆의 하트를 누르면 여기에 모여요.</p></div>`;
    else if (key.startsWith('pl:')) empty = `<div class="mm-empty">${ic('music')}<b>아직 담긴 곡이 없어요</b><p>곡 옆의 + 버튼으로 이 플레이리스트에 담을 수 있어요.</p></div>`;
    else if (key === 'add') empty = '';
    else if (tab === 'genre') { const [, c, sb] = key.split(':'); empty = `<div class="mm-empty">${ic('music')}<b>${sb ? subLabel(c, sb) : catLabel(c)} 곡은 아직 없어요</b><p>이용 조건이 확인된 음원을 찾지 못해 비워 두었어요. 가지고 있는 음악 파일을 올리고 이 장르로 지정하면 여기에 모여요.</p><button class="btn sm ghost" data-action="music-list" data-g="add">${ic('upload')} 음악 추가</button></div>`; }
    else empty = emptyBox('music', '곡이 없어요');
  }
  const showSearch = !['rec', 'add', 'pl'].includes(key) && tab !== 'rec';
  return `<div class="seg mp-seg">${T('rec', ic('spark') + '추천', 'rec')}${T('genre', '장르', lastG)}${T('situ', '상황', lastS)}${T('all', `전체<em>${TRACKS.length}</em>`, 'all')}${T('my', `MY<em>${MYTRACKS.length + favs().length}</em>`, lastM)}</div>
    ${sub}${showSearch ? `<label class="search mp-search">${ic('search')}<input id="mq" type="search" placeholder="곡 제목, 아티스트 검색" value="${esc(UI.mq || '')}" autocomplete="off" aria-label="곡 검색"></label>` : ''}${head}
    <div class="tracks" id="mp-tracks">${key === 'pl' ? '' : list.map((x, i) => trackRow(x, i, key)).join('')}${empty}</div>`;
}
function myMusicPanelHTML(full) {
  const sup = mmSupport(), fm = Object.entries(sup).map(([k, v]) => `<span class="${v ? '' : 'no'}">${k.toUpperCase()}${v ? '' : ' 미지원'}</span>`).join('');
  return `<div class="mm-panel">
    <label class="mm-drop" id="mm-drop">${ic('upload')}<span><b>음악 파일 추가</b><small>MP3·WAV·M4A·AAC · 파일당 ${fmtBytes(MM_MAX_FILE)}까지 · 여러 곡 한 번에</small></span>
      <input type="file" id="mm-file" accept=".mp3,.wav,.m4a,.aac,.mp4,audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/x-m4a,audio/aac" multiple hidden></label>
    <div class="mm-info"><span id="mm-usage">${mmUsageText()}</span><span class="mm-fmt">이 브라우저: ${fm}</span></div>
    <div class="mm-progress" id="mm-progress" aria-live="polite"></div>
    ${full ? `<ul class="mm-guide"><li>${ic('check')}파일 속 제목·아티스트·앨범·앨범 이미지를 자동으로 읽어요. 없으면 직접 입력할 수 있어요.</li>
      <li>${ic('check')}파일은 이 브라우저(IndexedDB)에만 저장돼 새로고침해도 남아요. 다른 기기·친구에게는 보이지 않아요.</li>
      <li>${ic('check')}브라우저의 사이트 데이터를 지우면 함께 지워져요. 백업 파일(JSON)에는 음악 파일이 들어가지 않아요.</li></ul>
      ${MYTRACKS.length ? `<div class="sec-h" style="margin-top:14px"><h3>최근 추가한 음악</h3><button class="link" data-action="music-list" data-g="mine">전체 보기</button></div>` : ''}` : ''}
  </div>`;
}
function playlistsHTML() {
  const pls = playlists();
  return `<form class="row pl-new" data-form="playlist"><input class="input grow" name="name" placeholder="새 플레이리스트 이름" maxlength="30" required><button class="btn sm primary" style="flex:none">${ic('plus')} 만들기</button></form>
    ${pls.length ? `<div class="pl-list">${pls.map(p => { const ts = p.ids.map(trackById).filter(Boolean); return `<button class="pl-item" data-action="music-list" data-g="pl:${p.id}">
      <span class="pl-cov">${ts.slice(0, 4).map(t => `<img src="${t.cover}" alt="">`).join('') || ic('music')}</span>
      <span class="tx"><b>${esc(p.name)}</b><small>${ts.length}곡${ts.length ? ' · ' + fmtTime(ts.reduce((s, t) => s + (t.dur || 0), 0)) : ''}</small></span>${ic('right')}</button>`; }).join('')}</div>`
      : `<div class="mm-empty">${ic('music')}<b>플레이리스트가 없어요</b><p>이름을 정해 만들고, 곡 옆의 + 버튼으로 담아 보세요.</p></div>`}`;
}
function playlistHeadHTML(pid, list) {
  const p = playlists().find(x => x.id === pid); if (!p) return emptyBox('music', '플레이리스트를 찾을 수 없어요');
  return `<div class="pl-head"><button class="mp-b sm" data-action="music-list" data-g="pl" aria-label="플레이리스트 목록으로">${ic('left')}</button>
    <div class="tx"><b>${esc(p.name)}</b><small>${list.length}곡</small></div>
    <button class="btn xs primary" data-action="pl-play" data-pl="${p.id}" ${list.length ? '' : 'disabled'}>${ic('play')} 전체 재생</button>
    <button class="mp-b sm" data-action="pl-rename" data-pl="${p.id}" aria-label="이름 바꾸기" title="이름 바꾸기">${ic('pen')}</button>
    <button class="mp-b sm" data-action="pl-del" data-pl="${p.id}" aria-label="플레이리스트 삭제" title="삭제">${ic('trash')}</button></div>`;
}
function plPickHTML(id) {
  const t = trackById(id); if (!t) return '';
  return `<h2>플레이리스트에 담기</h2><p class="sub">${esc(t.title)} · ${esc(t.artist)}</p>
    ${playlists().length ? `<div class="pl-list">${playlists().map(p => { const has = p.ids.includes(id); return `<button class="pl-item" data-action="pl-add" data-pl="${p.id}" data-id="${id}" ${has ? 'disabled' : ''}>
      <span class="pl-cov">${p.ids.map(trackById).filter(Boolean).slice(0, 4).map(x => `<img src="${x.cover}" alt="">`).join('') || ic('music')}</span><span class="tx"><b>${esc(p.name)}</b><small>${has ? '이미 담겨 있어요' : p.ids.length + '곡'}</small></span>${has ? ic('check') : ic('plus')}</button>`; }).join('')}</div>` : ''}
    <form class="row pl-new" data-form="playlist" style="margin-top:14px"><input type="hidden" name="add" value="${id}"><input class="input grow" name="name" placeholder="새 플레이리스트 이름" maxlength="30" required><button class="btn sm primary" style="flex:none">만들고 담기</button></form>`;
}
function musicCardHTML(ds) {
  const d = getDay(ds), mood = moodById(d.mood);
  let key = UI.mlist || 'rec';
  if (key.startsWith('g:')) UI.mlastG = key; if (key.startsWith('s:')) UI.mlastS = key; if (mtabOf(key) === 'my') UI.mlastM = key;
  if (key.startsWith('g:') && !MCAT(key.split(':')[1])) key = UI.mlist = UI.mlastG = 'g:classical';   // 없어진 장르 키 보정
  const list = musicList(key, d.mood);
  const set = pset();
  const t = trackById(P.id) || (d.music && d.music.id ? trackById(d.music.id) : null) || list[0];
  const isCur = t && P.id === t.id, on = isCur && UI.playing;
  const today = d.music ? ((d.music.id && (trackById(d.music.id) || legacyTrack(d.music.id))) || d.music) : null;
  const qAttr = list.map(x => x.id).join(',');
  return `<div class="card" id="life-music">
    <div class="card-h"><div class="sec-label"><span class="n">${ic('music')}</span>오늘의 음악</div>
      <span class="eyebrow">${today ? `오늘의 곡 · <b style="color:var(--ink)">${esc(today.title || '내 음악')}</b>${today.src ? '' : today.retired ? ' (정리된 곡 · 재생 불가)' : today.deleted || (today.id && !trackById(today.id)) ? ' (삭제된 곡 · 재생 불가)' : ' (직접 기록 · 재생 불가)'}` : '곡을 골라 오늘의 음악으로 남겨 보세요'}</span></div>
    <div class="mp ${on ? 'playing' : ''}" id="life-player">
      <div class="mp-now">
        <div class="mp-cover">${t ? `<img src="${t.cover}" alt="${esc(t.title)} 앨범 커버">` : ''}</div>
        <div class="mp-meta">
          <span class="np-label">${isCur ? (on ? '<i class="np-dot"></i>지금 재생 중' : '일시정지됨') : '재생 대기'}${t ? ` · ${esc(t.genreLabel)}` : ''}</span>
          <b class="pl-title">${t ? esc(t.title) : '곡을 골라주세요'}</b>
          <span class="pl-artist">${t ? esc(t.artist) + (t.album ? ' · ' + esc(t.album) : '') : ''}</span>
          ${t ? `<button class="pl-src" data-action="music-credits" data-id="${t.id}">${t.mine ? ic('folder') : ic('info')} ${esc(t.style)} · ${esc(t.source)}</button>` : ''}
          <div class="mp-seek"><input type="range" id="pl-seek" min="0" max="1000" value="0" aria-label="재생 위치" ${isCur ? '' : 'disabled'}>
            <div class="mp-time"><span id="pl-cur">0:00</span><span id="pl-dur">${t ? t.len : '0:00'}</span></div></div>
          <div class="mp-ctrl">
            <button class="mp-b ${set.shuffle ? 'on' : ''}" data-action="music-shuffle" aria-label="셔플" title="셔플">${ic('shuffle')}</button>
            <button class="mp-b" data-action="music-prev" aria-label="이전 곡">${ic('prev')}</button>
            <button class="pl-btn" data-pl-play data-action="music-toggle" data-id="${t ? t.id : ''}" data-queue="${qAttr}" aria-label="${on ? '일시정지' : '재생'}" ${t && playable(t) ? '' : 'disabled'}>${ic(on ? 'pause' : 'play')}</button>
            <button class="mp-b" data-action="music-next" aria-label="다음 곡">${ic('next')}</button>
            <button class="mp-b ${set.repeat !== 'off' ? 'on' : ''}" data-action="music-repeat" aria-label="반복: ${{ off: '끔', all: '전체', one: '한 곡' }[set.repeat]}" title="반복">${ic(set.repeat === 'one' ? 'repeat1' : 'repeat')}</button>
          </div>
          <div class="mp-foot">
            <label class="mp-vol">${ic(set.vol > 0 ? 'volume' : 'mute')}<input type="range" id="pl-vol" min="0" max="100" value="${Math.round(set.vol * 100)}" aria-label="볼륨" style="--p:${set.vol * 100}%"></label>
            ${t ? `<button class="mp-b sm fav ${isFav(t.id) ? 'on' : ''}" data-action="music-fav" data-id="${t.id}" aria-pressed="${isFav(t.id)}" aria-label="즐겨찾기" title="즐겨찾기">${ic('heart')}</button>` : ''}
            ${t ? `<button class="btn xs ${today && today.id === t.id ? 'soft' : 'ghost'}" data-action="music-pick" data-id="${t.id}">${today && today.id === t.id ? ic('check') + ' 오늘의 음악' : '오늘의 음악으로'}</button>` : ''}
          </div>
        </div>
      </div>
      <div class="mp-list">${libraryHTML(key, mood, list)}</div>
    </div>
    <form data-form="music" class="row" style="margin-top:14px">
      <input class="input grow" name="title" placeholder="직접 기록할 곡 제목" maxlength="40" required data-keep="mu-t">
      <input class="input grow" name="artist" placeholder="아티스트" maxlength="30" data-keep="mu-a">
      <button class="btn sm ghost" style="height:46px">기록</button>
    </form>
    <span class="demo-tag mp-note">${ic('music')} <span>기본 음원 ${TRACKS.length}곡 · 아티스트 ${new Set(TRACKS.map(t => t.artist)).size}명. 모두 이용 조건이 확인된 무료 음원(CC0·퍼블릭 도메인·CC BY·CC BY-SA)이에요. <button class="link" data-action="music-credits">음원 출처 보기</button></span></span>
  </div>`;
}
function renderMini() {
  const root = $('#mini-root'); if (!root) return;
  const t = trackById(P.id);
  const show = t && UI.route !== 'life';
  document.body.classList.toggle('has-mini', !!show);
  if (!show) { root.innerHTML = ''; return; }
  const on = UI.playing;
  root.innerHTML = `<div class="mini" role="region" aria-label="미니 플레이어">
    <i class="mini-prog" id="mini-prog"></i>
    <a class="mini-cov" href="#life" aria-label="MY LIFE 음악으로"><img src="${t.cover}" alt=""></a>
    <a class="mini-tx" href="#life"><b>${esc(t.title)}</b><small>${esc(t.artist)}</small></a>
    <button class="mp-b" data-action="music-toggle" data-pl-play aria-label="${on ? '일시정지' : '재생'}">${ic(on ? 'pause' : 'play')}</button>
    <button class="mp-b" data-action="music-next" aria-label="다음 곡">${ic('next')}</button>
    <button class="mp-b" data-action="music-stop" aria-label="플레이어 닫기">${ic('close')}</button>
  </div>`;
}
document.addEventListener('input', e => {
  if (e.target.id === 'pl-seek') {
    P.seeking = true; const a = P.audio, d = a ? (a.duration || 0) : 0, v = e.target.value / 1000;
    e.target.style.setProperty('--p', (v * 100) + '%');
    const c = $('#pl-cur'); if (c) c.textContent = fmtTime(v * d);
  }
  if (e.target.id === 'pl-vol') {
    const v = e.target.value / 100; pset().vol = v; if (P.audio) P.audio.volume = v;
    e.target.style.setProperty('--p', (v * 100) + '%');
  }
});
document.addEventListener('change', e => {
  if (e.target.id === 'pl-seek') { const a = P.audio; if (a && a.duration) a.currentTime = e.target.value / 1000 * a.duration; P.seeking = false; }
  if (e.target.id === 'pl-vol') save();
});

function creditsHTML(focusId) {
  const f = focusId && trackById(focusId), groups = {};
  TRACKS.forEach(t => (groups[t.source] = groups[t.source] || []).push(t));
  const DESC = {
    'ccMixter': 'ccMixter(ccmixter.org) 창작자들이 Creative Commons 저작자표시(CC BY)로 공개한 곡이에요.',
    'Wikimedia Commons': '위키미디어 공용의 퍼블릭 도메인·CC0·CC BY(-SA) 클래식 녹음이에요. 작곡가는 모두 저작권 보호기간이 끝났어요.',
    'incompetech.com': 'Kevin MacLeod (incompetech.com) · Licensed under Creative Commons: By Attribution 4.0 License',
    'MY DAY Original': 'MY DAY가 코드로 직접 작곡·합성한 곡이에요. CC0 1.0 (자유 이용)'
  };
  return `<h2>음원 정보 · 라이선스</h2><p class="sub">기본 음원 ${TRACKS.length}곡은 출처와 이용 조건을 확인한 곡만 넣었어요. 용량을 줄이려고 MP3로 다시 인코딩했어요(곡 내용 변경 없음).</p>
  ${f ? `<div class="credit-now"><img src="${f.cover}" alt=""><div><b>${esc(f.title)}</b><small>${esc(f.artist)} · ${esc(f.genreLabel)}${f.subLabel ? ' › ' + esc(f.subLabel) : ''}</small><p>${esc(f.license)}</p>${f.page ? `<p>원본: ${esc(f.page)}</p>` : ''}</div></div>` : ''}
  ${Object.entries(groups).map(([src, list]) => `<div class="credit-sec"><h3>${esc(src)} · ${list.length}곡</h3><p>${DESC[src] || ''}</p>
    <ul class="credit-list">${list.map(t => `<li>"${esc(t.title)}" — ${esc(t.artist)} <span class="faint">(${esc(t.licenseShort || '')})</span></li>`).join('')}</ul></div>`).join('')}
  <div class="credit-sec"><h3>내 음악 · ${MYTRACKS.length}곡</h3><p>내가 올린 파일은 이 브라우저에만 저장되고, 다른 사람에게 공유되지 않아요. 저작권이 있는 음원은 개인 감상 용도로만 사용해 주세요.</p></div>`;
}
let mqTimer;
document.addEventListener('input', e => {
  if (e.target.id !== 'mq') return;
  clearTimeout(mqTimer); const v = e.target.value;
  mqTimer = setTimeout(() => {
    UI.mq = v; const box = $('#mp-tracks'); if (!box) return;
    const key = UI.mlist || 'rec', list = musicList(key, getDay(UI.lifeDate).mood);
    box.innerHTML = list.map((x, i) => trackRow(x, i, key)).join('') || emptyBox('search', `'${esc(v)}'에 맞는 곡이 없어요`);
  }, 120);
});
