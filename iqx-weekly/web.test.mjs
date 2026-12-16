/*! © 2026 윤종석 · ZEROZONE · SPARK Q 4.4 · docs/spark/LICENSE.txt */
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Script} from 'node:vm'
const load=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const web=p=>load('docs/spark/'+p)
const app=web('index.html'),js=web('ranking.js'),shell=web('shell.js'),exam=web('assessment.js')
const member=load('iqx-weekly/page.html'),timed=web('timed.html')
const modules=['shell','assessment','results','ranking','share','pulse']
const unversioned=html=>html.replace(/\?v=[a-zA-Z0-9._-]+(?=")/g,'')
test('Native ranking tab, two exam sizes, two tracks and SPARK Q entry points',()=>{
 assert.match(app,/id="rankTab"/)
 assert.match(shell,/href="#ranking"/)
 for(const t of ['human','ai'])assert.ok(app.includes('data-rk-track="'+t+'"'))
 for(const n of [30,300])assert.ok(app.includes('data-rk-n="'+n+'"'))
 const bareApp=unversioned(app)
 for(const name of modules){
  assert.ok(bareApp.includes('src="./'+name+'.js"'),name+' script')
  assert.ok(bareApp.includes('href="./'+name+'.css"'),name+' styles')
  assert.ok(web(name+'.css').length>0)
 }
 assert.match(shell,/href="#timed"/)
 assert.match(shell,/href="\.\/guide\.html"/)
 assert.match(exam,/lengths\s*=\s*\[[^\]]*\b300\b/)
})
test('Member page, practice and agent all return to SPARK',()=>{
 assert.match(member,/href="\/spark\/#ranking/)
 assert.match(timed,/href="\.\/index\.html#timed"/)
 assert.match(load('iqx-weekly/agent.html'),/href="\/spark\//)
 assert.match(load('iqx-weekly/play.html'),/\/spark\/#ranking/)
 assert.ok(web('ranking.css').includes('#weekly'))
})
test('Check syntax of every served UI script before release',()=>{
 const pages=[app,member,timed,web('guide.html'),web('classic.html'),...['play','agent','privacy'].map(n=>load('iqx-weekly/'+n+'.html'))]
 for(const body of [...pages,...modules.flatMap(name=>[web(name+'.js'),web(name+'.css')]),web('member.js'),web('certificate.js')]){
  assert.doesNotMatch(body,/^(?:<{7}|={7}|>{7})/m)
 }
 for(const page of pages){
  for(const m of page.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))new Script(m[1])
 }
 for(const name of [...modules,'member','certificate'])new Script(web(name+'.js'),{filename:name+'.js'})
})
test('Public assessment assets omit answer keys, question banks and server secrets',()=>{
 for(const asset of ['index.html','timed.html','classic.html','guide.html','member.js','certificate.js',...modules.flatMap(n=>[n+'.js',n+'.css'])]){
  assert.doesNotMatch(web(asset),/\b(?:const|let|var)\s+(?:BANK|DEMO|ANSWER_?KEYS?)\s*=|\b(?:why[AB]|correct_choice|answer_?keys?|firstKey|secondKey)["']?\s*:|\b(?:TOKEN_PEPPER|SEED_SECRET|ADMIN_TOKEN)\b/i,asset)
 }
 assert.doesNotMatch(app,/<script\b(?![^>]*\bsrc=)[^>]*>/i)
 assert.match(exam,/\/exam\//)
 for(const action of ['start','step','state','discard'])assert.ok(exam.includes("api('"+action+"'"))
 assert.match(exam,/credentials:\s*['"]omit['"]/)
})
test('Rankings use anonymous cross-origin reads and treat names as text',()=>{
 assert.match(js,/credentials:\s*local\s*\?\s*['"]same-origin['"]\s*:\s*['"]omit['"]/)
 assert.match(js,/\.textContent\s*=\s*record\.name/)
 assert.ok(!js.includes('oai-authenticated-user')&&!js.includes('TOKEN_PEPPER'))
 assert.equal(js.match(/localStorage\.setItem/g)?.length,1)
 assert.ok(js.includes("if(seen)try{localStorage.setItem(pinKey,JSON.stringify(x))"))
 assert.ok(js.includes("x={pin:params.get('link'),week:params.get('week'),track:params.get('track'),n:Number(params.get('n'))}"))
 assert.ok(js.includes("params.delete('link')")&&js.includes("localStorage.removeItem(pinKey)"))
 assert.doesNotMatch(js,/localStorage[^\n]+(?:me\.|profile\.|record\.|entry\.|email|owner_hash)/)
})
test('Official Python participant file matches the displayed checksum',()=>{
 assert.ok(load('iqx-weekly/agent.html').includes(createHash('sha256').update(load('iqx-weekly/iqx_agent.py')).digest('hex')))
})
test('Member and timed-play requests retain their origin without sharing URL paths',()=>{
 for (const html of [member,load('iqx-weekly/play.html')]) {
  assert.match(html,/fetch\([^\n]+method:[^\n]+'POST'[^\n]+credentials:'same-origin',referrerPolicy:'strict-origin'/)
 }
 assert.match(exam,/referrerPolicy:'strict-origin'/)
})
test('Measurement homepage includes member access, the personal card before the table, a ten-person pager and gestures',()=>{
 assert.match(app,/id="join-menu"[^>]*>회원가입/)
 assert.ok(app.indexOf('id="rank-me"')>0&&app.indexOf('id="rank-me"')<app.indexOf('id="rk-results"'))
 assert.match(app,/다음 10명/)
 assert.match(app,/id="member-pass"/)
 for(const item of ['touchend','ArrowLeft','ArrowRight','homePanel','/public-position'])assert.ok(js.includes(item))
 assert.ok(member.includes('data-certificate'))
 for(const name of ['member','certificate']){
  assert.ok(unversioned(app).includes('src="./'+name+'.js"'))
  assert.ok(unversioned(member).includes('src="/spark/'+name+'.js"'))
 }
 assert.match(web('member.js'),/fetch\('\/api\/certificate'/)
 assert.match(web('member.js'),/credentials:'same-origin'/)
 assert.match(web('member.js'),/sample:true/)
 assert.match(web('certificate.js'),/application\/pdf/)
})
test('Sharing targets the public GitHub URL and excludes login, certificate, and private results data',()=>{
 const share=web('share.js')
 assert.ok(share.includes('https://soulrisezz.github.io/zerozone-foundations/spark/'))
 assert.match(share,/intent\/(?:tweet|post)/)
 assert.ok(share.includes('www.facebook.com/sharer/')&&share.includes('moltbook.com/'))
 assert.doesNotMatch(share,/location\.|localStorage|sessionStorage|\/api\/|memberNo|\.email|\.token/)
 assert.match(share,/shareable && check.checked/)
 assert.match(app,/og:image" content="https:\/\/soulrisezz.github.io\/zerozone-foundations\/spark\/spark-social.jpg/)
})

test('Measurement headline and link cards share the new Korean title',()=>{
 assert.match(shell,/내 AI의 <span>능력은[?]/)
 assert.equal(app.split('내 AI의 능력은?').length-1,4)
 assert.match(web('share.js'),/내 AI의 능력은[?]/)
})
test('Certificate selection has an explicit division and shares no private result fields',()=>{
 for (const k of ['finishedAt','attempts','iqx','qualified']) {
  for (const body of [js,member,web('member.js'),web('certificate.js')])assert.ok(body.includes(k),k)
 }
 for(const k of ['검사 일시','시도 횟수','주간 지수'])assert.ok(web('certificate.js').includes(k)&&js.includes(k))
 assert.ok(member.includes('data-record-key=')&&web('member.js').includes('recordKey(record)!==expected'))
 assert.doesNotMatch(web('share.js'),/finishedAt|recordKey|attempts|memberNo/)
})

test('Weekly display conversion preserves every official tie and every one-decimal score across routes',()=>{
 const pages=[js,web('share.js'),web('certificate.js'),member,load('iqx-weekly/play.html')]
 for(const page of pages){
  const conversion=page.match(/const weeklyIndex=[^\n;]+;/)?.[0]
  assert.ok(conversion)
  const value=new Script(conversion+'weeklyIndex').runInNewContext()
  for(const bad of [null,undefined,'50',-1,101,NaN,Infinity])assert.equal(value(bad),'—')
  assert.equal(value(0),'40.0')
  assert.equal(value(50),'100.0')
  assert.equal(value(100),'160.0')
  let prev=0
  for(let tenth=0;tenth<=1000;tenth++){
   const actual=value(tenth/10)
   assert.equal(actual,(Math.round((4000+12*tenth)/10)/10).toFixed(1))
   assert.ok(Number(actual)>prev)
   if(tenth<1000)assert.equal(value(tenth/10+0.049),actual)
   prev=Number(actual)
  }
 }
 for(const page of [js,member,web('share.js'),load('iqx-weekly/play.html'),load('iqx-weekly/agent.html')]){
  assert.ok(page.includes('주간 지수')&&page.includes('정답률'))
 }
 assert.ok(app.includes('참가자의 평균을 뜻하지 않습니다'))
 assert.ok(web('share.js').includes('Number.isSafeInteger(hits)'))
 assert.ok(web('share.js').includes("weeklyIndex(score)+hitLabel"))
})

