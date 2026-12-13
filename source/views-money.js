/* ===================== 차트 도우미 (SVG) ===================== */
function niceMax(v) { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); const n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }
const chartW = w => window.innerWidth < 720 ? Math.min(w, 360) : w;
function colChart({ labels, series, h = 210, active = -1, fmt = wonShort, max, w = 640 }) {
  const W = chartW(w), L = 46, R = 8, T = 10, B = 26, ch = h - T - B, n = labels.length;
  const top = max || niceMax(Math.max(1, ...series.flatMap(s => s.values)));
  const gw = (W - L - R) / n, bw = Math.min(16, gw * .72 / series.length), gap = 3;
  let g = '';
  for (let i = 0; i <= 4; i++) { const y = T + ch - ch * i / 4; g += `<line class="gl" x1="${L}" x2="${W - R}" y1="${y}" y2="${y}"/><text x="${L - 8}" y="${y + 4}" text-anchor="end">${fmt(top * i / 4)}</text>`; }
  labels.forEach((lb, i) => {
    const cx = L + gw * i + gw / 2, tw = series.length * bw + (series.length - 1) * gap;
    series.forEach((s, k) => {
      const v = s.values[i] || 0, bh = Math.max(v > 0 ? 2 : 0, ch * v / top), x = cx - tw / 2 + k * (bw + gap);
      g += `<rect class="bar-r anim" x="${x}" y="${T + ch - bh}" width="${bw}" height="${bh}" rx="3" fill="${s.color}" style="animation-delay:${i * 50 + k * 30}ms"><title>${lb} ${s.name}: ${fmt === wonShort ? won(v) : fmt(v)}</title></rect>`;
    });
    g += `<text x="${cx}" y="${h - 6}" text-anchor="middle" class="${i === active ? 'lbl-on' : ''}">${lb}</text>`;
  });
  return `<svg class="chart-svg" viewBox="0 0 ${W} ${h}" role="img">${g}</svg>`;
}
function lineChart({ labels, series, h = 230, active = -1, fmt = wonShort, w = 640 }) {
  const W = chartW(w), L = 46, R = 14, T = 14, B = 26, ch = h - T - B, n = labels.length;
  const top = niceMax(Math.max(1, ...series.flatMap(s => s.values)));
  const step = (W - L - R) / Math.max(1, n - 1);
  const X = i => L + step * i, Y = v => T + ch - ch * v / top;
  let g = '';
  for (let i = 0; i <= 4; i++) { const y = T + ch - ch * i / 4; g += `<line class="gl" x1="${L}" x2="${W - R}" y1="${y}" y2="${y}"/><text x="${L - 8}" y="${y + 4}" text-anchor="end">${fmt(top * i / 4)}</text>`; }
  if (active >= 0) g += `<line x1="${X(active)}" x2="${X(active)}" y1="${T}" y2="${T + ch}" stroke="var(--line-h)" stroke-dasharray="3 3"/>`;
  series.forEach(s => {
    const pts = s.values.map((v, i) => `${X(i)},${Y(v)}`).join(' ');
    if (s.area) g += `<polygon points="${X(0)},${T + ch} ${pts} ${X(n - 1)},${T + ch}" fill="${s.color}" opacity=".07"/>`;
    g += `<polyline class="line" points="${pts}" stroke="${s.color}"/>`;
    s.values.forEach((v, i) => { g += `<circle cx="${X(i)}" cy="${Y(v)}" r="${i === active ? 5 : 3.5}" fill="var(--card)" stroke="${s.color}" stroke-width="2"><title>${labels[i]} ${s.name}: ${won(v)}</title></circle>`; });
  });
  labels.forEach((lb, i) => { g += `<text x="${X(i)}" y="${h - 6}" text-anchor="middle" class="${i === active ? 'lbl-on' : ''}">${lb}</text>`; });
  return `<svg class="chart-svg" viewBox="0 0 ${W} ${h}" role="img">${g}</svg>`;
}
const legendHTML = items => `<div class="chart-legend">${items.map(([c, l]) => `<span><i style="background:${c}"></i>${l}</span>`).join('')}</div>`;
const C_REAL = 'var(--c-real)', C_VIRT = 'var(--c-virt)', C_SAVE = 'var(--blue)', C_INC = 'var(--green)';

