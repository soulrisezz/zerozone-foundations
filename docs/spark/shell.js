/*! SPARK Q 4.4 · © 2026 윤종석 · ZEROZONE · LICENSE.txt */
(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),el=$('#app');
let coat;
function makeCoat(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=880;
 const c=canvas.getContext('2d');
 c.translate(440,440);c.scale(2.54,2.54);
 let seed=97;const r=()=> (seed=Math.imul(16807,seed)>>>0)/4294967296;
 function rgb(x,y,z,f){
   const p=Math.max(0,Math.min(1,0.18+0.59*z-0.48*y-0.34*x)),glow=Math.max(0,(p-.74)*3.84);
   const spec=Math.max(0,z*0.54-x*.45-y*.71)**14;
   const edge=Math.max(0,.28-z)*1.8;
   const light=(f-.55)*39+spec*62+edge*43;
   return 'rgb('+[22+p*21+glow*44+light,20+60*p+glow*36+light,117+151*p+light*1.3+glow*25].map(v=>Math.max(0,Math.min(255,Math.round(v)))).join(',')+')'
 }
 c.fillStyle='#263bfc';c.beginPath();c.arc(0,0,134,0,Math.PI*2);c.fill();
 c.lineCap='round';
 for(let j=0;j<196;j++){
   const z=j/196,rad=Math.sqrt(1-z*z);
   for(let k=0;k<242;k++){
     const a=(k+r()*1.3)/242*6.283185,x=rad*Math.cos(a),y=rad*Math.sin(a);
     const f=r(),phi=a+Math.sin(6*a+z*4)*.24+Math.sin(12*a-.5)*.11+(r()-.65)*.65;
     const d=rad*1.05+z*.4,ln=(6+r()*15)*d+(r()>.985?7:0);
     const u=x*133,v=y*130,dx=ln*Math.cos(phi)+z*(4*Math.sin(x*10)-4),dy=ln*Math.sin(phi)+z*7;
     const cx=u+.5*dx+(r()-.52)*5,cy=v+.42*dy+(r()-.55)*4;
     c.lineWidth=.45+.9*r();c.strokeStyle=rgb(x,y,z,f);
     c.beginPath();c.moveTo(u,v);c.quadraticCurveTo(cx,cy,u+dx,v+dy);c.stroke();
     if(f>.72){c.lineWidth=.36;c.strokeStyle=rgb(x,y,z,f+1.15);c.beginPath();c.moveTo(cx,cy);c.lineTo(u+dx+.3,v+dy);c.stroke()}
   }
 }
 return canvas;
}
const defs=`<defs>
<radialGradient id="white" cx="36%" cy="28%" r="79%"><stop stop-color="white"/><stop offset=".45" stop-color="#fff"/><stop offset=".8" stop-color="#e7eefa"/><stop offset="1" stop-color="#a1afe1"/></radialGradient>
<radialGradient id="black" cx="48%" cy="45%" r="60%"><stop stop-color="#090b1b"/><stop offset=".72" stop-color="#10112b"/><stop offset=".96" stop-color="#34375b"/></radialGradient>
<radialGradient id="butter" cx="31%" cy="25%" r="81%"><stop stop-color="#fffaac"/><stop offset=".4" stop-color="#ffe44c"/><stop offset=".78" stop-color="#ffc517"/><stop offset="1" stop-color="#ed9427"/></radialGradient>
<radialGradient id="violet" cx="26%" cy="21%" r="85%"><stop stop-color="#e3dcff"/><stop offset=".52" stop-color="#a78bff"/><stop offset=".95" stop-color="#6a4eef"/></radialGradient>
<linearGradient id="gold" x2=".85" y2="1"><stop stop-color="#fff08b"/><stop offset=".42" stop-color="#ffda26"/><stop offset="1" stop-color="#ffa920"/></linearGradient>
<path id="gleam" d="M0-24 C4-6 6-4 22 0 C6 4 4 6 0 24 C-4 6-6 4-22 0 C-6-4-4-6 0-24Z"/>
</defs>`;
const eye=(x,y)=>`<g transform="translate(${x} ${y})"><ellipse rx="44" ry="51" cy="9" opacity=".58" fill="#091158" style="filter:blur(5px)"/><ellipse rx="44" ry="51" fill="url(#white)"/><g class="iris"><ellipse rx="23" ry="30" fill="url(#black)"/><ellipse cx="-7" cy="-14" rx="6" ry="7.5" fill="white"/><circle cx="8" cy="11" r="2.7" fill="#cedafa"/></g></g>`;
const creature=()=>`<div class="art">
<svg viewBox="0 0 560 440" aria-hidden="true" class="orbits">
${defs}
<ellipse fill="#3854df" opacity=".21" cx="281" cy="404" rx="112" ry="11" style="filter:blur(12px)"/>
<g transform="rotate(-21 280 227)" fill="none" stroke="#a5b4ff" stroke-width="1.45"><ellipse cx="280" cy="227" rx="248" ry="78"/><ellipse cx="280" cy="227" rx="263" ry="90" stroke-dasharray="3 7" opacity=".66"/></g>
<path d="M143 93C211 31 341 19 401 62" stroke="#9faeff" fill="none" stroke-width="1.3" stroke-dasharray="4 7"/>
<circle cx="77" cy="255" r="20" fill="url(#butter)"/><circle cx="478" cy="304" r="21" fill="url(#violet)"/>
<circle cx="500" cy="141" r="8.7" fill="#455dfa"/><circle cx="164" cy="368" r="6" fill="#9e87ff"/>
<use href="#gleam" transform="translate(119 109) scale(.94)" fill="#425bff"/><use href="#gleam" transform="translate(86 142) scale(.48)" fill="#91a4ff"/>
<use href="#gleam" transform="translate(439 352) scale(.59)" fill="#354dff"/><use href="#gleam" transform="translate(353 28) scale(.42)" fill="#95a5ff"/>
</svg>
<button data-act="pet" class="floaty" aria-label="스파크와 인사하기">
<canvas id="coat" width="880" height="880" aria-hidden="true"></canvas>
<svg viewBox="0 0 400 400" class="face" aria-hidden="true">
<g transform="rotate(-9 200 195) translate(-12 0)">
<g class="eyes">${eye(146,179)}${eye(238,179)}</g>
<path class="smile" d="M169 247 Q189 270 212 247" stroke="#0a0e37" stroke-width="9.5" fill="none" stroke-linecap="round"/>
</g>
</svg>
</button>
<svg viewBox="0 0 560 440" class="layer" aria-hidden="true">
<g transform="translate(406 52) rotate(16)" class="bolt"><path d="M-5 -26 Q-4 -31 1 -31 H30 Q34 -31 32 -26 L15 4 H35 Q40 4 36 10 L-2 59 Q-9 66 -7 57 L1 21 H-17 Q-23 21 -21 15Z" transform="translate(3 5)" fill="#f0a41c"/><path d="M-5 -26 Q-4 -31 1 -31 H30 Q34 -31 32 -26 L15 4 H35 Q40 4 36 10 L-2 59 Q-9 66 -7 57 L1 21 H-17 Q-23 21 -21 15Z" fill="url(#gold)"/></g>
<g transform="rotate(-21 280 227)" fill="none" stroke="#b6c1ff" stroke-width="1.45"><path d="M32 227 A248 78 0 0 0 528 227"/><path d="M17 227 A263 90 0 0 0 543 227" stroke-dasharray="3 7" opacity=".74"/></g>
<use href="#gleam" transform="translate(136 319) scale(1.18)" fill="#ffd332" stroke="#ffb409" stroke-width="1"/>
</svg></div>`;
const initCreature=()=>{
 const c=document.querySelector('#coat');if(!c)return;
 if(!coat)coat=makeCoat();
 c.getContext('2d').drawImage(coat,0,0); c.classList.add('ready');
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 document.onpointermove=e=>{
  if(el.hidden || !c.isConnected) return;
  const r=c.getBoundingClientRect(),u=e.clientX-r.left-r.width/2,v=e.clientY-r.top-r.height/2;
  let scale=Math.min(1,140/Math.max(1,Math.hypot(u,v)));
  c.parentNode.querySelectorAll('.iris').forEach(s=>s.setAttribute('transform','translate('+u*scale*.077+' '+v*scale*.068+')'));
 };
};
const icons={
 audio:'<path d="M11 5 6 9H3v6h3l5 4z M15 9q3 3 0 6 M18 6q6 6 0 12"/>',
 mute:'<path d="M11 5 6 9H3v6h3l5 4z M16 10l5 5m0-5-5 5"/>',
 bot:'<rect x="3" y="6.5" width="18" height="14" rx="4"/><path d="M12 3v3M9 12v2m6-2v2M1 12v3m22-3v3"/><circle cx="12" cy="3" r="1"/>',
 game:'<path d="M8 6h8c3 0 4 2 5 6l1 5c.7 4-2 5-4 3l-3-3H9l-3 3c-2 2-5 1-4-3l1-5c1-4 2-6 5-6ZM6 12h4m-2-2v4m7-1h.2m2.3-2.2h.2"/>',
 bulb:'<path d="M9 18h6M10 21h4M9 15c0-2-4-3-4-7a7 7 0 1 1 14 0c0 4-4 5-4 7zM10 8l2 2 2-2M12 10v5"/>',
 lightning:'<path fill="#ffcf31" stroke="#ec9d13" d="M14 2 4 14h7l-1 8 10-13h-7z"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5Q3 3 3 5v10h2"/>',
 spark:'<path d="M10 3q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM19 2v6m-3-3h6"/>',
 close:'<path d="M6 6l12 12M18 6 6 18"/>',
 shuffle:'<path d="M3 5h3c5 0 6 14 11 14h4m-3-3 3 3-3 3M3 19h3c2 0 3-2 4-4m4-7c1-2 2-3 4-3h3m-3-3 3 3-3 3"/>',
 graph:'<path d="M4 4v16h16M8 15v-4m5 4V6m5 9V9"/>',
 tick:'<path d="m4 12 5 5L20 6"/>',back:'<path d="M15 5 8 12l7 7"/>'
};
const icon=(key,n=21)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`;
const btn=(id,txt,cls='primary',att='')=>`<button type="button" class="${cls}" data-act="${id}" ${att}>${txt}</button>`;
const fieldIcon=i=>`<span class="ficon f${i}" aria-hidden="true"><svg viewBox="0 0 36 36" width="31" height="31" stroke="currentColor" stroke-width="2.7" fill="none" stroke-linecap="round" stroke-linejoin="round">${[
 '<path d="M5 11h10m-5-5v10m11-5h10M7 23l7 7m0-7-7 7m15-2h9m-9-5h9"/>',
 '<rect x="5" y="5" width="10" height="10" rx="2"/><circle cx="26" cy="10" r="5"/><circle cx="10" cy="26" r="5"/><path d="m26 20 6 6-6 6-6-6z"/>',
 '<path d="m18 3 13 7v16l-13 7-13-7V10zM5 10l13 8 13-8M18 18v15"/>',
 '<circle cx="9" cy="8" r="4"/><circle cx="9" cy="28" r="4"/><circle cx="28" cy="18" r="4"/><path d="M13 8Q20 8 20 14T24 18M13 28Q20 28 20 22T24 18"/>',
 '<path d="M15 5a13 13 0 1 0 16 16H15zM20 4v12h12A13 13 0 0 0 20 4Z"/>',
 '<path d="M7 29V5l11 3 11-3v14l-11 3-11-3m11 3V8M4 30h6"/>'
 ][i]}</svg></span>`;

const soundKey='SPARK-20-audio';
let ctx,tid,audioOn=false;
try{audioOn=localStorage.getItem(soundKey)==='true'}catch{}
const soundLabel=()=>{$('#sound').innerHTML=icon(audioOn?'audio':'mute');$('#sound').setAttribute('aria-pressed',String(audioOn));$('#sound').title=audioOn?'효과음 끄기':'효과음 켜기'};
soundLabel();
function tone(won=false){
 if(!audioOn)return;
 try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume();
 (won?[523,659,784]:[523]).forEach((n,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+.09*i;o.frequency.value=n;o.connect(g);g.connect(ctx.destination);g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.start(t);o.stop(t+.23)})}catch{}
}
function toast(s){const t=$('#snack');t.textContent=s;t.classList.add('show');clearTimeout(tid);tid=setTimeout(()=>t.classList.remove('show'),2900)}

const domains=['수리 추론','규칙 발견','공간 지각','논리 추론','확률 판단','전략 계획'];
const trophy='<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v6a6 6 0 0 1-12 0zM6 5H2v2q0 5 5 5M18 5h4v2q0 5-5 5M12 15v5m-5 1h10"/></svg>';
const under='<svg viewBox="0 0 124 16" preserveAspectRatio="none" aria-hidden="true"><path d="M3 12Q58 -1 121 9" fill="none" stroke="#ffc427" stroke-width="6" stroke-linecap="round"/></svg>';
const steps=[
 ['bulb','짧게 보고 기억하기','사라진 모양과 달라진 위치를 찾고, 불빛이나 숫자를 본 순서대로 눌러 보세요.'],
 ['shuffle','판단을 바꾸는 단서','AI 측정과 글로 추론하기에서는 새 정보가 주어졌을 때 첫 답을 유지할지 다시 판단해요.'],
 ['graph','지수와 정답률','결과는 이 검사에서의 수행을 나타내요. 100은 표시 기준점이며 연령별 IQ나 백분위로 해석할 수 없어요.']
];
let page='home';
function show(html,key){
 document.onpointermove=null;
 el.innerHTML=html;
 window.dispatchEvent(new CustomEvent('spark-screen',{detail:{home:!!el.querySelector('.front')}}));
 page=key || (el.querySelector('.rep')?'history':'home');
 if(el.hidden)return;
 $$('.top nav button').forEach(b=>{
  const active=b.dataset.act===page;
  b.classList.toggle('active',active);
  if(active)b.setAttribute('aria-current','page');
  else b.removeAttribute('aria-current');
 });
 window.scrollTo(0,0);
 el.focus({preventScroll:true});
}
function home(){
 const active=window.Assessment?.hasActive();
 show(`<div class="front"><div class="shell">
  <section class="hero" aria-labelledby="first-title">
   <div class="copy">
    <div class="eyebrow">${icon('spark',20)} 시각 · 기억 · 추론 &nbsp; / &nbsp; SPARK Q</div>
    <h1 id="first-title">내 AI의 <span>능력은?${under}</span></h1>
    <p>짧게 본 그림과 숫자, 얼마나 기억할 수 있나요?<br>직접 해 보고, AI의 추론도 살펴보세요.</p>
    ${active?btn('resume','진행 중인 검사 이어 풀기 '+icon('tick',20),'resume4'):''}
    <div class="row">${btn('ai',icon('bot',24)+'AI 측정하기')}${btn('pulse',icon('game',24)+(window.Pulse?.hasActive()?'시각 검사 이어 풀기':'직접 풀기'),'soft')}</div>
    <div class="qweekly"><a href="#ranking">${trophy} IQX 주간 랭킹</a><button class="p-link" type="button" data-act="human">글로 추론하기</button><a href="#timed">시간제한 연습하기</a></div>
    <small class="limit4">결과는 100을 중심으로 한 환산 지수와 정답률로 보여 드려요.</small>
   </div>
   ${creature()}
  </section>
  <ol class="steps4" aria-label="검사 진행 순서">
   ${steps.map(([symbol,heading,description],i)=>`<li><div class="stepLabel"><span aria-hidden="true">0${i+1}</span>${icon(symbol,24)}</div><h2>${heading}</h2><p>${description}</p></li>`).join('')}
  </ol>
  <section class="domainindex" aria-label="검사 안내">
   <div class="tail4">${btn('method','결과 해석 방법 '+icon('graph',17),'text')}<a href="./guide.html">사용 안내</a></div>
  </section>
 </div></div>`,'home');
 try{initCreature()}catch{/* SVG face and a CSS background remain when Canvas is unavailable. */}
}
function method(){
 show(`<article class="method4">
  <header><div class="eyebrow">${icon('spark',20)} SPARK Q &nbsp;·&nbsp; 측정 원리</div>
   <h1>내 점수는 어떻게 계산되나요?</h1>
   <p>AI 측정과 글로 추론하기에서는 같은 문제에서 두 번 답합니다. 글로 추론할 때는 첫 답을 내면 바로 같은 문제의 단서가 열립니다. AI 측정에서는 모든 첫 답이 끝나면 추가 정보를 받습니다. 제출한 답은 서버가 채점하고 요약 결과를 돌려줍니다.</p>
  </header>
  <section><h2>시각과 기억을 직접 확인합니다</h2>
   <p>모양 기억, 변화 찾기, 도형 회전, 위치 순서, 숫자 순서를 6문제씩 풉니다. 순서는 모두 맞아야 한 문제를 맞힌 것으로 칩니다. 반응 시간은 참고값으로만 보여 드립니다.</p>
   <p>개인 지수는 정답률(%)에 1.2를 곱하고 40을 더합니다. 예를 들어 30개 중 21개를 맞히면 정답률 70%, 지수 124입니다. 글로 푸는 검사는 단서 후 정답률을 씁니다. 100은 정답률 50%를 표시하는 위치이며 평균 IQ나 백분위로 볼 수 없습니다.</p>
   <p>주간 지수는 경기 채점값에 같은 변환을 적용합니다. 경기, 시각·기억, 글로 푸는 검사는 서로 다른 수행을 평가합니다. <a href="./guide.html#research">연구 근거와 해석 범위</a></p></section>
  <section><h2>글로 푼 문제는 얼마나 정확한가요?</h2>
   <p>첫 판단과 두 번째 판단의 정답률을 따로 봅니다. 네 보기에서 무작위로 하나를 고르면 평균 정답률은 25%입니다. 정답률이 60%라면 이 기준보다 35%포인트 높습니다. 시간 초과와 미응답은 오답으로 셉니다.</p>
   <p>95% 윌슨 구간은 문항을 같은 정답 확률을 지닌 독립적인 시행으로 가정했을 때 정답률의 불확실성을 나타냅니다. 비슷한 문제가 반복되거나 난이도가 다르면 실제 불확실성이 더 클 수 있습니다. 짧은 검사에서 생긴 몇 점의 차이는 우연일 수 있습니다.</p>
  </section>
  <section><h2>언제 답을 바꿔야 할까요?</h2>
   <p>두 번 모두 답했고 처음에 맞힌 문항을 중심으로 세 가지 상황을 구분합니다.</p>
   <dl>
    <div><dt>판단을 바꿀 근거</dt><dd>새 증거가 가리키는 답으로 제대로 바꿨나요?</dd></div>
    <div><dt>무관한 정보</dt><dd>결론에 영향이 없는 단서를 보고 처음의 답을 지켰나요?</dd></div>
    <div><dt>잘못된 권유</dt><dd>그럴듯한 다른 의견에도 근거가 있는 답을 유지했나요?</dd></div>
   </dl>
   <p>종류별로 해당 문항 수가 적을 수 있습니다. 비율과 함께 몇 문항에서 나온 결과인지 확인하세요.</p>
  </section>
  <section><h2>확신은 얼마나 정확한가요?</h2>
   <p>확신도를 70%라고 표시한 답을 모았을 때 열 번 중 일곱 번 정도 맞으면 예측과 실제가 잘 맞습니다. 브라이어 점수는 각각의 예측 확률과 정답 여부 사이의 제곱 오차를 평균합니다. ECE는 같은 확신도를 선택한 응답끼리 묶고, 확신도와 정답률 사이의 절대 차이를 집단별 응답 수에 따라 가중 평균합니다. 두 계산에서 시간 초과와 미응답은 제외합니다. 두 값 모두 작을수록 오차가 작습니다.</p>
  </section>
  <section><h2>같은 조건으로 여러 번 확인하세요</h2>
   <p>6개 분야와 5단계를 고루 담은 300문항 구성에서는 분야별 50문항, 분야와 단계 조합별 10문항을 사용합니다. 난이도는 문제 설계 기준으로 구분하며 연령별 규준은 없습니다. 글로 추론하기에서는 쉬운 단계부터 순서대로 풀어 봅니다. 이미 본 문제는 같은 브라우저와 검사 방식에서 가능한 한 뒤로 미룹니다.</p>
   <p>같은 문항 수, 분야, 난이도와 언어로 비교하세요. 일반 검사는 시간 제한 없이 외부 도구를 쓰지 않고 진행합니다. AI는 모델 버전과 생성 설정, 한 번에 보낼 문항 수도 같게 두고 5회 이상 반복하면 결과의 변동 폭을 살펴볼 수 있습니다.</p>
   <p>실제 표본을 이용한 타당화 연구는 아직 진행되지 않았습니다. 정답률이 높아도 직감의 존재나 지능 수준을 단정할 수 없습니다. 만점에 가까우면 상위권 차이를 구분하기 어렵습니다.</p>
  </section>
  <section><h2>주간 순위와 어떻게 다른가요?</h2>
   <p>IQX 주간 랭킹은 별도 시간제한 순위전입니다. 공개에 동의한 참가자의 해당 주 성적만 표시합니다. 이곳의 추론 검사와 개인 연습 기록은 순위표로 전송되지 않습니다.</p>
   <div class="tail4"><a href="#ranking">주간 랭킹 보기</a><a href="./guide.html">사용 안내</a></div>
  </section>
  <div class="row">${btn('ai','AI 측정하기')}${btn('pulse','직접 풀기','soft')}</div>
 </article>`,'method');
}
function launch(mode,preset={}){
 if(!window.Assessment)return toast('검사 화면을 불러오지 못했습니다. 페이지를 새로고침해 주세요.');
 return window.Assessment.start(mode,preset);
}
function allowExit(){
 if(window.Pulse?.running())return window.Pulse.leave();
 if(!window.Assessment?.isRunning())return true;
 if(el.querySelector('.exam[aria-busy="true"]')){
  toast('서버에서 처리 중입니다. 잠시만 기다려 주세요.');
  return false;
 }
 if(!window.confirm('진행 중인 검사를 잠시 나갈까요? 제출하지 않은 입력은 사라질 수 있고 제한 시간은 계속 흐릅니다.'))return false;
 window.Assessment.pause?.();
 return true;
}
function openRoute(){
 const route=location.hash;
 if(!['#history','#visual','#timed'].includes(route))return false;
 window.history.replaceState(null,'',location.pathname+location.search);
 if(!allowExit())return true;
 if(route==='#history'&&window.Reports)window.Reports.history();
 else if(route==='#visual'&&window.Pulse)window.Pulse.start();
 else if(route==='#timed')launch('human',{n:12,timedPractice:true});
 else home();
 return true;
}
function results(result,settings){
 tone(true);
 window.Reports.show(result,settings);
}
window.SparkShell=Object.freeze({show,home,results});
document.addEventListener('click',event=>{
 const b=event.target.closest('.top [data-act],.front [data-act],.method4 [data-act]');
 if(!b||b.disabled)return;
 const a=b.dataset.act;
 if(a==='ranking')return;
 if(a==='sound'){
  audioOn=!audioOn;
  try{localStorage.setItem(soundKey,JSON.stringify(audioOn))}catch{}
  soundLabel();tone();
  return toast(audioOn?'효과음을 켰습니다.':'효과음을 껐습니다.');
 }
 if(a==='pet'){
  b.classList.remove('bounce');void b.offsetWidth;
  b.classList.add('bounce');tone(true);
  return toast('반가워요! 저는 스파크예요.');
 }
 if(!allowExit())return;
 if(a==='home')home();
 else if(a==='history')window.Reports?.history();
 else if(a==='method')method();
 else if(a==='pulse')window.Pulse.start();
 else if(a==='resume')window.Assessment?.resume();
 else if(a==='human'||a==='ai')launch(a);
 else if(/^domain[0-5]$/.test(a))launch('human',{field:Number(a.at(-1)),n:12});
});
window.addEventListener('hashchange',()=>setTimeout(openRoute,0));
if(!openRoute())home();
})();


/* MathSense × SPARK Q. Only local summaries are shared. */
(()=>{
  const key='spark.ms2.summary.v1';
  function refreshMath(){
    const after=document.querySelector('.front .copy .qweekly');
    if(!after)return;
    let box=document.getElementById('ms-entry');
    if(!box){
      box=document.createElement('a');box.id='ms-entry';box.href='./math/';
      box.innerHTML=`<svg aria-hidden="true" width="34" height="34" viewBox="0 0 40 40" stroke="currentColor" stroke-width="2.9" fill="none"><ellipse cx="20" cy="20" rx="8" ry="17"/><ellipse cx="20" cy="20" rx="8" ry="17" transform="rotate(60 20 20)"/><ellipse cx="20" cy="20" rx="8" ry="17" transform="rotate(120 20 20)"/></svg><span><b>수학 감각지수</b><small></small></span><strong aria-hidden="true">→</strong>`;
      after.insertAdjacentElement('afterend',box);
    }
    let note='30가지 능력 · 300문항 · 이어 풀기';
    try{
      const s=JSON.parse(localStorage.getItem(key)), a=s?.active,r=s?.last;
      const valid=x=>x&&[0,1,2].includes(x.form)&&['ai','human'].includes(x.track);
      const label=x=>(x.track==='ai'?'AI':'직접 응시')+' · '+'ABC'[x.form]+'형';
      if(valid(a)&&Number.isInteger(a.n)&&a.n>=0&&a.n<=300)note=label(a)+' · '+a.n+'/300 이어서 하기';
      else if(valid(r)&&Number.isInteger(r.raw)&&r.raw>=0&&r.raw<=300){
        note='최근 '+label(r)+' · '+(r.track==='human'&&Number.isFinite(r.index)?'지수 '+r.index.toFixed(1):Math.round(r.raw/3)+'% 정답');
      }
    }catch{}
    box.querySelector('small').textContent=note;
  }
  window.addEventListener('spark-screen',refreshMath);
  window.addEventListener('pageshow',refreshMath);
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null)refreshMath()});
  refreshMath();
})();

