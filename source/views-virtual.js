/* ===================== VIRTUAL LIFE · 가상 쇼핑 ===================== */
function viewVirtual() {
  const ms = monthStats(todayStr().slice(0, 7));
  const holding = S.holds.filter(h => h.status === 'holding').length;
  const ownedKinds = new Set(S.vbuys.map(v => v.itemId)).size;
  const tabs = [['shop', '상품', 0], ['wish', '위시리스트', S.wishlist.length], ['owned', '소유함', ownedKinds], ['hold', '구매 보류', holding]];
  const body = { shop: vShop, wish: vWish, owned: vOwned, hold: vHold }[UI.vtab] || vShop;
  return `${pageHead('VIRTUAL LIFE', '가상 쇼핑', '사고 싶은 마음은 여기서 먼저 채워요. 결제는 일어나지 않아요.')}
  <section class="v-banner" id="v-hero">
    <div class="vb-l"><span class="vb-ic">${ic('lock')}</span><div><b>가상 체험 · 실제 결제 ₩0</b><small>모든 구매는 기록으로만 남고 카드·계좌와 연결되지 않아요</small></div></div>
    <div class="v-stats"><div><small>이번 달 가상 소비</small><b>${ms.vcount}회 · ${wonShort(ms.virtual)}</b></div><div><small>추정 지출 방지액</small><b style="color:var(--blue)">${won(ms.prevented)}</b></div></div>
  </section>
  <nav class="utabs" role="tablist">${tabs.map(([k, l, n]) => `<button class="${UI.vtab === k ? 'on' : ''}" data-action="vtab" data-tab="${k}" role="tab">${l}${n ? `<em>${n}</em>` : ''}</button>`).join('')}</nav>
  <div id="v-body">${body()}</div>`;
}

