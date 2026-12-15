/*! SPARK Q · © 2026 윤종석 · ZEROZONE · 개인 비상업적 이용. 무단 재배포 금지. */
(() => {
 'use strict';
 const W=841.89,H=595.28,C=W/2,D=H/2,pi=Math.PI,tau=2*pi;
 const navy='#132f50',blue='#21517a',gold='#9b702a',paper='#fffdf4';
 const serif='"Times New Roman",Georgia,"Noto Serif CJK KR","AppleMyungjo","Batang",serif';
 const plain='Arial,"Apple SD Gothic Neo","Noto Sans CJK KR","Malgun Gothic",sans-serif';
 const mono='"Courier New",Consolas,monospace';
 function engraving(g,data){
  const lines=[];
  function stroke(tint,w){g.strokeStyle=tint;g.lineWidth=w;g.stroke()}
  function edge(x,y,X,Y,col=gold,w=.55){
   g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);stroke(col,w)
  }
  function shape(n,fn,col,w,fill){
   g.beginPath();
   for(let j=0;j<=n;j++){
    const [x,y]=fn(j/n);
    if(j===0)g.moveTo(x,y);else g.lineTo(x,y)
   }
   if(fill){g.closePath();g.fillStyle=fill;g.fill()}
   if(w)stroke(col,w)
  }
  function disc(x,y,r,col,w,fill){
   g.beginPath();g.arc(x,y,r,0,tau);
   if(fill){g.fillStyle=fill;g.fill()}
   if(w)stroke(col,w)
  }
  function diamond(x,y,r,c){
   shape(4,t=>[x+r*Math.cos(t*tau),y+r*Math.sin(t*tau)],c,0,c)
  }
  function title(str,x,y,size,face,col,weight=400,spacing=0,max=650,record=true){
   g.font=weight+' '+size+'px '+face;
   g.fillStyle=col;g.textAlign='center';g.textBaseline='alphabetic';
   const chars=Array.from(str);
   const widths=chars.map(ch=>g.measureText(ch).width);
   const width=spacing===0?g.measureText(str).width:widths.reduce((a,b)=>a+b,0)+spacing*(chars.length-1);
   const scale=Math.min(1,max/Math.max(width,1));
   g.save();g.translate(x,y);g.scale(scale,scale);
   if(spacing===0)g.fillText(str,0,0);
   else{
    let left=-width/2;
    chars.forEach((c,i)=>{g.fillText(c,left+widths[i]/2,0);left+=spacing+widths[i]})
   }
   g.restore();
   if(record)lines.push({str,x:x-width*scale/2,y,size:size*scale,width:width*scale})
  }
  function rosette(x,y,R,amp,count,loops,ink,w){
   for(let k=0;k<loops;k++)shape(count*18,t=>{
    const a=t*tau,b=k*tau/loops;
    const r=R+amp*Math.cos(count*a+b)+amp*.55*Math.cos((count-1)*a-b);
    return [x+r*Math.cos(a),y+r*Math.sin(a)]
   },ink,w)
  }
  function spark(x,y,r,color){
   g.save();g.translate(x,y);g.lineCap='round';
   for(let i=0;i<4;i++){edge(0,-r,0,r,color,r*.33);g.rotate(pi/4)}
   g.restore()
  }
  const ground=g.createRadialGradient(C,D,20,C,D,520);
  ground.addColorStop(0,'#fffefb');ground.addColorStop(.7,'#fdfbf2');ground.addColorStop(1,'#efead8');
  g.fillStyle=ground;g.fillRect(0,0,W,H);
  g.save();g.globalAlpha=.2;
  rosette(C,260,147,38,23,24,'#c4ae79',.26);
  rosette(C,260,116,33,23,17,'#cfb772',.21);
  g.restore();
  for(const [pad,color,w] of [[13,navy,2.4],[16,gold,.55],[19,navy,.62],[34,navy,.95],[37,gold,.56],[44,gold,.42]]){
   g.strokeStyle=color;g.lineWidth=w;g.strokeRect(pad,pad,W-2*pad,H-2*pad)
  }
  for(let j=0;j<4;j++){
   g.save();g.translate([0,W,W,0][j],[0,0,H,H][j]);g.rotate(j*pi/2);
   const len=j%2?H:W;
   for(let k=0;k<10;k++){
    shape(Math.round(len*1.2),t=>[21+t*(len-42),26.5+5.8*Math.sin(t*tau*Math.round(len/24)+tau*k/10)],k%2?'#966823':'#305374',.35)
   }
   for(let side=0;side<2;side++){
    g.save();if(side){g.translate(len,0);g.scale(-1,1)}
    for(let k=0;k<10;k++){
     g.beginPath();g.moveTo(47,85-k*3.5);g.bezierCurveTo(59,35,106,64-k*1.4,151-k*6,44);
     stroke(k%2?gold:navy,.46)
    }
    g.restore()
   }
   g.restore()
  }
  for(const x of [42,W-42])for(const y of [42,H-42]){
   disc(x,y,21,gold,.6,paper);rosette(x,y,16,3.5,12,11,navy,.31);
   disc(x,y,10.8,gold,.7,navy);spark(x,y,6.6,'#f8dfa0')
  }
  if(data.sample){
   g.save();g.translate(C,268);g.rotate(-.37);g.globalAlpha=.105;
   title('견본',0,50,156,plain,blue,700,64,600,false);g.restore();
   g.fillStyle='#814734';g.fillRect(W-201,69,127,23);
   title('견본  /  SAMPLE',W-137.5,85,10,plain,'#ffffff',700,1);
  }
  spark(C-57,85,10,navy);
  title('SPARK Q',C+15,91,18,plain,navy,700,3);
  title('회원 인증서',C,166,46,serif,navy,700,7);
  title('CERTIFICATE OF MEMBERSHIP',C,198,14,serif,'#835c19',400,3.9);
  for(const s of [-1,1]){
   edge(C+s*14,225,C+s*126,225,gold,.5);diamond(C+s*10,225,1.8,gold);
   edge(C+s*105,498,C+s*286,498,gold,.55)
  }
  diamond(C,225,4,gold);
  title(data.name,C,291,36,serif,navy,700,1.5,575);
  const rl=Math.min(296,Math.max(188,lines[lines.length-1].width/2+18));
  edge(C-rl,309,C+rl,309,'#ac915c',.65);
  title('위 사람은 SPARK Q의 등록 회원임을 증명합니다.',C,348,16,serif,navy,400,.65);
  title('This certifies that the above-named individual is a registered member of SPARK Q.',C,371,12.5,serif,'#44556a');
  const Y=465;
  function pair(x,subtitle,value,y){
   title(subtitle,x,y,10,plain,'#805b25',700,.75);
   title(value,x,y+21,13,mono,navy,700,.35,212);
  }
  pair(225,'회원 번호   /   MEMBER NO.',data.memberNo,426);
  pair(225,'가입일   /   JOINED',data.joined,470);
  pair(W-225,'발급 번호   /   SERIAL NO.',data.serial,426);
  pair(W-225,'발급일   /   ISSUED',data.issued,470);
  rosette(C,Y,54,8,30,21,gold,.34);
  const foil=g.createLinearGradient(C-53,Y-41,C+53,Y+41);
  for(const [k,v] of [[0,'#89611e'],[.2,'#ffdf8e'],[.4,'#b48033'],[.57,'#fbe4ad'],[.78,'#96621e'],[1,'#fce899']])foil.addColorStop(k,v);
  disc(C,Y,49,gold,.6,foil);disc(C,Y,45,navy,.8,navy);disc(C,Y,43,foil,.68);
  disc(C,Y,28,foil,.56);disc(C,Y,25,foil,.44);
  for(let i=0;i<48;i++){
   const a=i*tau/48;
   edge(C+18*Math.cos(a),Y+18*Math.sin(a),C+23*Math.cos(a),Y+23*Math.sin(a),foil,.42)
  }
  spark(C,Y,14,foil);
  for(const s of [-1,1]){
   const label=s<0?'SPARK Q':'ZEROZONE';
   diamond(C+s*35,Y,2.6,foil);
   for(let i=0;i<label.length;i++){
    const a=(i-(label.length-1)/2)*.263;
    g.save();g.translate(C,Y);g.rotate(-s*a);
    title(label[i],0,s*35+3.2,9.1,serif,'#fbe6aa',700,0,15,false);
    g.restore()
   }
  }
  title('ZEROZONE',225,520,11,plain,navy,700,2.8);
  title('SPARK Q  MEMBERSHIP',W-225,520,10,plain,navy,700,1.6);
  return lines
 }
 // A searchable Unicode overlay follows each painted line. All text is hex encoded.
 function compose(image,width,height,lines){
  const enc=new TextEncoder();
  const ascii=v=>enc.encode(v),fmt=v=>v.toFixed(3),hex=n=>n.toString(16).padStart(2,'0');
  const glyphs=[...new Set(Array.from(lines.map(x=>x.str).join('')))];
  if(glyphs.length>254)throw Error('표시할 문자가 너무 많습니다.');
  let map='/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /SparkUnicode def\n/CMapType 2 def\n1 begincodespacerange\n<00> <FF>\nendcodespacerange\n';
  for(let start=0;start<glyphs.length;start+=90){
   const block=glyphs.slice(start,start+90);
   map+=block.length+' beginbfchar\n';
   block.forEach((ch,i)=>{
    const u=ch.split('').map(c=>c.charCodeAt(0).toString(16).padStart(4,'0')).join('');
    map+='<'+hex(start+i+1)+'> <'+u+'>\n'
   });
   map+='endbfchar\n'
  }
  map+='endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend';
  let content='q '+W+' 0 0 '+H+' 0 0 cm /Artwork Do Q\nBT 3 Tr\n';
  for(const {str,x,y,width:w,size} of lines){
   const chars=Array.from(str);
   content+='/Text '+fmt(size)+' Tf '+fmt(w*100/(chars.length*size))+' Tz 1 0 0 1 '+fmt(x)+' '+fmt(H-y)+' Tm <'+chars.map(c=>hex(glyphs.indexOf(c)+1)).join('')+'> Tj\n'
  }
  content+='ET';
  let offset=0;
  const parts=[],positions=[0];
  function add(v){const part=typeof v==='string'?ascii(v):v;parts.push(part);offset+=part.byteLength}
  function object(dict,payload){
   const id=positions.length;positions.push(offset);add(id+' 0 obj\n<< '+dict);
   if(payload){
    const bytes=typeof payload==='string'?ascii(payload):payload;
    add(' /Length '+bytes.byteLength+' >>\nstream\n');add(bytes);add('\nendstream')
   }else add(' >>');
   add('\nendobj\n')
  }
  add('%PDF-1.4\n%');add(new Uint8Array([230,232,207,211,10]));
  object('/Type /Catalog /Pages 2 0 R /Lang (ko-KR)');
  object('/Type /Pages /Kids [3 0 R] /Count 1');
  object('/Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /XObject << /Artwork 4 0 R >> /Font << /Text 6 0 R >> >> /Contents 5 0 R');
  object('/Type /XObject /Subtype /Image /Width '+width+' /Height '+height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode',image);
  object('',content);
  const names=glyphs.map((_,i)=>'/s'+(i+1));
  object('/Type /Font /Subtype /Type3 /FontBBox [0 -200 1000 850] /FontMatrix [0.001 0 0 0.001 0 0] /Resources << >> /CharProcs << '+names.map(s=>s+' 7 0 R').join(' ')+' >> /Encoding << /Type /Encoding /Differences [1 '+names.join(' ')+'] >> /FirstChar 1 /LastChar '+names.length+' /Widths ['+'1000 '.repeat(names.length)+'] /ToUnicode 8 0 R');
  object('','1000 0 d0');
  object('',map);
  const start=offset;
  add('xref\n0 '+positions.length+'\n0000000000 65535 f \n');
  positions.slice(1).forEach(p=>add((''+p).padStart(10,'0')+' 00000 n \n'));
  add('trailer\n<< /Size '+positions.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
  return new Blob(parts,{type:'application/pdf'})
 }
 async function render(data){
  if(!data||typeof data.name!=='string'||!data.name.trim()||Array.from(data.name).length>20||
    ['serial','memberNo','joined','issued'].some(k=>typeof data[k]!=='string'||!data[k]||data[k].length>40))
     throw Error('회원증 정보를 확인해 주세요.');
  if(document.fonts?.ready)await document.fonts.ready;
  for(const width of [3508,2339]){
   const canvas=document.createElement('canvas');
   try{
    canvas.width=width;canvas.height=Math.round(width*H/W);
    const g=canvas.getContext('2d',{alpha:false});
    if(!g)continue;
    g.scale(width/W,canvas.height/H);
    const lines=engraving(g,data);
    const image=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.965));
    if(!image||image.type!=='image/jpeg')continue;
    const bytes=new Uint8Array(await image.arrayBuffer());
    if(bytes[0]!==255||bytes[1]!==216)continue;
    return compose(bytes,width,canvas.height,lines)
   }finally{canvas.width=canvas.height=1}
  }
  throw Error('이 기기에서 PDF를 만들 수 없습니다. 다른 브라우저에서 다시 시도해 주세요.')
 }
 window.SparkCertificate=Object.freeze({render});
})();
