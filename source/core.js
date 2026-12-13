/* ===================== 공통 유틸 ===================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const pad = n => String(n).padStart(2, '0');
const fmtDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const todayStr = () => fmtDate(new Date());
const addDays = (ds, n) => { const d = parseDate(ds); d.setDate(d.getDate() + n); return fmtDate(d); };
const ymAdd = (ym, n) => { const [y, m] = ym.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const won = n => { const v = Math.round(n || 0); return (v < 0 ? '−₩' : '₩') + Math.abs(v).toLocaleString('ko-KR'); };
const wonShort = n => { n = Math.round(n || 0); if (Math.abs(n) >= 100000000) return (n / 100000000).toFixed(1).replace(/\.0$/, '') + '억'; if (Math.abs(n) >= 10000) return Math.round(n / 1000) / 10 + '만'; return n.toLocaleString('ko-KR'); };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sum = (arr, f) => arr.reduce((a, b) => a + (typeof f === 'function' ? f(b) : (b[f] || 0)), 0);
const pct = (a, b) => b > 0 ? Math.round(a / b * 100) : 0;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const WD = ['일', '월', '화', '수', '목', '금', '토'];
const fmtLong = ds => { const d = parseDate(ds); return `${d.getMonth() + 1}월 ${d.getDate()}일 ${WD[d.getDay()]}요일`; };
const fmtShort = ds => { const d = parseDate(ds); return `${d.getMonth() + 1}.${d.getDate()} (${WD[d.getDay()]})`; };
const fmtYM = ym => { const [y, m] = ym.split('-'); return `${y}년 ${Number(m)}월`; };
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const itemById = id => ITEMS.find(i => i.id === id);
const moodById = id => MOODS.find(m => m.id === id);
const catInfo = (type, id) => (type === 'income' ? INC_CATS : EXP_CATS).find(c => c.id === id) || { id, emoji: '📦', color: '#BDB6AA' };

const ICONS = {
  home: '<path d="M3.5 10.5 12 3.8l8.5 6.7V19a1.5 1.5 0 0 1-1.5 1.5h-4.2v-5.8H9.2v5.8H5A1.5 1.5 0 0 1 3.5 19z"/>',
  life: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  bag: '<path d="M5.5 8h13l-1 12.5h-11z"/><path d="M9 8V6.8a3 3 0 0 1 6 0V8"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="2.5"/><path d="M3 10h18"/><circle cx="16.5" cy="15" r="1"/><path d="M6 6l9-3 1.5 3"/>',
  growth: '<path d="M3.5 20.5h17"/><path d="M6.5 16.5v-3M11 16.5v-6M15.5 16.5V12M20 16.5V8"/><path d="m5 10 4.5-4 4 3 6-5"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>',
  heart: '<path d="M12 20.2s-7.2-4.4-9.3-9.1A5 5 0 0 1 12 6.3a5 5 0 0 1 9.3 4.8c-2.1 4.7-9.3 9.1-9.3 9.1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  left: '<path d="m14.5 6-6 6 6 6"/>',
  right: '<path d="m9.5 6 6 6-6 6"/>',
  trash: '<path d="M4.5 7h15M10 11v6M14 11v6M6 7l1 12.5A1.5 1.5 0 0 0 8.5 21h7a1.5 1.5 0 0 0 1.5-1.5L18 7M9 7V4.5h6V7"/>',
  play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
  pause: '<rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
  share: '<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
  pausec: '<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  'cloud-sun': '<path d="M8 6.2A4 4 0 0 1 15.4 8M4 4.5l1 1M8.5 2.5v1.3M2.6 9H4"/><path d="M8 20h9a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7 13.2 3.4 3.4 0 0 0 8 20z"/>',
  cloud: '<path d="M7 19h10a4.5 4.5 0 0 0 .7-8.95A6 6 0 0 0 6.1 11.2 3.9 3.9 0 0 0 7 19z"/>',
  rain: '<path d="M7 15h10a4.5 4.5 0 0 0 .7-8.95A6 6 0 0 0 6.1 7.2 3.9 3.9 0 0 0 7 15z"/><path d="M8 18l-1 2.5M12 18l-1 2.5M16 18l-1 2.5"/>',
  snow: '<path d="M7 14h10a4.5 4.5 0 0 0 .7-8.95A6 6 0 0 0 6.1 6.2 3.9 3.9 0 0 0 7 14z"/><path d="M8 18h.01M12 20h.01M16 18h.01M10 21.5h.01M14 21.5h.01"/>',
  'm-happy': '<circle cx="12" cy="12" r="9"/><path d="M8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
  'm-calm': '<circle cx="12" cy="12" r="9"/><path d="M9 15h6M8 10c.7-.6 1.3-.6 2 0M14 10c.7-.6 1.3-.6 2 0"/>',
  'm-excited': '<circle cx="12" cy="12" r="9"/><path d="M8 13.5h8a4 4 0 0 1-8 0zM8.5 8.5l1.5 1.5M10 8.5 8.5 10M14 8.5l1.5 1.5M15.5 8.5 14 10"/>',
  'm-tired': '<circle cx="12" cy="12" r="9"/><path d="M10 15.5h4M8 10h2.5M13.5 10H16"/>',
  'm-sad': '<circle cx="12" cy="12" r="9"/><path d="M8.5 16a4 4 0 0 1 7 0M9 9.5h.01M15 9.5h.01"/>',
  'm-angry': '<circle cx="12" cy="12" r="9"/><path d="M9 15.5h6M8 8.5l2.5 1.2M16 8.5l-2.5 1.2"/>',
  food: '<path d="M4 3v7a2.5 2.5 0 0 0 5 0V3M6.5 3v18M17 21V3c-2.2 0-3.5 2.5-3.5 6.5S15 14 17 14"/>',
  cafe: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10.5h1.5a2.5 2.5 0 0 1 0 5H17M8 3.5v2.5M12 3.5v2.5"/>',
  shop: '<path d="M5.5 8h13l-1 12.5h-11z"/><path d="M9 8V6.8a3 3 0 0 1 6 0V8"/>',
  travel: '<path d="M10.5 13.5 3 11l1.5-1.5 7.5 1 4-4.5a2 2 0 0 1 3 3L14.5 13l1 7.5L14 22l-2.5-7.5L8 18v2.5L6.5 22l-1-3.5L2 17.5 3.5 16H6z"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pen: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  cart: '<circle cx="9" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/><path d="M2.5 3.5h2.3l2.4 11.5h11l2-8H6"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  chef: '<path d="M7 14v5.5h10V14M7 14a4 4 0 0 1-1-7.8 4.5 4.5 0 0 1 8.5-1.7A4 4 0 1 1 17 14z"/><path d="M7 17h10"/>',
  bike: '<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M6 17l4-7h5l3 7M10 10 8.5 6H6M15 10l-1.5-4H16"/>',
  house: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  'check-c': '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/>',
  'trend-up': '<path d="m3.5 16.5 6-6 4 4 7-7.5"/><path d="M15 7h5.5v5.5"/>',
  'trend-dn': '<path d="m3.5 7.5 6 6 4-4 7 7.5"/><path d="M15 17h5.5v-5.5"/>',
  spark: '<path d="M12 3.5 13.8 9l5.7 1.5-5.7 1.7L12 18l-1.8-5.8L4.5 10.5 10.2 9z"/><path d="M19 17v4M17 19h4"/>',
  leaf: '<path d="M5 19c0-8 5-13.5 15-14-.3 9.5-5.5 15-13 15"/><path d="M5 19c3-4 6-6.5 9.5-8.5"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.7"/><path d="m20.5 16-5-5-9.5 8.5"/>',
  music: '<path d="M9 18V5.5l11-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  shirt: '<path d="M8 3.5 3 6.5l2 4 2-1v11h10v-11l2 1 2-4-5-3a4 4 0 0 1-8 0z"/>',
  download: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',
  upload: '<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 19.5h14"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v4.5h-4.5"/>',
  card: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>',
  coins: '<ellipse cx="9" cy="7" rx="5.5" ry="2.5"/><path d="M3.5 7v4c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5V7M3.5 11v4c0 1.4 2.5 2.5 5.5 2.5"/><path d="M9.5 15.5v3c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5v-4c0-1.4-2.5-2.5-5.5-2.5"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8.5 7V5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v2M3 12.5h18"/>',
  gift: '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8.5h14V12M12 8v12.5M12 8C10.5 4 6.5 4 7 6.5S12 8 12 8zM12 8c1.5-4 5.5-4 5-1.5S12 8 12 8z"/>',
  train: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 10h14M8.5 21l1.5-4M15.5 21 14 17M9 13.5h.01M15 13.5h.01"/>',
  film: '<rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M7.5 4v16M16.5 4v16M3.5 9h4M3.5 15h4M16.5 9h4M16.5 15h4"/>',
  pulse: '<path d="M3 12h4l2.5-6 4 12 2.5-6H21"/>',
  box: '<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
  basket: '<path d="M3 10h18l-2 10H5z"/><path d="m8 10 3-6M16 10l-3-6M9 14v3M15 14v3"/>',
  award: '<circle cx="12" cy="9" r="5.5"/><path d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7"/>',
  book: '<path d="M4 4.5h6a2 2 0 0 1 2 2V20a1.5 1.5 0 0 0-1.5-1.5H4zM20 4.5h-6a2 2 0 0 0-2 2V20a1.5 1.5 0 0 1 1.5-1.5H20z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/>',
  palette: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 1.8-1 1.2-2-.7-1.2 0-2.5 1.4-2.5h2.2A3.7 3.7 0 0 0 20.5 12 8.5 8.5 0 0 0 12 3.5z"/><circle cx="7.5" cy="11.5" r="1"/><circle cx="10" cy="7.5" r="1"/><circle cx="15" cy="7.5" r="1"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3.2-3.2a4 4 0 0 0-5.7-5.7L12 6.3"/><path d="M14 10a4 4 0 0 0-5.7 0l-3.2 3.2a4 4 0 0 0 5.7 5.7l1.2-1.2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  drop: '<path d="M12 3.5s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/>',
  device: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  sofa: '<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/><path d="M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3z"/><path d="M5 18v2M19 18v2"/>',
  prev: '<path d="M6 5v14"/><path d="M19 5.5v13L9 12z" fill="currentColor" stroke="none"/>',
  next: '<path d="M18 5v14"/><path d="M5 5.5v13L15 12z" fill="currentColor" stroke="none"/>',
  shuffle: '<path d="M3 7h3.5c2 0 3.2 1 4.3 2.7l2.4 4.6c1.1 1.7 2.3 2.7 4.3 2.7H21M3 17h3.5c1.4 0 2.4-.5 3.2-1.4M14 7.8c.7-.5 1.6-.8 2.7-.8H21M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  repeat: '<path d="M4 11V9a3 3 0 0 1 3-3h13M17 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H4M7 21l-3-3 3-3"/>',
  repeat1: '<path d="M4 11V9a3 3 0 0 1 3-3h13M17 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H4M7 21l-3-3 3-3"/><path d="M11.5 10.5 13 9.5v5"/>',
  volume: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  mute: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.1"/>',
  folder: '<path d="M3.5 7a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  fire: '<path d="M12 21a6.5 6.5 0 0 0 6.5-6.5c0-4.5-4-6.5-4.5-10.5-2.5 1.5-4 4-3.5 7-1-.5-2-1.6-2.3-3C6.5 10 5.5 12 5.5 14.5A6.5 6.5 0 0 0 12 21z"/>',
  wish: '<path d="M12 20.2s-7.2-4.4-9.3-9.1A5 5 0 0 1 12 6.3a5 5 0 0 1 9.3 4.8c-2.1 4.7-9.3 9.1-9.3 9.1z"/>'
};
const CAT_IC = Object.fromEntries(Object.entries(CATS).map(([k, c]) => [k, c.icon]));
const catOf = c => CATS[c] || CATS.shop;
const EXP_IC = { '식비': 'food', '카페': 'cafe', '교통': 'train', '쇼핑': 'shop', '주거': 'house', '생활': 'basket', '문화': 'film', '건강': 'pulse', '기타': 'box', '급여': 'briefcase', '부수입': 'spark', '용돈': 'gift' };
const moodIc = id => 'm-' + (id || 'calm');
/* 상품 이미지 (빌드 시 IMG 에 내장, 없으면 아이콘 대체) */
const imgSrc = id => (typeof IMG !== 'undefined' && id && IMG[id]) || (id && S && S.customItems && (S.customItems.find(c => c.id === id) || {}).img) || '';
function thumb(id, fallbackIcon = 'box', alt = '') {
  const src = imgSrc(id);
  return src ? `<img src="${src}" alt="${esc(alt)}">` : ic(fallbackIcon);
}
function photoSrc(p) { if (!p) return ''; return p.startsWith('asset:') ? imgSrc(p.slice(6)) : p; }
const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;

