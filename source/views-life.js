/* ===================== HOME · 통합 대시보드 ===================== */
function weekSpend(t) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6));
  const vals = days.map(d => sum(S.ledger.filter(l => l.type === 'expense' && l.date === d), 'amount'));
  return { days, vals, total: sum(vals, v => v) };
}
function viewHome() {
  const t = todayStr(), d = getDay(t), w = weatherFor(t), ym = t.slice(0, 7), ms = monthStats(ym);
  const todos = S.todos.filter(x => x.date === t).sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
  const done = todos.filter(x => x.done).length;
  const name = S.profile.name ? `${esc(S.profile.name)}님` : '';
  const holding = S.holds.filter(h => h.status === 'holding').length;
  const resistedAll = S.holds.filter(h => h.status === 'resisted').length;
  const decidedAll = S.holds.filter(h => h.status !== 'holding').length;
  const seen = new Set(), recent = S.vbuys.slice().reverse().filter(v => !seen.has(v.itemId) && seen.add(v.itemId)).slice(0, 6);
  const quote = QUOTES[hashStr(t) % QUOTES.length];
  const hasDiary = d.diary && (d.diary.text || d.diary.title);
  const total = totalPrevented(), goalP = clamp(pct(total, S.goal.target), 0, 100);
  const used = pct(ms.expense, S.budget);
  const pv = monthStats(ymAdd(ym, -1));
  const diff = pv.prevented > 0 ? Math.round((ms.prevented - pv.prevented) / pv.prevented * 100) : null;
  const ws = weekSpend(t), wmax = Math.max(1, ...ws.vals);
  const left = todos.length - done;
  const subline = todos.length ? (left ? `오늘 할 일 ${left}개가 남았어요.` : '오늘 할 일을 모두 마쳤어요.') : hasDiary ? '오늘의 일기를 남겼어요.' : '오늘 하루를 가볍게 기록해 보세요.';
  return `
  <section class="home-head" id="home-hero">
    <div>
      <h1 class="hero-h">${greeting()}${name ? `, ${name}` : ''}</h1>
      <p class="hero-sub">${subline}</p>
    </div>
    <div class="wx-chip">${ic(w.icon)}<div><b>${w.temp}°</b><small>${w.label} · 최고 ${w.hi}° 최저 ${w.lo}°</small></div></div>
  </section>

  <div class="g">
    <div class="lg-5 md-6 card kpi-hero" id="home-saved">
      <div>
        <div class="stat-lbl" style="justify-content:space-between"><span>이번 달 지출 방지액</span>${diff !== null ? `<span class="pill">${ic(diff >= 0 ? 'trend-up' : 'trend-dn')} 지난달 대비 ${diff >= 0 ? '+' : ''}${diff}%</span>` : ''}</div>
        <div class="stat-big">${won(ms.prevented)}</div>
        <div class="stat-sub" style="color:rgba(255,255,255,.6)">가상 소비와 구매 보류로 지킨 금액(추정)</div>
      </div>
      <div>
        <div class="bar"><i style="width:${goalP}%"></i></div>
        <div class="bar-meta"><span>저축 목표 · ${esc(S.goal.name)}</span><b>${goalP}%</b></div>
      </div>
      <div class="hero-spark" title="최근 6개월 지출 방지액">${(() => { const ms6 = Array.from({ length: 6 }, (_, i) => ymAdd(ym, i - 5)); const v = ms6.map(m => monthStats(m).prevented), mx = Math.max(1, ...v); return ms6.map((m, i) => `<div class="${i === 5 ? 'on' : ''}"><i style="height:${Math.max(4, v[i] / mx * 100)}%"></i><small>${Number(m.slice(5))}월</small></div>`).join(''); })()}</div>
      <div class="kpi-split">
        <div><small>가상 소비</small><b>${ms.vcount}회</b></div>
        <div><small>보류 성공</small><b>${ms.resisted}회</b></div>
        <div><small>누적 방지액</small><b>${wonShort(total)}</b></div>
      </div>
    </div>

    <div class="lg-7 md-6 stack">
      <div class="mini-kpis">
        <button class="card" data-action="go" data-route="virtual" data-vtab="hold" id="home-hold">
          <div class="stat-lbl">${ic('pausec')} 구매 보류</div>
          <div class="stat-big">${holding}<small>건 보류 중</small></div>
          <div class="stat-sub">누적 성공 ${resistedAll}회${decidedAll ? ` · <span style="white-space:nowrap">성공률 ${pct(resistedAll, decidedAll)}%</span>` : ''}</div>
        </button>
        <a class="card" href="#money" id="home-spend">
          <div class="stat-lbl">${ic('card')} 이번 달 실제 지출</div>
          <div class="stat-mid">${won(ms.expense)}</div>
          <div class="stat-sub">예산 ${won(S.budget)}의 ${used}%</div>
          <div class="bar"><i class="${used > 90 ? 'warn' : 'dark'}" style="width:${Math.min(100, used)}%"></i></div>
        </a>
      </div>
      <div class="card" id="home-week">
        <div class="card-h"><h3>최근 7일 실제 지출</h3><span class="eyebrow num">${won(ws.total)}</span></div>
        <div class="spark">${ws.days.map((x, i) => `<div class="${x === t ? 'on' : ''}" title="${fmtShort(x)} ${won(ws.vals[i])}"><i style="height:${ws.vals[i] / wmax * 100}%;animation-delay:${i * 50}ms"></i><small>${WD[parseDate(x).getDay()]}</small></div>`).join('')}</div>
      </div>
    </div>

    <div class="lg-7 card" id="home-today">
      <div class="card-h"><h3>오늘 일정</h3><span class="row"><span class="eyebrow">${done} / ${todos.length} 완료</span><a class="link" href="#life">관리 ${ic('right')}</a></span></div>
      ${todos.length ? `<div class="tl">${todos.map(x => `<div class="tl-item ${x.done ? 'done' : ''}"><span class="t">${x.time || '종일'}</span><button class="dot" data-action="todo-toggle" data-id="${x.id}" aria-label="완료 표시">${ic('check')}</button><span class="x">${esc(x.text)}</span><span></span></div>`).join('')}</div>`
      : emptyBox('calendar', '오늘 등록된 일정이 없어요.<br><a class="link" href="#life">MY LIFE에서 일정 추가하기</a>')}
      <div class="sec-h" style="margin:22px 0 12px"><h3>오늘의 기분</h3><span class="eyebrow">${d.mood ? moodById(d.mood).label + ' 선택됨' : '하나를 골라주세요'}</span></div>
      ${moodPicker(t)}
    </div>

    <div class="lg-5 stack">
      <div class="card" id="home-quick">
        <div class="card-h"><h3>바로 가기</h3></div>
        <div class="quick">
          <button data-action="go" data-route="virtual" data-vtab="shop" data-vcat="cafe"><span class="qi">${ic('cafe')}</span>가상 커피</button>
          <button data-action="go" data-route="virtual" data-vtab="shop" data-vcat="food"><span class="qi">${ic('food')}</span>가상 주문</button>
          <button data-action="hold-new"><span class="qi">${ic('pausec')}</span>구매 보류</button>
          <button data-action="go" data-route="money" data-mtab="ledger"><span class="qi">${ic('pen')}</span>지출 기록</button>
        </div>
      </div>
      <div class="card quote" id="home-quote">
        <span class="q-k">Daily Note · ${fmtShort(t)}</span>
        <p>${quote}</p>
        <small>${hasDiary ? `오늘의 일기 · ${esc(d.diary.title || '제목 없음')}` : '<a class="link" href="#life">오늘의 일기 쓰기</a>'}</small>
      </div>
    </div>

    <div class="lg-12 card" id="home-recent">
      <div class="card-h"><h3>최근 가상 구매</h3>${recent.length ? `<button class="link" data-action="go" data-route="virtual" data-vtab="owned">소유함 보기 ${ic('right')}</button>` : ''}</div>
      ${recent.length ? `<div class="hscroll">${recent.map(v => `<button class="rp" data-action="item-open" data-id="${v.itemId}"><div class="ph">${thumb(v.itemId, CAT_IC[v.cat], v.name)}</div><b>${esc(v.name)}${v.qty > 1 ? ` ×${v.qty}` : ''}</b><span><strong>${won(v.price * v.qty)}</strong><span class="tag gray">가상</span></span></button>`).join('')}</div>`
      : `${emptyBox('shop', '아직 가상 구매가 없어요. 실제 돈을 쓰지 않고 마음껏 골라보세요.')}<div style="text-align:center"><button class="btn sm ghost" data-action="go" data-route="virtual" data-vtab="shop">상품 둘러보기</button></div>`}
    </div>
  </div>`;
}