/* ===================== MY MONEY · 금융 대시보드 ===================== */
function viewMoney() {
  const ym = UI.moneyMonth;
  const tabs = [['overview', '개요'], ['ledger', '가계부'], ['goal', '목표·예산']];
  const body = { overview: mOverview, ledger: mLedger, goal: mGoal }[UI.moneyTab] || mOverview;
  return `${pageHead('MY MONEY', '자산 관리', '실제 돈과 가상 소비를 나눠서 정확하게 봐요', monthNav('money', ym))}
  <nav class="utabs" role="tablist">${tabs.map(([k, l]) => `<button class="${UI.moneyTab === k ? 'on' : ''}" data-action="mtab" data-tab="${k}" role="tab">${l}</button>`).join('')}</nav>
  <div id="m-body">${body(ym)}</div>`;
}
function donut(entries, total, center) {
  const R = 56, C = 2 * Math.PI * R; let off = 0;
  const segs = entries.map(([k, v, color]) => { const len = v / total * C; const s = `<circle r="${R}" cx="74" cy="74" stroke="${color}" stroke-dasharray="${Math.max(0, len - 1.5)} ${C - len + 1.5}" stroke-dashoffset="${-off}"><title>${k}</title></circle>`; off += len; return s; }).join('');
  return `<div class="donut"><svg viewBox="0 0 148 148"><circle r="${R}" cx="74" cy="74" stroke="var(--fill)"/>${segs}</svg><div class="c"><b>${center[0]}</b>${center[1]}</div></div>`;
}
function mOverview(ym) {
  const ms = monthStats(ym);
  const rate = Math.round(S.settings.rate * 100);
  const used = pct(ms.expense, S.budget);
  const exp = inMonth(S.ledger, ym).filter(l => l.type === 'expense');
  const by = {}; exp.forEach(e => { by[e.cat] = (by[e.cat] || 0) + e.amount; });
  const entries = Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, v, catInfo('expense', k).color]);
  const months = Array.from({ length: 6 }, (_, i) => ymAdd(ym, i - 5));
  const md = months.map(monthStats);
  const top5 = exp.slice().sort((a, b) => b.amount - a.amount).slice(0, 5);
  return `<div class="stack">
  <div class="fin-kpis" id="m-kpis">
    <div><div class="stat-lbl">${ic('briefcase')} 실제 수입</div><div class="stat-mid plus">+${won(ms.income)}</div><div class="stat-sub">급여·부수입 등</div></div>
    <div><div class="stat-lbl">${ic('card')} 실제 지출</div><div class="stat-mid">−${won(ms.expense)}</div><div class="stat-sub">가계부 ${ms.expenseCount}건</div></div>
    <div><div class="stat-lbl">${ic('coins')} 남은 돈</div><div class="stat-mid">${won(ms.balance)}</div><div class="stat-sub">수입 − 실제 지출</div></div>
    <div class="k-save"><div class="stat-lbl">${ic('leaf')} 절약 금액 (추정)</div><div class="stat-mid">${won(ms.prevented)}</div><div class="stat-sub">지출 방지액</div></div>
  </div>

  <div class="card">
    <div class="card-h"><h3>돈의 성격을 나눠서 봐요</h3><span class="eyebrow">${fmtYM(ym)}</span></div>
    <div class="split3">
      <div class="sep-box mcard" id="m-real"><small><i style="background:${C_REAL}"></i>실제 지출</small><b>${won(ms.expense)}</b><p>실제로 통장에서 나간 돈</p></div>
      <div class="sep-box mcard" id="m-virtual"><small><i style="background:${C_VIRT}"></i>가상 소비</small><b>${won(ms.virtual)}</b><p>${ms.vcount}회 · 실제 결제 ₩0</p></div>
      <div class="sep-box mcard" id="m-prevent" style="border-color:var(--blue-m);background:var(--blue-xs)"><small><i style="background:${C_SAVE}"></i>추정 지출 방지액</small><b style="color:var(--blue)">${won(ms.prevented)}</b><p>가상 소비×${rate}% + 보류 성공 ${won(ms.holdSaved)}</p></div>
    </div>
  </div>

  <div class="g">
    <div class="lg-8 card" id="m-chart">
      <div class="card-h"><h3>월별 수입·지출</h3>${legendHTML([[C_INC, '실제 수입'], [C_REAL, '실제 지출'], [C_SAVE, '절약 금액']])}</div>
      ${colChart({ labels: months.map(m => Number(m.slice(5)) + '월'), active: 5, series: [{ name: '실제 수입', color: C_INC, values: md.map(s => s.income) }, { name: '실제 지출', color: C_REAL, values: md.map(s => s.expense) }, { name: '절약 금액', color: C_SAVE, values: md.map(s => s.prevented) }] })}
    </div>
    <div class="lg-4 stack">
      <div class="card"><div class="card-h"><h3>월 예산</h3><button class="link" data-action="mtab" data-tab="goal">변경</button></div>
        <div class="stat-mid" style="margin-top:0">${used}<small>% 사용</small></div>
        <div class="bar" style="margin-top:12px"><i class="${used > 90 ? 'warn' : 'dark'}" style="width:${Math.min(100, used)}%"></i></div>
        <div class="bar-meta"><span>${won(ms.expense)} / ${won(S.budget)}</span></div>
        <p class="note" style="margin-top:10px">${S.budget - ms.expense >= 0 ? `예산까지 <b>${won(S.budget - ms.expense)}</b> 남았어요.` : `예산을 <b>${won(ms.expense - S.budget)}</b> 초과했어요.`}</p>
      </div>
      <div class="card"><div class="card-h"><h3>현금 흐름</h3></div>
        <div class="flow-row"><span class="muted">실제 수입</span><b class="plus">+${won(ms.income)}</b></div>
        <div class="flow-row"><span class="muted">실제 지출</span><b>−${won(ms.expense)}</b></div>
        <div class="flow-row"><span>남은 돈</span><b>${won(ms.balance)}</b></div>
      </div>
    </div>

    <div class="lg-7 card" id="m-cats"><div class="card-h"><h3>카테고리별 지출</h3><span class="eyebrow">${entries.length}개 분류</span></div>
      ${entries.length ? `<div class="donut-wrap">${donut(entries, ms.expense, [wonShort(ms.expense), '실제 지출'])}
        <div class="legend">${entries.slice(0, 7).map(([k, v, c]) => `<div><i style="background:${c}"></i><span>${k}</span><em>${pct(v, ms.expense)}%</em><b>${won(v)}</b></div>`).join('')}</div></div>`
      : emptyBox('receipt', '이 달의 지출 기록이 없어요.')}
    </div>
    <div class="lg-5 card"><div class="card-h"><h3>큰 지출 TOP 5</h3><button class="link" data-action="mtab" data-tab="ledger">전체 ${ic('right')}</button></div>
      ${top5.length ? top5.map((e, i) => `<div class="flow-row"><span class="row"><span class="faint num" style="width:14px">${i + 1}</span><span class="pill">${ic(EXP_IC[e.cat] || 'box')}${esc(e.cat)}</span>${esc(e.memo || '')}</span><b>${won(e.amount)}</b></div>`).join('') : emptyBox('receipt', '기록이 없어요.')}
      <p class="note" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line2)">추정 지출 방지액 = 가상 소비 × 대체율 ${rate}% + 구매 보류 성공 금액. 대체율은 ‘목표·예산’에서 바꿀 수 있어요.</p>
    </div>
  </div></div>`;
}
function mLedger(ym) {
  const type = UI.ledgerType, cats = type === 'income' ? INC_CATS : EXP_CATS;
  const t = todayStr();
  const defDate = ym === t.slice(0, 7) ? t : `${ym}-01`;
  const f = UI.ledgerFilter;
  let rows = [];
  if (f === 'all' || f === 'real') rows = rows.concat(inMonth(S.ledger, ym).map(l => ({ kind: 'real', date: l.date, ts: l.ts || 0, l })));
  if (f === 'all' || f === 'virtual') rows = rows.concat(inMonth(S.vbuys, ym).map(v => ({ kind: 'virtual', date: v.date, ts: v.ts || 0, v })));
  if (f === 'all' || f === 'hold') rows = rows.concat(inMonth(S.holds, ym).map(h => ({ kind: 'hold', date: h.date, ts: h.ts || 0, h })));
  rows.sort((a, b) => b.date.localeCompare(a.date) || b.ts - a.ts);
  const groups = {}; rows.forEach(r => { (groups[r.date] = groups[r.date] || []).push(r); });
  const entry = r => {
    if (r.kind === 'real') { const l = r.l; return `<div class="entry"><span class="em">${ic(EXP_IC[l.cat] || 'box')}</span><div class="tx"><b>${esc(l.memo || l.cat)}</b><small>${l.type === 'income' ? '실제 수입' : '실제 지출'} · ${esc(l.cat)}</small></div><span class="amt ${l.type === 'income' ? 'plus' : ''}">${l.type === 'income' ? '+' : '−'}${won(l.amount)}</span><button class="del" data-action="entry-del" data-kind="real" data-id="${l.id}" aria-label="삭제">${ic('trash')}</button></div>`; }
    if (r.kind === 'virtual') { const v = r.v; return `<div class="entry virtual"><span class="em">${thumb(v.itemId, CAT_IC[v.cat], v.name)}</span><div class="tx"><b><span class="tag">가상</span>${esc(v.name)}${v.qty > 1 ? ` ×${v.qty}` : ''}</b><small>${catOf(v.cat).label} · ${v.real ? `실제 구매로 전환 (가계부 ${won(v.real.amount)})` : "실제 결제 ₩0"}</small></div><span class="amt">${won(v.price * v.qty)}<small>가상 소비</small></span><button class="del" data-action="entry-del" data-kind="virtual" data-id="${v.id}" aria-label="삭제">${ic('trash')}</button></div>`; }
    const h = r.h, st = { holding: '보류 중', resisted: '참았어요', bought: '구매함' }[h.status];
    return `<div class="entry hold"><span class="em">${thumb(h.img || h.itemId, 'pausec', h.name)}</span><div class="tx"><b><span class="tag blush">보류</span>${esc(h.name)}</b><small>${esc(h.reason)} · ${st}</small></div><span class="amt">${won(h.price)}<small>${st}</small></span><button class="del" data-action="entry-del" data-kind="hold" data-id="${h.id}" aria-label="삭제">${ic('trash')}</button></div>`;
  };
  const daySum = list => { const n = sum(list.filter(r => r.kind === 'real'), r => r.l.type === 'expense' ? r.l.amount : 0); return n ? `지출 ${won(n)}` : ''; };
  return `<div class="ledger-wrap">
    <div>
      <form class="card" data-form="ledger" id="m-form">
        <div class="card-h"><h3>새 기록</h3><span class="eyebrow">실제 돈만 기록해요</span></div>
        <div class="type-toggle"><button type="button" class="exp ${type === 'expense' ? 'on' : ''}" data-action="ledger-type" data-type="expense">지출</button><button type="button" class="inc ${type === 'income' ? 'on' : ''}" data-action="ledger-type" data-type="income">수입</button></div>
        <label class="field"><span>금액 (원)</span><input class="input amount-input" name="amount" type="number" inputmode="numeric" min="1" step="1" required placeholder="0" data-keep="lg-amt"></label>
        <div class="field"><span>카테고리</span><div class="chips wrap">${cats.map((c, i) => `<label class="rchip"><input type="radio" name="cat" value="${c.id}" ${i === 0 ? 'checked' : ''}><span>${ic(EXP_IC[c.id] || 'box')}${c.id}</span></label>`).join('')}</div></div>
        <div class="grid2"><label class="field"><span>날짜</span><input class="input" type="date" name="date" value="${defDate}" required></label>
        <label class="field"><span>메모</span><input class="input" name="memo" maxlength="30" placeholder="예: 점심" data-keep="lg-memo"></label></div>
        <button class="btn block ${type === 'income' ? 'primary' : ''}">${type === 'income' ? '수입' : '지출'} 기록하기</button>
      </form>
    </div>
    <div>
      <div class="chips" style="margin-bottom:12px">${[['all', '전체'], ['real', '실제 수입·지출'], ['virtual', '가상 소비'], ['hold', '구매 보류']].map(([k, l]) => `<button class="chip ${f === k ? 'on' : ''}" data-action="ledger-filter" data-f="${k}">${l}</button>`).join('')}</div>
      ${rows.length ? `<div class="tx-table">${Object.entries(groups).map(([d, list]) => `<div class="day-group"><small><span>${fmtShort(d)}</span><span>${daySum(list)}</span></small>${list.map(entry).join('')}</div>`).join('')}</div>` : `<div class="card flat">${emptyBox('receipt', `${fmtYM(ym)} 기록이 없어요.`)}</div>`}
    </div>
  </div>`;
}
function mGoal(ym) {
  const total = totalPrevented(), g = S.goal;
  const p = clamp(pct(total, g.target), 0, 100);
  const R = 76, C = 2 * Math.PI * R;
  const thisMonth = monthStats(todayStr().slice(0, 7)).prevented;
  const remain = Math.max(0, g.target - total);
  const months = thisMonth > 0 ? Math.ceil(remain / thisMonth) : null;
  return `<div class="g">
    <div class="lg-5 md-6 card goal-card" id="m-goal">
      <span class="pill blue">${ic('target')} 저축 목표</span>
      <div class="ring"><svg viewBox="0 0 180 180"><circle r="${R}" cx="90" cy="90" stroke="var(--fill)"/><circle r="${R}" cx="90" cy="90" stroke="var(--blue)" stroke-dasharray="${C * p / 100} ${C}"/></svg><div class="c"><b>${p}%</b><small>달성률</small></div></div>
      <h3>${esc(g.name)}</h3>
      <p class="muted" style="font-size:13px">누적 지출 방지액으로 목표에 다가가고 있어요</p>
      <div class="goal-stats"><div><small>모은 금액(추정)</small><b>${won(total)}</b></div><div><small>목표 금액</small><b>${won(g.target)}</b></div>
        <div><small>남은 금액</small><b>${won(remain)}</b></div><div><small>예상 달성</small><b>${remain === 0 ? '달성!' : months ? `약 ${months}개월 후` : '기록 필요'}</b></div></div>
    </div>
    <div class="lg-7 md-6 stack">
      <form class="card" data-form="goal"><h4>저축 목표 설정</h4>
        <div class="grid2"><label class="field"><span>목표 이름</span><input class="input" name="name" maxlength="30" value="${esc(g.name)}" required></label>
        <label class="field"><span>목표 금액 (원)</span><input class="input" name="target" type="number" inputmode="numeric" min="10000" step="1000" value="${g.target}" required></label></div>
        <button class="btn block">목표 저장</button>
      </form>
      <form class="card" data-form="budget"><h4>월 예산</h4>
        <div class="row"><input class="input grow" name="budget" type="number" inputmode="numeric" min="0" step="1000" value="${S.budget}" required aria-label="월 예산"><button class="btn" style="flex:none">저장</button></div>
      </form>
      <div class="card"><h4>가상 소비 대체율</h4>
        <p class="note" style="margin-bottom:12px">가상 구매가 없었다면 실제로 샀을 것 같은 비율이에요. 지출 방지액 계산에 쓰여요.</p>
        <div class="chips wrap">${[0.1, 0.3, 0.5, 1].map(r => `<button class="chip ${S.settings.rate === r ? 'on' : ''}" data-action="rate" data-v="${r}">${Math.round(r * 100)}%</button>`).join('')}</div>
      </div>
    </div>
  </div>`;
}

