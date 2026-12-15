/* Build a ZIP with stored entries in the browser, after validating each PDF. */
(()=>{
'use strict';
const btn=document.getElementById('bundle'), msg=document.getElementById('progress');
const table=Uint32Array.from({length:256},(_,c)=>{
 for(let j=0;j<8;j++)c=(c&1)?(c>>>1)^0xedb88320:c>>>1;
 return c>>>0;
});
function zip(items){
 const data=[],index=[];
 let off=0,bytes=0;
 for(const [name,input] of items){
  const path=new TextEncoder().encode(name);
  let crc=0xffffffff;
  for(const b of input)crc=(crc>>>8)^table[(crc^b)&255];
  const h=new Uint8Array(30+path.length),v=new DataView(h.buffer);
  v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);
  v.setUint16(6,2048,true);v.setUint16(12,((2026-1980)<<9)+(12<<5)+16,true);
  v.setUint32(14,~crc,true);v.setUint32(18,input.length,true);v.setUint32(22,input.length,true);
  v.setUint16(26,path.length,true);h.set(path,30);
  const c=new Uint8Array(46+path.length),w=new DataView(c.buffer);
  w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);c.set(h.subarray(4,30),6);
  w.setUint32(42,off,true);c.set(path,46);index.push(c);bytes+=c.length;
  off+=h.length+input.length;data.push(h,input);
 }
 const end=new Uint8Array(22),v=new DataView(end.buffer);
 v.setUint32(0,0x06054b50,true);v.setUint16(8,items.length,true);v.setUint16(10,items.length,true);
 v.setUint32(12,bytes,true);v.setUint32(16,off,true);
 return new Blob([...data,...index,end],{type:'application/zip'});
}
async function read(path){
 const r=await fetch(path,{cache:'no-cache',credentials:'omit'});
 if(!r.ok)throw Error(path);
 return new Uint8Array(await r.arrayBuffer());
}
const say=(ko,en)=>{msg.textContent=document.documentElement.lang==='ko'?ko:en};
btn.addEventListener('click',async()=>{
 if(btn.disabled)return;
 btn.disabled=true;
 let next=0,done=0,active=true;
 try{
  say('PDF 28개를 확인하고 있습니다.','Checking 28 PDFs.');
  const cat=await read('catalog.json'),files=JSON.parse(new TextDecoder().decode(cat)).files;
  if(files.length!==28)throw Error('catalog');
  const items=new Array(files.length);
  await Promise.all(Array.from({length:4},async()=>{
   while(active&&next<files.length){
    const j=next++,file=files[j];
    if(!/^editions\/[A-Za-z0-9_-]+\.pdf$/.test(file.pdf))throw Error('path');
    const pdf=await read(file.pdf);
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',pdf))).map(b=>b.toString(16).padStart(2,'0')).join('');
    if(hash!==file.sha256)throw Error(file.id);
    items[j]=[file.pdf,pdf];done++;
    if(active)say('PDF 무결성 확인 중 · '+done+' / 28','Verifying PDFs · '+done+' / 28');
   }
  }));
  items.push(['catalog.json',cat]);
  const a=document.createElement('a');
  a.href=URL.createObjectURL(zip(items));a.download='IBC_Editions.zip';
  a.textContent=document.documentElement.lang==='ko'?'ZIP 저장이 시작되지 않으면 여기를 누르세요.':'If the download does not begin, save the ZIP here.';
  a.style.textDecoration='underline';msg.replaceChildren(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);if(a.isConnected)msg.textContent=''},180000);
 }catch(e){
  active=false;say('일부 파일을 확인할 수 없습니다. 다시 시도하거나 아래에서 개별 PDF를 여세요.','Verification failed. Retry or open individual PDFs below.');
 }finally{btn.disabled=false}
});
})();