/* ===================== MY LIFE · 디지털 다이어리 ===================== */
function weekStrip(ds) { return calendarHTML(ds); } // 이전 이름 호환
function calendarHTML(ds) {
  const base = parseDate(ds), y = base.getFullYear(), m = base.getMonth(), t = todayStr();
  const first = new Date(y, m, 1), start = addDays(fmtDate(first), -first.getDay());
  const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const rows = cells[35].slice(0, 7) === `${y}-${pad(m + 1)}` ? 42 : 35;
  return `<div class="card" id="life-week">
    <div class="cal-head"><b>${y}년 ${m + 1}월</b><div class="row">
      <button data-action="life-month" data-dir="-1" aria-label="이전 달">${ic('left')}</button>
      <button data-action="life-month" data-dir="1" aria-label="다음 달">${ic('right')}</button></div></div>
    <div class="cal">${WD.map(x => `<span class="wd-h">${x}</span>`).join('')}
    ${cells.slice(0, rows).map(x => {
      const dd = getDay(x), rec = dd.mood || (dd.diary && (dd.diary.text || dd.diary.title)), td = S.todos.some(o => o.date === x);
      return `<button class="${x === ds ? 'on' : ''} ${x === t ? 'today' : ''} ${x.slice(5, 7) !== pad(m + 1) ? 'out' : ''}" data-action="life-date" data-date="${x}" aria-label="${fmtLong(x)}">${parseDate(x).getDate()}<span class="dots">${rec ? '<i></i>' : ''}${td ? '<i class="d"></i>' : ''}</span></button>`;
    }).join('')}</div>
    <div class="cal-legend"><span><i></i>기분·일기</span><span><i class="d"></i>일정</span>${ds !== t ? `<button class="link" style="margin-left:auto" data-action="life-date" data-date="${t}">오늘로</button>` : ''}</div>
  </div>`;
}

