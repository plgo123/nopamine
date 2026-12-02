/* 노파민 — Nopamine
   충동 하나를 적으면 다가오는 일정에 붙여 찌르고, 참았을 때 1년이면 얼마·몇 시간이 남는지 계산한다. */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const STORE = 'nopamine.v1';
  const MULT = { week: 52, day: 365 };

  /* ---------- 유형 ---------- */
  const TYPES = {
    shop:  { label: '쇼핑·결제', bg: 'var(--type-shop-bg)',  fg: 'var(--type-shop)' },
    eat:   { label: '먹기·야식', bg: 'var(--type-eat-bg)',   fg: 'var(--type-eat)' },
    watch: { label: '쇼츠·영상', bg: 'var(--type-watch-bg)', fg: 'var(--type-watch)' },
    delay: { label: '미루기·할 일', bg: 'var(--type-delay-bg)', fg: 'var(--type-delay)' },
    rest:  { label: '눕기·휴식', bg: 'var(--type-rest-bg)',  fg: 'var(--type-rest)' },
    etc:   { label: '그냥 충동', bg: 'var(--type-etc-bg)',   fg: 'var(--type-etc)' }
  };

  const KEYWORDS = {
    shop: ['살까','살래','사야','사려','샀','구매','결제','지름','지르','장바구니','주문','쇼핑','세일','할인','쿠팡','무신사','테무','알리','아이폰','옷','신발','가방','화장품','구독','질러','삼'],
    eat: ['치킨','야식','배민','배달','먹','커피','디저트','케이크','아이스크림','라면','떡볶이','피자','술','맥주','소주','간식','편의점','과자','빵','밥','쿠키','삼겹'],
    watch: ['쇼츠','유튜브','릴스','틱톡','인스타','넷플릭스','드라마','영상','게임','롤','웹툰','숏폼','예능','정주행','보기'],
    delay: ['미루','내일','나중','공부','과제','숙제','운동','헬스','정리','청소','카톡','답장','연락','메일','보고서','자소서','포폴','출근','일하기','패스'],
    rest: ['누워','눕','잘까','낮잠','잠','휴식','쉬','침대','소파','아무것도','멍']
  };

  const LINES = {
    shop: {
      any: [
        '장바구니 담을 때 이미 도파민 다 썼어. 결제는 마.',
        '결제 직전이 도파민 최고점이야. 뜯는 순간 끝나.',
        '필요해서가 아니라 도파민 충전하려는 소비잖아.',
        '세일은 도파민 장사야. 너만 정가로 사고 있고.',
        '택배 뜯는 10초에 지금 쓰는 돈을 다 쓰는 거야.',
        '링크만 저장해. 도파민은 저장할 때 이미 왔어.',
        '일주일 뒤에도 생각나면 그때 사. 지금은 도파민이야.',
        '안 사도 통장은 멀쩡해. 아쉬운 건 도파민뿐이고.'
      ],
      big: [
        '이 금액이면 도파민 몇 분에 한 달 카드값을 부르는 거야.',
        '사고 나서 좋은 건 뜯을 때까지야. 뒤는 결제 알림이 기억해.',
        '이 돈이면 1년 뒤에 뭐 할 수 있는지, 결제 버튼 위에 있어.'
      ]
    },
    eat: {
      any: [
        '배고픈 게 아니라 뇌가 도파민 달라는 거야.',
        '입 심심한 걸 배고픈 걸로 착각하지 마. 물 마셔.',
        '야식 도파민은 15분이면 꺼져. 남는 건 붓기뿐.',
        '먹고 나면 도파민은 꺼지고 죄책감이 후식으로 와.',
        '3분만 버텨 봐. 진짜 배고프면 그때 먹어.',
        '시키는 데 30분, 참는 데 3분이야. 계산해 봐.',
        '심심해서 먹는 거면 물 한 잔부터. 그것도 도파민이야.',
        '맛은 3분, 후회는 내일 아침까지 가.'
      ],
      big: [
        '이 한 끼가 도파민 15분이야. 대가는 내일 몸이 치러.',
        '이만큼 먹으면 도파민은 10분, 몸은 내일까지 무거워.',
        '야식 한 번이 잠까지 훔쳐 가. 내일 아침이 더 피곤해져.'
      ]
    },
    watch: {
      any: [
        '뇌가 1분짜리 도파민 빨아먹는 중이야. 폰 내려놔.',
        '3개만 더 보다가 도파민 절여져서 새벽 돼. 내려놔.',
        '1분짜리 도파민 열 번이면 오늘 집중력 다 털려.',
        '알고리즘이 네 시간을 먹고 있어. 10초로는 안 돼.',
        '보는 동안은 재밌는데, 끄면 "뭐 했지"만 남아.',
        '한 편만이 오늘 몇 번째야? 숫자가 답이야.',
        '지금 끄는 10초가 아까워? 다시 켜는 건 1초야.',
        '도파민 계속 긁으면 아무것도 안 남아. 뇌가 지쳐서 그래.'
      ],
      big: [
        '이 시간이면 도파민 말고 잠을 충전했어야 해.',
        '이만큼 보면 내일 집중력까지 당겨 쓴 거야.',
        '3시간짜리 도파민은 끄는 순간 공허함으로 돌아와.'
      ]
    },
    delay: {
      any: [
        '하기 싫어서 미루는 게 아니라, 뇌가 쉬운 길로 가는 거야.',
        '미루는 동안에도 머릿속은 그 일 하고 있어. 손해지.',
        '10분만 앉아 봐. 시작하면 도파민은 덜 땡겨.',
        '폰 만지면서 미루는 게 제일 값싼 도파민이야.',
        '시작 안 하면 도파민도 못 얻어. 불안만 쌓여.',
        '5분만 하고 도망쳐. 시작이 제일 비싸니까.',
        '내일의 너한테 도파민 없이 일만 떠넘기는 거야.',
        '도파민은 지금, 할 일은 내일. 그래서 내일도 똑같아.'
      ],
      big: [
        '이만큼 쌓이면 도파민 핑계 쓸 틈도 없이 두 배로 와.',
        '하루를 통째로 도파민한테 줬어. 내일은 두 배로 와.',
        '밀린 일은 도파민으로 안 풀려. 오늘 10분이 제일 싸.'
      ]
    },
    rest: {
      any: [
        '지금 누우면 도파민 대신 죄책감만 남아. 10분만 앉아.',
        '10분만 눕자 → 두 시간. 그 사이 도파민이 또 널 잡아.',
        '폰 들고 눕는 건 휴식이 아니야. 그냥 도파민이야.',
        '피곤한 게 아니라 하기 싫은 거면 5분만 움직여.',
        '이불 속 도파민은 잠을 훔쳐 가. 내일 더 피곤해져.',
        '쉴 거면 진짜 쉬어. 눕는 대신 폰부터 내려놔.'
      ],
      big: [
        '이만큼 누워 있으면 하루가 통째로 사라져. 찜찜함만 남아.',
        '눕는 건 10분이면 돼. 그 이상은 도파민한테 시간 파는 거야.'
      ]
    },
    etc: {
      any: [
        '물어보는 순간 답은 나와 있어. 도파민이 막고 있을 뿐.',
        '스스로도 좀 아닌 것 같아서 물어본 거지?',
        '3분만 더 생각해 봐. 도파민은 3분을 못 버텨.',
        '그거 원하는 게 아니라 지금 심심한 거야.'
      ],
      big: [
        '이 크기면 물어보는 것도 답이야. 도파민이 결제 버튼 잡고 있네.',
        '심심함이 이만큼 커졌으면, 이제 도파민이 결정하는 거야.'
      ]
    }
  };

  const DDAY_LEAD = {
    shop:  '{name} {d}인데, 도파민 충전하러 지갑 여네.',
    eat:   '{name} {d}인데, 야식으로 도파민 채우려 하네.',
    watch: '{name} {d}인데, 영상 도파민부터 당기네.',
    delay: '{name} {d}인데, 할 일은 두고 도파민부터 챙기네.',
    rest:  '{name} {d}인데, 이불 속 도파민이 더 급한가 봐.',
    etc:   '{name} {d}인데, 아직도 이걸 고민하네.'
  };
  const DDAY_SKIP = { shop: '지갑', eat: '야식', watch: '영상', delay: '미루', rest: '눕', etc: '' };

  const CHIPS = [
    { label: '새벽 치킨', type: 'eat',   text: '새벽에 치킨 시킬까', money: 23000, minutes: '', kcal: 1600 },
    { label: '쇼츠 1시간', type: 'watch', text: '쇼츠 한 시간만 더 볼까', money: '', minutes: 60, kcal: '' },
    { label: '충동구매', type: 'shop',   text: '장바구니에 있는 거 결제할까', money: 59000, minutes: '', kcal: '' },
    { label: '내일로 미루기', type: 'delay', text: '오늘 할 일 내일로 미루고 누울까', money: '', minutes: 60, kcal: '' },
    { label: '유튜브 계속', type: 'watch', text: '유튜브 그냥 계속 볼까', money: '', minutes: 90, kcal: '' },
    { label: '운동 패스', type: 'delay', text: '오늘 운동은 패스할까', money: '', minutes: 50, kcal: '' },
    { label: '아이스크림', type: 'eat',   text: '편의점에서 아이스크림 살까', money: 2500, minutes: '', kcal: 350 },
    { label: '카톡 미루기', type: 'delay', text: '카톡 답장 내일로 미룰까', money: '', minutes: 10, kcal: '' }
  ];

  const PRESETS = ['면접', '데이트', '시험', '여행', '월급날'];

  const SUBSTITUTES = [
    { name: '제주 왕복 항공권', price: 120000, unit: '장', rank: 6 },
    { name: '아이폰', price: 1550000, unit: '대', rank: 5 },
    { name: '한 달치 장보기', price: 400000, unit: '번', rank: 4 },
    { name: '무선 이어폰', price: 129000, unit: '개', rank: 3 },
    { name: '헬스장 3개월권', price: 150000, unit: '장', rank: 2 },
    { name: '치킨', price: 20000, unit: '마리', rank: 1 },
    { name: '영화표', price: 15000, unit: '장', rank: 1 },
    { name: '책', price: 16000, unit: '권', rank: 1 },
    { name: '편의점 커피', price: 1500, unit: '잔', rank: 1 }
  ];

  /* ---------- 저장 ---------- */
  const state = {
    ddays: [],
    records: [],
    freq: 'week',
    current: null
  };

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE) || '{}');
      if (Array.isArray(raw.ddays)) state.ddays = raw.ddays.filter(d => d && d.name && d.date);
      if (Array.isArray(raw.records)) state.records = raw.records.filter(r => r && r.ts);
    } catch (e) { /* 저장된 값이 깨져 있으면 빈 상태로 시작 */ }
  }
  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify({ ddays: state.ddays, records: state.records }));
    } catch (e) { /* 저장 공간이 막혀도 앱은 계속 돈다 */ }
  }

  /* ---------- 날짜 ---------- */
  const pad = n => String(n).padStart(2, '0');
  function isoDate(d = new Date()) {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }
  function startOfDay(v) {
    const d = new Date(v + 'T00:00:00');
    return isNaN(d) ? null : d;
  }
  function daysFromToday(dateStr) {
    const d = startOfDay(dateStr);
    if (!d) return null;
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return Math.round((d - t) / 86400000);
  }
  function dLabel(dateStr) {
    const n = daysFromToday(dateStr);
    if (n === null) return '';
    if (n === 0) return 'D-DAY';
    return n > 0 ? `D-${n}` : `D+${-n}`;
  }
  function nearestDday() {
    const list = state.ddays
      .map(d => ({ ...d, left: daysFromToday(d.date) }))
      .filter(d => d.left !== null && d.left >= 0)
      .sort((a, b) => a.left - b.left);
    return list[0] || null;
  }

  /* ---------- 숫자 ---------- */
  const won = n => '₩' + Math.round(n).toLocaleString('ko-KR');
  const wonPlain = n => Math.round(n).toLocaleString('ko-KR') + '원';
  const num = n => Math.round(n).toLocaleString('ko-KR');
  function readNum(el) {
    const v = parseInt(String(el.value).replace(/[^\d]/g, ''), 10);
    return isNaN(v) ? 0 : v;
  }
  function commas(el) {
    const v = String(el.value).replace(/[^\d]/g, '');
    el.value = v ? parseInt(v, 10).toLocaleString('ko-KR') : '';
  }

  /* ---------- 판정 ---------- */
  function detectType(text, money, minutes, kcal) {
    const t = (text || '').replace(/\s+/g, '');
    const score = {};
    Object.keys(KEYWORDS).forEach(type => {
      score[type] = 0;
      KEYWORDS[type].forEach(k => {
        if (t.includes(k)) score[type] += k.length >= 2 ? 1 : 0.5;
      });
    });
    // 시간·금액만 있고 문장에 단서가 없을 때
    if (money >= 10000) score.shop += 0.4;
    if (kcal >= 300) score.eat += 0.4;
    if (minutes >= 30) score.watch += 0.2;
    if (minutes >= 30 && /공부|과제|운동|일|숙제/.test(t)) score.delay += 0.6;

    let best = 'etc', bestScore = 0.6;
    ['eat', 'shop', 'watch', 'delay', 'rest'].forEach(type => {
      if (score[type] > bestScore) { best = type; bestScore = score[type]; }
    });
    return best;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function buildVerdict() {
    const text = $('#impulse').value.trim();
    const money = readNum($('#money'));
    const minutes = readNum($('#minutes'));
    const kcal = readNum($('#kcal'));

    if (!text) {
      $('#inputCard').classList.remove('shake');
      void $('#inputCard').offsetWidth;
      $('#inputCard').classList.add('shake');
      $('#impulse').focus();
      toast('하려는 걸 먼저 적어 주세요.');
      return null;
    }

    const type = detectType(text, money, minutes, kcal);
    const big = money >= 30000 || kcal >= 700 || minutes >= 90;
    const near = nearestDday();
    const lead = near ? DDAY_LEAD[type]
      .replace('{name}', near.name)
      .replace('{d}', dLabel(near.date)) : '';
    let pool = big && LINES[type].big.length ? LINES[type].big : LINES[type].any;
    // D-Day 문장과 같은 단어를 반복하지 않는 문장을 우선
    if (lead) {
      const skip = DDAY_SKIP[type];
      const clean = pool.filter(l => !skip || !l.includes(skip));
      if (clean.length) pool = clean;
      else {
        const cleanAny = LINES[type].any.filter(l => !skip || !l.includes(skip));
        if (cleanAny.length) pool = cleanAny;
      }
    }
    const line = pick(pool);

    return { text, money, minutes, kcal, type, line, lead, near, ts: Date.now(), date: isoDate() };
  }

  /* ---------- 1년 계산 ---------- */
  function substitutes(total) {
    if (total < 1500) return '';
    const candidates = SUBSTITUTES
      .map(s => ({ ...s, n: Math.floor(total / s.price) }))
      .filter(s => s.n >= 1);
    if (!candidates.length) return '';
    const primary = candidates
      .filter(s => s.n >= 3 && s.n <= 40)
      .sort((a, b) => (b.rank - a.rank) || (b.price - a.price))[0]
      || candidates.filter(s => s.n >= 2).sort((a, b) => (b.rank - a.rank) || (b.price - a.price))[0]
      || candidates.sort((a, b) => (b.rank - a.rank) || (b.price - a.price))[0];
    const parts = [`${primary.name} ${num(primary.n)}${primary.unit}`];
    const chicken = candidates.find(s => s.name === '치킨');
    if (chicken && chicken !== primary && chicken.n >= 2) parts.push(`치킨 ${num(chicken.n)}마리`);
    return `그 돈이면 ${parts.join(', ')}.`;
  }

  function savings(v) {
    const m = MULT[state.freq];
    const money = v.money * m;
    const minutes = v.minutes * m;
    const kcal = v.kcal * m;
    const hours = minutes / 60;
    let timeText = '', timeNote = '';
    if (minutes > 0) {
      if (hours < 1) timeText = `${Math.max(1, Math.round(minutes))}분`;
      else if (hours < 200) timeText = `${Math.round(hours * 10) / 10}시간`.replace('.0', '');
      else timeText = `${Math.round(hours / 24)}일`;
      const days = hours / 24;
      timeNote = days >= 1 ? `약 ${(Math.round(days * 10) / 10).toString().replace('.0', '')}일` : '';
    }
    const kg = kcal / 7700;
    return { money, minutes, hours, timeText, timeNote, kg };
  }

  function renderBadge(el, type) {
    const t = TYPES[type];
    el.textContent = t.label;
    el.style.setProperty('--type-bg', t.bg);
    el.style.setProperty('--type-fg', t.fg);
  }

  function renderResult(v) {
    $('#result').hidden = false;
    renderBadge($('#typeBadge'), v.type);

    const ddayEl = $('#resultDday');
    if (v.near) {
      ddayEl.hidden = false;
      ddayEl.textContent = `${v.near.name} ${dLabel(v.near.date)}`;
    } else {
      ddayEl.hidden = true;
    }
    $('#resultDdayHint').hidden = !!v.near;

    const roastEl = $('#roastText');
    roastEl.innerHTML = '';
    if (v.lead) {
      const lead = document.createElement('span');
      lead.className = 'dday-lead';
      lead.textContent = v.lead;
      roastEl.appendChild(lead);
    }
    roastEl.appendChild(document.createTextNode(v.line));

    $('#savedEmpty').hidden = !(v.money === 0 && v.minutes === 0 && v.kcal === 0);
    updateNumbers(v);

    const btn = $('#resistBtn');
    btn.disabled = false;
    btn.textContent = '참았어요';
  }

  function updateNumbers(v) {
    if (!v) return;
    const s = savings(v);
    const bigEl = $('#yearMoney');
    const hasMoney = v.money > 0;
    $('#savedBlock').hidden = false;

    if (hasMoney) {
      bigEl.hidden = false;
      bigEl.textContent = won(s.money);
      bigEl.classList.toggle('long', won(s.money).length > 11);
      const alt = substitutes(s.money);
      $('#altLine').textContent = alt;
      $('#altLine').hidden = !alt;
    } else {
      bigEl.hidden = true;
      $('#altLine').hidden = true;
    }

    const mt = $('#miniTime'), mk = $('#miniKcal');
    mt.hidden = !(v.minutes > 0);
    mk.hidden = !(v.kcal > 0);
    if (v.minutes > 0) {
      $('#yearTime').textContent = s.timeText;
      mt.title = s.timeNote;
    }
    if (v.kcal > 0) {
      const kg = s.kg;
      $('#yearKg').textContent = (kg >= 0.1 ? '-' + kg.toFixed(1) : '-0.1') + 'kg';
    }

    // 금액이 없으면 시간·칼로리가 주인공이 되게
    const miniGrid = $('#miniGrid');
    miniGrid.style.marginTop = hasMoney ? '' : '0';

    $$('.seg button').forEach(b => b.classList.toggle('on', b.dataset.freq === state.freq));
  }

  /* ---------- 판정 팝업 ---------- */
  function openVerdict(v) {
    const wrap = $('#verdict');
    renderBadge($('#vTypeBadge'), v.type);
    const ddayEl = $('#vDday');
    if (v.near) {
      ddayEl.hidden = false;
      ddayEl.textContent = dLabel(v.near.date);
    } else {
      ddayEl.hidden = true;
    }
    const roastEl = $('#verdictRoast');
    roastEl.innerHTML = '';
    if (v.lead) {
      const lead = document.createElement('span');
      lead.className = 'dday-lead';
      lead.textContent = v.lead;
      roastEl.appendChild(lead);
    }
    roastEl.appendChild(document.createTextNode(v.line));

    const meta = [];
    if (v.money > 0) meta.push(`${num(v.money)}원`);
    if (v.minutes > 0) meta.push(`${v.minutes}분`);
    if (v.kcal > 0) meta.push(`${num(v.kcal)}kcal`);
    $('#verdictEcho').textContent = `“${v.text}”` + (meta.length ? ' · ' + meta.join(' · ') : '');

    const s = savings(v);
    const hasNums = v.money > 0 || v.minutes > 0 || v.kcal > 0;
    $('#verdictNumbers').hidden = !hasNums;
    $('#vHint').hidden = hasNums;
    const freqLabel = state.freq === 'week' ? '주 1회 기준' : '매일 기준';
    if (v.money > 0) {
      $('#vLabel').textContent = '1년이면';
      $('#vMoney').textContent = won(s.money);
    } else if (v.minutes > 0) {
      $('#vLabel').textContent = '1년이면';
      $('#vMoney').textContent = s.timeText;
    } else if (v.kcal > 0) {
      $('#vLabel').textContent = '1년이면';
      $('#vMoney').textContent = (s.kg >= 0.1 ? '-' + s.kg.toFixed(1) : '-0.1') + 'kg';
    } else {
      $('#vLabel').textContent = '한 번 참기';
      $('#vMoney').textContent = '참을 만해요.';
    }
    const bits = [];
    if (hasNums) bits.push(freqLabel);
    if (v.money > 0) {
      const alt = substitutes(s.money);
      if (alt) bits.push(alt.replace(/^그 돈이면 /, '').split(', 치킨')[0].replace(/\.$/, ''));
    } else if (v.minutes > 0) {
      bits.push(s.timeNote || `시간 ${s.timeText}`);
    }
    if (v.kcal > 0) bits.push((s.kg >= 0.1 ? '-' + s.kg.toFixed(1) : '-0.1') + 'kg');
    $('#vAlt').textContent = bits.join(' · ');
    $('#vResist').disabled = false;
    $('#vResist').textContent = '알겠어요, 참을게요';

    wrap.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#vResist').focus({ preventScroll: true });
  }
  function closeVerdict() {
    $('#verdict').hidden = true;
    document.body.style.overflow = '';
    if (!$('#result').hidden) {
      setTimeout(() => $('#result').scrollIntoView({ behavior: 'smooth', block: 'start' }), 140);
    }
  }

  /* ---------- 참은 기록 ---------- */
  function recordResist(v) {
    const s = savings(v);
    state.records.push({
      ts: v.ts || Date.now(),
      date: v.date || isoDate(),
      text: v.text.slice(0, 60),
      type: v.type,
      money: v.money,
      minutes: v.minutes,
      kcal: v.kcal,
      freq: state.freq,
      yearMoney: s.money,
      yearMinutes: Math.round(s.minutes)
    });
    save();
    renderLedger();
    $('#resistBtn').disabled = true;
    $('#resistBtn').textContent = '오늘 참은 걸로 기록했어요';
    $('#vResist').disabled = true;
    $('#vResist').textContent = '기록했어요';
    const n = state.records.filter(r => r.date === isoDate()).length;
    toast(`기록했어요. 오늘 ${n}번째예요.`);
    setTimeout(closeVerdict, 480);
  }

  function dayLabel(dateStr) {
    const d = daysFromToday(dateStr);
    if (d === 0) return '오늘';
    if (d === -1) return '어제';
    if (d === null) return '';
    return dateStr.slice(5).replace('-', '/');
  }

  function streak() {
    const days = new Set(state.records.map(r => r.date));
    if (!days.size) return 0;
    let n = 0;
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    if (!days.has(isoDate(d))) d.setDate(d.getDate() - 1); // 오늘 아직 안 참아도 어제까지 셈
    while (days.has(isoDate(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  function renderLedger() {
    const today = isoDate();
    const month = today.slice(0, 7);
    const t = state.records.filter(r => r.date === today);
    const m = state.records.filter(r => String(r.date).slice(0, 7) === month);
    const sum = arr => arr.reduce((a, r) => a + (r.money || 0), 0);

    $('#todayCount').textContent = `${t.length}번`;
    $('#todayMoney').textContent = wonPlain(sum(t));
    $('#monthCount').textContent = `${m.length}번`;
    $('#monthMoney').textContent = wonPlain(sum(m));

    const st = streak();
    const stEl = $('#streak');
    stEl.hidden = st < 2;
    stEl.textContent = `${st}일 연속`;

    const list = $('#recentList');
    const recent = state.records.slice(-5).reverse();
    $('#recentCount').textContent = state.records.length;
    list.innerHTML = '';
    if (!recent.length) {
      const li = document.createElement('li');
      li.className = 'empty-note';
      li.textContent = '아직 참은 기록이 없어요. 한 번 참으면 여기에 쌓여요.';
      li.style.background = 'transparent';
      list.appendChild(li);
      return;
    }
    recent.forEach(r => {
      const li = document.createElement('li');
      const type = document.createElement('span');
      type.className = 'r-type';
      type.textContent = TYPES[r.type] ? TYPES[r.type].label : '충동';
      type.style.setProperty('--type-bg', (TYPES[r.type] || TYPES.etc).bg);
      type.style.setProperty('--type-fg', (TYPES[r.type] || TYPES.etc).fg);
      const txt = document.createElement('span');
      txt.className = 'r-text';
      txt.textContent = `${dayLabel(r.date)} · ${r.text}`;
      const money = document.createElement('span');
      money.className = 'r-money';
      money.textContent = r.money > 0 ? wonPlain(r.money) : '참았어요';
      li.append(type, txt, money);
      list.appendChild(li);
    });
  }

  /* ---------- D-Day ---------- */
  function renderDdays() {
    const near = nearestDday();
    const pill = $('#ddayPill');
    const pillText = $('#ddayPillText');
    if (near) {
      pill.classList.add('has');
      pillText.textContent = `${near.name} ${dLabel(near.date)}`;
    } else {
      pill.classList.remove('has');
      pillText.textContent = '일정 추가';
    }

    const list = $('#ddayList');
    list.innerHTML = '';
    const sorted = state.ddays
      .map(d => ({ ...d, left: daysFromToday(d.date) }))
      .filter(d => d.left !== null)
      .sort((a, b) => a.left - b.left);
    if (!sorted.length) {
      const li = document.createElement('li');
      li.className = 'empty';
      li.textContent = '아직 일정이 없어요. 하나 넣어두면 판정할 때 더 아파요.';
      list.appendChild(li);
      return;
    }
    sorted.forEach(d => {
      const li = document.createElement('li');
      const name = document.createElement('span');
      name.className = 'd-name';
      name.textContent = d.name;
      const day = document.createElement('span');
      day.className = 'd-day';
      day.textContent = dLabel(d.date);
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'd-del';
      del.setAttribute('aria-label', `${d.name} 삭제`);
      del.innerHTML = '<svg viewBox="0 0 20 20" fill="none"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
      del.addEventListener('click', () => {
        state.ddays = state.ddays.filter(x => x.id !== d.id);
        save();
        renderDdays();
        if (state.current) { renderResult(rebuildCurrent()); }
        toast('지웠어요.');
      });
      li.append(name, day, del);
      list.appendChild(li);
    });
  }

  function rebuildCurrent() {
    // 지난 일정이 빠졌을 수 있으니 현재 결과의 D-Day만 다시 계산
    const v = { ...state.current };
    v.near = nearestDday();
    v.lead = v.near ? DDAY_LEAD[v.type].replace('{name}', v.near.name).replace('{d}', dLabel(v.near.date)) : '';
    return v;
  }

  function addDday() {
    const nameEl = $('#ddayName');
    const dateEl = $('#ddayDate');
    const name = nameEl.value.trim();
    const date = dateEl.value;
    if (!name) { nameEl.focus(); toast('일정 이름을 적어 주세요.'); return; }
    if (!date) { dateEl.focus(); toast('날짜도 골라 주세요.'); return; }
    if (daysFromToday(date) < 0) { toast('지난 날짜는 넣을 수 없어요.'); return; }
    if (state.ddays.length >= 6) { toast('일정은 6개까지 넣을 수 있어요.'); return; }
    if (state.ddays.some(d => d.name === name && d.date === date)) { toast('이미 넣어 둔 일정이에요.'); return; }
    state.ddays.push({ id: String(Date.now()), name: name.slice(0, 16), date });
    save();
    nameEl.value = '';
    dateEl.value = '';
    renderDdays();
    toast(`${name} ${dLabel(date)}, 넣었어요.`);
    if (state.current) renderResult(rebuildCurrent());
  }

  function openSheet() {
    renderDdays();
    $('#ddayDate').min = isoDate();
    $('#ddaySheet').hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeSheet() {
    $('#ddaySheet').hidden = true;
    document.body.style.overflow = '';
  }

  /* ---------- 단축어 안내 ---------- */
  function openShortcut() {
    $('#shortcutSheet').hidden = false;
    document.body.style.overflow = 'hidden';
    $('#shortcutSheet .icon-btn').focus({ preventScroll: true });
  }
  function closeShortcut() {
    if ($('#shortcutSheet').hidden) return;
    $('#shortcutSheet').hidden = true;
    document.body.style.overflow = '';
    $('#shortcutBtn').focus({ preventScroll: true });
  }

  /* ---------- toast ---------- */
  let toastTimer = 0;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
  }

  /* ---------- 복사 ---------- */
  async function writeClipboard(text, okMsg) {
    try {
      await navigator.clipboard.writeText(text);
      toast(okMsg);
    } catch (e) {
      // 클립보드가 막힌 브라우저는 임시 입력으로 대신
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); toast(okMsg); }
      catch (err) { toast('복사가 안 됐어요. 직접 골라 주세요.'); }
      ta.remove();
    }
  }

  async function copyResult() {
    const v = state.current;
    if (!v) return;
    const s = savings(v);
    const lines = [
      `노파민 판정 — ${TYPES[v.type].label}${v.near ? ` · ${v.near.name} ${dLabel(v.near.date)}` : ''}`,
      v.lead ? v.lead : '',
      v.line,
      '',
      v.money > 0 ? `1년 모으면 ${won(s.money)} (${state.freq === 'week' ? '주 1회' : '매일'} 기준)` : '',
      v.minutes > 0 ? `시간은 1년 모으면 ${s.timeText}` : '',
      v.kcal > 0 ? `몸무게는 1년 모으면 ${s.kg >= 0.1 ? '-' + s.kg.toFixed(1) : '-0.1'}kg` : '',
      '',
      '노파민 — 누르기 전에 10초, 1년 모으면 이만큼'
    ].filter(Boolean);
    await writeClipboard(lines.join('\n'), '결과를 복사했어요.');
  }

  /* ---------- 초기화 ---------- */
  function initChips() {
    const box = $('#chips');
    CHIPS.forEach(c => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.dataset.type = c.type;
      const dot = document.createElement('span');
      dot.className = 'dot';
      b.append(dot, document.createTextNode(c.label));
      b.addEventListener('click', () => {
        $('#impulse').value = c.text;
        $('#money').value = c.money ? Number(c.money).toLocaleString('ko-KR') : '';
        $('#minutes').value = c.minutes;
        $('#kcal').value = c.kcal;
        autoGrow();
        // 칩 하나로 바로 판정까지 (한 번 눌러 체험)
        $('#judgeBtn').click();
      });
      box.appendChild(b);
    });
  }

  function initPresets() {
    const box = $('#ddayPresets');
    PRESETS.forEach(p => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'preset';
      b.textContent = p;
      b.addEventListener('click', () => {
        $('#ddayName').value = p;
        $('#ddayDate').focus();
      });
      box.appendChild(b);
    });
  }

  function autoGrow() {
    const el = $('#impulse');
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 150) + 'px';
  }

  function init() {
    load();
    initChips();
    initPresets();
    renderDdays();
    renderLedger();
    $('#ddayDate').min = isoDate();

    $('#impulse').addEventListener('input', autoGrow);
    $('#money').addEventListener('input', e => commas(e.target));
    $('#minutes').addEventListener('input', e => { e.target.value = e.target.value.replace(/[^\d]/g, ''); });
    $('#kcal').addEventListener('input', e => { e.target.value = e.target.value.replace(/[^\d]/g, ''); });

    $('#judgeBtn').addEventListener('click', () => {
      const v = buildVerdict();
      if (!v) return;
      state.current = v;
      renderResult(v);
      openVerdict(v);
    });

    $('#impulse').addEventListener('keydown', e => {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        $('#judgeBtn').click();
      }
    });

    $('#exampleBtn').addEventListener('click', () => {
      $('#impulse').value = '새벽에 치킨 시킬까';
      $('#money').value = '23,000';
      $('#minutes').value = '';
      $('#kcal').value = '1600';
      autoGrow();
      $('#judgeBtn').click();
    });

    $$('.seg button').forEach(b => b.addEventListener('click', () => {
      state.freq = b.dataset.freq;
      if (state.current) { updateNumbers(state.current); }
      $$('.seg button').forEach(x => x.classList.toggle('on', x === b));
    }));

    $('#resistBtn').addEventListener('click', () => {
      if (!state.current || $('#resistBtn').disabled) return;
      recordResist(state.current);
    });
    $('#vResist').addEventListener('click', () => {
      if (!state.current || $('#vResist').disabled) return;
      recordResist(state.current);
    });
    $('#copyBtn').addEventListener('click', copyResult);

    $('#vDoIt').addEventListener('click', closeVerdict);
    $('#verdictClose').addEventListener('click', closeVerdict);
    $('#verdictScrim').addEventListener('click', closeVerdict);

    $('#ddayPill').addEventListener('click', openSheet);
    $('#resultDdayHint').addEventListener('click', openSheet);
    $$('[data-close]').forEach(el => el.addEventListener('click', closeSheet));
    $('#shortcutBtn').addEventListener('click', openShortcut);
    $$('[data-sclose]').forEach(el => el.addEventListener('click', closeShortcut));
    $('#copyUrlBtn').addEventListener('click', () => writeClipboard($('#shortcutUrl').textContent.trim(), '주소를 복사했어요.'));
    $('#ddayAdd').addEventListener('click', addDday);
    $('#ddayName').addEventListener('keydown', e => { if (e.key === 'Enter') addDday(); });
    $('#ddayDate').addEventListener('keydown', e => { if (e.key === 'Enter') addDday(); });

    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      if (!$('#verdict').hidden) closeVerdict();
      else if (!$('#shortcutSheet').hidden) closeShortcut();
      else if (!$('#ddaySheet').hidden) closeSheet();
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
