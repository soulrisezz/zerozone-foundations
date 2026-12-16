/*! SPARK Q 4.4 · IQX · © 2026 윤종석 · ZEROZONE · 개인 비상업적 사용, 무단 재배포 금지. LICENSE.txt */
(() => {
 'use strict';
 const weeklyIndex=raw=>Number.isFinite(raw)&&raw>=0&&raw<=100?(40+1.2*(Math.round(raw*10)/10)).toFixed(1):'—';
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
 let lastPage=1,week='',motion=0,memberFailed=false,confirmed=false,chosen=false;
 const menu=document.getElementById('join-menu'),shareBtn=document.getElementById('share-menu');
 const mine=$('#rank-me'),pass=$('#member-pass'),action=$('#my-action');
 const homepage=()=>!!app.querySelector('.front');
 const personal=()=>/^#my-rank(?:\?|$)/.test(location.hash);
 const route = () => /^#ranking(?:\?|$)/.test(location.hash);
 const format = (n, scale = 1, suffix = '') => Number.isFinite(n) ? (n * scale).toFixed(1) + suffix : '—';
 const rate=(hit,count)=>Number.isSafeInteger(hit)&&hit>=0&&hit<=count?format(hit/count,100,'%'):'—';
 function addScores(panel,row,count){
  panel.append(text('span','주간 지수 '+weeklyIndex(row.iqx),'mine-points'),text('span','정답률 '+rate(row.n_hit,count),'mine-rate'));
 }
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
  if(!route()&&!personal())return;
  const hash = (personal()?'#my-rank':'#ranking') + params() + (page > 1 ? '&page=' + page : '');
  try { window.history.replaceState(window.history.state, '', hash) } catch {}
 }
 const ghHome='https://soulrisezz.github.io/zerozone-foundations/spark/';
 const pinKey='spark.weekly.public.41';
 const pinBar=$('#pin-bar'),pinAction=$('#pin-action'),pinNote=$('#pin-explain');
 let pinned=null,pinRecord=null,pinRequest,pinBusy=false,pinFailure=false;
 function forget(){
  pinRequest?.abort();pinRequest=null;
  pinned=null;pinRecord=null;pinFailure=false;
  try{localStorage.removeItem(pinKey)}catch{}
 }
 function inWeek(){
  const now=new Date();
  const weekStart=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()-((now.getUTCDay()+6)%7)));
  const year=new Date(+weekStart+259200000).getUTCFullYear();
  return year+'-W'+String(1+Math.floor((+weekStart+259200000-Date.UTC(year,0,1))/604800000)).padStart(2,'0');
 }
 function receivePin(){
  if(local)return;
  const params=new URLSearchParams(location.hash.split('?')[1]);
  const seen=personal()&&params.has('link');
  let x;
  if(seen){
   x={pin:params.get('link'),week:params.get('week'),track:params.get('track'),n:Number(params.get('n'))};
   params.delete('link');params.delete('week');
   history.replaceState(null,'','#my-rank?'+params.toString());
  }else try{x=JSON.parse(localStorage.getItem(pinKey))}catch{}
  if(x&&typeof x.pin==='string'&&/^[A-Za-z0-9_-]{32,216}$/.test(x.pin)&&x.week===inWeek()&&[30,300].includes(x.n)&&['human','ai'].includes(x.track)){
   pinned=x;
   if(!route()&&!personal()){track=x.track;n=x.n}
   if(seen)try{localStorage.setItem(pinKey,JSON.stringify(x))}catch{}
  }else if(x)forget();
 }
 async function lookup(){
  if(local||!pinned)return;
  if(inWeek()!==pinned.week){forget();selection();return}
  pinRequest?.abort();
  const request=pinRequest=new AbortController(),timer=setTimeout(()=>request.abort(),12000);
  const key=params();
  pinFailure=false;
  try{
   const r=await fetch(host+'/public-position',{method:'POST',mode:'cors',headers:{'Content-Type':'text/plain;charset=UTF-8'},credentials:'omit',
    cache:'no-store',redirect:'error',referrerPolicy:'strict-origin',signal:request.signal,body:JSON.stringify({pin:pinned.pin,track,n})});
   if(!r.ok)throw Error();
   const {entry,week:period}=await r.json();
   if(request!==pinRequest||key!==params())return;
   if(period!==pinned.week){forget();selection();return}
   pinRecord={key,entry:entry&&Number.isSafeInteger(entry.rank)&&entry.rank>0&&typeof entry.name==='string'&&Number.isFinite(entry.iqx)?entry:null};
  }catch{
   if(request===pinRequest){pinFailure=true;pinRecord=null}
  }finally{
   clearTimeout(timer);
   if(request===pinRequest&&!weekly.hidden)selection();
  }
 }
 pinAction.onclick=async()=>{
  if(!local){forget();selection();return}
  if(pinBusy)return;
  pinBusy=true;pinAction.disabled=true;
  const request=new AbortController(),timeout=setTimeout(()=>request.abort(),12000);
  try{
   const r=await fetch('/api/pin',{method:'POST',mode:'same-origin',credentials:'same-origin',referrerPolicy:'strict-origin',
    headers:{'X-IQX':'1','Content-Type':'application/json'},body:'{}',signal:request.signal,redirect:'error',cache:'no-store'});
   if(!r.ok)throw Error();
   const data=await r.json();
   if(!/^[A-Za-z0-9_-]{32,216}$/.test(data.pin)||!/^\d{4}-W\d{2}$/.test(data.week))throw Error();
   location.assign(ghHome+'#my-rank'+params()+'&week='+data.week+'&link='+data.pin);
  }catch{
   pinNote.textContent='이번 주 공개 여부와 로그인 상태를 확인한 뒤 다시 시도하세요.';
  }finally{clearTimeout(timeout);pinBusy=false;pinAction.disabled=false}
 };
 const details=text('span','','pass-record');
 details.id='pass-record';
 $('#pass-name').after(details);
 pass.setAttribute('aria-describedby','pass-name pass-record');
 function showCertificate(registered){
  const raw=registered
   ? (Array.isArray(me.records)?me.records.find(r=>r?.track===track&&r.n===n):null)
   : window.SparkCertificateSample?.(track,n);
  const valid=raw?.track===track && raw.n===n && Number.isSafeInteger(raw.attempts) && raw.attempts>0 &&
   typeof raw.qualified==='boolean' && Number.isFinite(raw.iqx) && raw.iqx>=0 && raw.iqx<=100 &&
   typeof raw.finishedAt==='string' && raw.finishedAt.endsWith('Z') && Number.isFinite(Date.parse(raw.finishedAt));
  const r=valid?raw:null;
  const recordKey=r?JSON.stringify([r.track,r.n,r.finishedAt,r.attempts,r.iqx,r.qualified]):'';
  // The links and any pending PDF belong to exactly one visible record.
  if(pass.dataset.track!==track || pass.dataset.n!==String(n) || pass.dataset.recordKey!==recordKey ||
     pass.hasAttribute('data-certificate')!==registered)
   window.dispatchEvent(new Event('spark-identity-reset'));
  pass.dataset.track=track;
  pass.dataset.n=String(n);
  pass.dataset.recordKey=recordKey;
  pass.toggleAttribute('data-certificate',registered);
  pass.toggleAttribute('data-cert-sample',!registered);
  pass.classList.toggle('is-member',registered);
  pass.setAttribute('aria-label',registered?'내 회원증 · 회원 인증서 PDF 내려받기':'회원 인증서 견본 PDF 내려받기');
  $('#pass-kind').textContent=registered?'회원증':'견본';
  $('#pass-name').textContent=registered?me.profile.name:'회원 인증서';
  $('#pass-cta').textContent=registered?'인증서 PDF':'견본 PDF';

  const division=text('span',title(),'pass-division');
  details.replaceChildren(division);
  if(!r){
   details.append(text('span',registered?'최근 30일간 채점된 기록이 없습니다.':'회원 인증서 미리보기','pass-empty'));
   return;
  }
  if(!r.qualified)division.append(text('span','순위 제외','pass-excluded'));
  const stats=text('span','','pass-stats');
  const points=text('span','','pass-points'),tries=text('span','','pass-tries');
  points.append(text('span','주간 지수'),text('strong',weeklyIndex(r.iqx)));
  tries.append(text('span','시도 횟수'),text('strong',String(r.attempts)),text('span','회','pass-scale'));
  stats.append(points,tries);
  const kst=new Date(Date.parse(r.finishedAt)+9*3600000).toISOString().slice(0,19).replace('T',' ');
  const when=text('span','','pass-when');
  const time=text('time',kst);
  time.setAttribute('datetime',r.finishedAt);
  when.append(text('span','검사 일시 (KST)'),time);
  details.append(stats,when);
 }
 receivePin();
 function selection() {
  profile.hidden=true;
  profile.textContent='';
  controls.forEach(button => {
   const pressed = button.dataset.rkTrack === track || Number(button.dataset.rkN) === n;
   button.setAttribute('aria-pressed', String(pressed));
  });
  $('#rk-min').textContent = '정시 응답 ' + (n === 30 ? 20 : 200) + '개 이상';
  $('#rk-pitch').textContent = track === 'ai' ? 'AI 참가 키로 모델을 연결하고 실력을 겨뤄 보세요.' : '한 문제에 3~10초, 여섯 가지 유형에 도전하세요.';
  const account = host + '/?n=' + n + '&track=' + track + '&account=1';
  info.href=account+'#member';
  info.textContent=me?.profile?'내 정보':'가입 · 내 정보';
  menu.href=info.href;
  menu.textContent=me?.profile?'내 정보':'회원가입';
  join.href=account+'#member';
  join.textContent=track==='ai'?'AI 순위전 참가하기':'순위전 참가하기';
  const registered=!!me?.profile;
  const attempts=registered&&Array.isArray(me.attempts)?me.attempts:[];
  const attempt=attempts.find(a=>a.track===track&&a.n===n);
  const active=attempts.find(a=>a.status==='active');
  const name=registered?me.profile.name:'';
  const published=registered && me.profile.visible && attempt?.qualified && Number.isSafeInteger(attempt.rank)&&attempt.rank>0;
  const score=$('#my-score'),note=$('#my-note');
  score.replaceChildren();
  $('#my-class').textContent=title();
  showCertificate(registered);
  $('#rk-share').onclick=()=>window.SparkShare.open({track,n,week,...(published?{rank:attempt.rank,score:attempt.iqx,hits:attempt.n_hit}:{})});
  pinBar.hidden=local?!published:!pinned;
  pinAction.textContent=local?'GitHub 메인에 내 공개 순위 고정 ↗':'고정 해제';
  pinNote.textContent=local?'이번 주에 한해 이 기기에 연결합니다. 공용 기기에서는 사용하지 마세요.':'이 기기에 고정된 공개 기록입니다.';
  if(!local&&pinned){
   const found=pinRecord?.key===params()?pinRecord:undefined;
   const row=found?.entry;
   action.href=host+'/spark/#my-rank'+params();
   action.textContent='내 정보 · 회원증';
   if(row){
    score.append(text('strong',row.rank.toLocaleString('ko-KR')+'위','rank-focus'));
    addScores(score,row,n);
    note.textContent=row.name+' 님 · 정답 '+row.n_hit+' / '+n+' · 이번 주 공개 기록';
    $('#rk-share').onclick=()=>window.SparkShare.open({track,n,week:pinned.week,rank:row.rank,score:row.iqx,hits:row.n_hit});
   }else{
    score.append(text('strong',pinFailure?'연결을 확인해 주세요':found?'공개 기록 없음':'내 순위 확인 중'));
    note.textContent=pinFailure?'잠시 후 새로고침해 주세요.':'공개된 이번 주 기록만 표시됩니다.';
   }
   return;
  }
  if(!registered){
    score.append(text('strong',memberFailed?'다시 연결해 주세요':!local?'이번 주 내 기록은?':confirmed?'내 순위를 확인하세요':'회원 정보 확인 중'));
    note.textContent=memberFailed?'회원 정보를 불러오지 못했습니다. 새로고침을 눌러 주세요.':
      !local?'회원 화면에서 내 순위와 회원증을 확인할 수 있어요.':
      me?.signed_in?'표시 이름을 등록하고 순위전에 참여하세요.':'로그인 후 순위전 기록과 나만의 회원 인증서를 확인하세요.';
    action.textContent=local?(me?.signed_in?'회원가입':'가입 · 로그인'):'내 순위 및 회원증';
    action.href=local?info.href:host+'/spark/#my-rank'+params();
    return;
  }
  if(active){
   const size=active.n===300?300:30;
   join.href=active.track==='ai'?host+'/?account=1&track=ai&n='+size+'#member':host+'/play?n='+size;
   join.textContent=active.track==='ai'?'AI 응시 정보':size+'문항 이어 풀기';
  }else if(attempt){
   join.textContent='내 기록 보기';
  }else if(track==='human'){
   join.textContent=n+'문항 도전하기';
   join.href=host+'/play?n='+n;
  }else join.textContent='AI 참가 키 관리';
  action.href=join.href;
  action.textContent=join.textContent;
  if(active&&active!==attempt) {
   profile.textContent=(active.track==='ai'?'AI':'직접 풀기')+' '+active.n+'문항 순위전이 진행 중입니다. 응시 시간이 계속 흐릅니다.';
   profile.hidden=false;
  }else profile.hidden=true;
  if(!attempt||attempt.status==='active'){
   score.append(text('strong',attempt?'순위전 진행 중':'첫 기록을 남겨 보세요'));
   note.textContent=attempt?'응시 시간이 계속 흐르고 있습니다.':name+' 님, 이 부문의 주간 기록이 아직 없어요.';
   return;
  }
  const label=published?attempt.rank.toLocaleString('ko-KR')+'위':!attempt.qualified?'순위 제외':!me.profile.visible?'나만 보기':'집계 중';
  score.append(text('strong',label,published?'rank-focus':''));
  addScores(score,attempt,n);
  note.textContent=name+' 님 · 정답 '+attempt.n_hit+' / '+n+(published?' · 이번 주 공개 기록':!attempt.qualified?' · 정시 응답 부족':!me.profile.visible?' · 공개 동의 후 순위 표시':'');
 }
 function draw(data) {
  const size=data.page_size===20?20:10;
  const pages=lastPage=Math.max(1,Math.ceil(data.total/size));
  week=data.week;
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
  for (const label of ['순위','이름','주간 지수','정답률','응답 시간']) {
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
   tr.insertCell().textContent = weeklyIndex(record.iqx);
   tr.insertCell().textContent = format(record.accuracy,100,'%');
   tr.insertCell().textContent = seconds(record.median_rt_ms);
  }
  const start=(page-1)*size+1,endPos=start+data.entries.length-1;
  $('#rk-range').textContent=data.entries.length?start+'–'+endPos+'번째 참가자':'공개 순위';
  $('.rk-gesture').hidden=pages===1;
  results.replaceChildren(table);
  if(motion&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches&&table.animate){
   table.animate([{opacity:0,transform:'translateX('+(motion*12)+'%)'},{opacity:1,transform:'translateX(0)'}],{duration:310,easing:'cubic-bezier(.18,.73,.28,1)'});
  }
  motion=0;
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
  if(!motion) pager.hidden=true;
  previous.disabled=next.disabled=true;
  total.textContent = '순위 확인 중';
  results.setAttribute('aria-busy','true');
  if(!motion){
   results.replaceChildren(text('div','공개 기록을 불러오고 있습니다.','rk-empty'));
   $('#rk-range').textContent='공개 순위';
   $('.rk-gesture').hidden=true;
  }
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
   motion=0;
   pager.hidden=true;$('.rk-gesture').hidden=true;
   $('#rk-range').textContent='공개 순위';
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
  if (!local) return lookup();
  memberAbort?.abort();
  const request = memberAbort = new AbortController();
  const timeout = setTimeout(() => request.abort(), 12000);
  try {
   const response = await fetch('/api/me', {headers:{'X-IQX':'1'}, credentials:'same-origin', cache:'no-store', redirect:'error', signal:request.signal});
   const state = response.ok ? await response.json() : null;
   if(request===memberAbort){
    if(!state)throw Error('profile');
    if(me?.profile?.name!==state.profile?.name)window.dispatchEvent(new Event('spark-identity-reset'));
    me=state;confirmed=true;memberFailed=false;
    if(!chosen&&Array.isArray(me.attempts)){
     const best=me.attempts.find(item=>item.rank>0)||me.attempts.find(item=>item.status==='active')||me.attempts[0]||me.records?.[0];
     if(best&&['ai','human'].includes(best.track)&&[30,300].includes(best.n)&&(track!==best.track||n!==best.n)){
      track=best.track;n=best.n;page=1;motion=0;
      if(!weekly.hidden)readBoard();
     }
    }
   }
  } catch {
   if (request === memberAbort) {me=null;memberFailed=true;confirmed=true;window.dispatchEvent(new Event('spark-identity-reset'))}
  } finally {
   clearTimeout(timeout);
   if (request === memberAbort && !weekly.hidden) selection();
  }
 }
 function reload(){ motion=0;readBoard();readMember() }
 function manualPage(step) {
  if(refresh.disabled||page+step<1||page+step>lastPage||pager.hidden)return;
  const jump=results.getBoundingClientRect().top<-50;
  chosen=true;
  page+=step;motion=step;
  address();
  readBoard();
  results.focus({preventScroll:true});
  if(jump)results.scrollIntoView({block:'start'});
 }
 let touch;
 results.addEventListener('touchstart',e=>{
  touch=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;
 },{passive:true});
 results.addEventListener('touchcancel',()=>{touch=null},{passive:true});
 results.addEventListener('touchend',e=>{
  if(!touch||!e.changedTouches.length)return;
  const [p]=e.changedTouches,dx=p.clientX-touch.x,dy=p.clientY-touch.y;
  touch=null;
  if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.7)manualPage(dx<0?1:-1);
 },{passive:true});
 results.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey)return;
  e.preventDefault();manualPage(e.key==='ArrowRight'?1:-1);
 });
 controls.forEach(b => b.onclick = () => {
  if (b.getAttribute('aria-pressed') === 'true') return;
  chosen=true;motion=0;
  track = b.dataset.rkTrack || track;
  n = Number(b.dataset.rkN) || n;
  page = 1;
  address();
  selection();
  readBoard();lookup();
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
 function hide(){
  ++ticket;boardAbort?.abort();memberAbort?.abort();memberAbort=null;pinRequest?.abort();pinRequest=null;
  window.dispatchEvent(new Event('spark-identity-reset'));
  results.replaceChildren();weekly.hidden=true;weekly.classList.remove('inline-board');
 }
 function leave(){
  if(!before)return;
  const restore=before;
  before=null;
  app.hidden=false;
  current(tab,false);current(restore.tab,true);
  document.title=originalTitle;
  app.focus({preventScroll:true});window.scrollTo(0,restore.scroll);
 }
 function options(){
  const query=new URLSearchParams(location.hash.split('?')[1]);
  chosen=query.has('track')||query.has('n')||query.has('page');
  if(chosen){
   track=query.get('track')==='ai'?'ai':'human';
   n=query.get('n')==='300'?300:30;
  }
  page=/^[1-9]\d{0,5}$/.test(query.get('page'))?Number(query.get('page')):1;
 }
 function homePanel(){
  if(!homepage())return hide();
  weekly.classList.add('inline-board');
  weekly.hidden=false;
  $('#rk-return').hidden=true;
  all('a').forEach(a=>a.removeAttribute('target'));
  selection();reload();
 }
 function enter() {
  if(!route()){
   leave();
   if(personal())options();
   homePanel();
   if(personal()&&homepage())requestAnimationFrame(()=>{
    mine.focus({preventScroll:true});mine.scrollIntoView({block:'center'});
   });
   return;
  }
  if(!before){
   const hold=!!app.querySelector('.exam,#raw,#conf,#seed,#paperRows');
   before={tab:document.querySelector('.top nav .active'),scroll:window.scrollY,hold};
   current(before.tab,false);current(tab,true);
   $('#rk-return').hidden=!hold;
   all('a').forEach(a=>{
    if(hold){a.target='_blank';a.rel='noopener'}else a.removeAttribute('target');
   });
   app.hidden=true;weekly.hidden=false;
   weekly.classList.remove('inline-board');
   document.title='주간 랭킹 · SPARK Q';
   window.scrollTo(0,0);weekly.focus({preventScroll:true});
  }
  options();selection();reload();
 }
 function close(){
  window.history.replaceState(null,'',location.pathname+location.search);
  leave();homePanel();
 }
 tab.onclick=()=>{
  if(route())return weekly.focus();
  location.hash='ranking'+params();
 };
 $('#rk-return').onclick=close;
 shareBtn.onclick=()=>route()?$('#rk-share').click():window.SparkShare.open();
 document.addEventListener('click',e=>{
  const b=e.target.closest('.top [data-act]');
  if(!b||!['method','history','home'].includes(b.dataset.act)||!route()&&!personal())return;
  const held=before?.hold;
  close();
  if(held&&b.dataset.act==='home')e.stopPropagation();
 },true);
 window.addEventListener('spark-screen',e=>{
  if(route())return;
  if(!e.detail.home&&personal())window.history.replaceState(null,'',location.pathname+location.search);
  if(e.detail.home)homePanel();else hide();
 });
 window.addEventListener('hashchange',enter);
 window.addEventListener('pagehide',()=>{
  me=null;memberAbort?.abort();memberAbort=null;boardAbort?.abort();
  pinRecord=null;pinRequest?.abort();pinRequest=null;selection();results.replaceChildren()
 });
 window.addEventListener('pageshow',e=>{if(e.persisted)enter()});
 enter();
})();