/* ===================== MY GROWTH · 분석 ===================== */
function insights(ym) {
  const out = [], ms = monthStats(ym), pv = monthStats(ymAdd(ym, -1));
  const exp = inMonth(S.ledger, ym).filter(l => l.type === 'expense');
  if (exp.length) {
    const by = {}; exp.forEach(e => { by[e.cat] = (by[e.cat] || 0) + e.amount; });
    const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
    out.push({ e: EXP_IC[top[0]] || 'box', t: `가장 많이 쓴 곳은 <b>${top[0]}</b>예요. 실제 지출의 ${pct(top[1], ms.expense)}%를 차지해요.` });
    if (exp.length >= 5) {
      const wd = Array(7).fill(0); exp.forEach(e => { wd[parseDate(e.date).getDay()] += e.amount; });
      const mi = wd.indexOf(Math.max(...wd));
      out.push({ e: 'calendar', t: `<b>${WD[mi]}요일</b>에 지출이 가장 많았어요. 이 날엔 가상 소비로 먼저 마음을 달래보세요.` });
    }
  }
  if (pv.expense > 0 && ms.expense > 0) {
    const ch = Math.round((ms.expense - pv.expense) / pv.expense * 100);
    out.push(ch <= 0 ? { e: 'trend-dn', t: `지난달보다 실제 지출이 <b>${Math.abs(ch)}% 줄었어요</b>. 잘하고 있어요.` } : { e: 'trend-up', t: `지난달보다 실제 지출이 <b>${ch}% 늘었어요</b>. 구매 보류 기능을 활용해 보세요.` });
  }
  const hs = inMonth(S.holds, ym);
  if (hs.length) {
    const by = {}; hs.forEach(h => { by[h.reason] = (by[h.reason] || 0) + 1; });
    const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
    out.push({ e: 'spark', t: `소비 욕구는 주로 <b>${top[0]}</b> 때문에 생겼어요 (${top[1]}회). 이유를 알아차리는 것이 절약의 시작이에요.` });
  }
  if (ms.resisted + ms.bought > 0) {
    const r = pct(ms.resisted, ms.resisted + ms.bought);
    out.push({ e: 'leaf', t: `구매 보류 성공률은 <b>${r}%</b>예요. ${r >= 60 ? '충동을 잘 다스리고 있어요.' : '24시간 숙려를 조금 더 지켜볼까요?'}` });
  }
  const vb = inMonth(S.vbuys, ym);
  if (vb.length >= 3) {
    const byMood = {}; vb.forEach(v => { const m = getDay(v.date).mood; if (m) byMood[m] = (byMood[m] || 0) + v.qty; });
    const top = Object.entries(byMood).sort((a, b) => b[1] - a[1])[0];
    if (top) { const m = moodById(top[0]); out.push({ e: moodIc(m.id), t: `기분이 <b>${m.label}</b>한 날 가상 소비가 가장 많았어요. 감정과 소비의 연결을 살펴보세요.` }); }
    const byCat = {}; vb.forEach(v => { byCat[v.cat] = (byCat[v.cat] || 0) + v.qty; });
    const tc = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
    out.push({ e: CAT_IC[tc[0]], t: `가상 소비는 <b>${catOf(tc[0]).label}</b>에서 가장 자주 했어요.` });
  }
  if (!out.length) out.push({ e: 'spark', t: '아직 분석할 기록이 부족해요. 가계부와 가상 소비를 기록하면 소비 습관을 분석해 드릴게요.' });
  return out;
}
function moodSpend(ym) {
  const end = ym + '-31', start = ymAdd(ym, -2) + '-01';
  return MOODS.map(m => {
    const days = Object.entries(S.days).filter(([k, v]) => v.mood === m.id && k >= start && k <= end).map(([k]) => k);
    const n = days.length || 0, set = new Set(days);
    const real = sum(S.ledger.filter(l => l.type === 'expense' && set.has(l.date) && l.cat !== '주거'), 'amount');
    const virt = vbuyAmount(S.vbuys.filter(v => set.has(v.date)));
    return { m, n, real: n ? real / n : 0, virt: n ? virt / n : 0 };
  });
}
function viewGrowth() {
  const ym = UI.growthMonth, ms = monthStats(ym), pv = monthStats(ymAdd(ym, -1));
  const goalP = clamp(pct(preventedUntil(ym), S.goal.target), 0, 100);
  const decided = ms.resisted + ms.bought;
  const months = Array.from({ length: 6 }, (_, i) => ymAdd(ym, i - 5));
  const labels = months.map(m => Number(m.slice(5)) + '월');
  const md = months.map(monthStats);
  const moodDays = Object.entries(S.days).filter(([k, v]) => k.startsWith(ym) && v.mood);
  const moodCount = MOODS.map(m => [m, moodDays.filter(([, v]) => v.mood === m.id).length]);
  const moodMax = Math.max(1, ...moodCount.map(x => x[1]));
  const vDiff = ms.vcount - pv.vcount;
  const pDiff = ms.prevented - pv.prevented;
  const diaryN = Object.values(S.days).filter(d => d.diary && d.diary.text).length;
  // 카테고리 분석
  const catOf = m => { const o = {}; inMonth(S.ledger, m).filter(l => l.type === 'expense').forEach(e => { o[e.cat] = (o[e.cat] || 0) + e.amount; }); return o; };
  const cc = catOf(ym), cp = catOf(ymAdd(ym, -1));
  const cats = Object.keys({ ...cc, ...cp }).sort((a, b) => (cc[b] || 0) - (cc[a] || 0)).slice(0, 6);
  const cmax = Math.max(1, ...cats.map(c => Math.max(cc[c] || 0, cp[c] || 0)));
  const ms3 = moodSpend(ym), msMax = Math.max(1, ...ms3.map(x => Math.max(x.real, x.virt)));
  const R = 50, C = 2 * Math.PI * R, sr = pct(ms.resisted, decided);
  const badges = [
    ['shop', '첫 가상 구매', '가상 구매 1회', S.vbuys.length >= 1],
    ['leaf', '보류 마스터', '보류 성공 5회', S.holds.filter(h => h.status === 'resisted').length >= 5],
    ['book', '기록하는 사람', '일기 7편', diaryN >= 7],
    ['palette', '감정 탐험가', '기분 기록 10일', Object.values(S.days).filter(d => d.mood).length >= 10],
    ['coins', '알뜰 살림꾼', '이번 달 예산 지키기', ms.expenseCount > 0 && ms.expense <= S.budget],
    ['globe', '세계 여행자', '가상 여행 3회', S.vbuys.filter(v => v.cat === 'travel').length >= 3]
  ];
  return `${pageHead('MY GROWTH', '소비 분석', '숫자로 보는 나의 소비 습관과 절약 성과', monthNav('growth', ym))}
  <div class="stack">
  <div class="kpis" id="g-kpis">
    <div class="kpi"><small>${ic('leaf')} 실제 지출 방지액</small><b class="num">${wonShort(ms.prevented)}<em>원</em></b><span class="${pDiff >= 0 ? 'up' : 'dn'}">지난달 대비 ${pDiff >= 0 ? '+' : '−'}${wonShort(Math.abs(pDiff))}원</span></div>
    <div class="kpi"><small>${ic('pausec')} 구매 보류 성공</small><b>${ms.resisted}<em>회</em></b><span>${decided ? `성공률 ${sr}%` : '결정한 보류 없음'}</span></div>
    <div class="kpi"><small>${ic('target')} 목표 달성률</small><b>${goalP}<em>%</em></b><span>${esc(S.goal.name)}</span></div>
    <div class="kpi"><small>${ic('shop')} 가상 소비 횟수</small><b>${ms.vcount}<em>회</em></b><span class="${vDiff >= 0 ? 'up' : 'dn'}">지난달 대비 ${vDiff >= 0 ? '+' : ''}${vDiff}회</span></div>
  </div>

  <div class="g">
    <div class="lg-8 card" id="g-chart">
      <div class="card-h"><h3>월별 소비 변화</h3>${legendHTML([[C_REAL, '실제 지출'], [C_VIRT, '가상 소비'], [C_SAVE, '지출 방지액']])}</div>
      ${lineChart({ labels, active: 5, series: [{ name: '실제 지출', color: C_REAL, values: md.map(s => s.expense), area: true }, { name: '가상 소비', color: 'var(--c-virt-l)', values: md.map(s => s.virtual) }, { name: '지출 방지액', color: C_SAVE, values: md.map(s => s.prevented) }] })}
      <p class="note" style="margin-top:8px">${fmtYM(ym)} · 실제 지출 <b>${won(ms.expense)}</b> · 가상 소비 <b>${won(ms.virtual)}</b> · 방지액 <b>${won(ms.prevented)}</b></p>
    </div>
    <div class="lg-4 card" id="g-hold">
      <div class="card-h"><h3>구매 보류 성과</h3><span class="eyebrow">${fmtYM(ym)}</span></div>
      <div class="rate-ring"><div class="ring"><svg viewBox="0 0 120 120"><circle r="${R}" cx="60" cy="60" stroke="var(--fill)"/><circle r="${R}" cx="60" cy="60" stroke="var(--blue)" stroke-dasharray="${C * sr / 100} ${C}"/></svg><div class="c"><b>${sr}%</b><small>성공률</small></div></div>
        <div><div class="flow-row" style="gap:16px"><span class="muted">참았어요</span><b>${ms.resisted}회</b></div><div class="flow-row" style="gap:16px"><span class="muted">구매함</span><b>${ms.bought}회</b></div><div class="flow-row" style="gap:16px"><span>지킨 금액</span><b class="num" style="font-size:15px">${wonShort(ms.holdSaved)}</b></div></div></div>
      <div style="margin-top:14px">${colChart({ labels, h: 130, w: 330, active: 5, fmt: v => Math.round(v) + '회', series: [{ name: '보류 성공', color: C_SAVE, values: md.map(s => s.resisted) }] })}</div>
    </div>

    <div class="lg-6 card" id="g-cats">
      <div class="card-h"><h3>카테고리 분석</h3>${legendHTML([[C_REAL, '이번 달'], ['var(--c-prev)', '지난달']])}</div>
      ${cats.length ? `<div class="hbars">${cats.map((c, i) => { const a = cc[c] || 0, b = cp[c] || 0, ch = b ? Math.round((a - b) / b * 100) : null; return `<div class="hb"><span class="l">${ic(EXP_IC[c] || 'box')}${c}</span><span class="t"><i class="cur" style="width:${a / cmax * 100}%;animation-delay:${i * 50}ms"></i><i class="prev" style="width:${b / cmax * 100}%;animation-delay:${i * 50}ms"></i></span><em>${wonShort(a)}<small>${ch === null ? '신규' : (ch > 0 ? '+' : '') + ch + '%'}</small></em></div>`; }).join('')}</div>` : emptyBox('receipt', '지출 기록이 없어요.')}
    </div>
    <div class="lg-6 card" id="g-goal">
      <div class="card-h"><h3>월별 목표 달성률</h3>${legendHTML([[C_SAVE, '저축 목표(누적)'], ['var(--c-prev)', '예산 사용률']])}</div>
      ${colChart({ labels, w: 520, active: 5, max: Math.max(100, ...months.map(m => pct(monthStats(m).expense, S.budget))), fmt: v => Math.round(v) + '%', series: [{ name: '저축 목표 달성률', color: C_SAVE, values: months.map(m => clamp(pct(preventedUntil(m), S.goal.target), 0, 100)) }, { name: '예산 사용률', color: 'var(--c-prev)', values: md.map(s => pct(s.expense, S.budget)) }] })}
    </div>

    <div class="lg-7 card" id="g-mood">
      <div class="card-h"><h3>기분과 소비 습관</h3>${legendHTML([[C_REAL, '하루 평균 실제 지출'], ['var(--c-virt-l)', '하루 평균 가상 소비']])}</div>
      <div class="mood-spend">${ms3.map((x, i) => `<div class="ms-col"><span class="v">${x.n ? wonShort(x.real) : '-'}</span><div class="bars"><i style="height:${x.real / msMax * 100}%;background:${C_REAL};animation-delay:${i * 60}ms"></i><i style="height:${x.virt / msMax * 100}%;background:var(--c-virt-l);animation-delay:${i * 60 + 30}ms"></i></div><span class="e">${ic(moodIc(x.m.id))}</span><small>${x.m.label} ${x.n}일</small></div>`).join('')}</div>
      <p class="note" style="margin-top:10px">최근 3개월, 기분을 기록한 날 기준 (월세 등 고정비 제외)</p>
    </div>
    <div class="lg-5 card" id="g-moods">
      <div class="card-h"><h3>이달의 기분</h3><span class="eyebrow">${moodDays.length}일 기록</span></div>
      <div class="mood-bars">${moodCount.map(([m, n], i) => `<div class="mb"><span class="e">${ic(moodIc(m.id))}</span><span class="l">${m.label}</span><span class="t"><i style="width:${n / moodMax * 100}%;animation-delay:${i * 50}ms"></i></span><em>${n}</em></div>`).join('')}</div>
      ${moodDays.length ? '' : '<p class="note" style="margin-top:10px">MY LIFE에서 기분을 기록해 보세요.</p>'}
    </div>

    <div class="lg-7 card" id="g-insights"><div class="card-h"><h3>소비 습관 분석</h3><span class="eyebrow">자동 분석</span></div>${insights(ym).map(x => `<div class="insight"><span class="ie">${ic(x.e)}</span><p>${x.t}</p></div>`).join('')}</div>
    <div class="lg-5 card"><div class="card-h"><h3>나의 배지</h3><span class="eyebrow">${badges.filter(b => b[3]).length} / ${badges.length}</span></div>
      <div class="badges">${badges.map(([e, t, d, on]) => `<div class="badge-i ${on ? '' : 'locked'}"><span class="be">${ic(e)}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div></div>
  </div></div>`;
}

/* ===================== 설정 / 공유 / 온보딩 ===================== */
function shareUrl() { return location.href.split('#')[0]; }
function settingsHTML() {
  const url = shareUrl(), local = location.protocol === 'file:';
  const qr = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=0&color=252A32&bgcolor=FFFFFF&data=${encodeURIComponent(url)}`;
  return `<h2>설정</h2><p class="sub">모든 기록은 이 브라우저에만 저장돼요. 회원가입이 필요 없어요.</p>
  <form class="set-group" data-form="name" style="padding:14px 16px"><label class="field" style="margin:0"><span>나의 이름 (선택)</span>
    <div class="row"><input class="input grow" name="name" maxlength="12" value="${esc(S.profile.name)}" placeholder="예: 지민"><button class="btn" style="flex:none">저장</button></div></label></form>
  <div class="set-group" style="padding:14px 16px" id="set-theme"><b style="font-size:14.5px">화면 테마</b>
    <p class="note" style="margin:4px 0 10px">처음에는 기기(운영체제) 설정을 따르고, 직접 고르면 그 선택을 기억해요.</p>
    <div class="theme-seg" role="radiogroup" aria-label="화면 테마">${[['system', '기기 설정', 'device'], ['light', '라이트', 'sun'], ['dark', '다크', 'moon']].map(([k, l, i]) => `<button class="${themePref() === k ? 'on' : ''}" role="radio" aria-checked="${themePref() === k}" data-action="theme-set" data-v="${k}">${ic(i)}${l}</button>`).join('')}</div>
  </div>
  <div class="set-group" style="padding:14px 16px"><b style="font-size:14.5px">친구에게 공유하기</b>
    ${local ? `<p class="note" style="margin-top:6px">지금은 내 컴퓨터의 파일로 열려 있어요. 웹에 올린 뒤 그 주소를 공유하면 친구도 회원가입 없이 체험할 수 있어요.</p>` :
    `<div class="qr-box"><img src="${qr}" alt="MY DAY 접속 QR코드" onerror="this.style.display='none'"><p>QR코드를 스캔하면 바로 MY DAY를 체험할 수 있어요. 친구의 기록은 친구의 브라우저에 따로 저장돼요.</p></div>`}
    <div class="url-box">${esc(url)}</div>
    <div class="grid2"><button class="btn sm soft" data-action="copy-link">${ic('link')} 링크 복사</button><button class="btn sm ghost" data-action="native-share">${ic('share')} 공유</button></div>
  </div>
  <div class="set-group">
    <button class="set-row" data-action="sample"><span class="si">${ic('spark')}</span><span class="tx">체험용 샘플 데이터 넣기<small>최근 6개월치 기록으로 모든 화면을 둘러봐요</small></span></button>
    <button class="set-row" data-action="export"><span class="si">${ic('download')}</span><span class="tx">데이터 내보내기<small>JSON 파일로 백업</small></span></button>
    <button class="set-row" data-action="import"><span class="si">${ic('upload')}</span><span class="tx">데이터 가져오기<small>백업한 JSON 파일 불러오기</small></span></button>
    <button class="set-row danger" data-action="reset"><span class="si">${ic('trash')}</span><span class="tx">데이터 초기화<small>이 브라우저의 MY DAY 기록을 모두 지워요</small></span></button>
  </div>
  <input type="file" id="import-file" accept="application/json,.json" hidden>
  <p class="privacy">MY DAY 시연판 · 서버·로그인·결제 없음<br>저장 위치: 이 브라우저의 localStorage</p>`;
}
function onboardingHTML() {
  return `<div class="onb-hero"><div class="logo"><span class="dot"></span>MY DAY</div>
    <h2>하루 기록부터 현명한 소비까지</h2><p>나의 하루를 더 풍요롭게, 나의 소비는 더 현명하게.</p></div>
  <div class="onb-points">
    <div><span>${ic('calendar')}</span>기분·일정·일기로 하루를 기록해요</div>
    <div><span>${ic('shop')}</span>실제 결제 없이 먹고, 사고, 여행해요</div>
    <div><span>${ic('leaf')}</span>참은 소비가 ‘지출 방지액’으로 쌓여요</div>
    <div><span>${ic('lock')}</span>회원가입 없이, 기록은 내 브라우저에만</div>
  </div>
  <form data-form="onboard">
    <label class="field"><span>어떻게 불러드릴까요? (선택)</span><input class="input" name="name" maxlength="12" placeholder="이름 또는 닉네임"></label>
    <div class="grid2"><button type="submit" name="mode" value="empty" class="btn ghost">빈 상태로 시작</button><button type="submit" name="mode" value="sample" class="btn primary">샘플로 둘러보기</button></div>
  </form>`;
}

