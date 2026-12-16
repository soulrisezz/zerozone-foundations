/*! SPARK Q 4.4 · © 2026 윤종석 · ZEROZONE · 개인 비상업적 이용만 허용. */
(()=>{
 'use strict';
 const endpoint='https://iqx-weekly.sooasim.chatgpt.site/pulse/',key='spark.pulse44';
 const names={flash:'모양 기억',change:'변화 찾기',rotate:'도형 회전',path:'위치 순서',digits:'숫자 순서'};
 const labels=['동그라미','삼각형','네모','별','십자','달'];
 const symbols=['<circle cx="20" cy="20" r="15"/>','<path d="M20 3 38 35H2Z"/>','<rect x="5" y="5" width="30" height="30" rx="4"/>','<path d="m20 1 5.8 12 13 2-9.4 9.3L32 38 20 31 8 38l2.6-13.7L1 15l13.2-2Z"/>','<path d="M14 3h12v11h11v12H26v11H14V26H3V14h11Z"/>','<path d="M26 3A17 17 0 1 0 37 26 15 15 0 0 1 26 3"/>'];
 const icon=i=>`<svg viewBox="0 0 40 40" class="sym sym${i}" aria-hidden="true">${symbols[i]}</svg>`;
 const $=s=>document.querySelector('#app .pulse '+s);
 const button=(k,v,cls='',attrs='')=>`<button type="button" class="${cls}" data-p="${k}" ${attrs}>${v}</button>`;
 const bind=(key,act)=>{const el=$('[data-p="'+key+'"]');if(el)el.onclick=act};
 const shell=()=>window.SparkShell,now=()=>performance.now();
 let state=null,part='idle',serial=0,record=null,started=0,values=[],inFlight=false,inMemory=false;
 try{const s=JSON.parse(sessionStorage.getItem(key));if(/^[a-f0-9]{64}$/.test(s?.token)&&Number.isInteger(s.rev))record=s}catch{inMemory=true}
 function save(s,shown=false){
  record=s?{token:s.token,rev:s.rev,shown}:null;
  try{if(record)sessionStorage.setItem(key,JSON.stringify(record));else sessionStorage.removeItem(key)}catch{inMemory=true}
 }
 function screen(html,cls=''){
  ++serial;
  shell().show(`<section class="exam pulse ${cls}" aria-busy="${inFlight}">${html}</section>`);
 }
 const row=(left,right)=>`<div class="p-row">${left}${right}</div>`;
 const homeBtn=()=>button('home','‹ 처음으로','p-plain');
 const goHome=()=>{if(leave())shell().home()};
 function leave(){
  if(inFlight)return false;
  if((part==='present'||part==='answer')&&!window.confirm('잠시 나갈까요? 진행 중인 한 문제는 다시 열 때 새 문제로 바뀝니다.'))return false;
  part='idle';serial++;return true;
 }
 function start(){
  if(inFlight)return;
  part='intro';
  screen(`${row('<span class="p-eyebrow">SPARK Q　/　직접 풀기</span>',homeBtn())}
   <div class="p-intro"><div class="p-art" aria-hidden="true">${[2,0,1,5,3,4].map(i=>'<span>'+icon(i)+'</span>').join('')}</div>
    <h1>시각·기억 검사</h1><p>짧게 본 모양과 위치를 기억하고<br>숫자를 본 순서대로 눌러 보세요.</p>
    <div class="p-badges"><span>5가지 과제</span><span>총 30문항</span><span>계산 없이</span></div></div>
   <div class="ex-box ex-stack">
    <p>준비가 되면 한 문제씩 시작합니다. 그림이나 숫자가 사라진 뒤에는 천천히 답해도 됩니다. 속도에 따른 가산점은 없습니다.</p>
    ${record?`<strong>이 탭에서 진행하던 검사가 있어요.</strong>${button('resume','검사 이어서 하기 →','ex-main')}${button('discard','진행 기록 지우기','p-plain')}`:button('start','30문항 시작하기 →','ex-main')}
    <details><summary>어떤 문제가 나오나요?</summary><ol class="p-how">
     <li><b>모양 기억</b>　가려진 칸에 있었던 모양을 찾아요.</li><li><b>변화 찾기</b>　두 그림 중 바뀐 칸 하나를 눌러요.</li>
     <li><b>도형 회전</b>　원래 도형을 돌린 모습을 고르세요.</li><li><b>위치 순서</b>　불이 켜진 자리를 순서대로 누르세요.</li>
     <li><b>숫자 순서</b>　예를 들어 8, 0, 3이 보였다면 8 → 0 → 3을 누르세요.</li></ol></details>
   </div>
   <small class="ex-policy">입력한 답과 응답 시간은 채점에 사용됩니다. 24시간 안에 마쳐 주세요. 개인 결과는 이 브라우저에 저장되고 주간 순위에는 반영되지 않습니다. <a href="./guide.html#research" target="_blank" rel="noopener">점수와 연구 근거</a></small>
   ${inMemory?'<p>저장소가 차단되어 새로고침하면 이어 풀 수 없습니다.</p>':''}`);
  bind('home',goHome);bind('start',()=>run('start',{}));bind('resume',resume);
  bind('discard',()=>{if(window.confirm('진행 중인 시각·기억 검사만 지울까요?'))run('discard',{token:record.token})});
 }
 function resume(){if(record)run('state',{token:record.token});else start()}
 async function api(path,data){
  const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),18000);
  try{
   const r=await fetch(endpoint+path,{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'strict-origin',headers:{'Content-Type':'text/plain;charset=UTF-8'},signal:ac.signal,body:JSON.stringify(data)});
   const out=await r.json();
   if(!r.ok||out.error)throw Object.assign(new Error('server'),{status:r.status,code:out.error?.code});
   return out;
  }finally{clearTimeout(timer)}
 }
 const ref=()=>({token:state.token,rev:state.rev});
 async function run(op,body){
  if(inFlight)return;
  inFlight=true;part='wait';
  screen(`<div class="p-loading" role="status">${op==='step'?'답을 저장하고 있어요…':'검사를 준비하고 있어요…'}</div>`);
  const seq=serial;
  try{
   const s=await api(op,body);
   if(seq!==serial)return;
   inFlight=false;
   if(op==='discard'){save(null);start();return}
   if(s.done){
    save(null);part='idle';state=null;
    window.Reports.show(s.result,{mode:'pulse',n:30,edition:44});
    return;
   }
   if(!s.task||!Object.hasOwn(names,s.task.kind)||s.n!==30||!Number.isInteger(s.offset)||s.offset<0||s.offset>=30)throw Error('invalid');
   const interrupted=op==='state'&&record?.shown&&record?.rev===s.rev;
   state=s;
   if(interrupted)return interrupt();
   save(s);ready();
  }catch(e){
   if(seq!==serial)return;
   inFlight=false;part='intro';
   const expired=e.status===410,limit=e.code==='RESET_LIMIT';
   if(expired)save(null);
   const reason=expired?'검사 기록이 만료되었습니다.':limit?'문항 교체 한도에 도달했습니다. 현재 문제를 건너뛰고 계속할 수 있어요.':e.status===429?'요청이 많습니다. 잠시 후 다시 시도하세요.':'처리 결과를 확인하지 못했습니다. 서버에 저장된 진행 상태를 다시 확인해 주세요.';
   screen(`<div class="ex-box ex-stack"><h1>진행 상태 확인</h1><p role="alert">${reason}</p>${button('recover',limit?'건너뛰기 · 오답 처리':record?'진행 상태 확인':'시작 화면으로','ex-main')}${homeBtn()}</div>`);
   bind('recover',()=>limit?submit([]):resume());bind('home',goHome);
  }
 }
 function intro(t){
  const seconds=(t.ms/1000).toFixed(1).replace('.0','');
  switch(t.kind){
   case 'flash':return `${seconds}초 동안 모양이 놓인 자리를 기억하세요. 화면이 바뀌면 물음표 자리에 있던 모양을 고르세요.`;
   case 'change':return `첫 그림을 ${seconds}초 동안 보여 드려요. 다음 그림에서 모양이 바뀐 칸 하나를 누르세요.`;
   case 'rotate':return '위의 도형을 돌리기만 해서 만들 수 있는 그림을 찾으세요. 거울에 비친 모습은 제외해요.';
   case 'path':return `${t.stim.length}개의 칸에 차례로 불이 켜져요. 불이 모두 꺼지면 같은 순서로 칸을 누르세요.`;
   case 'digits':return `숫자 ${t.stim.length}개를 하나씩 보여 드려요. 모두 사라지면 보았던 순서대로 누르세요. 맨 앞의 0도 포함해요.`;
  }
 }
 function frame(body){
  const t=state.task;
  screen(`${row('<span class="p-count">'+names[t.kind]+'　'+t.level+' / 6</span>','<span class="p-total">전체 '+(state.offset+1)+' / 30</span>')}
   <progress value="${state.offset}" max="30" aria-label="완료한 문제"></progress>
   <div class="p-panel ex-box" id="p-field">${body}</div>
   <div class="p-footer">${homeBtn()}<small>${inMemory?'탭을 닫으면 기록이 사라질 수 있습니다.':'이 탭에서 이어서 풀 수 있어요.'}</small></div>`);
  bind('home',goHome);
 }
 const grid=(g,cells,cls='')=>`<div class="p-grid p-g${g} ${cls}">${cells.join('')}</div>`;
 const symbolGrid=(g,images,active=false)=>grid(g,images.map((x,i)=>active?button('pick',icon(x),'p-cell',`data-i="${i}" aria-label="${Math.floor(i/g)+1}행 ${i%g+1}열 ${labels[x]}"`):`<span class="p-cell">${icon(x)}</span>`));
 const dots=(hot=-1,active=false)=>grid(3,Array.from({length:9},(_,i)=>active?button('pick','<i></i>','p-cell',`data-i="${i}" aria-label="${Math.floor(i/3)+1}행 ${i%3+1}열"`):`<span class="p-cell${i===hot?' p-hot':''}"><i></i></span>`),'p-dots');
 const shape=(g,a)=>grid(g,a.map(v=>'<i class="'+(v?'p-on':'')+'"></i>'),'p-shape');
 function ready(){
  part='ready';
  const t=state.task,idx=Object.keys(names).indexOf(t.kind);
  frame(`<div class="p-pre"><span class="p-eyebrow">과제 0${idx+1}　/　05</span><h1>${names[t.kind]}</h1>
    <div class="p-sample" aria-hidden="true">${t.kind==='digits'?'7　2　9':t.kind==='path'?dots(5):t.kind==='rotate'?shape(4,[0,1,0,0,0,1,1,1,0,0,0,1,0,0,0,0]):symbolGrid(2,[0,3,4,1])}</div>
    <p>${intro(t)}</p>
    ${button('go',t.kind==='rotate'?'도형 보기 →':'준비됐어요 · 시작 →','ex-main')}
    <small>위 그림은 예시입니다. 시작 버튼을 누른 뒤 실제 문제가 나옵니다.</small></div>`);
  bind('go',begin);
 }
 function interrupt(){
  if(!state||inFlight)return;
  part='interrupted';++serial;
  const body=`<div class="ex-stack"><h1>잠시 멈췄어요</h1><p>문제 화면을 벗어나거나 제시가 지연되었습니다. 같은 단계의 새 문제로 이어갑니다. 교체 횟수는 결과에 표시됩니다.</p>${button('replace','새 문제로 이어서 풀기','ex-main')}</div>`;
  if(document.getElementById('app')?.hidden&&$('#p-field'))$('#p-field').innerHTML=body;
  else frame(body);
  bind('replace',()=>run('reset',ref()));
 }
 function checkVisibility(){
  if((part==='present'||part==='answer')&&(document.hidden||document.getElementById('app')?.hidden))interrupt();
 }
 document.addEventListener('visibilitychange',checkVisibility);
 window.addEventListener('pagehide',()=>{if(part==='present'||part==='answer')interrupt()});
 window.addEventListener('hashchange',checkVisibility);
 function begin(){
  if(part!=='ready'||document.hidden)return;
  const id=++serial,t=state.task;
  part='present';save(state,true);
  const stage=$('#p-field');
  stage.innerHTML='<div class="p-show"><p class="p-title">화면 가운데를 보세요</p><div id="p-stim"></div></div>';
  const area=$('#p-stim');
  if(stage.scrollIntoView)stage.scrollIntoView({block:'center',behavior:'instant'});
  function display(html,ms,then){
   if(id!==serial)return;
   checkVisibility();if(id!==serial)return;
   requestAnimationFrame(()=>{
    if(id!==serial)return;
    area.innerHTML=html;
    const at=now();
    setTimeout(()=>{
     if(id!==serial)return;
     checkVisibility();if(id!==serial)return;
     if(now()-at>ms+200){interrupt();return}
     then();
    },ms);
   });
  }
  function sequence(i){
   if(i===t.stim.length){answer();return}
   const stim=t.kind==='digits'?`<b class="p-digit">${t.stim[i]}</b>`:dots(t.stim[i]);
   display(stim,t.ms,()=>display(t.kind==='digits'?'':dots(),220,()=>sequence(i+1)));
  }
  display('<span class="p-aim" aria-hidden="true">+</span>',500,()=>{
   if(t.kind==='digits'||t.kind==='path')sequence(0);
   else if(t.kind==='rotate')answer();
   else display(symbolGrid(t.grid,t.stim),t.ms,()=>display('',350,answer));
  });
 }

 function answer(){
  if(part!=='present')return;
  const t=state.task,field=$('#p-field');
  let title='',body='';
  if(t.kind==='flash'){
   title='물음표 자리에 어떤 모양이 있었나요?';
   body=grid(t.grid,t.stim.map((_,i)=>i===t.probe?'<span class="p-cell p-hot">?</span>':'<span class="p-cell"></span>'),'p-probe')+
   `<div class="p-four">${t.options.map(([x],i)=>button('pick',icon(x),'p-cell',`data-i="${i}" aria-label="${labels[x]}"`)).join('')}</div>`;
  }else if(t.kind==='change'){
   title='처음과 모양이 다른 칸을 누르세요.';
   body=symbolGrid(t.grid,t.options[0],true);
  }else if(t.kind==='rotate'){
   title='위 그림을 돌린 모습은 어느 것인가요?';
   body=`<div class="p-model">${shape(t.grid,t.stim)}</div><div class="p-options">${t.options.map((a,i)=>button('pick',shape(t.grid,a)+'<small>'+('ABCD'[i])+'</small>','p-turn',`data-i="${i}" aria-label="보기 ${'ABCD'[i]}"`)).join('')}</div>`;
  }else{
   const digit=t.kind==='digits';
   title=digit?'숫자를 본 순서대로 누르세요.':'불이 켜진 순서대로 누르세요.';
   body=`<div id="p-input" class="p-input" aria-live="polite"></div>`+
    (digit?`<div class="p-pad">${[1,2,3,4,5,6,7,8,9,0].map(i=>button('pick',i,'',`data-i="${i}"`)).join('')}</div>`:dots(-1,true))+
    `<div class="p-controls">${button('undo','한 칸 지우기')+button('send','답 제출 →','ex-main','disabled')}</div>`;
  }
  field.innerHTML=`<h2 class="p-title">${title}</h2>${body}<div class="p-footnote">${button('skip','모르겠어요 · 건너뛰기','p-plain')}</div>`;
  values=[];part='answer';
  function redraw(){
   const digit=t.kind==='digits';
   $('#p-input').innerHTML=t.stim.map((_,i)=>`<span class="${i===values.length?'p-next':''}">${i<values.length?(digit?values[i]:'✓'):'·'}</span>`).join('');
   if(!digit)for(const b of field.querySelectorAll('[data-p=pick]')){
    const pos=values.indexOf(+b.dataset.i);
    b.innerHTML=pos===-1?'<i></i>':String(pos+1);
    b.setAttribute('aria-pressed',String(pos>=0));
   }
   $('[data-p=undo]').disabled=values.length===0;
   $('[data-p=send]').disabled=values.length!==t.stim.length;
  }
  const multiple=t.kind==='digits'||t.kind==='path';
  for(const b of field.querySelectorAll('[data-p=pick]')){
   b.onclick=()=>{
    if(part!=='answer')return;
    const val=Number(b.dataset.i);
    if(!multiple){submit([val]);return}
    if(values.length>=t.stim.length||t.kind==='path'&&values.includes(val))return;
    values.push(val);redraw();
   };
  }
  if(multiple){
   redraw();
   bind('undo',()=>{values.pop();redraw()});
   bind('send',()=>{if(values.length===t.stim.length)submit(values)});
  }
  bind('skip',()=>{if(window.confirm('건너뛰면 이 문제는 오답에 포함됩니다. 다음으로 갈까요?'))submit([])});
  if(field.scrollIntoView)field.scrollIntoView({block:'center',behavior:'instant'});
  started=now();
 }
 function submit(answer){
  if(!state||inFlight)return;
  const t=Math.round(now()-started),ms=answer.length&&t>=0&&t<=3600000?t:null;
  run('step',{...ref(),answer,ms});
 }
 document.addEventListener('keydown',e=>{
  if(part!=='answer'||document.getElementById('app').hidden||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
  const t=state.task;
  if(t.kind==='digits'||t.kind==='path'){
   const digit=t.kind==='digits';
   const key=/^[0-9]$/.test(e.key)?Number(e.key)-(digit?0:1):-1;
   const node=key>=0?$('[data-p=pick][data-i="'+key+'"]'):e.key==='Backspace'?$('[data-p=undo]'):null;
   if(node){e.preventDefault();node.click()}
  }
 });
 window.Pulse=Object.freeze({start,leave,running:()=>['present','answer','wait','ready','interrupted'].includes(part),hasActive:()=>!!record});
})();
