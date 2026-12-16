/*! SPARK Q 4.4 · © 2026 윤종석 · ZEROZONE · LICENSE.txt */
(() => {
 'use strict';
 const weeklyIndex=raw=>Number.isFinite(raw)&&raw>=0&&raw<=100?(40+1.2*(Math.round(raw*10)/10)).toFixed(1):'—';
 const home = 'https://soulrisezz.github.io/zerozone-foundations/spark/';
 const icon = path => '<svg aria-hidden="true" focusable="false" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">' + path + '</svg>';
 const close = icon('<path d="m6 6 12 12M6 18 18 6"/>');
 const post = icon('<path d="m9 9 7-4M9 15l7 4"/><circle cx="6" cy="12" r="3.2"/><circle cx="18" cy="4.5" r="3"/><circle cx="18" cy="19.5" r="3"/>');
 const chain = icon('<path d="m9 15 6-6M8 10l-3 3a4.2 4.2 0 0 0 6 6l3-3M16 14l3-3a4.2 4.2 0 0 0-6-6l-3 3"/>');
 const copy = icon('<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a1.5 1.5 0 0 0-1.5-1.5h-9A1.5 1.5 0 0 0 3 4v10a1.5 1.5 0 0 0 1.5 1.5H5"/>');
 const x = icon('<path stroke="none" fill="currentColor" fill-rule="evenodd" d="M2 3h6.1l5 6.6 5.7-6.6h2.4l-7 8.1L22 21h-6.1l-5.4-7-6.1 7H2l7.4-8.5L2 3Zm3.5 1.7 11.2 14.6h1.8L7.3 4.7Z"/>');
 const facebook = icon('<path stroke="none" fill="currentColor" d="M14 23v-9h3.1l.6-4H14V7.5c0-1.1.5-2 2.1-2h1.8V2.1c-.4-.1-1.6-.3-3.1-.3C11.5 1.8 10 3.7 10 7v3H7v4h3v9z"/>');
 const molt = icon('<rect x="4" y="7" width="16" height="13" rx="4"/><path d="M12 7V3m-1.5 0h3M2 12v4m20-4v4M8.5 12v1m7-1v1m-5 3h3"/>');
 const external = 'target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"';
 let dismiss;
 function open(options) {
  dismiss?.();
  // Fragment, wording and share targets are constructed from a narrow allowlist.
  // Never take the page URL, a profile string, a credential or a PDF as input.
  const {track,n,score,rank,week,hits} = options || {};
  const board = (track==='ai'||track==='human') && (n===30||n===300);
  const shareable = board && Number.isSafeInteger(rank) && rank>0 &&
    Number.isFinite(score) && score>=0 && score<=100;
  const hitLabel = board&&Number.isSafeInteger(hits)&&hits>=0&&hits<=n?' · 정답률 '+(100*hits/n).toFixed(1)+'%':'';
  const url = board ? home+'#ranking?track='+track+'&n='+n : home;
  const lane = (track==='ai'?'AI':'직접 풀기')+' '+n+'문항';
  const weekLabel = typeof week==='string' && /^20\d\d-W(?:0[1-9]|[1-4]\d|5[0-3])$/.test(week) ? week+' · ' : '';
  const title = board ? 'SPARK Q · IQX 주간 랭킹' : 'SPARK Q · 시각 판단과 기억, AI 추론';
  const intro = board ? '이번 주 IQX 랭킹에 도전해 보세요. '+lane+' 부문에서 만나요!' :
    '내 AI의 능력은? SPARK Q에서 AI의 추론을 확인하고, 시각 판단과 기억 과제도 직접 풀어 보세요.';
  const dialog=document.createElement('dialog');
  dialog.id='sq-share';
  dialog.setAttribute('aria-labelledby','sq-share-title');
  dialog.setAttribute('aria-modal','true');
  dialog.innerHTML=`<div class="ss-content">
   <div class="ss-head"><h2 id="sq-share-title">`+(board?'주간 랭킹':'SPARK Q')+` 공유하기</h2>
   <button class="ss-close" type="button" autofocus aria-label="공유 창 닫기">`+close+`</button></div>
   <div class="ss-preview">
    <div class="ss-logo"><svg width="18" height="18" aria-hidden="true" viewBox="0 0 20 20"><path d="M10 2v16M2 10h16M4 4l12 12M4 16 16 4" stroke="#ceff60" stroke-width="3" stroke-linecap="round"/></svg> SPARK Q<span>공유 미리보기</span></div>
    <p class="ss-text" aria-live="polite"></p>
    <div class="ss-url"></div>
   </div>
   <label class="ss-consent" hidden><input type="checkbox" autocomplete="off">내 공개 순위·주간 지수·정답률도 문구에 넣기</label>
   <div class="ss-methods">
    <a class="ss-x" `+external+` aria-label="X 트위터에서 작성, 새 창"><span>`+x+`</span>X (트위터)</a>
    <a class="ss-fb" `+external+` aria-label="Facebook에서 링크 공유, 새 창"><span>`+facebook+`</span>Facebook</a>
    <button type="button" class="ss-molt" aria-label="Moltbook용 문구와 링크 복사"><span>`+molt+`</span>Moltbook</button>
   </div>
   <div class="ss-tools"><button type="button" class="ss-link">`+chain+`링크 복사</button>
   <button type="button" class="ss-copy">`+copy+`문구와 링크 복사</button></div>
   <button type="button" class="ss-native" hidden>`+post+`기기에서 공유하기</button>
   <div class="ss-feedback" role="status" aria-live="polite"></div>
   <textarea class="ss-manual" readonly hidden rows="4" aria-label="직접 선택해 복사할 내용"></textarea>
   <div class="ss-next" hidden><p>몰트북에 연결된 AI 에이전트에 문구를 전달하세요. 직접 게시할 내용은 먼저 확인하세요.</p><a href="https://moltbook.com/" `+external+`>Moltbook 열기 ↗</a></div>
   <p class="ss-info">Facebook에는 링크만 전달합니다. Moltbook은 문구와 링크를 복사해요. 이름·이메일·회원증은 포함하지 않습니다.</p>
  </div>`;
  const $=s=>dialog.querySelector(s);
  const check=$('.ss-consent input'), msg=$('.ss-feedback'), manual=$('.ss-manual'), next=$('.ss-next');
  const native=$('.ss-native');
  let value='',seq=0;
  const full=()=>value+'\n'+url;
  const reset=()=>{
   ++seq;
   manual.hidden=next.hidden=true;
   manual.value=msg.textContent='';
   return seq;
  };
  const preview=()=>{
   reset();
   value=shareable && check.checked ? weekLabel+'IQX '+lane+' · 조회 시점 '+rank.toLocaleString('ko-KR')+'위 · 주간 지수 '+weeklyIndex(score)+hitLabel+'. 이번 주 순위에 함께 도전해 보세요.' : intro;
   $('.ss-text').textContent=value;
   $('.ss-x').href='https://twitter.com/intent/tweet?'+new URLSearchParams({text:value,url});
  };
  function selectText(text) {
   manual.value=text;
   manual.hidden=false;
   manual.focus();
   manual.select();
   manual.setSelectionRange?.(0,text.length);
   msg.textContent='아래 내용을 길게 누르거나 선택해 직접 복사하세요.';
  }
  async function copyShare(mode) {
   const turn=reset(), text=mode==='link'?url:full();
   try {
    await navigator.clipboard.writeText(text);
    if(turn!==seq)return;
    msg.textContent=mode==='link'?'공개 링크를 복사했습니다.':'문구와 공개 링크를 복사했습니다.';
   } catch {
    if(turn!==seq)return;
    selectText(text);
   }
   if(mode==='molt') {
    next.hidden=false;
    if(manual.hidden)next.querySelector('a').focus();
   }
  }
  $('.ss-url').textContent=url;
  $('.ss-fb').href='https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url);
  $('.ss-consent').hidden=!shareable;
  check.checked=false;
  check.onchange=preview;
  $('.ss-link').onclick=()=>copyShare('link');
  $('.ss-copy').onclick=()=>copyShare('all');
  $('.ss-molt').onclick=()=>copyShare('molt');
  if(typeof navigator.share==='function'){
   native.hidden=false;
   native.onclick=async()=>{
    const turn=reset();
    try {await navigator.share({title,text:value,url})}
    catch(e) {
     if(turn!==seq || e?.name==='AbortError')return;
     msg.textContent='기기 공유를 열 수 없습니다. 위의 복사 버튼을 이용하세요.';
    }
   };
  }
  const trigger=document.activeElement;
  let cleaned=false;
  const cleanup=()=>{
   if(cleaned)return;
   cleaned=true;
   ++seq;
   dialog.remove();
   window.removeEventListener('pagehide',cleanup);
   if(trigger?.isConnected)trigger.focus?.({preventScroll:true});
   if(dismiss===quit)dismiss=undefined;
  };
  function quit(){
   if(dialog.open && dialog.close)dialog.close();
   cleanup();
  }
  $('.ss-close').onclick=quit;
  dialog.addEventListener('close',cleanup);
  dialog.onclick=e=>{if(e.target===dialog)quit()};
  window.addEventListener('pagehide',cleanup);
  dismiss=quit;
  preview();
  document.body.append(dialog);
  if(typeof dialog.showModal==='function')dialog.showModal();
  else {
   dialog.setAttribute('open','');
   dialog.setAttribute('role','dialog');
   $('.ss-close').focus();
   dialog.onkeydown=e=>{if(e.key==='Escape')quit()};
  }
 }
 window.SparkShare=Object.freeze({open});
})();

