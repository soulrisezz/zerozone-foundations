/*! © 2026 윤종석 · ZEROZONE · IQX 3.2 · docs/spark/LICENSE.txt */
// Run from a trusted checkout. Keeps the owner's source, tests and bundle outside GitHub.
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {realpath,readFile} from 'node:fs/promises'
import {resolve,relative,isAbsolute,sep} from 'node:path'
import assert from 'node:assert/strict'
const root=await realpath(fileURLToPath(new URL('../',import.meta.url)))
const [op,path,...rest]=process.argv.slice(2)
const run=(dir,cmd,...args)=>{
 const result=spawnSync(cmd,args,{cwd:dir,stdio:'inherit',shell:false})
 if(result.error)throw result.error
 if(result.status!==0)throw Error('Failed to run '+cmd+' '+args[0])
}
const node=(cwd,...args)=>run(cwd,process.execPath,...args)
node(root,'--test','iqx-weekly/board.test.mjs','iqx-weekly/web.test.mjs')
if(!op)process.exit(0)
assert.ok(op==='--owner'&&path&&['','--reviewed'].includes(rest.join(' ')),
 'node iqx-weekly/manage.mjs [--owner <private-ai-intuition-index> [--reviewed]]')
const owner=await realpath(resolve(path)),rel=relative(root,owner)
assert.ok(rel==='..'||rel.startsWith('..'+sep)||isAbsolute(rel),'Choose an owner directory outside the GitHub project')
const metadata=JSON.parse(await readFile(resolve(owner,'package.json'),'utf8'))
assert.ok(metadata.name==='iqx-private'&&metadata.private===true&&metadata.version.startsWith('3.2.'))
node(owner,'scripts/sync-web.mjs',root,...rest)
for(const task of ['build','build:weekly','test','test:weekly','test:cloud']){
 if(process.platform==='win32')run(owner,'cmd.exe','/d','/c','npm','run',task)
 else run(owner,'npm','run',task)
}
node(owner,'qa/check-timed.mjs','rank/web')
node(owner,'qa/check-timed.mjs','rank/web','https://iqx-weekly.sooasim.chatgpt.site/spark/timed.html')
node(owner,'qa/verify-integrated.mjs')
const py=process.env.IQX_PYTHON||(process.platform==='win32'?'python':'python3')
run(owner,py,'-B','rank/agent_test.py','-v')
run(owner,py,'-B','-m','unittest','discover','-s','runner','-v')
console.log('검증 완료 · 운영 번들',resolve(owner,'dist/weekly/index.js'))

