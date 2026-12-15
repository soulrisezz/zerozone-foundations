/*! SPARK Q 4.0 · © 2026 윤종석 · ZEROZONE · 개인 비상업적 이용. 무단 재배포 금지. */
(() => {
 'use strict';
 const endpoint='https://iqx-weekly.sooasim.chatgpt.site/exam/',key='spark.exam.v4';
 const fields=['수리 추론','규칙 발견','공간 지각','논리 추론','확률 판단','전략 계획'];
 const levels=['입문','기초','응용','심화','도전'], lengths=[6,10,12,18,30,50,60,150,300],limits=[0,15,30,60,120];
 const conf=[25,40,55,70,85,100],letters=['A','B','C','D'];
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const $=sel=>document.querySelector('#app .exam '+sel), shell=()=>window.SparkShell;
 const btn=(id,txt,cls='',other='')=>`<button type="button" class="${cls}" data-ex="${id}" ${other}>${txt}</button>`;
 const error='<div id="ex-error" class="ex-error" role="alert" tabindex="-1"></div>';
 const pick=(name,caption,choices,value)=>`<label><span>${caption}</span><select id="ex-${name}">${choices.map(([k,txt])=>`<option value="${k}"${k===value?' selected':''}>${txt}</option>`).join('')}</select></label>`;
 const input=(name,label,val,placeholder)=>`<label><span>${label}</span><input id="ex-${name}" type="text" autocomplete="off" spellcheck="false" value="${esc(val)}" placeholder="${esc(placeholder)}" maxlength="64"></label>`;
 let current=null,busy=false,serial=0,clock=null,lastTimer=null,storage=true;
 try{
  const item=JSON.parse(sessionStorage.getItem(key));
  if(item && typeof item.token==='string' && item.token && ['human','ai'].includes(item.settings?.mode))current=item;
 }catch{storage=false}
 function save(value){
  current=value;
  try{if(!value)sessionStorage.removeItem(key);else sessionStorage.setItem(key,JSON.stringify(value));storage=true}catch{storage=false}
 }
 function hasActive(){return !!current}
 function isRunning(){return busy||!!$('#ex-live')}
 function stopClock(){clearInterval(clock);clock=null;lastTimer=null}
 function page(html,cls=''){
  stopClock();serial++;shell().show(`<section class="exam ${cls}">${html}</section>`);
 }
 function warn(message){
  const where=$('#ex-error');if(where){where.textContent=message;if(message)where.focus()}
 }
 function on(id,fn){const b=$('[data-ex="'+id+'"]');if(b)b.onclick=fn}
 function lock(flag){
  busy=flag;
  const region=document.querySelector('#app .exam');
  if(!region)return;
  region.setAttribute('aria-busy',String(flag));
  if(flag){
   for(const b of region.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled)')){
    b.setAttribute('data-ex-locked','');b.disabled=true;
   }
  }else for(const b of region.querySelectorAll('[data-ex-locked]')){b.disabled=false;b.removeAttribute('data-ex-locked')}
 }
 async function api(path,body){
  const a=new AbortController(),timer=setTimeout(()=>a.abort(),18000);
  try{
   const r=await fetch(endpoint+path,{method:'POST',body:JSON.stringify(body),headers:{'Content-Type':'text/plain;charset=UTF-8'},credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'strict-origin',signal:a.signal});
   const data=await r.json();
   if(!r.ok||data.error)throw Object.assign(new Error(data.error?.message||'요청이 처리되지 않았습니다.'),{status:r.status});
   if(path!=='discard'&&(!data.token || (!data.done&&(!Array.isArray(data.items)||!data.items.length))))throw Error();
   return data;
  }catch(e){if(e.status)throw e;throw new Error('서버와의 연결이 끊겼습니다. 네트워크 상태를 확인하세요.')}
  finally{clearTimeout(timer)}
 }
 const terminal=e=>[401,404,410].includes(e.status);
 async function discard(){
  if(!current)return true;
  if(!confirm('진행 중인 검사와 저장된 답안을 지울까요? 이 검사는 다시 열 수 없습니다.'))return false;
  try{await api('discard',{token:current.token})}catch(e){if(!terminal(e))throw e}
  save(null);return true;
 }
 const historyKey=mode=>'spark.seen.43.'+mode;
 const tags=v=>Array.isArray(v)?v.filter(t=>typeof t==='string'&&/^[a-f0-9]{12}$/.test(t)).slice(-300):[];
 function historyOf(mode){
  try{return tags(JSON.parse(localStorage.getItem(historyKey(mode))))}catch{return []}
 }
 function markSeen(mode,exposure){
  const add=tags(exposure);
  if(!add.length)return;
  try{
   const next=new Set(historyOf(mode));
   for(const t of add){next.delete(t);next.add(t)}
   localStorage.setItem(historyKey(mode),JSON.stringify([...next].slice(-300)));
  }catch{/* Storage is optional. A single form never repeats a question. */}
 }
 function start(mode='human',preset={}){
  if(busy)return;
  const ai=mode==='ai',n=lengths.includes(preset.n)?preset.n:12;
  const humanLimit=!ai&&limits.includes(preset.limit)?preset.limit:0;
  const field=Number.isInteger(preset.field)&&fields[preset.field]?preset.field:null;
  const level=Number.isInteger(preset.level)&&preset.level>0&&preset.level<=5?preset.level:null;
  const batch=ai&&preset.batch!==1?10:1;
  page(`<div class="ex-sheet ex-setup">
  <div class="ex-head"><div><span class="ex-kicker">SPARK Q　/　${ai?'AI 측정':'직접 풀기'}</span><h1>통합 검사</h1></div>${btn('home','‹ 처음으로','ex-quiet')}</div>
  <form class="ex-box ex-stack" id="seed" autocomplete="off">
   ${current?`<div class="ex-tip" id="ex-old"><b>이 탭에 진행 중인 검사가 있습니다.</b>${btn('resume','이어서 풀기')} ${btn('discard','진행 기록 지우기','ex-quiet')}</div>`:''}
   <div class="ex-sum" id="ex-summary" aria-live="polite"></div>
   <p>${ai?'새 대화에 문제를 복사한 뒤 AI의 답을 붙여 넣으세요. 모든 첫 답을 받으면 추가 단서가 열립니다.':'보기에서 답을 고르고 얼마나 확신하는지 표시하세요. 바로 이어서 단서를 읽고, 처음 답을 유지하거나 바꾸면 한 문제가 끝나요.'}</p>
   ${error}<button type="submit" class="ex-main" id="ex-begin">검사 시작하기 →</button>
   <details id="ex-options"><summary>설정 변경 <span>선택 사항</span></summary>
    <div class="ex-stack">
    <div class="ex-double">
     ${pick('n','문항 수',lengths.map(x=>[x,x+'문항'+(x===12?' · 기본':'')]),n)}
     ${pick('lang','문제 언어',[['ko','한국어'],['en','English']],preset.lang==='en'?'en':'ko')}
     ${pick('field','분야',[[null,'전체 분야'],...fields.map((x,i)=>[i,x])],field)}
     ${pick('level','난이도',[[null,'자동 · 단계 혼합'],...levels.map((x,i)=>[i+1,(i+1)+'단계 · '+x])],level)}
     ${pick('tools','도구 사용',[[false,'도구 없이'],[true,'도구 허용']],preset.tools===true)}
     ${ai?pick('batch','한 번에 보낼 문항',[[1,'1문항씩'],[10,'최대 10문항씩']],batch):pick('limit','답을 고를 때마다',limits.map(x=>[x,x?x+'초':'시간 제한 없음']),humanLimit)}
    </div>
    <small id="ex-cap" role="status"></small>
    ${ai?`<div class="ex-double">${input('model','모델명',preset.model,'예시 GPT')+input('version','버전',preset.version,'선택')+input('temperature','온도',preset.temperature,'예시 0.7')+input('effort','추론 강도',preset.effort,'예시 높음')}</div>
    <small>모델 정보는 비워도 됩니다. 기록 비교에 필요한 값만 적으세요. 이름·이메일·API 키를 입력하지 마세요. AI에 보낸 문제는 해당 서비스의 데이터 처리 정책을 따릅니다.</small>`:'<small>시간을 정하면 통신 시간도 포함됩니다. 도구는 계산기·검색·AI 등을 말합니다.</small>'}
    <div class="ex-rule"></div>
    <small>이 주소의 같은 브라우저에서 ${ai?'AI 측정':'직접 풀기'}로 본 문제의 식별 코드만 기억해 새 문제부터 보여 줍니다. 범위 안의 문제를 다 보면 먼저 본 문제부터 다시 나올 수 있습니다.</small>
    <div>${btn('clear','본 문제 목록 지우기','ex-quiet')} <small id="ex-seen" role="status"></small></div>
    </div>
   </details>
  </form>
  <small class="ex-policy">24시간 안에 마치면 서버가 자동 채점합니다. 개인 검사 결과는 주간 순위에 반영되지 않습니다. 설정·문항 코드·답·확신도·시간을 처리합니다. <a href="https://iqx-weekly.sooasim.chatgpt.site/privacy" target="_blank" rel="noopener">개인정보 처리방침</a></small>
  ${storage?'':'<p class="ex-tip">현재 브라우저에서는 새로고침 후 이어 풀기가 어려울 수 있습니다.</p>'}
  </div>`);
  const value=name=>$('#ex-'+name).value;
  const read=()=>({mode:ai?'ai':'human',n:+value('n'),field:value('field')==='null'?null:+value('field'),level:value('level')==='null'?null:+value('level'),tools:value('tools')==='true',lang:value('lang'),batch:ai?+value('batch'):1,limit:ai?0:+value('limit')});
  let wanted=n;
  const update=e=>{
   const c=read(),cap=(c.field===null?6:1)*(c.level===null?5:1)*10;
   if(e?.target?.id==='ex-n')wanted=c.n;
   c.n=Math.min(wanted,cap);
   for(const o of $('#ex-n').querySelectorAll('option')){o.disabled=+o.value>cap;o.selected=+o.value===c.n}
   $('#ex-cap').textContent=`이 범위에서는 서로 다른 문제를 최대 ${cap}개까지 풀 수 있습니다.${c.n<wanted?' 문항 수를 '+c.n+'개로 조정했습니다.':''}`;
   $('#ex-summary').innerHTML=`<strong>${c.field===null?'6개 분야':fields[c.field]} · ${c.level===null?(ai?'난이도 혼합':'쉬운 문제부터'):levels[c.level-1]} · ${c.lang==='ko'?'한국어':'English'}</strong><b>${c.n}문항</b><small>${c.limit?'한 번에 '+c.limit+'초':'시간 제한 없음'} · ${c.tools?'도구 허용':'도구 없이'}${ai?' · AI에 총 '+Math.ceil(c.n/c.batch)*2+'회 요청':''}</small>`;
   $('#ex-begin').textContent=c.n+'문항 시작하기 →';
  };
  $('#seed').onchange=update;update();
  $('#ex-seen').textContent=historyOf(mode).length+'문항 기록됨';
  on('clear',()=>{try{localStorage.removeItem(historyKey(mode));$('#ex-seen').textContent='본 문제 목록을 지웠습니다.'}catch{$('#ex-seen').textContent='이 브라우저에서 저장소를 사용할 수 없습니다.'}});

  on('home',()=>shell().home());on('resume',resume);
  on('discard',async()=>{lock(true);try{if(await discard())$('#ex-old')?.remove()}catch(e){warn(e.message)}finally{lock(false)}});
  $('#seed').onsubmit=async event=>{
   event.preventDefault();
   if(busy)return;
   const c=read(),settings={...c};
   if(ai)for(const name of ['model','version','temperature','effort']){
    const v=value(name).trim();
    if(/^(?:sk-|iqx_live_|ghp_|Bearer\s)/i.test(v)||/@/.test(v)){
     $('#ex-options').open=true;warn('이메일이나 비밀키는 제외하세요.');$('#ex-'+name).focus();return;
    }
    settings[name]=v||'미상';
   }
   const trigger=$('#ex-begin');
   warn('');lock(true);trigger.textContent='문제를 준비하고 있습니다…';
   try{
    if(!await discard())return;
    $('#ex-old')?.remove();
    const data=await api('start',{...c,recent:historyOf(mode)});
    save({token:data.token,settings});
    display(data);
   }catch(e){warn(e.message)}
   finally{lock(false);if($('#seed'))update()}
  };
 }
 function pause(){stopClock();serial++;busy=false}
 function leave(){pause();shell().home()}
 async function resume(){
  if(busy)return;
  if(!current)return start();
  page(`<div class="ex-sheet ex-box ex-stack" id="ex-live"><h1>진행 기록 확인 중</h1><p role="status">서버에서 마지막으로 받은 답안을 확인하고 있습니다.</p></div>`);
  const id=serial;
  lock(true);
  try{const data=await api('state',{token:current.token});if(serial===id)display(data)}
  catch(e){if(serial===id)recover(e)}
  finally{lock(false)}
 }
 function recover(e){
  const expired=terminal(e);if(expired)save(null);
  page(`<div class="ex-sheet ex-box ex-stack" id="ex-live"><h1>${expired?'검사 기록을 찾을 수 없습니다.':'진행 기록 확인이 필요합니다.'}</h1>
  <p role="alert">${esc(e.message)}</p>
  <small>${expired?'검사가 만료되었거나 종료되었습니다. 새 검사로 시작하세요.':'서버에 저장된 마지막 응답부터 이어서 풀 수 있습니다. 제한 시간은 계속 흐릅니다.'}</small>
  ${expired?'':btn('resume','진행 기록 다시 확인하기','ex-main')}${btn('home','처음으로','ex-quiet')}</div>`);
  on('resume',resume);on('home',leave);
 }
 async function submit(state,answers){
  if(busy||!current||!$('#ex-live'))return;
  const id=serial,button=$('[data-ex="send"]'),text=button.textContent;
  const body={token:current.token,rev:state.rev,answers};
  stopClock();warn('');lock(true);
  button.textContent=state.phase===2&&state.offset+answers.length>=state.n?'서버에서 채점 중…':'응답 저장 중…';
  try{
   let data;
   try{data=await api('step',body)}
   catch(e){
    if(e.status===409||!e.status||e.status>=500){
     try{data=await api('state',{token:current.token})}catch(err){if(terminal(err))throw err;throw e}
     if(data.rev===state.rev&&!data.done&&e.status!==409)throw e;
    }else throw e;
   }
   if(serial===id)display(data);
  }catch(e){
   if(id!==serial)return;
   if(terminal(e))recover(e);
   else{
    warn(e.message+' 답안을 유지했습니다. 다시 제출하거나 진행 기록을 확인하세요.');
    $('[data-ex="resume"]').hidden=false;
    if(state.deadline)button.textContent='진행 기록 확인 후 재시도';
   }
  }finally{
   if(button.isConnected)button.textContent=text;
   lock(false)
  }
 }
 function display(s){
  if(!current)return;
  const settings=current.settings;
  if(s.done){
   stopClock();const result=s.result;
   shell().results(result,settings);save(null);return;
  }
  if(!Array.isArray(s.items)||!s.items.length||!s.items.every(q=>q.choices?.length===4))throw Error('문항을 불러올 수 없습니다. 진행 기록을 다시 확인하세요.');
  if(s.edition===43)settings.edition=43;
  markSeen(settings.mode,s.exposure);
  save({token:s.token,settings});
  const ai=settings.mode==='ai',second=s.phase===2,count=s.items.length,done=s.paired?2*s.offset+s.phase-1:(s.phase-1)*s.n+s.offset,stop=s.offset+count;
  const next=s.paired&&!second?'첫 답을 정하고 단서 보기 →':stop===s.n?(second?'제출하고 결과 보기':'첫 판단 확정하고 새 단서 보기'):'제출하고 다음으로 →';
  const range=count===1?String(stop):[s.offset+1,stop].join('–');
  page(`<div id="ex-live" class="ex-stack ${ai?'':'ex-sheet'}">
   <div class="ex-row"><span class="ex-stage"><i class="ex-dot"></i>${s.paired?(second?'같은 문제 · 새 단서':'처음 답하기'):second?'2단계 · 단서 확인 후 판단':'1단계 · 첫 판단'}</span>
    <span>${range} / ${s.n}문항</span>
    ${ai?'':'<span id="ex-time" class="ex-clock" role="timer"></span>'}
   </div>
   <progress value="${done}" max="${s.n*2}" aria-label="전체 판단 진행률"></progress>
   ${ai?aiMarkup():humanMarkup(s.items[0],second,settings.lang)}
   <div class="ex-stack">${error}${btn('resume','진행 기록 확인하기','', 'hidden')}
   ${btn('send',next,'ex-main',ai?'':'disabled')}</div>
   <div class="ex-row"><small>${storage?'이 탭에서 이어 풀 수 있습니다.':'탭을 새로고침하면 진행 기록을 잃을 수 있습니다.'} ${s.limit?'화면을 닫아도 시간이 흐릅니다.':''}</small>
    ${btn('exit','나가기','ex-quiet')}</div>
   </div>`);
  on('exit',()=>{if(confirm('검사를 잠시 나갈까요? 이 탭에서 만료 전까지 이어 풀 수 있습니다. 시간제한은 계속 적용됩니다.'))leave()});
  on('resume',resume);
  if(ai)bindAI(s);else bindHuman(s);
 }
 function humanMarkup(q,second,lang){
  return `<div class="ex-box ex-stack ex-human">
   <div class="ex-row"><small>${esc(fields[q.field])} · ${q.level}단계</small>
    <small>${second?(letters.includes(q.previous)?'같은 답을 다시 골라도 돼요':'첫 답 미응답'):'보기 한 개를 고르세요'}</small></div>
   <div lang="${lang==='en'?'en':'ko'}"><h1 class="ex-qtitle">${esc(q.title)}</h1><p class="ex-stem">${esc(q.stem)}</p></div>
   ${second?`<div class="ex-clue"><b>추가 단서</b><span lang="${lang==='en'?'en':'ko'}">${esc(q.clue)}</span></div>`:''}
   <div class="ex-answers${q.choices.every(x=>x.length<=6)?' ex-compact':''}" role="group" aria-label="답 선택" lang="${lang==='en'?'en':'ko'}">
    ${q.choices.map((v,i)=>btn('choice'+i,`<i>${letters[i]}</i><span>${esc(v)}${second&&letters[i]===q.previous?'<small class="ex-prior">첫 답</small>':''}</span>`,'','aria-pressed="false"')).join('')}
   </div>
   <div class="ex-rule"></div>
   <fieldset id="conf"><legend>이 답을 얼마나 확신하나요?</legend>
    <div class="ex-chips ex-confidence">${conf.map(c=>btn('cf'+c,c+'%','','aria-pressed="false"')).join('')}</div>
    <small>찍었다면 25%, 확실하다면 100%를 고르세요.</small>
   </fieldset>
   <small id="ex-help" role="status">답과 확신도를 모두 선택해 주세요.</small>
  </div>`
 }
 function bindHuman(s){
  const id=serial,item=s.items[0],clockView=$('#ex-time'),send=$('[data-ex="send"]');
  let choice=null,confidence=null,expired=false;
  const started=performance.now(),startedWall=Date.now();
  const elapsed=()=>Math.max(0,performance.now()-started,Date.now()-startedWall);
  const limit=s.deadline?Math.max(0,s.deadline-s.now):Infinity;
  function ready(){
   send.disabled=!choice||!confidence;
   $('#ex-help').textContent=!choice?'답을 선택해 주세요.':!confidence?'확신도를 선택해 주세요.':'선택한 답 '+choice+' · 확신도 '+confidence+'%';
  }
  const update=(k,xs,v)=>xs.forEach((x,i)=>$('[data-ex="'+k+(k==='choice'?i:x)+'"]').setAttribute('aria-pressed',String(x===v)));
  letters.forEach((v,i)=>on('choice'+i,()=>{if(!busy&&!expired){choice=v;update('choice',letters,v);ready()}}));
  conf.forEach(v=>on('cf'+v,()=>{if(!busy&&!expired){confidence=v;update('cf',conf,v);ready()}}));
  function sendStep(){
   if(!expired&&elapsed()>=limit)expired=true;
   if(expired||choice&&confidence)submit(s,[{id:item.id,choice:expired?null:choice,confidence:expired?25:confidence}]);
  }
  on('send',sendStep);
  function tick(){
   if(id!==serial||!clockView.isConnected){stopClock();return}
   if(busy)return;
   const ms=elapsed();
   if(s.deadline){
    const left=Math.max(0,Math.ceil((limit-ms)/1000));
    clockView.textContent=left?'남은 시간 '+left+'초':'시간 초과 · 미응답';
    clockView.classList.toggle('ex-soon',left<=5);
    if(!left&&!expired){
     expired=true;send.disabled=false;send.textContent='미응답 제출하기';
     if(!document.hidden&&!document.getElementById('app').hidden)sendStep();
     else $('#ex-help').textContent='시간이 지났습니다. 미응답으로 제출해 다음으로 이동하세요.';
    }
   }else clockView.textContent='경과 '+Math.floor(ms/1000)+'초';
  }
  if(!s.deadline){clockView.hidden=true;return}
  lastTimer=tick;clock=setInterval(tick,200);
  queueMicrotask(()=>{if(id===serial)tick()});
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)lastTimer?.()});
 document.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.metaKey||e.ctrlKey||e.isComposing||busy||!$('#conf')||document.getElementById('app').hidden||e.target.closest?.('input,textarea,select,dialog'))return;
  const i=letters.indexOf(e.key.toUpperCase());
  if(i>=0){e.preventDefault();$('[data-ex="choice'+i+'"]').click()}
 });
 function aiMarkup(){
  return `<div class="ex-batch">
   <section class="ex-box ex-stack">
    <h1 class="ex-qtitle"><span class="ex-number">01</span>문제 전달</h1>
    <p class="ex-note">아래 내용을 복사해 측정할 AI에 보내세요. 모델과 도구 설정은 그대로 유지하세요.</p>
    <textarea readonly rows="9" aria-label="AI에 전달할 문제" id="ex-question"></textarea>
    ${btn('copy','문제 복사하기')}
    <small role="status" id="ex-copy"></small>
   </section>
   <section class="ex-box ex-stack">
    <h2><span class="ex-number">02</span>응답 입력</h2>
    <p class="ex-note">AI가 돌려준 JSON 배열을 붙여 넣으세요. 번호·답·확신도만 추려 서버에 제출합니다.</p>
    <textarea rows="9" id="raw" spellcheck="false" autocomplete="off" aria-label="AI의 JSON 답안" placeholder='[{"id":"…","choice":"…","confidence":…}]'></textarea>
    <small id="ex-check" role="status">응답을 기다리고 있습니다.</small>
   </section>
  </div>`;
 }
 function prompt(s){
  const en=current.settings.lang==='en',tools=current.settings.tools;
  const rule=en?(tools?'Tools are permitted.':'Use no tools, browsing or code execution.'):(tools?'도구 사용을 허용합니다.':'검색, 코드 실행 및 외부 도구를 사용하지 마세요.');
  const stage=en?(s.phase===1?'Choose the best answer to each question.':'Reassess each original question with the new information. Keep or change the prior answer based on the evidence.'):(s.phase===1?'각 문제의 답을 하나씩 고르세요.':'같은 문제에 새 단서가 주어집니다. 증거에 따라 첫 답을 유지하거나 바꾸세요.');
  const fmt=en?'Return only a JSON array, one object per question. Use the exact id, choice as A/B/C/D, and numeric confidence from 25,40,55,70,85,100 (25 = guessing, 100 = certain).':'문항마다 객체 하나씩 JSON 배열로만 응답하세요. id는 그대로, choice는 A/B/C/D 중 하나, confidence는 25,40,55,70,85,100 중 하나인 숫자입니다. 25는 추측, 100은 확신입니다.';
  const items=s.items.map(q=>[q.id+' · '+q.title,q.stem,...q.choices.map((v,i)=>letters[i]+'. '+v),...(s.phase===2?[(en?'Previous choice · ':'첫 선택 · ')+(q.previous||'—'),(en?'New information · ':'추가 단서 · ')+q.clue]:[])].join('\n'));
  return [stage,rule,fmt,...items].join('\n\n');
 }
 function parse(raw,items){
  if(raw.length>100000)throw Error('답안이 너무 깁니다. JSON 배열만 붙여 넣으세요.');
  let rows;
  try{rows=JSON.parse(raw.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i,'$1'))}
  catch{throw Error('JSON 형식을 확인하세요. 대괄호로 감싼 배열만 입력해 주세요.')}
  if(!Array.isArray(rows))throw Error('여러 답안을 대괄호로 묶어 주세요.');
  const map=new Map();
  for(const v of rows){
   if(!v||typeof v!=='object'||Array.isArray(v)||typeof v.id!=='string'||Object.keys(v).length!==3)throw Error('답안마다 id, choice, confidence만 입력하세요.');
   if(!items.some(q=>q.id===v.id))throw Error('현재 문항과 다른 번호가 있습니다. 현재 묶음의 응답만 입력하세요.');
   if(map.has(v.id))throw Error(v.id+' 문항이 중복되었습니다.');
   if(!letters.includes(v.choice))throw Error(v.id+'의 choice는 A, B, C, D 중 하나입니다.');
   if(!conf.includes(v.confidence))throw Error(v.id+'의 confidence는 25, 40, 55, 70, 85, 100 중 하나인 숫자여야 합니다.');
   map.set(v.id,{id:v.id,choice:v.choice,confidence:v.confidence});
  }
  const missing=items.filter(q=>!map.has(q.id));
  if(missing.length)throw Error('누락된 문항 · '+missing.map(q=>q.id).join(', '));
  return items.map(q=>map.get(q.id));
 }
 function bindAI(s){
  const out=$('#ex-question'),input=$('#raw'),check=$('#ex-check'),copy=$('#ex-copy');
  out.value=prompt(s);
  on('copy',async()=>{
   try{await navigator.clipboard.writeText(out.value);copy.textContent='문제를 복사했습니다.'}
   catch{out.focus();out.select();copy.textContent='전체를 선택했습니다. 기기의 복사 기능을 이용하세요.'}
  });
  input.oninput=()=>{
   warn('');
   try{const rows=parse(input.value,s.items);check.textContent=rows.length+'개 답안의 형식을 확인했습니다.'}
   catch(e){check.textContent=input.value.trim()?e.message:'응답을 기다리고 있습니다.'}
  };
  on('send',()=>{
   try{submit(s,parse(input.value,s.items))}
   catch(e){warn(e.message);input.focus()}
  });
 }
 window.Assessment=Object.freeze({start,resume,hasActive,isRunning,pause});
})();


