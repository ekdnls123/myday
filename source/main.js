/* ===================== 렌더링 & 라우팅 ===================== */
const ROUTES = ['home', 'life', 'virtual', 'money', 'growth'];
const NAV = [
  { id: 'home', label: '홈', side: '홈', en: '대시보드', icon: 'home' },
  { id: 'life', label: '라이프', side: 'MY LIFE', en: '다이어리', icon: 'calendar' },
  { id: 'virtual', label: '버추얼', side: 'VIRTUAL LIFE', en: '가상 쇼핑', icon: 'bag' },
  { id: 'money', label: '머니', side: 'MY MONEY', en: '자산', icon: 'wallet' },
  { id: 'growth', label: '그로스', side: 'MY GROWTH', en: '분석', icon: 'growth' }
];
const VIEWS = { home: viewHome, life: viewLife, virtual: viewVirtual, money: viewMoney, growth: viewGrowth };

function renderNav() {
  $('#tabbar').innerHTML = NAV.map(n => `<a href="#${n.id}" class="${UI.route === n.id ? 'on' : ''}" aria-label="${n.side}">${ic(n.icon)}<span>${n.label}</span></a>`).join('');
  $('#side-nav').innerHTML = '<span class="nav-label">MENU</span>' + NAV.map(n => `<a href="#${n.id}" class="${UI.route === n.id ? 'on' : ''}">${ic(n.icon)}${n.side}<small>${n.en}</small></a>`).join('');
  $('#top-date').textContent = fmtLong(todayStr());
}
function renderFab() {
  const n = sum(S.cart, 'qty');
  $('#fab-root').innerHTML = UI.route === 'virtual' && n > 0 ? `<button class="fab" data-action="cart-open">${ic('bag')} 장바구니 <em>${n}</em></button>` : '';
}
function render(opts = {}) {
  applyPrices();   // 저장된 가상 가격을 항상 먼저 반영
  const view = $('#view');
  const keep = {};
  if (!opts.fresh) $$('[data-keep]', view).forEach(el => { keep[el.dataset.keep] = el.value; });
  const y = window.scrollY;
  try { view.innerHTML = VIEWS[UI.route](); }
  catch (e) { console.error(e); view.innerHTML = `<div class="card">${emptyBox('⚠️', '화면을 그리는 중 문제가 생겼어요.<br>설정에서 데이터를 초기화해 보세요.')}<button class="btn block" data-action="open-settings">설정 열기</button></div>`; }
  if (opts.fresh) {
    view.classList.remove('view-enter'); void view.offsetWidth; view.classList.add('view-enter');
    window.scrollTo(0, 0);
  } else {
    view.classList.remove('view-enter');
    Object.entries(keep).forEach(([k, v]) => { const el = view.querySelector(`[data-keep="${k}"]`); if (el) el.value = v; });
    window.scrollTo(0, y);
  }
  renderNav(); renderFab(); renderMini(); syncProgress();
}
function onHash() {
  const r = (location.hash || '#home').slice(1);
  UI.route = ROUTES.includes(r) ? r : 'home';
  closeSheet(true); closeDone();
  render({ fresh: true });
}
function go(route) {
  if (location.hash === '#' + route) { closeSheet(true); render({ fresh: true }); }
  else location.hash = route;
}