/* ===================== 상태 & 저장 (localStorage) ===================== */
function defaultState() {
  return {
    version: 1,
    profile: { name: '', onboarded: false },
    settings: { rate: 0.3 },
    budget: 800000,
    goal: { name: '나를 위한 여행 자금', target: 1000000 },
    days: {},       // { 'YYYY-MM-DD': { mood, outfit:{...}, music:{...}, diary:{title,text,savedAt} } }
    todos: [],      // { id, date, text, time, done }
    vbuys: [],      // 가상 구매 { id, orderId, date, ts, itemId, name, emoji, cat, price, qty }
    cart: [],       // { itemId, qty }
    wishlist: [],   // [itemId]
    recent: [],     // 최근 본 상품 [itemId] (최대 12개)
    musicFav: [],   // 즐겨찾기한 곡 [trackId]
    prices: {},     // 내가 정한 '가상 가격' { itemId: { price, updatedAt, history:[{ price, at }] } } (실제 구매 금액은 ledger 에 따로)
    customItems: [],// 직접 등록한 상품 [{ id, cat, sub, name, price(기본 가상 가격), desc, img, createdAt }]
    playlists: [],  // 내 플레이리스트 [{ id, name, ids:[trackId], createdAt }]
    holds: [],      // 구매 보류 { id, date, ts, name, price, emoji, reason, desire, memo, status, decidedDate, itemId }
    ledger: []      // 실제 가계부 { id, date, type, cat, amount, memo }
  };
}
let storageOK = true;
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const d = JSON.parse(raw), b = defaultState();
      return Object.assign(b, d, {
        profile: Object.assign(b.profile, d.profile || {}),
        settings: Object.assign(b.settings, d.settings || {}),
        goal: Object.assign(b.goal, d.goal || {})
      });
    }
  } catch (e) { console.warn('MY DAY: 저장 데이터 읽기 실패', e); }
  return defaultState();
}
/* v2 → v2.1 호환: 상품 분류가 바뀐 기존 가상 구매의 cat 만 새 분류로 맞춰요 (ID·금액·날짜는 그대로) */
function migrateState(st) {
  if (!Array.isArray(st.recent)) st.recent = [];
  if (!Array.isArray(st.musicFav)) st.musicFav = [];
  if (!st.prices || typeof st.prices !== 'object') st.prices = {};
  if (!Array.isArray(st.customItems)) st.customItems = [];
  if (!Array.isArray(st.playlists)) st.playlists = [];
  (st.vbuys || []).forEach(v => { const it = ITEMS.find(i => i.id === v.itemId); if (it && v.cat !== it.cat) v.cat = it.cat; if (!CATS[v.cat]) v.cat = 'shop'; });
  const known = id => ITEMS.some(i => i.id === id) || (st.customItems || []).some(c => c.id === id);
  st.wishlist = (st.wishlist || []).filter(known);
  st.cart = (st.cart || []).filter(c => known(c.itemId));
  return st;
}
let S = migrateState(loadState());
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }
  catch (e) { if (storageOK) { storageOK = false; toast('이 브라우저에서는 저장이 제한돼요 (시크릿 모드 등)'); } }
}
/* 화면 상태 (저장하지 않음) */
const UI = {
  route: 'home', lifeDate: todayStr(), vtab: 'shop', vcat: 'food',
  moneyMonth: todayStr().slice(0, 7), moneyTab: 'overview', ledgerFilter: 'all', ledgerType: 'expense',
  growthMonth: todayStr().slice(0, 7), playing: false, sheet: null, sheetItem: null, sheetQty: 1,
  vq: '', vsort: 'pop', vprice: 'all', vsub: 'all', vwish: false, mlist: 'rec'
};
function getDay(ds) { return S.days[ds] || {}; }
function dayW(ds) { if (!S.days[ds]) S.days[ds] = {}; return S.days[ds]; }

