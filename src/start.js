import {app,auth,configured,watch,logout} from './auth.js'
import {cloudProgress,demoProgress,siteSettings} from './progress.js'
async function start(){
 if(configured)await auth.authStateReady()
 const member=auth?.currentUser
 if(configured&&!member)return location.replace('/')
 const uid=member?.uid||'demo'
 const store=configured?cloudProgress(app,uid):demoProgress(localStorage)
 if(configured)watch(next=>{if(next?.uid!==uid){document.body.replaceChildren();location.replace('/')}})
 async function call(action,payload={}){
  if(!configured||auth.currentUser?.uid!==uid)throw Error('Signed out')
  const token=await member.getIdToken()
  return fetch('/api/study?action='+action,{
   method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token,'X-Study':'1'},
   body:JSON.stringify(payload),cache:'no-store',redirect:'error'
  })
 }
 window.StudyCloud=Object.freeze({
  configured,uid,call,logout,store,
  site:configured?siteSettings(app,uid):{...demoProgress(localStorage,'ody-demo-site'),admin:async()=>true},
  name:member?.displayName||member?.email?.split('@')[0]||'ডেমো',
  async session(){
   if(!configured)return {enabled:false,linked:false}
   const response=await call('status')
   if(!response.ok)throw Error('AI unreachable')
   return response.json()
  }
 })
 const tag=document.createElement('script')
 tag.src='/planner.js'
 tag.onerror=fail
 document.body.append(tag)
}
function fail(){document.querySelector('#app').textContent='প্ল্যানার চালু হয়নি। ইন্টারনেট, লগইন ও ব্রাউজার স্টোরেজ দেখে রিলোড করো।'}
start().catch(fail)
