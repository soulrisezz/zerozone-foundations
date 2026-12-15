/*! © 2026 윤종석 · ZEROZONE · IQX 3.2 · docs/spark/LICENSE.txt */
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Script} from 'node:vm'
const load=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const app=load('docs/spark/index.html'),js=load('docs/spark/ranking.js')
const member=load('iqx-weekly/page.html'),timed=load('docs/spark/timed.html')
test('Native ranking tab, two exam sizes, two tracks and a complete 300-item bank',()=>{
 assert.match(app,/id="rankTab"/)
 assert.match(app,/href="#ranking"/)
 for(const t of ['human','ai'])assert.ok(app.includes('data-rk-track="'+t+'"'))
 for(const n of [30,300])assert.ok(app.includes('data-rk-n="'+n+'"'))
 const bank=JSON.parse(app.split('const BANK=')[1].split('</script>')[0].trim().replace(/;$/,''))
 assert.equal(bank.length,300)
 assert.equal(new Set(bank.map(x=>x.id)).size,300)
})
test('Member page, practice and agent all return to SPARK',()=>{
 assert.match(member,/href="\/spark\/#ranking/)
 assert.match(timed,/href="\.\/index\.html#ranking/)
 assert.match(load('iqx-weekly/agent.html'),/href="\/spark\//)
 assert.match(load('iqx-weekly/play.html'),/\/spark\/#ranking/)
 assert.ok(load('docs/spark/ranking.css').includes('#weekly'))
})
test('Check all served scripts before release',()=>{
 for (const page of [app,member,timed,load('iqx-weekly/play.html'),load('iqx-weekly/agent.html'),load('iqx-weekly/privacy.html')]){
  for(const m of page.matchAll(/<script>([\s\S]*?)<\/script>/gi))new Script(m[1])
 }
 new Script(js)
 new Script(load('docs/spark/lab.js'))
})
test('Rankings use anonymous cross-origin reads and treat names as text',()=>{
 assert.match(js,/credentials:\s*local\s*\?\s*['"]same-origin['"]\s*:\s*['"]omit['"]/)
 assert.match(js,/\.textContent\s*=\s*record\.name/)
 assert.ok(!js.includes('oai-authenticated-user')&&!js.includes('TOKEN_PEPPER'))
 assert.ok(!js.includes('localStorage'))
})
test('Official Python participant file matches the displayed checksum',()=>{
 assert.ok(load('iqx-weekly/agent.html').includes(createHash('sha256').update(load('iqx-weekly/iqx_agent.py')).digest('hex')))
})