/* ===================== 계산 ===================== */
const inMonth = (list, ym, key = 'date') => list.filter(x => (x[key] || '').startsWith(ym));
const vbuyAmount = list => sum(list, v => v.price * v.qty);
const savedVbuys = list => list.filter(v => !v.real);   // 실제로 사지 않은 가상 구매만 절약으로 인정
function monthStats(ym) {
  const led = inMonth(S.ledger, ym);
  const income = sum(led.filter(l => l.type === 'income'), 'amount');
  const expenses = led.filter(l => l.type === 'expense');
  const expense = sum(expenses, 'amount');
  const vb = inMonth(S.vbuys, ym);
  const virtual = vbuyAmount(vb);
  const decided = inMonth(S.holds, ym, 'decidedDate');
  const resisted = decided.filter(h => h.status === 'resisted');
  const bought = decided.filter(h => h.status === 'bought');
  const holdSaved = sum(resisted, 'price');
  const prevented = Math.round(vbuyAmount(savedVbuys(vb)) * S.settings.rate) + holdSaved;
  return {
    income, expense, expenseCount: expenses.length, balance: income - expense,
    virtual, vcount: sum(vb, 'qty'), vorders: new Set(vb.map(v => v.orderId)).size,
    holdsNew: inMonth(S.holds, ym).length, resisted: resisted.length, bought: bought.length,
    holdSaved, prevented
  };
}
function preventedUntil(ym) {
  const vb = S.vbuys.filter(v => v.date.slice(0, 7) <= ym);
  const hs = S.holds.filter(h => h.status === 'resisted' && h.decidedDate && h.decidedDate.slice(0, 7) <= ym);
  return Math.round(vbuyAmount(savedVbuys(vb)) * S.settings.rate) + sum(hs, 'price');
}
const totalPrevented = () => preventedUntil('9999-12');

