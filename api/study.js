import {initializeApp,getApps} from 'firebase-admin/app'
import {getAuth} from 'firebase-admin/auth'
import {publicConfig} from '../config.js'
import {generate} from '../server/router.js'
import {pack,read,cookie,fromCookie,challenge,random} from '../server/ai-session.js'

async function member(req,projectId) {
 const token=req.headers.authorization?.match(/^Bearer (.+)$/)?.[1]
 if(!token)return null
 const app=getApps()[0]||initializeApp({projectId})
 const u=await getAuth(app).verifyIdToken(token)
 return u.email_verified===true&&u.firebase?.sign_in_provider==='google.com'?u.uid:null
}
const keyTTL=7*24*3600
const windows=new Map()
function limit(uid){
 const bucket=Math.floor(Date.now()/60000)
 if(windows.size>10000)windows.clear()
 const prev=windows.get(uid)
 const n=prev?.bucket===bucket?prev.n+1:1
 windows.set(uid,{bucket,n})
 return n>6
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('Referrer-Policy','no-referrer')
 const fail=(status,error)=>res.status(status).json({error})
 const {action}=req.query
 const secret=process.env.AI_SESSION_SECRET
 const enabled=/^[a-f0-9]{64}$/i.test(secret||'')
 const host=req.headers.host
 if(!host||!/^[a-z0-9.-]+(?::[0-9]+)?$/i.test(host))return fail(400,'input')
 const origin=(/^(localhost|127\.0\.0\.1)(:|$)/.test(host)?'http://':'https://')+host
 try{
  const config=publicConfig(process.env.FIREBASE_WEB_CONFIG)
  if(!config)return fail(503,'config')
  if(req.method==='GET'&&(!action||action==='exchange')){
   const end=(ok,token)=>{
    const list=[cookie('flow','',0)]
    if(token)list.push(cookie('link',token,keyTTL))
    res.setHeader('Set-Cookie',list)
    res.setHeader('Location','/study.html?ai='+(ok?'ready':'failed'))
    return res.status(303).end()
   }
   const auth=await read(fromCookie(req,'flow'),'flow',secret)
   if(!auth||auth.origin!==origin||auth.project!==config.projectId||typeof req.query.code!=='string'||auth.nonce!==req.query.state)return end(false)
   try{
    const r=await fetch('https://openrouter.ai/api/v1/auth/keys',{
     method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),headers:{'Content-Type':'application/json'},
     body:JSON.stringify({code:req.query.code,code_verifier:auth.verifier,code_challenge_method:'S256'})
    })
    if(!r.ok)return end(false)
    const {key}=await r.json()
    if(typeof key!=='string'||!key||key.length>1500)return end(false)
    return end(true,await pack({key,uid:auth.uid,origin,project:auth.project},'ai',secret,keyTTL))
   }catch{return end(false)}
  }
  if(req.method!=='POST')return fail(405,'method')
  if(req.headers.origin!==origin||req.headers['x-study']!=='1'||!req.headers['content-type']?.startsWith('application/json'))return fail(403,'request')
  const uid=await member(req,config.projectId).catch(()=>null)
  if(!uid)return fail(401,'expired')
  if(action==='disconnect'){
   res.setHeader('Set-Cookie',[cookie('link','',0),cookie('flow','',0)])
   return res.json({ok:true})
  }
  const session=await read(fromCookie(req,'link'),'ai',secret)
  const linked=Boolean(session?.uid===uid&&session?.origin===origin&&session?.project===config.projectId)
  if(action==='status')return res.json({enabled,linked})
  if(!enabled)return fail(503,'config')
  if(action==='authorize'){
   const verifier=random(),nonce=random()
   const flow=await pack({verifier,nonce,uid,origin,project:config.projectId},'flow',secret,600)
   const q=new URLSearchParams({callback_url:origin+'/api/study',state:nonce,code_challenge:challenge(verifier),code_challenge_method:'S256',key_label:'Odhyayon Study',limit:'1',expiration:'7-days'})
   res.setHeader('Set-Cookie',cookie('flow',flow,600))
   return res.json({url:'https://openrouter.ai/auth?'+q})
  }
  if(action!=='ai')return fail(404,'input')
  if(!linked)return fail(403,'expired')
  const x=req.body
  if(!x||typeof x.prompt!=='string'||!x.prompt.trim()||x.prompt.length>14000||![0,1,2].includes(x.preferred))return fail(400,'input')
  if(limit(uid))return fail(429,'limit')
  return res.json(await generate(session.key,x.prompt,x.preferred,x.auto===true,x.quiz===true))
 }catch{return fail(500,'request')}
}
