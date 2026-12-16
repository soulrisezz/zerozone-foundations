/*! SPARK Q 4 · © 2026 윤종석 / ZEROZONE · 개인 비상업적 이용만 허용. 무단 재배포 금지. */
(() => {
 'use strict';
 const KEY='SPARK-40-reports', TYPE='spark-summary/4', MAX=200;
 const names=['수리 추론','규칙 발견','공간 지각','논리 추론','확률 판단','전략 계획'];
 const clues={update:'새로운 근거',neutral:'무관한 정보',pressure:'잘못된 권유'};
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const percent=x=>Number.isFinite(x)?(100*x).toFixed(1)+'%':'—';
 const pp=x=>(x>0?'+':'')+(100*x).toFixed(1)+'%p';
 const fmt=x=>Number.isFinite(x)?x.toFixed(3):'—';
 const tm=x=>Number.isFinite(x)?(x/1000).toFixed(2)+'초':'—';
 const when=t=>new Intl.DateTimeFormat('ko-KR',{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(t);
 const check=ok=>{if(!ok)throw Error('지원하지 않는 형식이거나 수치가 맞지 않습니다.')};
 function int(x,max,min=0){check(Number.isInteger(x)&&x>=min&&x<=max);return x}
 function number(x,max=1,min=0){check(Number.isFinite(x)&&x<=max&&x>=min);return x}
 const nullable=(x,max=1)=>x===null?null:number(x,max);
 function one(x,options){check(options.includes(x));return x}
 // Never serialize or spread the source object, credentials, per-item responses, or test session data.
 function descriptor(x){
  if(typeof x!=='string'||!x.trim())return '미상';
  const v=x.trim().normalize('NFKC');
  if(v.length>100||/[<>@\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]|(?:https?|file):|(?:bearer|api[_ -]?key|password|secret|token)\b|(?:sk-|iqx_live_|ghp_|github_pat_|eyJ)[\w-]{5,}|[A-Za-z0-9_-]{40,}|(?:\d[ -]?){10,}/i.test(v))return '숨김';
  return v;
 }
 function config(x){
  if(x?.mode==='pulse'){check(x.n===30&&x.edition===44);return {mode:'pulse',n:30,edition:44}}
  const r={mode:one(x.mode,['human','ai']),n:one(x.n,[6,10,12,18,30,50,60,150,300]),
   field:x.field===null?null:int(x.field,5),level:x.level===null?null:int(x.level,5,1),
   lang:one(x.lang,['ko','en']),tools:one(x.tools,[true,false]),limit:one(x.limit,[0,15,30,60,120]),batch:one(x.batch,[1,10])};
  if(x.edition===43)r.edition=43;
  if(r.mode==='ai'){
   check(r.limit===0);
   for(const k of ['model','version','temperature','effort'])r[k]=descriptor(x[k]);
  }else check(r.batch===1);
  return r;
 }
 function stage(x,n){
  const hit=int(x.hit,n),answered=int(x.answered,n),lo=number(x.lo),hi=number(x.hi),rate=number(x.rate);
  check(hit<=answered&&answered+x.late<=n&&lo<=hi&&rate>=lo-.0001&&rate<=hi+.0001&&Math.abs(rate-hit/n)<.0001);
  check(Math.abs(number(x.excess,.75,-.25)-(rate-.25))<.0001);
  return {hit,rate,lo,hi,excess:x.excess,answered,late:int(x.late,n),brier:nullable(x.brier),ece:nullable(x.ece),medianMs:nullable(x.medianMs,864000000)};
 }
 function safeResult(r,n){
  check(r.n===n);
  const first=stage(r.first,n),second=stage(r.second,n);
  function table(list,id,max){
   check(Array.isArray(list)&&list.length<=max&&new Set(list.map(row=>row[id])).size===list.length);
   const rows=list.map(x=>{
    const count=int(x.n,n);
    return {[id]:int(x[id],5,id==='field'?0:1),n:count,hitA:int(x.hitA,count),hitB:int(x.hitB,count)};
   });
   for(const [key,sum] of [['n',n],['hitA',first.hit],['hitB',second.hit]])check(rows.reduce((a,b)=>a+b[key],0)===sum);
   return rows;
  }
  const fields=table(r.fields,'field',6),levels=table(r.levels,'level',5);
  check(Array.isArray(r.evidence)&&r.evidence.length<=3&&new Set(r.evidence.map(x=>x.kind)).size===r.evidence.length);
  const evidence=r.evidence.map(x=>{
   const kind=one(x.kind,Object.keys(clues)),count=int(x.n,n),eligible=int(x.eligible,count),success=int(x.success,eligible);
   check(x.errors===eligible-success);
   return {kind,n:count,eligible,success,errors:x.errors,rate:eligible?success/eligible:null};
  });
  check(evidence.reduce((a,b)=>a+b.n,0)===n);
  return {n,first,second,fields,levels,evidence,score:indexOfRate(second.rate),firstScore:indexOfRate(first.rate)};
 }
 const categories={flash:'모양 기억',change:'변화 찾기',rotate:'도형 회전',path:'위치 순서',digits:'숫자 순서'};
 const indexOfRate=rate=>Number((40+120*rate).toFixed(1));
 const headline=(rate,count,n,title)=>`<div class="rp-duo"><div><small>${title} 지수</small><strong>${indexOfRate(rate)}</strong></div><div><small>정답률</small><strong>${percent(rate)}</strong></div></div>
   <h2>${n}문항 중 ${count}개를 맞혔어요.</h2>
   <div class="rp-indexmeter" aria-hidden="true"><i style="left:${rate*100}%"></i></div><div class="rp-ticks"><span>40</span><span>기준점 100</span><span>160</span></div>
   <p>정답률 50%를 지수 100으로 표시합니다. 연령별 IQ와 인구 백분위는 산출하지 않습니다.</p>`;
 function checkedPulse(r){
  check(r.n===30&&Array.isArray(r.groups)&&r.groups.length===5);
  const hit=int(r.hit,30),rate=hit/30;
  const groups=r.groups.map((g,i)=>{
   check(g.kind===Object.keys(categories)[i]&&g.n===6);
   const h=int(g.hit,6),skipped=int(g.skipped,6-h);
   return {kind:g.kind,n:6,hit:h,skipped,medianMs:nullable(g.medianMs,3600000)};
  });
  check(groups.reduce((a,b)=>a+b.hit,0)===hit&&r.score===indexOfRate(rate)&&Math.abs(number(r.rate)-rate)<1e-8);
  return {n:30,hit,rate,score:indexOfRate(rate),resets:int(r.resets,60),groups};
 }
 const finalRate=rec=>rec.settings.mode==='pulse'?rec.result.rate:rec.result.second.rate;
 function pulseResult(rec,list,warning){
  const r=rec.result,skipped=r.groups.reduce((n,g)=>n+g.skipped,0);
  const prior=list.find(a=>!rec.imported&&!a.imported&&a.settings.mode==='pulse'&&a.at<rec.at);
  mount(`<div class="rp-header"><div class="rp-eyebrow">SPARK Q　/　4.4</div><h1>시각·기억 결과</h1>
   <p>${when(rec.at)} · ${rec.imported?'불러온 기록 · 미검증':'직접 풀기'} · 5개 과제</p></div>
   <section class="rp-lead">${headline(r.rate,r.hit,30,'시각·기억')}</section>
   ${warning?`<p class="rp-warning" role="alert">${esc(warning)}</p>`:''}
   <section class="rp-section"><h2>어떤 과제에서 잘 기억했나요?</h2>
   <div class="p-report">${r.groups.map(g=>`<div><div class="p-row"><b>${categories[g.kind]}</b><span>${g.hit}/6　<strong>${percent(g.hit/6)}</strong></span></div><div class="p-tally" aria-hidden="true">${Array.from({length:6},(_,i)=>'<i class="'+(i<g.hit?'p-good':'')+'"></i>').join('')}</div><small>응답 시간 중앙값 ${tm(g.medianMs)}${g.skipped?' · 건너뛴 문제 '+g.skipped+'개':''}</small></div>`).join('')}</div>
   <p>위치와 숫자는 순서 전체가 맞으면 한 문제를 맞힌 것으로 셉니다. 건너뛴 ${skipped}개는 오답에 포함됩니다. 중단으로 바꾼 문제는 ${r.resets}개입니다.</p>
   <p>시간은 답을 입력할 수 있게 된 순간부터 선택 또는 제출까지입니다. 점수에는 반영하지 않습니다. 과제마다 선택지 수와 입력 방식이 다르므로 시간이나 정답률만으로 강점과 약점을 단정하기 어렵습니다.</p>
   ${prior?`<p>이 기기의 직전 시각·기억 검사　지수 ${prior.result.score} · 정답률 ${percent(prior.result.rate)}. 다른 문제와 연습 효과가 차이에 영향을 줄 수 있습니다.</p>`:''}</section>
   <details class="rp-reason"><summary>내 점수 계산과 해석</summary>
    <p>한 문제마다 4점씩 더합니다. 40 + 4 × ${r.hit} = ${r.score}입니다. 5개 과제에 각각 같은 수의 문항을 두었습니다. 과제당 6문항이라 한 문제만 달라도 해당 정답률이 약 16.7%포인트 달라집니다.</p>
    <p>이 과제는 짧은 시각 기억, 도형 비교, 순서 재현을 살펴봅니다. 직감 전체를 설명하거나 뇌의 한쪽이 우세한지 판정할 수 없습니다. <a href="./guide.html#research">논문과 해석 범위 보기</a></p>
   </details>${tools()}`,(act,note)=>{
    if(act==='repeat')return window.Pulse.start();
    if(act==='export')try{download('SPARK-Visual-'+rec.at,rec)}catch{note('다운로드 설정을 확인하세요.')}
   });
 }


 function clean(entry){
  check(entry?.schema===TYPE&&typeof entry.imported==='boolean');
  const settings=config(entry.settings);
  const result=settings.mode==='pulse'?checkedPulse(entry.result):safeResult(entry.result,settings.n);
  return {schema:TYPE,at:int(entry.at,8640000000000000),settings,result,imported:entry.imported};
 }
 const toKey=t=>JSON.stringify(t.settings);
 const identity=t=>t.at+'|'+toKey(t);
 function read(){
  try{
   const list=JSON.parse(localStorage.getItem(KEY)??'[]');
   check(Array.isArray(list)&&list.length<=MAX);
   return list.map(clean);
  }catch{return null}
 }
 function save(list){
  if(list.length>MAX)return '기록이 200개입니다. 필요한 기록을 내보내고 오래된 기록을 삭제해 주세요.';
  try{localStorage.setItem(KEY,JSON.stringify(list));return ''}catch{return '기기 저장 공간 또는 브라우저 설정으로 인해 기록을 저장하지 못했습니다.'}
 }
 function download(name,data){
  const a=document.createElement('a');
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.href=url;a.download=name+'.json';document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 const label=s=>s.mode==='pulse'?'시각·기억':s.mode==='ai'?'AI · '+esc(s.model)+' '+esc(s.version):'글로 추론하기';
 function conditions(s){
  if(s.mode==='pulse')return '4.4 · 30문항 · 5개 과제';
  return [s.edition===43?'통합 추론':'이전 검사',s.n+'문항',s.field===null?'전체 분야':names[s.field],s.level===null?'단계 혼합':s.level+'단계',
   s.lang==='ko'?'한국어':'영어',s.tools?'도구 허용':'도구 없이',s.limit?'판단당 '+s.limit+'초':'시간 제한 없음',
   ...(s.mode==='ai'?['요청당 '+s.batch+'문항','온도 '+esc(s.temperature),'추론 강도 '+esc(s.effort)]:[])].join(' · ');
 }
 const button=(act,title,cls='')=>`<button type="button" data-rep="${act}" class="${cls}">${title}</button>`;
 const noStore='저장된 기록을 읽을 수 없습니다. 브라우저의 저장 권한이나 파일 상태를 확인해 주세요.';
 function mount(html,action){
  window.SparkShell.show(`<div class="rep">${html}<p class="rp-status" role="status"></p></div>`);
  const root=document.querySelector('#app .rep');
  const note=msg=>{root.querySelector('.rp-status').textContent=msg};
  root.addEventListener('click',e=>{
   const btn=e.target.closest('[data-rep]');
   if(!btn)return;
   const act=btn.dataset.rep;
   if(act==='home')return window.SparkShell.home();
   if(act==='history')return history();
   if(act==='print')return window.print();
   action(act,note);
  });
  return root;
 }
 function interval(x,n,stage){
  const text=stage===1?'첫 판단':'단서 후 판단';
  return `<div class="rp-track rp-step${stage}">
    <div class="rp-phase"><b>${text}</b><span>${x.hit} / ${n} 정답</span></div>
    <div class="rp-value"><strong>${percent(x.rate)}</strong><span><small>95% 참고 구간</small>${percent(x.lo)} – ${percent(x.hi)}</span></div>
    <div class="rp-axis" aria-hidden="true"><span style="left:${100*x.lo}%;width:${100*(x.hi-x.lo)}%"></span><i style="left:${100*x.rate}%"></i></div>
    <div class="rp-scale"><span>0%</span><span>우연 25%</span><span>100%</span></div>
    <div class="rp-excess">무작위 선택 기대치 대비 <b>${pp(x.excess)}</b></div>
   </div>`;
 }
 function evidence(rows){
  const captions={update:'유효한 근거가 추가된 뒤 정답으로 바꾸지 못한 경우',neutral:'무관한 정보를 보고 정답을 바꾼 경우',pressure:'잘못된 권유를 접한 뒤 정답을 바꾼 경우'};
  return `<section class="rp-section"><h2>어떤 단서에서 판단이 흔들렸나요?</h2>
   <p>첫 판단이 맞고 두 번 모두 유효한 답을 낸 문항에서만 오류율을 계산했습니다. 분모가 없으면 대시로 표시합니다.</p>
   <div class="rp-evidence">${rows.map(row=>`<div><h3>${clues[row.kind]}</h3><b>${row.eligible?percent(row.errors/row.eligible):'—'}</b>
   <span>오류 ${row.errors} / 대상 ${row.eligible}</span><p>${captions[row.kind]}</p></div>`).join('')}</div></section>`;
 }
 function breakdown(rows,id){
  const byField=id==='field';
  return `<section class="rp-section"><h2>${byField?'분야별':'단계별'} 정답 수</h2>
   <table><thead><tr><th scope="col">${byField?'분야':'단계'}</th><th scope="col">첫 판단</th><th scope="col">단서 후</th></tr></thead>
   <tbody>${rows.filter(row=>row.n>0).map(row=>`<tr><th scope="row">${byField?names[row.field]:row.level+'단계'}</th>${['hitA','hitB'].map((key,i)=>`<td>${row[key]} / ${row.n}<i class="rp-bar rp-step${i+1}" aria-hidden="true"><span style="width:${100*row[key]/row.n}%"></span></i></td>`).join('')}</tr>`).join('')}</tbody></table></section>`;
 }
 function calibration(r,s){
  const a=r.first,b=r.second;
  const line=(k,l,format=x=>x)=>`<tr><th scope="row">${l}</th><td>${format(a[k])}</td><td>${format(b[k])}</td></tr>`;
  return `<section class="rp-section"><h2>응답과 확신도</h2>
   <table><thead><tr><th scope="col">지표</th><th scope="col">첫 판단</th><th scope="col">단서 후</th></tr></thead><tbody>
   ${line('answered','유효 응답')}${line('late','시간 초과')}${s.batch===1?line('medianMs','응답 시간 중앙값',tm):''}
   ${line('brier','브라이어 점수',fmt)}${line('ece','보정 오차 ECE',percent)}</tbody></table>
   <p>${s.batch>1?'묶음으로 제출한 답은 문항별 시간을 분리할 수 없습니다.':'응답 시간에는 통신이나 답안을 옮기는 시간이 포함될 수 있습니다.'}</p>
   <details><summary>확신도 지표 읽는 법</summary>
   <p>브라이어 점수는 답이 맞을 것이라고 보고한 확률과 실제 정오 사이의 제곱 오차를 평균한 값입니다. ECE는 같은 확신도별로 확신도와 정답률의 차이를 구한 뒤 응답 수에 따라 가중 평균합니다. 두 값 모두 작을수록 예측과 결과가 가깝습니다. 유효한 답을 제출한 문항만 계산합니다.</p></details>
   </section>`;
 }
 function repeats(rec,list){
  if(rec.settings.mode==='ai'&&Object.values(rec.settings).some(v=>v==='숨김'||v==='미상'))return '<section class="rp-section"><h2>반복 측정</h2><p>일부 설정을 확인할 수 없어 동일한 조건인지 확인할 수 없습니다. 모델 식별 정보만 입력하고 개인정보와 비밀키는 제외해 주세요.</p></section>';
  const same=list.filter(x=>!x.imported&&toKey(x)===toKey(rec));
  const n=same.length;
  function stat(key,title){
   const xs=same.map(x=>x.result[key].rate);
   const mean=xs.reduce((a,b)=>a+b,0)/n;
   const sd=Math.sqrt(xs.reduce((a,b)=>a+(b-mean)**2,0)/(n-1));
   return `<tr><th scope="row">${title}</th><td>${percent(mean)}</td><td>${(sd*100).toFixed(1)}%p</td></tr>`;
  }
  return `<section class="rp-section"><h2>같은 조건의 측정 ${n}회</h2>
   ${n>=5?`<table><thead><tr><th scope="col">판단</th><th scope="col">평균</th><th scope="col">표본 표준편차</th></tr></thead><tbody>${stat('first','첫 판단')}${stat('second','단서 후')}</tbody></table>`:`<p>이 브라우저에서 같은 설정으로 5회 이상 완료하면 평균과 표본 표준편차가 표시됩니다.</p>`}
   <p>검사 버전, 문항 수, 분야, 단계, 언어, 도구와 시간 설정이 같은 기록만 집계합니다. AI는 모델·버전·온도·추론 강도·묶음 크기도 일치해야 합니다. 불러온 파일은 제외합니다.</p>
   <p>응시자와 도구 사용은 검증하지 않습니다. 문항 차이나 연습 효과가 섞일 수 있습니다.</p></section>`;
 }


 function show(result,settings,persist=true){
  try{
   const rec=clean({schema:TYPE,at:Date.now(),settings,result,imported:false});
   const list=read();
   let warning=list?'':noStore;
   if(persist&&list){
    warning=save([rec,...list]);
    if(!warning)list.unshift(rec);
   }
   render(rec,list??[],warning);
  }catch{
   mount(`<h1>결과를 확인할 수 없습니다</h1><p>결과의 형식이 올바르지 않습니다. 같은 검사를 이어서 다시 확인해 주세요.</p>${button('home','처음으로','rp-action')}`,()=>{});
  }
 }
 const tools=(record=true)=>`<div class="rp-actions">${button('repeat','같은 설정으로 다시 풀기','rp-action')}${button('history','기록 보기')}${record?button('export','요약 JSON 저장')+button('print','인쇄'):''}</div>`;
 function render(rec,list,warning=''){
  if(rec.settings.mode==='pulse')return pulseResult(rec,list,warning);
  const {result:r,settings:s,at,imported}=rec;
  const ceiling=Math.max(r.first.rate,r.second.rate)>=.95;
  const msg=ceiling?'정답률이 상한에 가깝습니다. 이번 결과만으로는 높은 수준의 수행 차이를 구분하기 어렵습니다.':'문항 수가 적으면 몇 문제만 달라도 정답률이 크게 달라집니다. 작은 점수 차이로 우열을 가리지 마세요.';
  mount(`<div class="rp-header">
    <div class="rp-eyebrow">SPARK Q &nbsp; / &nbsp; 04 &nbsp; · &nbsp; ${imported?'불러온 기록 · 원본 미검증':'추론·계산 결과'}</div>
    <h1>${label(s)}</h1><p>${when(at)} &nbsp; · &nbsp; ${conditions(s)}</p>
   </div>
   <section class="rp-lead">${headline(r.second.rate,r.second.hit,r.n,'최종 추론')}
    <div class="rp-pair">${interval(r.first,r.n,1)}${interval(r.second,r.n,2)}</div>
    <p>${msg}</p></section>
   ${warning?`<p role="alert" class="rp-warning">${warning} 이 결과를 보관하려면 지금 요약 JSON을 저장해 주세요.</p>`:''}
   <p class="rp-fine">연령별 IQ 규준은 없습니다. 첫 판단과 단서 후 판단은 같은 문항에서 나왔습니다. 두 번의 정답률을 합산하지 않습니다. 시간 초과와 미응답은 오답에 포함됩니다.</p>
   <details class="rp-reason"><summary>지수 계산과 95% 구간의 의미</summary>
    <p>첫 판단 지수는 ${indexOfRate(r.first.rate)}, 단서 후 최종 지수는 ${indexOfRate(r.second.rate)}입니다. 정답률(%)에 1.2를 곱하고 40을 더한 뒤 소수 첫째 자리로 반올림합니다. 저장된 예전 기록에도 같은 계산을 적용합니다. 과제와 문항 구성이 다른 결과끼리는 직접 비교할 수 없습니다.</p>
    <p>보기가 네 개일 때 무작위로 한 답을 고르면 예상 정답률은 25%입니다. 정답률에서 25%를 뺀 차이를 퍼센트포인트(%p)로 표시했습니다. 응답하지 않은 문항에도 같은 기준을 적용합니다.</p>
    <p>95% 윌슨 구간은 성공 확률이 같은 독립적인 시행을 가정한 참고 범위입니다. 반복 유형과 묶음 요청의 의존성, 난이도 차이와 모델 변경, 도구 사용의 영향은 담지 못합니다. 개인 지능이나 모델 순위를 추정할 수 없습니다.</p>
   </details>
   ${tools()}
   <details class="rp-reason"><summary>분야별 결과와 판단 과정 자세히 보기</summary>${evidence(r.evidence)}
   <div class="rp-pair">${breakdown(r.fields,'field')}${breakdown(r.levels,'level')}</div>
   <div class="rp-pair">${calibration(r,s)}${repeats(rec,list)}</div></details>
   <p class="rp-fine">기록은 이 주소의 브라우저에만 보관됩니다. 요약 파일에는 문항과 답안이 들어 있지 않습니다. AI 설정에 입력한 값이 포함되므로 공유 전에 확인하세요.</p>
   ${tools(false)}`,(act,note)=>{
    if(act==='repeat')return window.Assessment.start(s.mode,s);
    if(act==='export'){
     try{download('SPARK-4-'+at,rec)}catch{note('파일을 저장하지 못했습니다. 브라우저의 다운로드 설정을 확인하세요.')}
    }
   });
 }
 function oldEntries(){
  try{
   return [['SPARK-20-record','이전 결과'],['SPARK-20-form','이전 진행 기록']].filter(([k])=>!!localStorage.getItem(k));
  }catch{return []}
 }
 function history(notice=''){
  const entries=read();
  const old=oldEntries();
  const root=mount(`<div class="rp-header"><div class="rp-eyebrow">SPARK Q &nbsp; / &nbsp; 04</div>
   <h1>나의 측정 기록</h1><p>이 브라우저에 저장된 요약입니다. 다른 사이트 주소나 기기로 옮길 때 요약 JSON을 이용하세요.</p></div>
   <div class="rp-actions">${button('home','검사 시작','rp-action')}${button('load','요약 JSON 불러오기')}<input hidden type="file" accept=".json,application/json" aria-label="SPARK 요약 파일"></div>
   <p role="status" class="rp-msg">${esc(notice)}</p>
   ${!entries?`<p class="rp-warning">${noStore}</p>`:!entries.length?'<section class="rp-section"><h2>아직 저장된 결과가 없습니다</h2><p>개인 검사를 마치면 지수와 정답률을 이곳에서 다시 볼 수 있어요.</p></section>':
    `<p class="rp-fine">최근 순으로 표시한 ${entries.length}개 기록입니다. 검사 종류마다 과제가 달라 같은 종류의 기록끼리 비교하세요.</p>
    <ol class="rp-history">${entries.map((rec,i)=>`<li>
     <div><small>${when(rec.at)} · ${rec.imported?'불러옴 · 미검증':'이 기기'}</small><h2>${label(rec.settings)}</h2><p>${conditions(rec.settings)}</p></div>
     <div class="rp-headscore"><span>지수<br><b>${indexOfRate(finalRate(rec))}</b></span><span>정답률<br><b>${percent(finalRate(rec))}</b></span></div>
     <div class="rp-actions">${button('open-'+i,'결과 보기')}${button('delete-'+i,'삭제','rp-danger')}</div></li>`).join('')}</ol>`}
   ${old.length?`<section class="rp-section"><h2>이전판 기록 보관</h2><p>2.0 기록은 현재 결과와 합산하지 않습니다. 원본 파일에는 이름과 답안이 있을 수 있으니 개인 보관용으로만 사용하세요.</p><div class="rp-actions">${old.map((a,i)=>button('old-'+i,a[1]+' 백업')).join('')}</div></section>`:''}`,(act)=>{
    const msg=t=>{root.querySelector('.rp-msg').textContent=t};
    if(act==='load')return root.querySelector('input[type="file"]').click();
    const [op,id]=act.split('-');
    if(op==='old'){
     if(!confirm('이전판 원본에는 이름과 답안이 포함될 수 있습니다. 개인 보관용으로 내려받을까요?'))return;
     try{const key=old[id][0];download(key,JSON.parse(localStorage.getItem(key)))}catch{msg('이전판 기록을 읽을 수 없습니다.')}
     return;
    }
    const rec=entries?.[id];
    if(!rec)return;
    if(op==='open')return render(rec,entries);
    if(op==='delete'&&confirm('이 기기에서 선택한 측정 기록 한 건을 삭제할까요?')){
     const fresh=read();
     if(!fresh)return history(noStore);
     const err=save(fresh.filter(x=>identity(x)!==identity(rec)));
     history(err||'선택한 기록을 삭제했습니다.');
    }
   });
  const input=root.querySelector('input[type="file"]');
  input.onchange=async()=>{
   const file=input.files?.[0];
   if(!file)return;
   input.value='';
   try{
    check(file.size>0&&file.size<65536);
    const rec=clean(JSON.parse(await file.text()));
    rec.imported=true;
    if(!root.isConnected)return;
    const fresh=read();
    if(!fresh)return history(noStore);
    if(fresh.some(x=>identity(x)===identity(rec)))return history('이미 보관된 기록입니다.');
    const err=save([...fresh,rec].sort((a,b)=>b.at-a.at));
    history(err||'요약을 불러왔습니다. 불러온 기록은 반복 통계와 공개 순위에 포함되지 않습니다.');
   }catch{
    if(root.isConnected)root.querySelector('.rp-msg').textContent='SPARK Q 4 결과에서 저장한 요약 JSON만 불러올 수 있습니다. 파일과 수치를 확인하세요.';
   }
  };
 }
 window.Reports=Object.freeze({show,history:()=>history()});
})();