/* ===================== 시연용 날씨 (API 대신 날짜 기반 생성) ===================== */
function weatherFor(ds) {
  const d = parseDate(ds);
  const avg = [-2, 0, 6, 13, 18, 23, 26, 27, 22, 15, 7, 0][d.getMonth()];
  const h = hashStr('w' + ds);
  const temp = avg + (h % 9) - 4;
  const r = (h >>> 5) % 10;
  let c;
  if (r < 4) c = { icon: 'sun', label: '맑음' };
  else if (r < 7) c = { icon: 'cloud-sun', label: '구름 조금' };
  else if (r < 9) c = { icon: 'cloud', label: '흐림' };
  else c = temp <= 1 ? { icon: 'snow', label: '눈' } : { icon: 'rain', label: '비' };
  return Object.assign(c, { temp, hi: temp + 3 + (h >>> 9) % 3, lo: temp - 4 - (h >>> 12) % 3, hum: 35 + (h >>> 14) % 45 });
}
function outfitReco(t) {
  if (t <= 4) return '롱패딩, 두꺼운 코트, 목도리와 장갑';
  if (t <= 8) return '울 코트, 히트텍, 두툼한 니트';
  if (t <= 11) return '트렌치코트, 니트, 레이어드 룩';
  if (t <= 16) return '가벼운 자켓, 가디건, 맨투맨';
  if (t <= 19) return '얇은 니트, 셔츠, 긴바지';
  if (t <= 22) return '긴팔 티셔츠, 얇은 셔츠, 면바지';
  if (t <= 27) return '반팔 티셔츠, 린넨 셔츠, 면바지';
  return '민소매, 반바지, 린넨 원피스';
}
function greeting() {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return '좋은 아침이에요';
  if (h >= 11 && h < 17) return '좋은 오후예요';
  if (h >= 17 && h < 22) return '좋은 저녁이에요';
  return '편안한 밤 되세요';
}

