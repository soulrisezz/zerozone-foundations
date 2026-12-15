/*! SPARK Q 4.0 · IQX · © 2026 윤종석 · ZEROZONE · 개인 비상업적 사용, 무단 재배포 금지. LICENSE.txt */
(() => {
 'use strict';
 const host = 'https://iqx-weekly.sooasim.chatgpt.site';
 const local = location.origin === host;
 const weekly = document.getElementById('weekly'), app = document.getElementById('app');
 const tab = document.getElementById('rankTab'), originalTitle = document.title;
 const $ = selector => weekly.querySelector(selector), all = selector => [...weekly.querySelectorAll(selector)];
 const controls = all('[data-rk-track],[data-rk-n]');
 const results = $('#rk-results'), total = $('#rk-total'), refresh = $('#rk-refresh');
 const join = $('#rk-join'), info = $('#rk-info'), profile = $('#rk-profile');
 const pager = $('.rk-pages'), previous = $('#rk-prev'), next = $('#rk-next');
 const text = (tag, value, cls) => {
  const node = document.createElement(tag);
  node.textContent = value;
  if (cls) node.className = cls;
  return node;
 };
 const route = () => /^#ranking(?:\?|$)/.test(location.hash);
 const format = (n, scale = 1, suffix = '') => Number.isFinite(n) ? (n * scale).toFixed(1) + suffix : '—';
 const seconds = n => Number.isFinite(n) ? (n / 1000).toFixed(2) + '초' : '—';
 const podium = `<svg viewBox="0 0 128 76" aria-hidden="true" fill="none">
 <rect x="2" y="35" width="43" height="38" rx="6" fill="#d4dbff"/><rect x="83" y="45" width="43" height="28" rx="6" fill="#d4dbff"/>
 <rect x="41" y="19" width="46" height="54" rx="6" fill="#3953ef"/>
 <path d="m64 0 3 5.4 6 1-4.5 4.4.9 6.1-5.4-2.8-5.4 2.8 1-6.1-4.6-4.4 6-1z" fill="#97cb2b"/>
 <path d="m59 41 6-5v19" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
 <path d="M20 49c0-6 10-6 10 0 0 3-8 6-10 11h10m69-7q9-2 9 2 0 3-5 4 5 0 5 3 0 4-9 3" stroke="#5063be" stroke-width="3" stroke-linecap="round"/>
 </svg>`;
 let track = 'human', n = 30, page = 1, me = null, before = null, ticket = 0;
 let boardAbort, memberAbort;
 const title = () => (track === 'ai' ? 'AI' : '직접 풀기') + ' · ' + n + '문항';
 const params = () => '?track=' + track + '&n=' + n;
 function address() {
  const hash = '#ranking' + params() + (page > 1 ? '&page=' + page : '');
  try { window.history.replaceState(window.history.state, '', hash) } catch {}
 }
 function selection() {
  controls.forEach(button => {
   const pressed = button.dataset.rkTrack === track || Number(button.dataset.rkN) === n;
   button.setAttribute('aria-pressed', String(pressed));
  });
  $('#rk-min').textContent = '정시 응답 ' + (n === 30 ? 20 : 200) + '개 이상';
  $('#rk-pitch').textContent = track === 'ai' ? 'AI 참가 키로 모델을 연결하고 실력을 겨뤄 보세요.' : '한 문제에 3~10초, 여섯 가지 유형에 도전하세요.';
  const account = host + '/?n=' + n + '&track=' + track + '&account=1';
  info.href = account + '#member';
  info.textContent = me?.profile ? '내 정보' : '가입 · 내 정보';
  join.href = account;
  join.textContent = track === 'ai' ? 'AI 순위전 참가하기' : '순위전 참가하기';
  profile.hidden = true;
  profile.textContent = '';
  if (!me?.profile || !Array.isArray(me.attempts)) return;
  const active = me.attempts.find(a => a.status === 'active');
  const attempt = me.attempts.find(a => a.track === track && a.n === n);
  const prefix = me.profile.name + ' 님 · ';
  profile.hidden = false;
  if (active) {
   const size = active.n === 300 ? 300 : 30;
   profile.textContent = prefix + (active.track === 'ai' ? 'AI' : '직접 풀기') + ' ' + size + '문항을 진행 중입니다. 응시 시간이 계속 흐릅니다.';
   if (active.track === 'human') {
    join.href = host + '/play?n=' + size;
    join.textContent = size + '문항 이어 풀기';
   } else {
    join.href = host + '/?n=' + size + '&track=ai&account=1';
    join.textContent = 'AI 응시 정보 보기';
   }
  } else if (attempt) {
   const result = !attempt.qualified ? '정시 응답 부족으로 순위 제외' : !me.profile.visible ? '나만 보기' :
    attempt.rank ? attempt.rank + '위' : '집계 중';
   profile.textContent = prefix + title() + ' · ' + format(attempt.iqx) + '점 · ' + result;
   join.textContent = '내 기록 보기';
  } else {
   profile.textContent = prefix + '이번 주 ' + title() + '에 참가할 수 있습니다.';
   if (track === 'human') {
    join.href = host + '/play?n=' + n;
    join.textContent = n + '문항 도전하기';
   } else join.textContent = 'AI 참가 키 관리';
  }
 }
 function draw(data) {
  const pages = Math.max(1, Math.ceil(data.total / 20));
  if (!data.entries.length && page > 1) {
   page = 1;
   address();
   return readBoard();
  }
  $('#rk-week').textContent = data.week;
  const end = new Date(data.closes_at);
  if (Number.isFinite(end.getTime())) {
   $('#rk-until').dateTime = end.toISOString();
   const parts = Object.fromEntries(new Intl.DateTimeFormat('ko-KR', {
    timeZone:'Asia/Seoul', month:'numeric', day:'numeric', hour:'2-digit', minute:'2-digit', hourCycle:'h23'
   }).formatToParts(end).map(v => [v.type, v.value]));
   $('#rk-until').textContent = `${parts.month}월 ${parts.day}일 ${parts.hour}:${parts.minute} KST 마감`;
  }
  const table = document.createElement('table');
  table.append(text('caption',title() + ' 주간 순위'));
  const top = table.createTHead().insertRow();
  for (const label of ['순위','이름','IQX','정답률','응답 시간']) {
   const th = text('th', label);
   th.scope = 'col';
   top.append(th);
  }
  const body = table.createTBody();
  for (const record of data.entries) {
   const tr = body.insertRow(), rank = record.rank;
   const medal = [1,2,3].includes(rank) ? ' rk-' + rank : '';
   tr.insertCell().append(text('span', rank, 'rk-place' + medal));
   const name = tr.insertCell();
   name.textContent = record.name;
   if (local && record.mine === true) {
    tr.className = 'rk-mine';
    name.append(text('span', '나', 'rk-me'));
   }
   name.append(text('span', seconds(record.median_rt_ms), 'rk-time'));
   tr.insertCell().textContent = format(record.iqx);
   tr.insertCell().textContent = format(record.accuracy,100,'%');
   tr.insertCell().textContent = seconds(record.median_rt_ms);
  }
  results.replaceChildren(table);
  if (!data.entries.length) {
   const empty = text('div','','rk-empty');
   empty.innerHTML = podium;
   empty.append(text('h3','첫 기록의 주인공이 되어 보세요'),text('p',title() + ' 부문에 아직 공개된 기록이 없습니다.'));
   results.append(empty);
  }
  total.textContent = '공개 기록 ' + data.total.toLocaleString('ko-KR') + '명';
  pager.hidden = pages === 1;
  $('#rk-page').textContent = page + ' / ' + pages;
  previous.disabled = page === 1;
  next.disabled = page >= pages;
 }
 async function readBoard() {
  const id = ++ticket;
  boardAbort?.abort();
  const request = boardAbort = new AbortController();
  const timeout = setTimeout(() => request.abort(), 12000);
  refresh.disabled = true;
  pager.hidden = true;
  total.textContent = '순위 확인 중';
  results.setAttribute('aria-busy','true');
  results.replaceChildren(text('div','공개 기록을 불러오고 있습니다.','rk-empty'));
  try {
   const response = await fetch(host + '/api/board' + params() + '&page=' + page, {
    credentials: local ? 'same-origin' : 'omit', cache:'no-store', redirect:'error',
    referrerPolicy:'no-referrer', signal:request.signal
   });
   if (!response.ok) throw Error();
   const data = await response.json();
   if (id !== ticket) return;
   if (!Array.isArray(data.entries) || !Number.isSafeInteger(data.total) || data.total < 0 || !data.week) throw Error();
   draw(data);
  } catch {
   if (id !== ticket) return;
   total.textContent = '순위 조회 실패';
   const empty = text('div','','rk-empty');
   const retry = text('button','다시 불러오기');
   retry.onclick = reload;
   empty.append(text('p','순위를 불러오지 못했습니다. 네트워크 연결을 확인하세요.'),retry);
   const link = text('a','공식 순위표에서 확인');
   link.href = host + '/' + params();
   empty.append(link);
   results.replaceChildren(empty);
  } finally {
   clearTimeout(timeout);
   if (id === ticket) {
    refresh.disabled = false;
    results.setAttribute('aria-busy','false');
   }
  }
 }
 async function readMember() {
  if (!local) return;
  memberAbort?.abort();
  const request = memberAbort = new AbortController();
  const timeout = setTimeout(() => request.abort(), 12000);
  try {
   const response = await fetch('/api/me', {headers:{'X-IQX':'1'}, credentials:'same-origin', cache:'no-store', redirect:'error', signal:request.signal});
   const state = response.ok ? await response.json() : null;
   if (request === memberAbort) me = state;
  } catch {
   if (request === memberAbort) me = null;
  } finally {
   clearTimeout(timeout);
   if (request === memberAbort && !weekly.hidden) selection();
  }
 }
 function reload(){ readBoard(); readMember() }
 function manualPage(step) {
  page += step;
  address();
  readBoard();
  $('.rk-board').focus();
 }
 controls.forEach(b => b.onclick = () => {
  if (b.getAttribute('aria-pressed') === 'true') return;
  track = b.dataset.rkTrack || track;
  n = Number(b.dataset.rkN) || n;
  page = 1;
  address();
  selection();
  readBoard();
 });
 refresh.onclick = reload;
 previous.onclick = () => manualPage(-1);
 next.onclick = () => manualPage(1);
 function current(node, yes) {
  if (!node) return;
  node.classList.toggle('active',yes);
  if (yes) node.setAttribute('aria-current','page');
  else node.removeAttribute('aria-current');
 }
 function leave() {
  if (weekly.hidden) return;
  ++ticket;
  boardAbort?.abort();
  memberAbort?.abort();
  memberAbort = null;
  me = null;
  weekly.hidden = true;
  app.hidden = false;
  current(tab,false);
  current(before.tab,true);
  document.title = originalTitle;
  profile.replaceChildren();
  results.replaceChildren();
  app.focus({preventScroll:true});
  window.scrollTo(0,before.scroll);
 }
 function enter() {
  if (!route()) return leave();
  if (weekly.hidden) {
   const hold = !!app.querySelector('.exam,#raw,#conf,#seed,#paperRows');
   before = {tab:document.querySelector('.top nav .active'),scroll:window.scrollY,hold};
   current(before.tab,false);
   current(tab,true);
   $('#rk-return').hidden = !hold;
   all('a').forEach(a => {
    if (hold) {a.target = '_blank';a.rel = 'noopener'}
    else a.removeAttribute('target');
   });
   weekly.hidden = false;
   app.hidden = true;
   document.title = '주간 랭킹 · SPARK Q';
   window.scrollTo(0,0);
   weekly.focus({preventScroll:true});
  }
  const options = new URLSearchParams(location.hash.split('?')[1]);
  track = options.get('track') === 'ai' ? 'ai' : 'human';
  n = options.get('n') === '300' ? 300 : 30;
  page = /^[1-9]\d{0,5}$/.test(options.get('page')) ? Number(options.get('page')) : 1;
  selection();
  reload();
 }
 function close() {
  window.history.replaceState(null, '', location.pathname + location.search);
  leave();
 }
 tab.onclick = () => {
  if (!weekly.hidden) return weekly.focus();
  location.hash = 'ranking';
 };
 $('#rk-return').onclick = close;
 document.addEventListener('click', e => {
  if (weekly.hidden) return;
  const b = e.target.closest('.top [data-act]');
  if (!b || !['method','history','home'].includes(b.dataset.act)) return;
  close();
  if (before.hold && b.dataset.act === 'home') e.stopPropagation();
 },true);
 window.addEventListener('hashchange', enter);
 window.addEventListener('pageshow', e => { if (e.persisted && !weekly.hidden) enter() });
 if (route()) enter();
})();