function viewLife() {
  const ds = UI.lifeDate, d = getDay(ds), w = weatherFor(ds), t = todayStr();
  const o = d.outfit || {};
  const todos = S.todos.filter(x => x.date === ds).sort((a, b) => (a.done - b.done) || (a.time || '99').localeCompare(b.time || '99'));
  const doneN = todos.filter(x => x.done).length;
  const diary = d.diary || {};
  const mood = moodById(d.mood);
  const diaries = Object.entries(S.days).filter(([k, v]) => v.diary && (v.diary.text || v.diary.title) && k !== ds).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 5);
  const photo = photoSrc(diary.photo);
  const lbl = (icon, text, extra = '') => `<div class="card-h"><div class="sec-label"><span class="n">${ic(icon)}</span>${text}</div>${extra}</div>`;

  return `${pageHead('MY LIFE', '나의 하루 기록', '기분, 옷차림, 일정, 일기를 날짜별로 남겨요')}
  <div class="g">
    <aside class="lg-4 md-5 stack">
      ${calendarHTML(ds)}
      <div class="card weather" id="life-weather">
        <div class="w-main"><span class="w-icon">${ic(w.icon)}</span><div><b class="w-temp">${w.temp}°</b><span>${w.label} · 최고 ${w.hi}° / 최저 ${w.lo}° · 습도 ${w.hum}%</span></div></div>
        <div class="w-reco"><small>${ic('shirt')} 옷차림 추천</small><p>${outfitReco(w.temp)}</p></div>
        <span class="demo-tag" style="margin-top:0">${ic('lock')} 서울 · 시연용 날씨 데이터</span>
      </div>
      <div class="card" id="life-mood">
        ${lbl('m-happy', '기분', mood ? `<span class="pill blue">${mood.label}</span>` : '')}
        ${moodPicker(ds)}
      </div>
    </aside>

    <div class="lg-8 md-7 stack">
      <div class="day-head"><h2>${fmtLong(ds)}${ds === t ? ' <span class="pill blue" style="vertical-align:4px">오늘</span>' : ''}</h2>
        <div class="row"><span class="pill">${ic('calendar')} 일정 ${doneN}/${todos.length}</span><span class="pill">${ic('book')} ${diary.savedAt ? '일기 작성됨' : '일기 없음'}</span></div></div>

      <form class="card diary" data-form="diary" id="life-diary">
        <div class="diary-top"><span>${ic('book')} DIARY · ${fmtShort(ds)}</span><span>${mood ? ic(moodIc(mood.id)) + mood.label : ''} ${ic(w.icon)} ${w.temp}°</span></div>
        <div class="diary-body">
          <input class="input bare title" name="title" placeholder="오늘의 제목" maxlength="40" value="${esc(diary.title || '')}" data-keep="dy-t">
          <textarea class="input bare" name="text" placeholder="오늘 하루는 어땠나요? 고마웠던 일, 참았던 소비, 작은 행복을 적어보세요." data-keep="dy-x">${esc(diary.text || '')}</textarea>
        </div>
        ${photo ? `<div class="diary-photo"><img src="${photo}" alt="일기 사진"><button type="button" class="del" data-action="diary-photo-del" aria-label="사진 삭제">${ic('close')}</button></div>` : ''}
        <div class="diary-foot">
          <div class="row"><label class="photo-btn">${ic('image')} ${photo ? '사진 바꾸기' : '사진 추가'}<input type="file" accept="image/*" id="diary-photo" hidden></label>
          <span>${diary.savedAt ? `저장 ${new Date(diary.savedAt).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}` : '아직 저장되지 않았어요'}</span></div>
          <div class="row">${diary.savedAt ? `<button type="button" class="btn sm ghost" data-action="diary-del">삭제</button>` : ''}<button class="btn sm primary">저장하기</button></div>
        </div>
      </form>

      <div class="g" style="gap:inherit">
        <div class="lg-6 card" id="life-todo">
          ${lbl('calendar', '일정 · 할 일', todos.length ? `<span class="eyebrow">${doneN} / ${todos.length} 완료</span>` : '')}
          <form data-form="todo" class="todo-form">
            <input class="input grow" name="text" placeholder="할 일 또는 일정" maxlength="60" required data-keep="todo-t">
            <input class="input time" type="time" name="time" aria-label="시간">
            <button class="btn" style="width:46px;padding:0;flex:none" aria-label="추가">${ic('plus')}</button>
          </form>
          ${todos.length ? `<div class="progress-line"><i style="width:${pct(doneN, todos.length)}%"></i></div>
          <ul class="todos">${todos.map(x => `<li class="todo ${x.done ? 'done' : ''}">
            <button class="check" data-action="todo-toggle" data-id="${x.id}" aria-label="완료 표시">${ic('check')}</button>
            <div class="tt">${x.time ? `<small>${x.time}</small>` : ''}<span>${esc(x.text)}</span></div>
            <button class="del" data-action="todo-del" data-id="${x.id}" aria-label="삭제">${ic('trash')}</button></li>`).join('')}</ul>`
          : emptyBox('calendar', '이 날의 일정이 비어 있어요.')}
        </div>

        <div class="lg-6 card" id="life-outfit">
          ${lbl('shirt', '옷차림', o.style ? `<span class="pill">${esc(o.style)}</span>` : '')}
          <div class="chips wrap">${STYLES.map(s => `<button class="chip ${o.style === s ? 'on' : ''}" data-action="outfit-style" data-v="${s}">${s}</button>`).join('')}</div>
          <form data-form="outfit">
            <div class="outfit-grid">
              ${[['outer', '아우터', '예: 네이비 코트'], ['top', '상의', '예: 그레이 니트'], ['bottom', '하의', '예: 데님'], ['shoes', '신발', '예: 스니커즈']].map(([k, l, p]) =>
                `<label class="field"><span>${l}</span><input class="input" name="${k}" value="${esc(o[k] || '')}" placeholder="${p}" maxlength="30" data-keep="of-${k}"></label>`).join('')}
            </div>
            <label class="field"><span>메모</span><input class="input" name="memo" value="${esc(o.memo || '')}" placeholder="예: 오늘 칭찬받은 코디" maxlength="60" data-keep="of-memo"></label>
            <button class="btn block">옷차림 저장</button>
            ${o.savedAt ? `<p class="saved-note">저장됨 · ${new Date(o.savedAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}</p>` : ''}
          </form>
        </div>
      </div>

      ${musicCardHTML(ds)}

      ${diaries.length ? `<div class="card" id="life-archive">
        ${lbl('book', '지난 기록', '<span class="eyebrow">타임라인</span>')}
        <div class="archive">${diaries.map(([k, v]) => { const pd = parseDate(k), ph = photoSrc(v.diary.photo); return `<button class="arch" data-action="life-date" data-date="${k}">
          <div class="ad"><b>${pd.getDate()}</b><small>${pd.getMonth() + 1}월 ${WD[pd.getDay()]}</small></div>
          <div class="at"><b>${v.mood ? ic(moodIc(v.mood)) : ''}${esc(v.diary.title || '제목 없음')}</b><p>${esc(v.diary.text || '')}</p></div>
          ${ph ? `<div class="athumb"><img src="${ph}" alt=""></div>` : '<span></span>'}</button>`; }).join('')}</div>
      </div>` : ''}
    </div>
  </div>`;
}