/* ===================== 토스트 / 시트 ===================== */
let toastTimer;
function toast(msg) {
  const t = $('#toast'); if (!t) return;
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2300);
}
function openSheet(html, cls = '') {
  $('#sheet-root').innerHTML = `<div class="sheet-wrap ${cls}"><div class="backdrop" data-action="close-sheet"></div>
    <div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>
    <button class="icon-btn sheet-x" data-action="close-sheet" aria-label="닫기">${ic('close')}</button>
    <div class="sheet-body">${html}</div></div></div>`;
  document.body.classList.add('lock');
}
function refreshSheet(html) { const b = $('#sheet-root .sheet-body'); if (b) b.innerHTML = html; }
function sheetOpen() { return !!$('#sheet-root .sheet-wrap:not(.closing)'); }
function closeSheet(instant) {
  const w = $('#sheet-root .sheet-wrap'); if (!w) return;
  document.body.classList.remove('lock');
  UI.sheet = null;
  if (instant) { w.remove(); return; }
  w.classList.add('closing');
  setTimeout(() => w.remove(), 240);
}

/* ===================== 공통 UI 조각 ===================== */
function pageHead(eyebrow, title, sub = '', side = '') {
  return `<header class="page-head"><div><div class="ph-eyebrow">${eyebrow}</div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${side ? `<div class="ph-side">${side}</div>` : ''}</header>`;
}
function secHead(title, eyebrow, extra = '') {
  return `<div class="sec-h"><h3>${title}</h3>${extra || (eyebrow ? `<span class="eyebrow">${eyebrow}</span>` : '')}</div>`;
}
function moodPicker(ds) {
  const cur = getDay(ds).mood;
  return `<div class="moods">${MOODS.map(m => `<button class="mood ${cur === m.id ? 'on' : ''}" data-action="mood" data-id="${m.id}" data-date="${ds}" aria-pressed="${cur === m.id}"><span class="e">${ic(moodIc(m.id))}</span>${m.label}</button>`).join('')}</div>`;
}
function monthNav(scope, ym) {
  const cur = todayStr().slice(0, 7);
  return `<div class="month-nav"><button data-action="month" data-scope="${scope}" data-dir="-1" aria-label="이전 달">${ic('left')}</button><b>${fmtYM(ym)}</b><button data-action="month" data-scope="${scope}" data-dir="1" aria-label="다음 달" ${ym >= cur ? 'disabled' : ''}>${ic('right')}</button></div>`;
}
function emptyBox(e, t) { return `<div class="empty"><span class="e">${ICONS[e] ? ic(e) : ic('box')}</span>${t}</div>`; }

