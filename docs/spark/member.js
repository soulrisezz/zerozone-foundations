/*! SPARK Q 4.2 · © 2026 윤종석 · ZEROZONE · LICENSE.txt */
(()=>{
 'use strict';
 const sample={name:'스파크 연구회원',memberNo:'SQ-0000-0000-0000',joined:'2026-11-12',issued:'2026-12-16',serial:'SQ-0000-0000-0000-0000',sample:true};
 const sampleRecord=(track,n)=>({track,n,finishedAt:'2026-12-15T23:12:34.000Z',attempts:2,iqx:94.6,qualified:true});
 window.SparkCertificateSample=sampleRecord;
 const recordKey=r=>r?JSON.stringify([r.track,r.n,r.finishedAt,r.attempts,r.iqx,r.qualified]):'';
 let active=false,url='',expiry,version=0;
 function clear(){
  ++version;
  clearTimeout(expiry);
  if(url)URL.revokeObjectURL(url);
  url='';
  const target=document.querySelector('[data-cert-status]');
  if(target)target.replaceChildren();
 }
 async function member(track,n,expected){
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12000);
  try {
   const r=await fetch('/api/certificate'+'?track='+track+'&n='+n,{method:'GET',headers:{'X-IQX':'1'},credentials:'same-origin',mode:'same-origin',
    cache:'no-store',redirect:'error',signal:ctrl.signal});
   if(!r.ok)throw Error('auth');
   const data=await r.json();
   if(data.sample!==false||!/^SQ(?:-[0-9A-Z]{4}){3}$/.test(data.memberNo)||!/^SQ(?:-[0-9A-Z]{4}){4}$/.test(data.serial)||
      typeof data.name!=='string'||!data.name.trim()||![data.joined,data.issued].every(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)))throw Error('auth');
   const record=data.record;
   if(record===undefined||record&&(record.track!==track||record.n!==n)||recordKey(record)!==expected)throw Error('changed');
   return data;
  }finally{clearTimeout(timer)}
 }
 document.addEventListener('click',async e=>{
  const button=e.target.closest('[data-certificate],[data-cert-sample]');
  if(!button||active||button.disabled)return;
  e.preventDefault();
  const status=document.querySelector('[data-cert-status]');
  if(!status)return;
  clear();
  const current=version,preview=button.hasAttribute('data-cert-sample');
  button.setAttribute('aria-busy','true');
  button.disabled=true;active=true;
  status.textContent='인증서 PDF를 준비하고 있습니다.';
  try {
   const {track,n:size,recordKey:expected}=button.dataset;
   const n=Number(size);
   if(!['ai','human'].includes(track)||![30,300].includes(n))throw Error('changed');
   const data=preview?{...sample,record:sampleRecord(track,n)}:await member(track,n,expected);
   if(current!==version||!button.isConnected||!status.isConnected)return;
   const pdf=await window.SparkCertificate.render({...data,division:{track,n}});
   if(current!==version||!button.isConnected||!status.isConnected)return;
   if(!pdf.size||pdf.type!=='application/pdf')throw Error('pdf');
   url=URL.createObjectURL(pdf);
   const save=document.createElement('a');
   save.download='SPARK_Q_'+(preview?'Sample':'Membership')+'_'+track+'_'+n+'_'+data.issued+'.pdf';
   save.href=url;save.textContent='다시 저장';
   const open=document.createElement('a');
   open.href=url;open.target='_blank';open.rel='noopener noreferrer';open.textContent='PDF 열기';
   status.replaceChildren(save,document.createTextNode('  ·  '),open);
   expiry=setTimeout(clear,120000);
   save.click();
  }catch(err){
   if(current===version)status.textContent=err.message==='changed'?'검사 기록이 변경되었습니다. 새로고침 후 기록을 확인하고 다시 내려받으세요.':err.message==='auth'?'가입 및 로그인 상태를 확인한 후 다시 시도해 주세요.':'PDF 생성에 실패했습니다. 새로고침 후 다시 시도해 주세요.';
  }finally{
   button.disabled=false;button.removeAttribute('aria-busy');active=false;
  }
 });
 window.addEventListener('pagehide',clear);
 window.addEventListener('spark-identity-reset',clear);
})();