/* ===================== 액션 (버튼) ===================== */
const A = {
  'close-sheet': () => closeSheet(),
  'open-settings': () => { UI.sheet = 'settings'; openSheet(settingsHTML()); },
  go: el => {
    if (el.dataset.vtab) UI.vtab = el.dataset.vtab;
    if (el.dataset.vcat) { UI.vcat = el.dataset.vcat; UI.vsub = 'all'; }
    if (el.dataset.mtab) UI.moneyTab = el.dataset.mtab;
    go(el.dataset.route);
  },
  month: el => {
    const key = el.dataset.scope === 'money' ? 'moneyMonth' : 'growthMonth';
    const next = ymAdd(UI[key], Number(el.dataset.dir));
    if (next > todayStr().slice(0, 7)) return;
    UI[key] = next; render();
  },
  // MY LIFE
  mood: el => {
    const d = dayW(el.dataset.date), id = el.dataset.id;
    d.mood = d.mood === id ? null : id; save(); render();
    if (d.mood) toast(`${moodById(id).emoji} 오늘의 기분을 '${moodById(id).label}'(으)로 기록했어요`);
  },
  'life-date': el => { UI.lifeDate = el.dataset.date; if (UI.route !== 'life') go('life'); else render({ fresh: true }); },
  'life-month': el => {
    const d = parseDate(UI.lifeDate), dir = Number(el.dataset.dir);
    const last = new Date(d.getFullYear(), d.getMonth() + dir + 1, 0).getDate();
    UI.lifeDate = fmtDate(new Date(d.getFullYear(), d.getMonth() + dir, Math.min(d.getDate(), last))); render();
  },
  'diary-photo-del': () => { const dy = dayW(UI.lifeDate).diary; if (dy) { delete dy.photo; save(); render(); toast('사진을 뺐어요'); } },
  'life-week': el => { UI.lifeDate = addDays(UI.lifeDate, Number(el.dataset.dir)); render({ fresh: true }); },
  'outfit-style': el => { const d = dayW(UI.lifeDate); d.outfit = d.outfit || {}; d.outfit.style = d.outfit.style === el.dataset.v ? '' : el.dataset.v; save(); render(); },
  // 음악: 실제 오디오 재생 (music.js)
  'music-pick': el => {   // 오늘의 음악으로 기록 (+ 재생)
    const id = el.dataset.id, t = trackById(id); if (!t) return;
    dayW(UI.lifeDate).music = { id, title: t.title, artist: t.artist }; save();
    if (P.id !== id && playable(t)) playTrack(id, musicList(UI.mlist || 'rec', getDay(UI.lifeDate).mood).map(x => x.id)); else render();
    toast('오늘의 음악으로 기록했어요');
  },
  'music-play': el => {
    const id = el.dataset.id;
    if (P.id === id) { togglePlay(); return; }
    playTrack(id, musicList(el.dataset.list || 'rec', getDay(UI.lifeDate).mood).map(x => x.id));
  },
  'music-toggle': el => togglePlay(el.dataset.queue ? el.dataset.queue.split(',').filter(Boolean) : (el.dataset.id ? [el.dataset.id] : [])),
  'music-prev': () => prevTrack(),
  'music-next': () => stepTrack(1),
  'music-shuffle': () => { const p = pset(); p.shuffle = !p.shuffle; save(); render(); toast(p.shuffle ? '셔플 재생을 켰어요' : '셔플 재생을 껐어요'); },
  'music-repeat': () => { const p = pset(); p.repeat = { off: 'all', all: 'one', one: 'off' }[p.repeat] || 'all'; save(); render(); toast({ all: '전체 반복', one: '한 곡 반복', off: '반복 안 함' }[p.repeat]); },
  'music-list': el => { UI.mlist = el.dataset.g; render(); },
  'theme-toggle': () => { const t = currentTheme() === 'dark' ? 'light' : 'dark'; setThemePref(t); if (UI.sheet === 'settings') refreshSheet(settingsHTML()); toast(t === 'dark' ? '다크 모드로 바꿨어요' : '라이트 모드로 바꿨어요'); },
  'theme-set': el => { setThemePref(el.dataset.v); refreshSheet(settingsHTML()); toast({ system: '기기 설정을 따라요', light: '라이트 모드', dark: '다크 모드' }[el.dataset.v]); },
  'music-fav': el => {
    const id = el.dataset.id, f = favs(), on = !f.includes(id);
    S.musicFav = on ? [id].concat(f) : f.filter(x => x !== id); save();
    $$(`[data-action="music-fav"][data-id="${id}"]`).forEach(b => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    if (UI.mlist === 'fav') render();
    toast(on ? '즐겨찾기에 추가했어요' : '즐겨찾기에서 뺐어요');
  },
  'pl-pick': el => { UI.sheet = 'plpick'; openSheet(plPickHTML(el.dataset.id)); },
  'pl-add': el => {
    const p = playlists().find(x => x.id === el.dataset.pl), id = el.dataset.id; if (!p) return;
    if (!p.ids.includes(id)) p.ids.push(id); save(); closeSheet(); render(); toast(`'${p.name}'에 담았어요`);
  },
  'pl-remove': el => { const p = playlists().find(x => x.id === el.dataset.pl); if (!p) return; p.ids = p.ids.filter(x => x !== el.dataset.id); save(); render(); toast('플레이리스트에서 뺐어요'); },
  'pl-play': el => { const ids = musicList('pl:' + el.dataset.pl).filter(playable).map(t => t.id); if (ids.length) playTrack(ids[0], ids); },
  'pl-rename': el => {
    const p = playlists().find(x => x.id === el.dataset.pl); if (!p) return;
    const n = (prompt('플레이리스트 이름', p.name) || '').trim().slice(0, 30); if (!n) return; p.name = n; save(); render();
  },
  'pl-del': el => {
    const p = playlists().find(x => x.id === el.dataset.pl); if (!p || !confirm(`'${p.name}' 플레이리스트를 삭제할까요?\n곡 파일은 지워지지 않아요.`)) return;
    S.playlists = playlists().filter(x => x !== p); UI.mlist = 'pl'; save(); render(); toast('플레이리스트를 삭제했어요');
  },
  'music-credits': el => { UI.sheet = 'credits'; openSheet(creditsHTML(el.dataset.id)); },
  'mm-edit': el => openMyTrackEdit(el.dataset.id),
  'mm-del': el => {
    const t = trackById(el.dataset.id); if (!t) return;
    if (!confirm(`'${t.title}'을(를) 내 음악에서 삭제할까요?\n이 브라우저에 저장된 음악 파일도 함께 지워져요.`)) return;
    mmDelete(t.id).then(() => { closeSheet(true); render(); toast('곡을 삭제했어요'); }).catch(() => toast('삭제하지 못했어요. 다시 시도해 주세요'));
  },
  'mm-cover-del': el => { const id = el.dataset.id; mmUpdate(id, { cover: null }).then(() => { openMyTrackEdit(id); render(); toast('앨범 이미지를 지웠어요'); }); },
  'music-stop': () => stopMusic(),
  'todo-toggle': el => { const x = S.todos.find(t => t.id === el.dataset.id); if (x) { x.done = !x.done; save(); render(); } },
  'todo-del': el => { S.todos = S.todos.filter(t => t.id !== el.dataset.id); save(); render(); toast('할 일을 삭제했어요'); },
  'diary-del': () => {
    if (!confirm('이 날의 일기를 삭제할까요?')) return;
    delete dayW(UI.lifeDate).diary; save(); render({ fresh: true }); toast('일기를 삭제했어요');
  },
  // VIRTUAL
  vtab: el => { UI.vtab = el.dataset.tab; render(); },
  vcat: el => { UI.vcat = el.dataset.cat; UI.vsub = 'all'; render(); },
  vsub: el => { UI.vsub = el.dataset.sub; render(); },
  'v-wish': () => { UI.vwish = !UI.vwish; render(); },
  'v-reset': () => { UI.vq = ''; UI.vsub = 'all'; UI.vprice = 'all'; UI.vwish = false; UI.vsort = 'pop'; render(); },
  'item-open': el => openItem(el.dataset.id),
  'wish-toggle': el => {
    const id = el.dataset.id, i = S.wishlist.indexOf(id);
    if (i >= 0) S.wishlist.splice(i, 1); else S.wishlist.push(id);
    save(); render();
    const on = i < 0; toast(on ? '🤍 위시리스트에 담았어요' : '위시리스트에서 뺐어요');
    const b = $('#is-wish'); if (b) { b.classList.toggle('on', on); b.innerHTML = `${ic('heart')} ${on ? '위시에 담김' : '위시리스트'}`; }
  },
  'wish-all-cart': () => { S.wishlist.forEach(id => addToCart(id, 1)); save(); render(); toast('위시리스트를 모두 장바구니에 담았어요'); },
  qty: el => {
    const it = itemById(UI.sheetItem); if (!it) return;
    UI.sheetQty = clamp(UI.sheetQty + Number(el.dataset.dir), 1, 20);
    $('#is-qty').textContent = UI.sheetQty; $('#is-price').textContent = won(it.price * UI.sheetQty);
  },
  'cart-add': () => { addToCart(UI.sheetItem, UI.sheetQty); save(); closeSheet(); render(); toast('🧺 장바구니에 담았어요'); },
  'buy-now': () => checkout([{ itemId: UI.sheetItem, qty: UI.sheetQty }]),
  'hold-from-item': () => { const it = itemById(UI.sheetItem); if (it) openHoldForm({ name: it.name, price: it.price * UI.sheetQty, emoji: it.emoji, itemId: it.id, qty: UI.sheetQty }); },
  'cart-open': () => { UI.sheet = 'cart'; openSheet(cartHTML()); },
  'cart-qty': el => { const c = S.cart.find(x => x.itemId === el.dataset.id); if (!c) return; c.qty = clamp(c.qty + Number(el.dataset.dir), 1, 20); save(); refreshSheet(cartHTML()); renderFab(); },
  'cart-remove': el => { S.cart = S.cart.filter(x => x.itemId !== el.dataset.id); save(); refreshSheet(cartHTML()); renderFab(); },
  checkout: () => { const lines = S.cart.slice(); S.cart = []; checkout(lines); },
  'done-close': () => closeDone(),
  'done-owned': () => { closeDone(); UI.vtab = 'owned'; go('virtual'); },
  'hold-new': () => openHoldForm(),
  // 가격 수정 · 직접 등록 (v2.4)
  'price-edit': el => { UI.sheet = 'price'; openSheet(priceSheetHTML(el.dataset.id, el.dataset.from)); const i = $('#sheet-root .price-input'); if (i) { i.focus(); i.select(); } },
  'price-step': el => { const i = $('#sheet-root .price-input'); if (!i) return; i.value = Math.max(0, parseWon(i.value) + Number(el.dataset.d)).toLocaleString('ko-KR'); },
  'price-reset': el => { const id = el.dataset.id; resetItemPrice(id); afterPrice(id, el.dataset.from); toast('기본 가격으로 되돌렸어요'); },
  'item-new': () => { UI.sheet = 'citem'; openSheet(itemNewHTML()); },
  'item-del': el => {
    const id = el.dataset.id; if (!confirm('직접 등록한 이 상품을 삭제할까요?\n이미 한 가상 구매 기록은 남아요.')) return;
    S.customItems = S.customItems.filter(c => c.id !== id); S.wishlist = S.wishlist.filter(x => x !== id); S.cart = S.cart.filter(c => c.itemId !== id); delete S.prices[id];
    save(); closeSheet(true); render(); toast('상품을 삭제했어요');
  },
  'real-buy': el => {
    const it = itemById(el.dataset.id); if (!it) return;
    const v = S.vbuys.filter(x => x.itemId === it.id && !x.real).sort((a, b) => b.ts - a.ts)[0];
    const ans = prompt(`'${it.name}'을(를) 실제로 구매하셨나요?\n실제로 낸 금액을 적으면 가계부(MY MONEY)에 실제 지출로 기록하고,\n이 가상 구매는 절약 금액에서 빼요.`, (v ? v.price * v.qty : it.price).toLocaleString('ko-KR'));
    const amt = ans == null ? 0 : parseWon(ans); if (!amt) return;
    const lid = uid();
    S.ledger.push({ id: lid, date: todayStr(), ts: Date.now(), type: 'expense', cat: catLedger(it.id), amount: amt, memo: it.name, from: 'virtual' });
    if (v) v.real = { amount: amt, date: todayStr(), ledgerId: lid };
    save(); refreshSheet(itemSheetHTML(it)); render(); toast(`실제 지출 ${won(amt)}로 기록했어요`);
  },
  'hold-resist': el => {
    const h = S.holds.find(x => x.id === el.dataset.id); if (!h) return;
    h.status = 'resisted'; h.decidedDate = todayStr(); save(); render();
    toast(`🌿 잘 참았어요! ${won(h.price)}을 지켰어요`);
  },
  'hold-buy': el => {
    const h = S.holds.find(x => x.id === el.dataset.id); if (!h) return;
    const ans = prompt(`실제로 구매하셨군요.\n실제로 낸 금액을 적으면 가계부(MY MONEY)에 실제 지출로 기록해요.\n(가상 가격: ${won(h.price)})\n\n기록하지 않으려면 [취소]`, h.price.toLocaleString('ko-KR'));
    h.status = 'bought'; h.decidedDate = todayStr();
    const amt = ans == null ? 0 : parseWon(ans);
    if (amt > 0) {
      const lid = uid(); h.realPrice = amt; h.ledgerId = lid;
      S.ledger.push({ id: lid, date: todayStr(), ts: Date.now(), type: 'expense', cat: catLedger(h.itemId), amount: amt, memo: h.name, from: 'hold' });
      toast(`가계부에 실제 지출 ${won(amt)}로 기록했어요`);
    } else toast('구매로 표시했어요');
    save(); render();
  },
  'hold-del': el => { if (!confirm('이 보류 기록을 삭제할까요?')) return; S.holds = S.holds.filter(x => x.id !== el.dataset.id); save(); render(); },
  // MONEY
  mtab: el => { UI.moneyTab = el.dataset.tab; render(); },
  'ledger-type': el => { UI.ledgerType = el.dataset.type; render(); },
  'ledger-filter': el => { UI.ledgerFilter = el.dataset.f; render(); },
  'entry-del': el => {
    const k = el.dataset.kind, id = el.dataset.id;
    const msg = { real: '이 가계부 기록을 삭제할까요?', virtual: '이 가상 구매 기록을 삭제할까요?\n(소유함에서도 사라져요)', hold: '이 보류 기록을 삭제할까요?' }[k];
    if (!confirm(msg)) return;
    if (k === 'real') S.ledger = S.ledger.filter(x => x.id !== id);
    if (k === 'virtual') S.vbuys = S.vbuys.filter(x => x.id !== id);
    if (k === 'hold') S.holds = S.holds.filter(x => x.id !== id);
    save(); render(); toast('삭제했어요');
  },
  rate: el => { S.settings.rate = Number(el.dataset.v); save(); render(); toast(`대체율을 ${Math.round(S.settings.rate * 100)}%로 바꿨어요`); },
  // SETTINGS
  'copy-link': async () => {
    const url = shareUrl();
    try { await navigator.clipboard.writeText(url); toast('링크를 복사했어요'); }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = url; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast('링크를 복사했어요'); } catch (_) { toast('복사에 실패했어요. 주소를 길게 눌러 복사해 주세요'); }
      ta.remove();
    }
  },
  'native-share': async () => {
    const data = { title: 'MY DAY', text: '나의 하루를 더 풍요롭게, 나의 소비는 더 현명하게. 회원가입 없이 체험해 보세요!', url: shareUrl() };
    if (navigator.share) { try { await navigator.share(data); } catch (e) { /* 사용자가 취소 */ } }
    else A['copy-link']();
  },
  sample: () => {
    if (!confirm('체험용 샘플 데이터를 넣을까요?\n현재 기록은 샘플로 바뀌어요.')) return;
    S = buildSample(S.profile.name); save(); closeSheet(true); UI.lifeDate = todayStr(); render({ fresh: true }); toast('✨ 샘플 데이터를 채웠어요');
  },
  export: () => {
    const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `myday-backup-${todayStr()}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('백업 파일을 저장했어요');
  },
  import: () => { const f = $('#import-file'); if (f) f.click(); },
  reset: () => {
    if (!confirm('정말 모든 MY DAY 기록을 지울까요?\n이 작업은 되돌릴 수 없어요.')) return;
    if (MYTRACKS.length && confirm(`내 음악 ${MYTRACKS.length}곡(업로드한 파일)도 함께 지울까요?\n[취소]를 누르면 음악 파일은 남겨 둬요.`)) mmClearAll().then(n => toast(`내 음악 ${n}곡도 지웠어요`));
    try { localStorage.removeItem(STORE_KEY); } catch (e) { }
    S = defaultState(); S.profile.onboarded = true; save();
    stopMusic(); UI.lifeDate = todayStr();
    closeSheet(true); go('home'); toast('모든 데이터를 초기화했어요');
  }
};
function addToCart(id, qty) {
  const it = itemById(id); if (!it) return;
  const c = S.cart.find(x => x.itemId === id);
  if (c) c.qty = it.cat === 'travel' ? 1 : clamp(c.qty + qty, 1, 20);
  else S.cart.push({ itemId: id, qty: it.cat === 'travel' ? 1 : qty });
}

/* ===================== 폼 제출 ===================== */
const F = {
  outfit: (f, fd) => {
    const d = dayW(UI.lifeDate), o = d.outfit || {};
    ['outer', 'top', 'bottom', 'shoes', 'memo'].forEach(k => { o[k] = String(fd.get(k) || '').trim(); });
    o.savedAt = Date.now(); d.outfit = o; save(); render(); toast('👗 오늘의 옷차림을 저장했어요');
  },
  price: (f, fd) => {
    const id = fd.get('id'), p = parseWon(fd.get('price'));
    if (!(p > 0)) { toast('가격을 1원 이상으로 입력해 주세요'); return; }
    if (!setItemPrice(id, p)) { toast('가격을 저장하지 못했어요'); return; }
    afterPrice(id, fd.get('from')); toast(`가격을 ${won(p)}으로 바꿨어요`);
  },
  citem: async (f, fd) => {
    const name = String(fd.get('name') || '').trim(), price = parseWon(fd.get('price'));
    if (!name || !(price > 0)) { toast('이름과 가격을 입력해 주세요'); return; }
    const [cat, sub] = String(fd.get('cs')).split('|');
    let img = ''; const file = fd.get('photo');
    if (file && file.size) { try { img = await compressPhoto(file, 480, .78); } catch (e) { } }
    const id = 'my' + uid();
    S.customItems.push({ id, cat, sub, name, price, desc: String(fd.get('desc') || '').trim() || '내가 직접 등록한 상품이에요.', img, createdAt: Date.now() });
    try { save(); } catch (e) { }
    applyPrices(); closeSheet(true); UI.vcat = cat; UI.vsub = 'all'; render(); openItem(id); toast('상품을 등록했어요');
  },
  playlist: (f, fd) => {
    const name = String(fd.get('name') || '').trim().slice(0, 30); if (!name) return;
    const p = { id: 'pl' + Date.now().toString(36), name, ids: [], createdAt: Date.now() };
    const add = fd.get('add'); if (add) p.ids.push(add);
    playlists().push(p); save();
    if (add) { closeSheet(); render(); toast(`'${name}'을(를) 만들고 곡을 담았어요`); }
    else { UI.mlist = 'pl:' + p.id; render(); toast('플레이리스트를 만들었어요'); }
  },
  mytrack: (f, fd) => {
    const id = fd.get('id'), title = String(fd.get('title') || '').trim();
    if (!title) { toast('곡 제목을 입력해 주세요'); return; }
    const [gc, gs] = String(fd.get('genre') || 'etc:').split(':');
    const patch = { title, artist: String(fd.get('artist') || '').trim(), album: String(fd.get('album') || '').trim(), cat: gc || 'etc', sub: gs || '', situ: fd.getAll('situ') };
    mmUpdate(id, patch).then(nt => {
      if (!nt) return;
      Object.values(S.days || {}).forEach(d => { if (d.music && d.music.id === id) { d.music.title = nt.title; d.music.artist = nt.artist; } }); save();
      closeSheet(true); render(); renderMini(); toast('곡 정보를 저장했어요');
    }).catch(() => toast('저장하지 못했어요'));
  },
  music: (f, fd) => {
    const title = String(fd.get('title') || '').trim(); if (!title) return;
    dayW(UI.lifeDate).music = { title, artist: String(fd.get('artist') || '').trim() || '나의 선택' };
    UI.playing = true; f.reset(); save(); render(); toast('🎵 오늘의 음악을 설정했어요');
  },
  todo: (f, fd) => {
    const text = String(fd.get('text') || '').trim(); if (!text) return;
    S.todos.push({ id: uid(), date: UI.lifeDate, text, time: String(fd.get('time') || ''), done: false });
    f.reset(); save(); render();
    const inp = $('[data-keep="todo-t"]'); if (inp && window.matchMedia('(pointer:fine)').matches) inp.focus();
  },
  diary: (f, fd) => {
    const title = String(fd.get('title') || '').trim(), text = String(fd.get('text') || '').trim();
    if (!title && !text) { toast('내용을 입력해 주세요'); return; }
    dayW(UI.lifeDate).diary = { title, text, savedAt: Date.now() }; save(); render(); toast('📔 일기를 저장했어요');
  },
  hold: (f, fd) => {
    const name = String(fd.get('name') || '').trim(), price = Math.max(0, Number(fd.get('price')) || 0);
    if (!name) return;
    S.holds.push({ id: uid(), date: todayStr(), ts: Date.now(), name, price, emoji: String(fd.get('emoji') || '') || '🛒', reason: String(fd.get('reason') || '기타'), desire: Number(fd.get('desire')) || 3, memo: String(fd.get('memo') || '').trim(), status: 'holding', decidedDate: null, itemId: String(fd.get('itemId') || '') || null });
    { const h = S.holds[S.holds.length - 1], it = h.itemId && itemById(h.itemId), q = Number(fd.get('qty')) || 0;
      if (it && q && price === it.price * q) h.qty = q; }   // 상품과 연결된 보류: 가격을 바꾸면 금액도 다시 계산
    save(); closeSheet();
    UI.vtab = 'hold';
    if (UI.route === 'virtual') render(); else go('virtual');
    toast('⏸️ 보류함에 넣었어요. 24시간 뒤에 다시 생각해 봐요');
  },
  ledger: (f, fd) => {
    const amount = Math.round(Number(fd.get('amount')));
    if (!amount || amount <= 0) { toast('금액을 입력해 주세요'); return; }
    const date = String(fd.get('date') || todayStr());
    S.ledger.push({ id: uid(), date, ts: Date.now(), type: UI.ledgerType, cat: String(fd.get('cat') || '기타'), amount, memo: String(fd.get('memo') || '').trim() });
    f.reset(); save();
    if (date.slice(0, 7) !== UI.moneyMonth && date.slice(0, 7) <= todayStr().slice(0, 7)) UI.moneyMonth = date.slice(0, 7);
    render(); toast(`${UI.ledgerType === 'income' ? '💼 수입' : '💳 지출'} ${won(amount)}을 기록했어요`);
  },
  goal: (f, fd) => {
    S.goal.name = String(fd.get('name') || '').trim() || '나의 저축 목표';
    S.goal.target = Math.max(10000, Number(fd.get('target')) || 1000000); save(); render(); toast('🎯 저축 목표를 저장했어요');
  },
  budget: (f, fd) => { S.budget = Math.max(0, Number(fd.get('budget')) || 0); save(); render(); toast('월 예산을 저장했어요'); },
  name: (f, fd) => { S.profile.name = String(fd.get('name') || '').trim(); save(); render(); toast('이름을 저장했어요'); closeSheet(); },
  onboard: (f, fd, submitter) => {
    const name = String(fd.get('name') || '').trim();
    const mode = submitter ? submitter.value : 'empty';
    if (mode === 'sample') S = buildSample(name);
    else { S.profile.name = name; S.profile.onboarded = true; }
    save(); closeSheet(); render({ fresh: true });
    toast(mode === 'sample' ? '✨ 샘플 데이터로 둘러보세요' : `환영해요${name ? ', ' + name + '님' : ''}!`);
  }
};

/* ===================== 이벤트 연결 ===================== */
let lastSubmitter = null;
document.addEventListener('click', e => {
  const sb = e.target.closest('button[name]'); if (sb) lastSubmitter = sb;
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const fn = A[el.dataset.action];
  if (fn) { e.preventDefault(); e.stopPropagation(); fn(el, e); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($('#done-root').innerHTML) closeDone(); else closeSheet(); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"][data-action]')) { e.preventDefault(); e.target.click(); }
});
document.addEventListener('submit', e => {
  const f = e.target.closest('form[data-form]'); if (!f) return;
  e.preventDefault();
  const fn = F[f.dataset.form];
  if (fn) fn(f, new FormData(f), e.submitter || lastSubmitter);
});
function attachDiaryPhoto(file) {
  if (!file || !/^image\//.test(file.type)) { toast('이미지 파일을 골라주세요'); return; }
  const fr = new FileReader();
  fr.onload = () => {
    const img = new Image();
    img.onload = () => {
      const max = 900, k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const d = dayW(UI.lifeDate); d.diary = d.diary || { title: '', text: '' };
      d.diary.photo = c.toDataURL('image/jpeg', .72);
      const keepT = $('[data-keep="dy-t"]'), keepX = $('[data-keep="dy-x"]');
      if (keepT && !d.diary.title) d.diary.title = keepT.value.trim();
      if (keepX && !d.diary.text) d.diary.text = keepX.value.trim();
      d.diary.savedAt = d.diary.savedAt || Date.now();
      save(); render(); toast('사진을 일기에 붙였어요');
    };
    img.onerror = () => toast('이미지를 읽지 못했어요');
    img.src = fr.result;
  };
  fr.readAsDataURL(file);
}
document.addEventListener('change', e => {
  if (e.target.id === 'diary-photo') { attachDiaryPhoto(e.target.files && e.target.files[0]); return; }
  if (e.target.id !== 'import-file') return;
  const file = e.target.files && e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const d = JSON.parse(reader.result);
      if (!d || typeof d !== 'object' || !('days' in d) || !Array.isArray(d.ledger)) throw new Error('형식 오류');
      const b = defaultState();
      S = Object.assign(b, d, { profile: Object.assign(b.profile, d.profile || {}, { onboarded: true }), settings: Object.assign(b.settings, d.settings || {}), goal: Object.assign(b.goal, d.goal || {}) });
      S = migrateState(S); save(); closeSheet(true); render({ fresh: true }); toast('백업 데이터를 불러왔어요');
    } catch (err) { toast('MY DAY 백업 파일이 아니에요'); }
  };
  reader.readAsText(file);
});
window.addEventListener('hashchange', onHash);
let lastNarrow = window.innerWidth < 720;
window.addEventListener('resize', () => { const n = window.innerWidth < 720; if (n !== lastNarrow) { lastNarrow = n; if (UI.route === 'money' || UI.route === 'growth') render(); } });
window.addEventListener('storage', e => { if (e.key === STORE_KEY) { S = migrateState(loadState()); render(); } });
/* 쇼핑 검색·정렬·가격 필터: 목록만 다시 그려 입력 포커스를 지켜요 */
let searchTimer;
document.addEventListener('input', e => {
  if (e.target.id === 'v-search') { clearTimeout(searchTimer); const v = e.target.value; searchTimer = setTimeout(() => { UI.vq = v; refreshShopGrid(); }, 120); }
});
document.addEventListener('change', e => {
  if (e.target.id === 'v-sort') { UI.vsort = e.target.value; refreshShopGrid(); }
  if (e.target.id === 'v-price') { UI.vprice = e.target.value; render(); }
});
/* 이미지가 없거나 로딩에 실패하면 대체 이미지로 바꿔요 */
const FALLBACK_IMG = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#F1F3F5"/><g fill="none" stroke="#A1A8B3" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="34" y="38" width="52" height="44" rx="6"/><circle cx="50" cy="54" r="5"/><path d="m86 72-14-14-28 24"/></g></svg>');
document.addEventListener('error', e => {
  const el = e.target;
  if (el && el.tagName === 'IMG' && !el.dataset.fb) { el.dataset.fb = '1'; el.src = FALLBACK_IMG; el.alt = (el.alt || '') + ' (이미지 준비 중)'; }
}, true);

/* ===================== 시작 ===================== */
(function init() {
  const r = (location.hash || '#home').slice(1);
  UI.route = ROUTES.includes(r) ? r : 'home';
  render({ fresh: true });
  if (!S.profile.onboarded) setTimeout(() => { UI.sheet = 'onboard'; openSheet(onboardingHTML()); }, 350);
  // 보류 타이머 갱신 (1분마다)
  setInterval(() => { if (UI.route === 'virtual' && UI.vtab === 'hold' && !sheetOpen()) render(); }, 60000);
})();

/* 가격 저장 후: 상세에서 왔으면 상세로 돌아가고, 아니면 목록만 다시 그려요 */
function afterPrice(id, from) {
  render(); renderFab();
  if (from === 'item') { const it = itemById(id); UI.sheet = 'item'; UI.sheetItem = id; openSheet(itemSheetHTML(it), 'wide'); }
  else closeSheet(true);
}
/* 가상 상품 분류 → 가계부 분류 */
function catLedger(itemId) {
  const it = itemById(itemId) || {};
  return { food: '식비', cafe: '카페', shop: '쇼핑', beauty: '생활', digital: '쇼핑', home: '생활', hobby: '문화', travel: '문화' }[it.cat] || '쇼핑';
}

function compressPhoto(file, max = 480, q = .78) {
  return new Promise((res, rej) => {
    if (!/^image\//.test(file.type)) return rej(new Error('type'));
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', q));
    };
    img.onerror = rej; img.src = url;
  });
}