/* ===================== 테마 (라이트 / 다크) =====================
   - 저장 키 'myday.theme' : 'light' | 'dark' (없으면 운영체제 설정을 따라요)
   - <head> 의 작은 스크립트가 첫 화면 전에 먼저 적용해 깜빡임이 없어요. */
const THEME_KEY = 'myday.theme';
const osDark = () => !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
function themePref() { try { const t = localStorage.getItem(THEME_KEY); return t === 'light' || t === 'dark' ? t : 'system'; } catch (e) { return 'system'; } }
function currentTheme() { return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#12161F' : '#F5F6F8';
  document.querySelectorAll('[data-action="theme-toggle"]').forEach(b => { b.setAttribute('aria-label', t === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'); b.setAttribute('aria-pressed', t === 'dark'); });
}
function setThemePref(p) {
  try { if (p === 'system') localStorage.removeItem(THEME_KEY); else localStorage.setItem(THEME_KEY, p); } catch (e) { }
  applyTheme(p === 'system' ? (osDark() ? 'dark' : 'light') : p);
}
if (window.matchMedia) {
  const mq = matchMedia('(prefers-color-scheme: dark)');
  const onOs = () => { if (themePref() === 'system') applyTheme(osDark() ? 'dark' : 'light'); };
  if (mq.addEventListener) mq.addEventListener('change', onOs); else if (mq.addListener) mq.addListener(onOs);
}
applyTheme(currentTheme());

/* ===================== 가상 가격 (v2.4) =====================
   - ITEMS[i].basePrice : 카탈로그 기본 가격 (시연용)
   - S.prices[id].price  : 사용자가 정한 가상 가격 → ITEMS[i].price 에 반영되어 목록·상세·장바구니·찜·보류가 모두 같은 값을 봐요
   - 이미 끝난 가상 구매(S.vbuys)는 그때의 가격을 그대로 기록으로 남겨요 (통계도 그 금액 기준)
   - 실제로 산 금액은 가계부(S.ledger)에 따로 기록돼요 (가상 가격과 섞이지 않아요) */
const CUSTOM_BASE = {};
function syncCustomItems() {
  for (let i = ITEMS.length - 1; i >= 0; i--) if (ITEMS[i].custom) ITEMS.splice(i, 1);
  (S.customItems || []).forEach(c => ITEMS.push(Object.assign({ features: [], meta: '직접 등록', pop: 0, days: Math.floor((Date.now() - (c.createdAt || Date.now())) / 86400000), emoji: '' }, c, { custom: true })));
}
function applyPrices() {
  syncCustomItems();
  ITEMS.forEach(it => {
    if (it.basePrice == null) it.basePrice = it.price;
    const o = S.prices && S.prices[it.id];
    it.price = o && o.price > 0 ? o.price : it.basePrice;
    it.priceEdited = !!(o && o.price > 0 && o.price !== it.basePrice);
  });
}
function setItemPrice(id, price) {
  const it = itemById(id); if (!it) return false;
  price = Math.round(Number(price));
  if (!(price > 0) || price > 1e9) return false;
  const prev = it.price, o = S.prices[id] || { history: [] };
  if (!o.history.length) o.history.push({ price: prev, at: o.updatedAt || null, base: true });
  if (price !== prev) o.history.push({ price, at: Date.now() });
  o.history = o.history.slice(-20); o.price = price; o.updatedAt = Date.now(); S.prices[id] = o;
  applyPrices(); repriceHolds(id); save();
  return true;
}
function resetItemPrice(id) {
  const it = itemById(id); if (!it) return;
  const o = S.prices[id]; if (!o) return;
  o.history.push({ price: it.basePrice, at: Date.now(), reset: true }); o.history = o.history.slice(-20);
  delete o.price; o.updatedAt = Date.now();
  applyPrices(); repriceHolds(id); save();
}
/* 아직 결정하지 않은 보류는 상품의 현재 가격으로 다시 계산 (결정한 보류는 그때 금액 유지) */
function repriceHolds(id) {
  const it = itemById(id); if (!it) return;
  S.holds.forEach(h => { if (h.itemId === id && h.status === 'holding' && h.qty) h.price = it.price * h.qty; });
}
const priceTxt = n => won(Math.round(n));
applyPrices();
