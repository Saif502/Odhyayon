import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {demoProgress} from '../src/progress.js'
import {publicConfig} from '../config.js'
import {pack,read,random,challenge} from '../server/ai-session.js'
import {generate,models} from '../server/router.js'
import handler from '../api/study.js'
test('web configuration is allowlisted',()=>{
 const cfg={projectId:'demo-odhyayon',authDomain:'demo-odhyayon.firebaseapp.com',apiKey:'public-demo',appId:'demo-app'}
 assert.deepEqual(publicConfig(JSON.stringify({...cfg,serverSecret:'ignored'})),cfg)
 assert.throws(()=>publicConfig(JSON.stringify({...cfg,private_key:'forbidden'})))
})
test('OAuth cookies reject wrong key and wrong purpose',async()=>{
 const k='af'.repeat(32),token=await pack({uid:'student'},'flow',k,90)
 assert.equal((await read(token,'flow',k)).uid,'student')
 assert.equal(await read(token,'flow','bc'.repeat(32)),null)
 assert.equal(await read(token,'ai',k),null)
 assert.equal(challenge(random()).length,43)
})
test('Vercel rejects requests without a verified account',async()=>{
 const old=process.env.FIREBASE_WEB_CONFIG
 process.env.FIREBASE_WEB_CONFIG=JSON.stringify({projectId:'demo-odhyayon',authDomain:'demo-odhyayon.firebaseapp.com',apiKey:'public-demo',appId:'demo-app'})
 const res={setHeader(){},status(n){this.code=n;return this},json(x){return x}}
 const req={query:{action:'ai'},method:'POST',headers:{host:'app.example',origin:'https://app.example','x-study':'1','content-type':'application/json'}}
 await handler(req,res);assert.equal(res.code,401)
 req.headers.origin='https://elsewhere.example';await handler(req,res);assert.equal(res.code,403)
 if(old===undefined)delete process.env.FIREBASE_WEB_CONFIG;else process.env.FIREBASE_WEB_CONFIG=old
})
test('fallback uses retryable errors only',async t=>{
 const seen=[],answers=[429,503,200,402]
 t.mock.method(globalThis,'fetch',async(u,o)=>{seen.push(JSON.parse(o.body).model);let status=answers.shift();return Response.json(status===200?{choices:[{message:{content:'test'}}]}:{error:{code:status}},{status})})
 assert.equal((await generate('example','prompt',0,true,false)).answer,'test')
 assert.deepEqual(seen,models)
 assert.equal((await generate('example','prompt',0,true,false)).error,'credit')
 assert.equal(seen.length,4)
})
test('planner, daily cards, score, notes, backups and conflict handling',async()=>{
 let raw
 const store=demoProgress({getItem:()=>raw,setItem:(k,v)=>raw=v})
 const elements={}
 const document={addEventListener(){},querySelectorAll(){return []},getElementById(id){return elements[id]??={value:'',innerHTML:'',classList:{toggle(){}},showModal(){this.open=true},close(){this.open=false}}}}
 const ctx=vm.createContext({document,window:{StudyCloud:{store,configured:false,uid:'demo',name:'student',session:async()=>({linked:false,enabled:false})},addEventListener(){}},location:{search:''},scrollTo(){},scrollY:0,confirm:()=>true,addEventListener(){},setInterval(){},setTimeout(){},clearTimeout(){},URLSearchParams,TextEncoder})
 const run=s=>vm.runInContext(s,ctx)
 const js=readFileSync('public/planner.js','utf8')
 run(readFileSync('public/features.js','utf8'))
 await run(js)
 assert(run('ready'))
 assert.equal(run('tasks.length'),694)
 assert.equal(run('tasks.filter(t=>t.ref).length'),226)
 for(let d=0;d<182;d++){
  run('go(0,'+d+')');assert(!elements.app.innerHTML.includes('undefined'))
 }
 for(let i=0;i<26;i++){
  run('start('+i+');answer(0,0);submitTest();submitTest()')
  assert.equal(run('hist('+i+')[0].score'),1)
 }
 run('go(0,0);toggle("0_0",true);S.notes[0]="মন্তব্য";save()')
 assert(await run('flush()'));assert(run('valid(S)'))
 assert.equal(store.load().state.notes[0],'মন্তব্য')
 assert.equal((await store.save(0,'{}')).status,409)
})
test('calendar, study dates, streak pauses, per-user diary and shared changes',async()=>{
 const storage=new Map()
 const local={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
 const site={...demoProgress(local,'site'),admin:async()=>true}
 const store=demoProgress(local)
 const entries={}
 const document={addEventListener(){},querySelectorAll(){return []},getElementById(id){return entries[id]??={value:'',innerHTML:'',classList:{toggle(){}},close(){}}}}
 const ctx=vm.createContext({document,window:{StudyCloud:{site,store,configured:false,uid:'demo',name:'admin',session:async()=>({})},addEventListener(){}},location:{search:''},scrollTo(){},scrollY:0,confirm:()=>true,alert:()=>{},addEventListener(){},setInterval(){},setTimeout(){},clearTimeout(){},URLSearchParams,TextEncoder})
 const run=s=>vm.runInContext(s,ctx)
 run(readFileSync('public/features.js','utf8'))
 await run(readFileSync('public/planner.js','utf8'))
 run('go(9)')
 assert.equal((entries.app.innerHTML.match(/class="square /g)||[]).length,182)
 assert(run('valid(S)&&isAdmin'))
 run('const originalEnd=schedule(181),examDay=schedule(6),base=today();function off(a,b,r){return requestLeave({elements:{from:{value:a},until:{value:b},reason:{value:r}}})}')
 await run('off(base,base,"   ")')
 assert(run('!S.breaks'))
 await run('off(examDay,plus(examDay,1),"অনুষ্ঠান")')
 assert(run('schedule(6)===plus(examDay,2)&&schedule(7)===plus(examDay,3)'))
 await run('off(base,base,"আজ অসুস্থ")')
 assert(run('schedule(0)===plus(base,1)&&schedule(181)===plus(originalEnd,3)&&current()===0'))
 assert(run('Array.from({length:182},(_,i)=>i).every(i=>dayAt(schedule(i))===i&&!S.breaks[schedule(i)])'))
 assert.equal(store.load().state.breaks[run('base')],'আজ অসুস্থ')
 await run('cancelLeave(base)')
 run('toggle("0_0",true)')
 await run('off(base,base,"প্রত্যাখ্যান")')
 assert(run('!S.breaks[base]&&activity().streak===1'))
 run('S.ticks["0_1"]=plus(base,-2);S.breaks[plus(base,-1)]="পরীক্ষা"')
 assert(run('activity().streak===2&&activity().best===2'))
 run('delete S.breaks[plus(base,-1)]')
 assert(run('activity().streak===1'))
 run('const key="a".repeat(32);go(10)')
 assert(await run('updateTopic(key,{s:"বাংলা",t:"<test>",n:0,p:"",hidden:false})'))
 assert(run('all(0).at(-1).id===key&&daily().includes("&lt;test&gt;")'))
 run('toggle(key,true)')
 assert(await run('hideTopic(key)'))
 assert(run('valid(S)&&S.ticks[key]&&!tasks.some(x=>x.id===key)'))
 assert(await run('hideTopic(key)'))
 assert(run('tasks.length===695&&S.ticks[key]'))
 assert(!JSON.stringify(site.load()).includes('অনুষ্ঠান'))
 assert(run('resourceUrl("javascript:alert(0)")===""'))
 assert(run('valid(S)&&!valid({...S,breaks:{bad:"test"}})'))
 assert(run('go(0,0);!!daily()'))
})