/* ---------- 체험용 샘플 데이터 ---------- */
function buildSample(name) {
  const rnd = mulberry32(20261213), pick = a => a[Math.floor(rnd() * a.length)];
  const rint = (a, b) => Math.round((a + rnd() * (b - a)) / 100) * 100;
  const st = defaultState();
  st.profile = { name: name || '', onboarded: true };
  const t = todayStr();
  const wTotal = sum(SAMPLE_EXPENSES, 'w');
  const pickExp = () => { let r = rnd() * wTotal; for (const e of SAMPLE_EXPENSES) { r -= e.w; if (r <= 0) return e; } return SAMPLE_EXPENSES[0]; };
  let n = 0; const id = () => 's' + (n++).toString(36) + Math.floor(rnd() * 1e6).toString(36);
  const vItems = ITEMS.filter(i => i.cat !== 'travel' && !i.retired && !i.custom);
  const photos = { '퇴근길 노을': 's3', '작은 성공': 's5', '창가 자리에서': 'c1', '조금 지친 날': 'f2' };
  let dIdx = 0;
  for (let i = 185; i >= 0; i--) {
    const ds = addDays(t, -i), d = parseDate(ds), ts = d.getTime() + 12 * 3600000;
    if (d.getDate() === 10) st.ledger.push({ id: id(), date: ds, ts, type: 'income', cat: '급여', amount: 2800000, memo: '월급' });
    if (d.getDate() === 12 && rnd() < .7) st.ledger.push({ id: id(), date: ds, ts, type: 'income', cat: '부수입', amount: rint(100000, 300000), memo: '디자인 외주' });
    if (d.getDate() === 1) st.ledger.push({ id: id(), date: ds, ts, type: 'expense', cat: '주거', amount: 550000, memo: '월세' });
    if (d.getDate() === 15) st.ledger.push({ id: id(), date: ds, ts, type: 'expense', cat: '생활', amount: 65000, memo: '통신비' });
    const k = Math.floor(rnd() * 3.2);
    for (let j = 0; j < k; j++) { const e = pickExp(); st.ledger.push({ id: id(), date: ds, ts: ts + j, type: 'expense', cat: e.cat, amount: rint(e.min, e.max), memo: pick(e.memo) }); }
    if (rnd() < .78) (st.days[ds] = st.days[ds] || {}).mood = pick(MOODS).id;
    if (rnd() < .36) {
      const it = rnd() < .07 ? pick(ITEMS.filter(x => x.cat === 'travel')) : pick(vItems);
      st.vbuys.push({ id: id(), orderId: 'MD' + Math.floor(rnd() * 1e8), date: ds, ts, itemId: it.id, name: it.name, emoji: it.emoji, cat: it.cat, price: it.price, qty: it.cat === 'cafe' && rnd() < .3 ? 2 : 1 });
    }
    if (rnd() < .2 && i > 0) {
      const dy = SAMPLE_DIARIES[dIdx % SAMPLE_DIARIES.length];
      const diary = { ...dy, savedAt: ts + 9 * 3600000 };
      if (photos[dy.title]) diary.photo = 'asset:' + photos[dy.title];
      dIdx++;
      (st.days[ds] = st.days[ds] || {}).diary = diary;
    }
  }
  const holdItems = [['노이즈캔슬링 헤드폰', 359000, '🎧', 's5'], ['캐시미어 코트', 279000, '🧥', 's3'], ['스마트워치', 349000, '⌚', 's4'], ['향초 세트', 68000, '🕯️', 's6'], ['러닝화', 139000, '👟', 's2'], ['필름 카메라', 129000, '📷', 's8'], ['립 컬렉션', 42000, '💄', 's7'], ['레더 토트백', 189000, '👜', 's1'], ['선글라스', 210000, '🕶️', ''], ['가죽 지갑', 98000, '👛', ''], ['블루투스 스피커', 159000, '🔊', ''], ['니트 가디건', 69000, '🧶', '']];
  holdItems.forEach(([nm, price, emoji, img], i) => {
    const ago = Math.floor(3 + (i - 2) * 8 + rnd() * 3), ds = addDays(t, -ago);
    const status = i < 2 ? 'holding' : (rnd() < .78 ? 'resisted' : 'bought');
    const hTs = i < 2 ? Date.now() - (i === 0 ? 3 : 27) * 3600000 : parseDate(ds).getTime() + 15 * 3600000;
    st.holds.push({ id: id(), date: i < 2 ? (i === 0 ? t : addDays(t, -1)) : ds, ts: hTs, name: nm, price, emoji, img, reason: pick(HOLD_REASONS), desire: 1 + Math.floor(rnd() * 5), memo: '', status, decidedDate: status === 'holding' ? null : addDays(ds, 1 + Math.floor(rnd() * 2)) });
  });
  st.holds.forEach(h => { if (h.decidedDate && h.decidedDate > t) h.decidedDate = t; });
  const td = st.days[t] = st.days[t] || {};
  td.mood = 'calm';
  td.outfit = { style: '미니멀', outer: '네이비 울 코트', top: '그레이 니트', bottom: '차콜 슬랙스', shoes: '화이트 스니커즈', memo: '머플러로 보온', savedAt: Date.now() };
  td.music = { id: 'm1' };
  [['09:30', '주간 회의 준비', true], ['12:30', '친구와 점심 약속', true], ['19:00', '필라테스', false], ['', '가계부 정리하기', false]].forEach(([time, text, done]) => st.todos.push({ id: id(), date: t, text, time, done }));
  st.wishlist = ['s3', 't2', 'c5'];
  st.budget = 1500000;
  st.goal = { name: '유럽 여행 자금', target: 8000000 };
  return st;
}
