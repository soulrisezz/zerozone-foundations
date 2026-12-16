/*! SPARK Q 4.1 · © 2026 윤종석 · ZEROZONE · Personal non-commercial use only · No unauthorized redistribution. */
import {pulseApi} from './pulse-api'
import {pinApp} from './pin'
import {exam,purgeExams} from './exam'
import {api,housekeeping} from './api'
import type {Bindings} from '../apps/worker/src/env'
declare const ASSETS: Record<string,string>
const pages=ASSETS
const common={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer',
  'X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow, noarchive, nosnippet',
  'Cross-Origin-Resource-Policy':'same-origin','Permissions-Policy':'geolocation=(), camera=(), microphone=()'}
const mime: Record<string,string> = {js:'text/javascript',css:'text/css',txt:'text/plain',py:'text/plain',pdf:'application/pdf'}

export default {
 async fetch(req:Request,env:Bindings,ctx:ExecutionContext){
  const url=new URL(req.url), path=url.pathname
  if(path==='/public-position')return pinApp.fetch(req,env)
  if(path.startsWith('/pulse/')){
   const response=await pulseApi.fetch(req,env)
   if(path==='/pulse/start'&&response.ok)ctx.waitUntil(purgeExams(env).catch(()=>console.warn('Exam maintenance pending')))
   return response
  }
  if(path.startsWith('/exam/')){
   const r=await exam.fetch(req,env)
   if(path==='/exam/start'&&r.ok)ctx.waitUntil(purgeExams(env).catch(()=>console.warn('Exam maintenance pending')))
   return r
  }
  if(path.startsWith('/api/')||path.startsWith('/v1/')){
   const response=await api.fetch(req,env)
   if(path==='/api/board'&&response.ok)ctx.waitUntil(Promise.all([housekeeping(env),purgeExams(env)]).catch(()=>{console.warn('IQX maintenance pending')}))
   return response
  }
  if(req.method!=='GET'&&req.method!=='HEAD')return new Response(null,{status:405,headers:{...common,Allow:'GET, HEAD'}})
  if(path==='/'&&!url.search)return Response.redirect(url.origin+'/spark/',302)
  if(path==='/spark/guide/SPARK300_Guide_KO.pdf')return Response.redirect(url.origin+'/spark/guide.html',302)
  if(path==='/spark'){
   url.pathname='/spark/'
   return Response.redirect(url.toString(),308)
  }
  if(path==='/favicon.ico')return new Response(null,{status:204,headers:common})
  if(path==='/robots.txt')return new Response(req.method==='HEAD'?null:"User-agent: *\nDisallow: /\n",{headers:common})
  const route=path==='/spark/index.html'?'/spark/':path
  if(!Object.hasOwn(pages,route))return new Response('존재하지 않는 페이지입니다.',{status:404,headers:common})
  const raw=pages[route],headers=new Headers(common)
  const ext=route.split('.').pop()||''
  const binary=ext==='pdf'
  if(Object.hasOwn(mime,ext)){
   headers.set('Content-Type',mime[ext]+(binary?'':'; charset=utf-8'))
   if(ext==='py')headers.set('Content-Disposition','attachment; filename="iqx_agent.py"')
   if(req.method==='HEAD')return new Response(null,{headers})
   return new Response(binary?Uint8Array.from(atob(raw),x=>x.charCodeAt(0)):raw,{headers})
  }
  const nonce=crypto.randomUUID().replaceAll('-','')
  headers.set('Content-Type','text/html; charset=utf-8')
  headers.set('X-Frame-Options','DENY')
  headers.set('Content-Security-Policy',"default-src 'none'; script-src 'nonce-"+nonce+"'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data: blob:; base-uri 'none'; frame-ancestors 'none'; form-action 'self'")
  // Add a per-request nonce to both inline and static script tags from the release allowlist.
  const html=raw.replace(/<script(?=[\s>])/gi,'<script nonce="'+nonce+'"')
  return new Response(req.method==='HEAD'?null:html,{headers})
 }
}

