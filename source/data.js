/* ===================== MY DAY · 시연용 데이터 ===================== */
const STORE_KEY = 'myday.v1';

const MOODS = [
  { id: 'happy',   emoji: '😊', label: '행복' },
  { id: 'calm',    emoji: '😌', label: '평온' },
  { id: 'excited', emoji: '🤩', label: '설렘' },
  { id: 'tired',   emoji: '😪', label: '피곤' },
  { id: 'sad',     emoji: '🥲', label: '우울' },
  { id: 'angry',   emoji: '😤', label: '짜증' }
];

/* CATS · SUBS · ITEMS(상품 200개) 는 data-catalog.js, TRACKS(음원 60곡) 는 data-music.js 에 있어요 (build.py 가 catalog.py · music/tracks.json 에서 생성) */

const STYLES = ['미니멀', '캐주얼', '포멀', '스트릿', '러블리', '스포티', '빈티지', '댄디'];

const EXP_CATS = [
  { id: '식비', emoji: '🍚', color: '#4263EB' },
  { id: '카페', emoji: '☕', color: '#7C93F2' },
  { id: '교통', emoji: '🚇', color: '#B7C6F9' },
  { id: '쇼핑', emoji: '🛍️', color: 'var(--c-real)' },
  { id: '주거', emoji: '🏠', color: 'var(--c-mid)' },
  { id: '생활', emoji: '🧺', color: '#9AA1AC' },
  { id: '문화', emoji: '🎬', color: '#0CA678' },
  { id: '건강', emoji: '💊', color: '#63C5A6' },
  { id: '기타', emoji: '📦', color: '#D3D8DF' }
];
const INC_CATS = [
  { id: '급여', emoji: '💼', color: '#0CA678' },
  { id: '부수입', emoji: '✨', color: '#63C5A6' },
  { id: '용돈', emoji: '🎁', color: '#A6E0CC' },
  { id: '기타', emoji: '💰', color: '#D3D8DF' }
];

const HOLD_REASONS = ['스트레스', '지루함', '보상 심리', '할인·광고', 'SNS 자극', '정말 필요'];
const DESIRE_LABELS = ['조금', '살짝', '꽤', '많이', '너무'];

const QUOTES = [
  '작은 기록이 모여 나만의 하루가 됩니다.',
  '오늘 참은 소비는 내일의 여유가 됩니다.',
  '가장 좋은 소비는 나를 이해하는 데서 시작돼요.',
  '천천히, 하지만 꾸준히.',
  '갖고 싶은 마음을 알아차리는 것만으로도 충분해요.',
  '오늘의 나에게 다정한 하루를 선물하세요.',
  '비워낸 자리에 더 소중한 것이 채워집니다.',
  '충분함을 아는 사람이 가장 풍요롭습니다.',
  '좋아하는 음악 한 곡이 하루의 온도를 바꿔요.',
  '기록은 나를 아끼는 가장 쉬운 방법이에요.'
];

const SAMPLE_DIARIES = [
  { title: '퇴근길 노을', text: '오늘은 유난히 하늘이 예뻤다. 사고 싶던 코트를 가상으로 담아두고 나니 이상하게 마음이 가벼워졌다.' },
  { title: '작은 성공', text: '충동구매하려던 이어폰을 보류함에 넣었다. 하루 지나니 생각보다 필요 없었다. 이런 작은 성공이 쌓이면 좋겠다.' },
  { title: '창가 자리에서', text: '카페 창가 자리에서 책을 읽었다. 라떼 한 잔으로 충분했던 오후.' },
  { title: '조금 지친 날', text: '일이 많았던 하루. 가상으로 초밥 세트를 주문하며 혼자 웃었다. 내일은 조금 더 일찍 자야지.' },
  { title: '주말 산책', text: '한강을 따라 오래 걸었다. 돈을 쓰지 않아도 충분히 행복했던 하루.' },
  { title: '새로운 다짐', text: '이번 달 예산을 다시 세웠다. 숫자로 보니 내 소비 습관이 조금씩 보이기 시작한다.' }
];

const SAMPLE_EXPENSES = [
  { cat: '식비', min: 7000, max: 18000, memo: ['점심', '점심 김밥', '편의점', '저녁 외식', '배달 음식'], w: 5 },
  { cat: '카페', min: 4000, max: 8500, memo: ['아메리카노', '라떼', '디저트'], w: 4 },
  { cat: '교통', min: 1400, max: 14000, memo: ['지하철', '버스', '택시'], w: 3 },
  { cat: '생활', min: 3000, max: 35000, memo: ['생활용품', '세제', '다이소'], w: 1.5 },
  { cat: '쇼핑', min: 19000, max: 89000, memo: ['니트', '온라인 쇼핑', '화장품'], w: .8 },
  { cat: '문화', min: 9000, max: 32000, memo: ['영화', '전시회', '책'], w: .8 },
  { cat: '건강', min: 5000, max: 30000, memo: ['약국', '필라테스 회차권'], w: .4 }
];