const PRICE_RANGES = [['all', '전체 가격', 0, Infinity], ['u1', '1만원 이하', 0, 10000], ['1-5', '1만~5만원', 10000, 50000], ['5-20', '5만~20만원', 50000, 200000], ['20-100', '20만~100만원', 200000, 1000000], ['100+', '100만원 이상', 1000000, Infinity]];
const SORTS = [['pop', '인기순'], ['new', '최신순'], ['low', '가격 낮은 순'], ['high', '가격 높은 순']];
function productCard(it, i = 0) {
  const wished = S.wishlist.includes(it.id);
  return `<div class="pcard" role="button" tabindex="0" data-action="item-open" data-id="${it.id}" style="animation-delay:${Math.min(i, 12) * 25}ms">
    <div class="pimg">${thumb(it.id, CAT_IC[it.cat], it.name)}<span class="vtag">가상</span>${it.days <= 14 ? '<span class="vtag new">NEW</span>' : ''}${it.set ? '<span class="vtag set">세트</span>' : ''}${it.custom ? '<span class="vtag set">직접 등록</span>' : ''}</div>
    <button class="heart ${wished ? 'on' : ''}" data-action="wish-toggle" data-id="${it.id}" aria-label="위시리스트">${ic('heart')}</button>
    <div class="pbody"><div class="pmeta">${catOf(it.cat).label} · ${esc(it.sub)}</div><div class="pname">${esc(it.name)}</div><div class="pprice-row"><span class="pprice">${won(it.price)}</span>${it.priceEdited ? '<span class="edited" title="내가 정한 가격">수정됨</span>' : ''}<button class="pedit" data-action="price-edit" data-id="${it.id}" aria-label="${esc(it.name)} 가격 수정" title="가격 수정">${ic('pen')}</button></div>
    <div class="pfoot">${ic('fire')}${it.pop.toLocaleString('ko-KR')}명 가상 구매 · ${esc(it.meta)}</div></div>
  </div>`;
}
function filteredItems() {
  const q = UI.vq.trim().toLowerCase(), pr = PRICE_RANGES.find(p => p[0] === UI.vprice) || PRICE_RANGES[0];
  let list = ITEMS.filter(i => !i.retired && (UI.vcat === 'all' || i.cat === UI.vcat));
  if (UI.vcat !== 'all' && UI.vsub !== 'all') list = list.filter(i => i.sub === UI.vsub);
  if (q) list = list.filter(i => `${i.name} ${i.sub} ${catOf(i.cat).label} ${i.desc} ${i.features.join(' ')}`.toLowerCase().includes(q));
  list = list.filter(i => i.price >= pr[2] && i.price < pr[3]);
  if (UI.vwish) list = list.filter(i => S.wishlist.includes(i.id));
  const by = { pop: (a, b) => b.pop - a.pop, new: (a, b) => a.days - b.days, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price }[UI.vsort] || (() => 0);
  return list.slice().sort(by);
}
function shopGridHTML() {
  const list = filteredItems();
  if (!list.length) return `<div class="card flat">${emptyBox('search', `조건에 맞는 상품이 없어요.${UI.vq ? `<br>‘${esc(UI.vq)}’ 검색 결과가 없어요.` : ''}`)}<div style="text-align:center"><button class="btn sm ghost" data-action="v-reset">필터 초기화</button></div></div>`;
  return `<div class="pgrid">${list.map(productCard).join('')}</div>`;
}
function refreshShopGrid() {
  const g = $('#v-grid'); if (g) g.innerHTML = shopGridHTML();
  const c = $('#v-count'); if (c) c.textContent = `${filteredItems().length}개 상품`;
}
function miniCards(ids, title, sub) {
  const list = ids.map(itemById).filter(Boolean);
  if (!list.length) return '';
  return `<div class="mini-row"><div class="sec-h"><h3>${title}</h3><span class="eyebrow">${sub || ''}</span></div>
    <div class="hscroll small">${list.map(it => `<button class="rp" data-action="item-open" data-id="${it.id}"><div class="ph">${thumb(it.id, CAT_IC[it.cat], it.name)}</div><b>${esc(it.name)}</b><span><strong>${won(it.price)}</strong></span></button>`).join('')}</div></div>`;
}
function vShop() {
  const cat = UI.vcat, subs = cat === 'all' ? [] : catOf(cat).subs;
  const filters = (UI.vq ? 1 : 0) + (UI.vprice !== 'all' ? 1 : 0) + (UI.vwish ? 1 : 0) + (UI.vsub !== 'all' && cat !== 'all' ? 1 : 0);
  return `${!UI.vq && S.recent.length ? miniCards(S.recent.slice(0, 10), '최근 본 상품', `${S.recent.length}개`) : ''}
  <div class="shop-tools">
    <label class="search">${ic('search')}<input id="v-search" type="search" placeholder="상품명, 카테고리 검색" value="${esc(UI.vq)}" autocomplete="off" aria-label="상품 검색"></label>
    <select class="input sel" id="v-sort" aria-label="정렬">${SORTS.map(([k, l]) => `<option value="${k}" ${UI.vsort === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
    <select class="input sel" id="v-price" aria-label="가격 범위">${PRICE_RANGES.map(([k, l]) => `<option value="${k}" ${UI.vprice === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
    <button class="chip ${UI.vwish ? 'on' : ''}" data-action="v-wish" aria-pressed="${UI.vwish}">${ic('heart')}위시만</button>
  </div>
  <div class="shop-note"><span>${ic('pen')} 가격은 직접 바꿀 수 있어요. 상품 카드의 연필 버튼이나 상세 화면에서 수정하세요.</span><button class="btn xs ghost" data-action="item-new">${ic('plus')} 상품 직접 등록</button></div>
  <div class="chips cat-chips"><button class="chip ${cat === 'all' ? 'on' : ''}" data-action="vcat" data-cat="all">전체</button>${Object.entries(CATS).map(([k, c]) => `<button class="chip ${cat === k ? 'on' : ''}" data-action="vcat" data-cat="${k}">${ic(c.icon)}${c.label}</button>`).join('')}</div>
  ${subs.length ? `<div class="chips sub-chips"><button class="sub ${UI.vsub === 'all' ? 'on' : ''}" data-action="vsub" data-sub="all">전체</button>${subs.map(x => `<button class="sub ${UI.vsub === x ? 'on' : ''}" data-action="vsub" data-sub="${esc(x)}">${esc(x)}</button>`).join('')}</div>` : ''}
  <div class="shop-bar"><span class="cnt" id="v-count">${filteredItems().length}개 상품</span>${filters ? `<button class="link" data-action="v-reset">${ic('refresh')} 필터 초기화</button>` : '<span class="cnt">가격은 모두 시연용 가상 가격이에요</span>'}</div>
  <div id="v-grid">${shopGridHTML()}</div>
  <p class="demo-tag" style="display:flex;justify-content:center;margin-top:28px">${ic('lock')} 상품 ${ITEMS.length}개 · 모든 상품명·가격·이미지는 시연용 가상 데이터이며 실제 판매가가 아니에요.</p>`;
}
function vWish() {
  const list = S.wishlist.map(itemById).filter(Boolean);
  if (!list.length) return `<div class="card">${emptyBox('heart', '마음에 드는 상품의 하트를 눌러<br>위시리스트를 채워보세요.')}<div style="text-align:center"><button class="btn sm ghost" data-action="vtab" data-tab="shop">상품 둘러보기</button></div></div>`;
  return `<div class="shop-bar"><span class="cnt">위시리스트 ${list.length}개 · 합계 ${won(sum(list, 'price'))}</span><button class="btn sm soft" data-action="wish-all-cart">${ic('cart')} 모두 장바구니에</button></div>
  <div class="pgrid">${list.map(productCard).join('')}</div>`;
}
function vOwned() {
  const map = {};
  S.vbuys.forEach(v => {
    if (!map[v.itemId]) map[v.itemId] = { ...v, count: 0, first: v.date };
    map[v.itemId].count += v.qty;
    if (v.date < map[v.itemId].first) map[v.itemId].first = v.date;
  });
  const all = Object.values(map).sort((a, b) => b.first.localeCompare(a.first));
  if (!all.length) return `<div class="card">${emptyBox('gift', '가상 소유함이 비어 있어요.<br>가상 구매한 아이템이 이곳에 모여요.')}<div style="text-align:center"><button class="btn sm ghost" data-action="vtab" data-tab="shop">첫 가상 구매 해보기</button></div></div>`;
  const travel = all.filter(x => x.cat === 'travel');
  const things = all.filter(x => x.cat !== 'travel');
  const groups = Object.keys(CATS).filter(c => c !== 'travel').map(c => [c, things.filter(x => x.cat === c)]).filter(g => g[1].length);
  return `<div class="owned-sum"><div><small>모은 아이템</small><b>${all.length}종</b></div><div><small>총 가상 소비</small><b>${wonShort(vbuyAmount(S.vbuys))}</b></div><div><small>다녀온 여행</small><b>${travel.length}곳</b></div></div>
  ${travel.length ? `${secHead('여행 스탬프', `${travel.length} places`)}<div class="stamps">${travel.map((tr, i) => { const it = itemById(tr.itemId) || {}; return `<div class="stamp" style="animation-delay:${i * 50}ms" data-action="item-open" data-id="${tr.itemId}" role="button" tabindex="0">${imgSrc(tr.itemId) ? `<img src="${imgSrc(tr.itemId)}" alt="">` : ''}<div><b>${it.code || ''}</b><small>${esc(tr.name)}<br>${fmtShort(tr.first)}${tr.count > 1 ? ` · ${tr.count}회` : ''}</small></div></div>`; }).join('')}</div>` : ''}
  ${groups.map(([c, list]) => `${secHead(catOf(c).label, list.length + '종')}
    <div class="ogrid">${list.map((x, i) => `<div class="oitem" style="animation-delay:${i * 30}ms" data-action="item-open" data-id="${x.itemId}" role="button" tabindex="0">${x.count > 1 ? `<span class="cnt">×${x.count}</span>` : ''}<div class="oi">${thumb(x.itemId, CAT_IC[x.cat], x.name)}</div><b>${esc(x.name)}</b><small>${fmtShort(x.first)}</small></div>`).join('')}</div>`).join('')}`;
}
function desireDots(n) { return `<span class="desire" title="갖고 싶은 정도 ${n}/5">${Array.from({ length: 5 }, (_, i) => `<i class="${i < n ? '' : 'off'}"></i>`).join('')}</span>`; }
function elapsedText(ts) {
  const m = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (m < 1) return '방금';
  if (m < 60) return m + '분';
  const h = Math.floor(m / 60); if (h < 24) return h + '시간';
  return Math.floor(h / 24) + '일';
}
function holdCard(h) {
  const ratio = clamp((Date.now() - h.ts) / 86400000, 0, 1);
  const decided = h.status !== 'holding';
  return `<div class="hold ${decided ? 'decided' : ''}">
    <div class="hold-top"><span class="em">${thumb(h.img || h.itemId, 'shop', h.name)}</span>
      <div class="tx"><b>${esc(h.name)}</b><span class="p">${won(h.price)}</span>
        <div class="hold-meta"><span class="tag blush">${esc(h.reason)}</span>${desireDots(h.desire || 3)}<span>· ${fmtShort(h.date)}</span></div>
        ${h.memo ? `<div class="hold-meta">“${esc(h.memo)}”</div>` : ''}
      </div>
      ${decided ? `<span class="status ${h.status}">${h.status === 'resisted' ? '참았어요' : '구매함'}</span>` : `<button class="del" data-action="hold-del" data-id="${h.id}" aria-label="삭제">${ic('trash')}</button>`}
    </div>
    ${decided ? `<div class="hold-meta" style="margin-top:10px;justify-content:space-between"><span>${fmtShort(h.decidedDate)} 결정</span><button class="link" style="color:var(--ink3);font-weight:500;font-size:12px" data-action="hold-del" data-id="${h.id}">기록 삭제</button></div>` : `
    <div class="timer"><span>${ic('clock')} ${elapsedText(h.ts)}째 생각 중</span><span>${ratio >= 1 ? '24시간 지났어요. 결정해 볼까요?' : '24시간 숙려 권장'}</span></div>
    <div class="timer-bar"><i style="width:${Math.max(4, ratio * 100)}%"></i></div>
    <div class="hold-actions"><button class="btn sm primary" data-action="hold-resist" data-id="${h.id}">${ic('check')} 참았어요</button><button class="btn sm ghost" data-action="hold-buy" data-id="${h.id}">결국 구매했어요</button></div>`}
  </div>`;
}
function vHold() {
  const holding = S.holds.filter(h => h.status === 'holding').sort((a, b) => b.ts - a.ts);
  const decided = S.holds.filter(h => h.status !== 'holding').sort((a, b) => (b.decidedDate || '').localeCompare(a.decidedDate || '') || b.ts - a.ts);
  const resisted = S.holds.filter(h => h.status === 'resisted');
  const rate = pct(resisted.length, decided.length);
  return `<div class="card hold-intro">
    <p><b>사고 싶은 마음이 들 때, 바로 사지 말고 기록해 보세요.</b><br>24시간 뒤에도 꼭 필요하다면 그때 결정해도 늦지 않아요.</p>
    <button class="btn primary" data-action="hold-new">${ic('plus')} 사고 싶은 것 기록하기</button>
  </div>
  ${decided.length ? `<div class="owned-sum"><div><small>보류 성공</small><b>${resisted.length}회</b></div><div><small>성공률</small><b>${rate}%</b></div><div><small>지킨 금액</small><b>${wonShort(sum(resisted, 'price'))}</b></div></div>` : ''}
  ${secHead(`보류 중 ${holding.length}건`, '24시간 숙려')}
  ${holding.length ? `<div class="hold-list">${holding.map(holdCard).join('')}</div>` : `<div class="card flat" style="margin-bottom:24px">${emptyBox('leaf', '지금 보류 중인 소비가 없어요.')}</div>`}
  ${decided.length ? `${secHead('결정 완료', decided.length + '건')}<div class="hold-list">${decided.slice(0, 20).map(holdCard).join('')}</div>` : ''}`;
}

/* ---------- 상품 상세 / 장바구니 / 구매 완료 ---------- */
function relatedItems(it) {
  const same = ITEMS.filter(x => x.id !== it.id && x.cat === it.cat && !x.retired);
  const sub = same.filter(x => x.sub === it.sub), rest = same.filter(x => x.sub !== it.sub).sort((a, b) => Math.abs(a.price - it.price) - Math.abs(b.price - it.price));
  return sub.concat(rest).slice(0, 8).map(x => x.id);
}
function itemSheetHTML(it) {
  const q = UI.sheetQty, wished = S.wishlist.includes(it.id), travel = it.cat === 'travel';
  const owned = sum(S.vbuys.filter(v => v.itemId === it.id), 'qty');
  return `<div class="pd">
    <div class="pd-img">${thumb(it.id, CAT_IC[it.cat], it.name)}${it.days <= 14 ? '<span class="vtag new" style="left:14px;top:14px">NEW</span>' : ''}</div>
    <div class="pd-info">
      <span class="pmeta">${catOf(it.cat).label} › ${esc(it.sub)}${it.set ? ' · <b class="set-tag">세트 상품</b>' : ''}${it.custom ? ' · <b class="set-tag">직접 등록</b>' : ''}</span>
      ${it.retired ? `<div class="split-note">${ic('info')} 이 상품은 단품으로 나뉘었어요. 아래 단품을 각각 고를 수 있어요. (예전 기록 보관용)</div>` : ''}
      <h2>${esc(it.name)}</h2>
      <p class="pd-desc">${esc(it.desc)}</p>
      <ul class="pd-feat">${it.features.map(f => `<li>${ic('check')}${esc(f)}</li>`).join('')}</ul>
      <div class="pd-spec">
        <div><span>${travel ? '구성' : it.cat === 'food' || it.cat === 'cafe' ? '수령' : '배송'}</span><b>${esc(it.meta)}</b></div>
        <div><span>인기</span><b>${it.pop.toLocaleString('ko-KR')}명이 가상 구매</b></div>
        <div><span>실제 결제 금액</span><b class="blue">₩0</b></div>
        <div><span>예상 지출 방지액</span><b>+${won(it.price * S.settings.rate)}</b></div>
        ${it.priceEdited ? `<div><span>기본 가격</span><b class="faint" style="text-decoration:line-through">${won(it.basePrice)}</b></div>` : ''}
        ${it.set && it.parts.length ? `<div><span>단품 합계</span><b>${won(sum(it.parts.map(itemById).filter(Boolean), 'price'))}</b></div>` : ''}
        ${owned ? `<div><span>나의 소유함</span><b>${owned}개 보유 중</b></div>` : ''}
      </div>
      <div class="is-row"><div><b class="is-price" id="is-price">${won(it.price * q)}</b><small class="price-note">${it.priceEdited ? '내가 정한 가상 가격' : '시연용 가상 가격'} · <button class="link" data-action="price-edit" data-id="${it.id}" data-from="item">${ic('pen')} 가격 수정</button></small></div>
        ${travel ? '<span class="muted" style="font-size:13px">1인 · 가상 예약</span>' : `<div class="stepper"><button data-action="qty" data-dir="-1" aria-label="수량 감소">−</button><span id="is-qty">${q}</span><button data-action="qty" data-dir="1" aria-label="수량 증가">+</button></div>`}
      </div>
      <div class="is-actions"><button class="btn ghost" data-action="cart-add">${ic('cart')} 장바구니</button><button class="btn primary" data-action="buy-now">바로 가상 ${catOf(it.cat).verb}</button></div>
      <div class="is-sub"><button class="${wished ? 'on' : ''}" id="is-wish" data-action="wish-toggle" data-id="${it.id}">${ic('heart')} ${wished ? '위시에 담김' : '위시리스트'}</button><button data-action="hold-from-item">${ic('pausec')} 구매 보류하기</button></div>
      ${owned ? `<button class="real-buy" data-action="real-buy" data-id="${it.id}">${ic('receipt')} 실제로 구매했어요 · 가계부에 실제 지출로 기록</button>` : ''}
      ${it.custom ? `<button class="real-buy danger" data-action="item-del" data-id="${it.id}">${ic('trash')} 직접 등록한 상품 삭제</button>` : ''}
      <p class="safe-note">${ic('lock')} MY DAY에서는 실제 결제가 절대 발생하지 않아요</p>
      ${PHOTO_CREDITS[it.id] ? `<p class="photo-credit">사진: ${esc(PHOTO_CREDITS[it.id].artist || '작가 미상')} · Wikimedia Commons · ${esc(PHOTO_CREDITS[it.id].license)}</p>` : ''}
    </div>
  </div>
  <div class="pd-more">
    ${it.retired ? miniCards(it.splitInto, '나뉜 단품', '각각 가격·찜·구매가 따로예요') : ''}
    ${it.set && it.parts.length ? miniCards(it.parts, '세트 구성 단품', '단품으로도 살 수 있어요') : ''}
    ${miniCards(relatedItems(it), '함께 보면 좋은 상품', `${catOf(it.cat).label} · ${esc(it.sub)}`)}
    ${miniCards(S.recent.filter(x => x !== it.id).slice(0, 8), '최근 본 상품', '')}
  </div>`;
}
function openItem(id) {
  const it = itemById(id); if (!it) return;
  S.recent = [id].concat((S.recent || []).filter(x => x !== id)).slice(0, 12); save();
  UI.sheet = 'item'; UI.sheetItem = id; UI.sheetQty = 1;
  openSheet(itemSheetHTML(it), 'wide');
  const sh = $('#sheet-root .sheet'); if (sh) sh.scrollTop = 0;
}
function cartHTML() {
  const rows = S.cart.map(c => ({ ...c, it: itemById(c.itemId) })).filter(c => c.it);
  if (!rows.length) return `<h2>장바구니</h2>${emptyBox('cart', '장바구니가 비어 있어요.')}<button class="btn block ghost" data-action="close-sheet">둘러보기</button>`;
  const total = sum(rows, r => r.it.price * r.qty);
  return `<h2>장바구니</h2><p class="sub">결제 버튼을 눌러도 실제 돈은 나가지 않아요.</p>
  ${rows.map(r => `<div class="cart-row"><span class="em">${thumb(r.itemId, CAT_IC[r.it.cat], r.it.name)}</span>
    <div class="tx"><b>${esc(r.it.name)}</b><small>${won(r.it.price * r.qty)}</small></div>
    ${r.it.cat === 'travel' ? '' : `<div class="stepper"><button data-action="cart-qty" data-id="${r.itemId}" data-dir="-1" aria-label="감소">−</button><span>${r.qty}</span><button data-action="cart-qty" data-id="${r.itemId}" data-dir="1" aria-label="증가">+</button></div>`}
    <button class="del" data-action="cart-remove" data-id="${r.itemId}" aria-label="삭제">${ic('close')}</button></div>`).join('')}
  <div class="cart-total"><span class="muted">가상 결제 금액</span><b>${won(total)}</b></div>
  <button class="btn block primary" data-action="checkout">가상 결제하기 · 실제 결제 ₩0</button>
  <p class="safe-note">${ic('leaf')} 추정 지출 방지액 +${won(total * S.settings.rate)} (가상 소비의 ${Math.round(S.settings.rate * 100)}%)</p>`;
}
function checkout(lines) {
  const items = lines.map(l => { const it = itemById(l.itemId); return it ? { ...it, qty: it.cat === 'travel' ? 1 : l.qty } : null; }).filter(Boolean);
  if (!items.length) return;
  const orderId = 'MD' + String(Date.now()).slice(-8);
  const t = todayStr(), ts = Date.now();
  items.forEach(it => S.vbuys.push({ id: uid(), orderId, date: t, ts, itemId: it.id, name: it.name, emoji: it.emoji, cat: it.cat, price: it.price, qty: it.qty }));
  save();
  closeSheet(true);
  showDone(orderId, items);
  render();
}
function showDone(orderId, items) {
  const total = sum(items, i => i.price * i.qty);
  const travel = items.find(i => i.cat === 'travel');
  const food = items.some(i => i.cat === 'food');
  const main = travel || items[0];
  const name = S.profile.name || 'GUEST';
  const seat = (hashStr(orderId) % 30 + 10) + 'ABCDEF'[hashStr(orderId) % 6];
  const pass = travel ? `<div class="pass"><div class="pass-main"><span class="pass-label">VIRTUAL BOARDING PASS</span>
      <div class="pass-route"><div><b>ICN</b><small>SEOUL</small></div><span class="plane">${ic('travel')}</span><div style="text-align:right"><b>${travel.code}</b><small>${travel.city}</small></div></div>
      <div class="pass-grid"><div>PASSENGER<b>${esc(name).slice(0, 10)}</b></div><div>DATE<b>${fmtShort(todayStr())}</b></div><div>SEAT<b>${seat}</b></div></div></div>
      <div class="pass-stub"><span>GATE<b>${hashStr(orderId) % 40 + 1}</b></span><span>FLIGHT<b style="font-size:14px">MD${String(hashStr(orderId)).slice(0, 3)}</b></span></div></div>` : '';
  const tracker = food ? `<div class="tracker">${[['receipt', '주문 접수'], ['chef', '조리 중'], ['bike', '배달 중'], ['house', '도착']].map(([e, l], i) => `<div class="tk"><span style="--i:${i}">${ic(e)}</span>${l}</div>`).join('')}</div>` : '';
  $('#done-root').innerHTML = `<div class="done-screen" role="dialog" aria-modal="true"><div class="done-inner">
    <div class="check-anim"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-15"/></svg></div>
    <span class="eyebrow">Virtual purchase complete</span>
    <h2>가상 구매 완료!</h2>
    <p>${catOf(main.cat).msg}</p>
    ${pass}${tracker}
    <div class="receipt"><h5>MY DAY 영수증 <small>No. ${orderId}</small></h5>
      ${items.map(i => `<div class="r-row"><span>${esc(i.name)}${i.qty > 1 ? ` ×${i.qty}` : ''}</span><span>${won(i.price * i.qty)}</span></div>`).join('')}
      <div class="r-sep"></div>
      <div class="r-row"><span>가상 결제 금액</span><span>${won(total)}</span></div>
      <div class="r-row big"><span style="color:var(--ink)">실제 결제 금액</span><span>₩0</span></div>
      <div class="r-row green"><span>추정 지출 방지액</span><span>+${won(total * S.settings.rate)}</span></div>
    </div>
    <div class="done-actions"><button class="btn ghost" data-action="done-owned">소유함 보기</button><button class="btn primary" data-action="done-close">계속 둘러보기</button></div>
  </div></div>`;
  document.body.classList.add('lock');
}
function closeDone() { $('#done-root').innerHTML = ''; document.body.classList.remove('lock'); }

/* ---------- 구매 보류 폼 ---------- */
function openHoldForm(pre = {}) {
  UI.sheet = 'hold';
  openSheet(`<form data-form="hold">
    <h2>사고 싶은 것 기록하기</h2>
    <p class="sub">바로 사지 않고 보류함에 넣어두면, 소비 욕구를 객관적으로 볼 수 있어요.</p>
    <input type="hidden" name="itemId" value="${esc(pre.itemId || '')}">
    <input type="hidden" name="emoji" value="${esc(pre.emoji || '')}">
    <input type="hidden" name="qty" value="${pre.qty || ''}">
    <label class="field"><span>무엇을 사고 싶나요?</span><input class="input" name="name" required maxlength="40" value="${esc(pre.name || '')}" placeholder="예: 무선 이어폰"></label>
    <label class="field"><span>가격 (원)</span><input class="input" name="price" type="number" inputmode="numeric" min="0" step="100" required value="${pre.price || ''}" placeholder="예: 199000"></label>
    <div class="field"><span>왜 사고 싶나요?</span><div class="chips wrap">${HOLD_REASONS.map((r, i) => `<label class="rchip"><input type="radio" name="reason" value="${r}" ${i === 0 ? 'checked' : ''}><span>${r}</span></label>`).join('')}</div></div>
    <div class="field"><span>얼마나 갖고 싶나요?</span><div class="chips wrap">${DESIRE_LABELS.map((l, i) => `<label class="rchip"><input type="radio" name="desire" value="${i + 1}" ${i === 2 ? 'checked' : ''}><span>${i + 1} · ${l}</span></label>`).join('')}</div></div>
    <label class="field"><span>메모 (선택)</span><input class="input" name="memo" maxlength="60" placeholder="예: 세일 마지막 날이라 흔들림"></label>
    <button class="btn block primary">보류함에 넣기</button>
  </form>`);
}

/* ===================== 가격 수정 · 상품 직접 등록 (v2.4) ===================== */
function priceSheetHTML(id, from) {
  const it = itemById(id); if (!it) return '';
  const o = S.prices[id], hist = (o && o.history || []).slice().reverse();
  const holds = S.holds.filter(h => h.itemId === id && h.status === 'holding').length, inCart = S.cart.some(c => c.itemId === id);
  return `<form data-form="price">
    <h2>가상 가격 수정</h2><p class="sub">${esc(it.name)} · ${catOf(it.cat).label} › ${esc(it.sub)}</p>
    <input type="hidden" name="id" value="${id}"><input type="hidden" name="from" value="${from || ''}">
    <label class="field"><span>가격 (원)</span><div class="won-input"><input class="input price-input" name="price" inputmode="numeric" autocomplete="off" required value="${it.price.toLocaleString('ko-KR')}" aria-label="가격"><span>원</span></div></label>
    <div class="price-quick">${[-1000, -100, 100, 1000, 10000].map(d => `<button type="button" class="chip" data-action="price-step" data-d="${d}">${d > 0 ? '+' : '−'}${Math.abs(d).toLocaleString('ko-KR')}</button>`).join('')}</div>
    <p class="note">기본 가격 ${won(it.basePrice)}${it.priceEdited ? ' · 지금은 내가 정한 가격이에요' : ''}. 바꾼 가격은 목록·상세·장바구니·찜·보류 중인 항목에 바로 반영돼요.${holds ? ` (보류 중 ${holds}건 금액도 다시 계산)` : ''}${inCart ? ' 장바구니에도 반영돼요.' : ''} 이미 끝난 가상 구매 기록은 그때 가격 그대로 남아요.</p>
    <div class="row" style="gap:8px;margin-top:14px">${it.priceEdited ? `<button type="button" class="btn ghost" data-action="price-reset" data-id="${id}" data-from="${from || ''}">기본 가격으로</button>` : ''}<button class="btn primary grow">저장</button></div>
    ${hist.length > 1 ? `<div class="price-hist"><h3>가격 변경 이력</h3>${hist.map(h => `<div><span>${h.base ? '기본 가격' : h.reset ? '기본 가격으로 되돌림' : h.at ? fmtShort(new Date(h.at).toISOString().slice(0, 10)) + ' ' + new Date(h.at).toTimeString().slice(0, 5) : ''}</span><b>${won(h.price)}</b></div>`).join('')}</div>` : ''}
  </form>`;
}
function itemNewHTML() {
  return `<form data-form="citem">
    <h2>상품 직접 등록</h2><p class="sub">목록에 없는 물건이나 메뉴를 내가 아는 가격으로 등록해요. 가상 구매·찜·보류 모두 똑같이 쓸 수 있어요.</p>
    <label class="field"><span>상품 이름</span><input class="input" name="name" required maxlength="40" placeholder="예: 동네 국밥집 순대국"></label>
    <label class="field"><span>가격 (원)</span><div class="won-input"><input class="input price-input" name="price" inputmode="numeric" required placeholder="예: 9,000" autocomplete="off"><span>원</span></div></label>
    <label class="field"><span>분류</span><select class="input" name="cs">${Object.entries(CATS).map(([k, c]) => `<optgroup label="${c.label}">${c.subs.map(sb => `<option value="${k}|${esc(sb)}">${c.label} › ${esc(sb)}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <label class="field"><span>설명 (선택)</span><input class="input" name="desc" maxlength="60" placeholder="예: 점심에 자주 먹는 메뉴"></label>
    <label class="field"><span>사진 (선택)</span><input class="input" type="file" name="photo" accept="image/*"></label>
    <button class="btn block primary">등록하기</button>
  </form>`;
}
const parseWon = v => Number(String(v || '').replace(/[^\d]/g, '')) || 0;
document.addEventListener('input', e => {
  if (!e.target.classList || !e.target.classList.contains('price-input')) return;
  const n = parseWon(e.target.value); e.target.value = n ? n.toLocaleString('ko-KR') : '';
});
