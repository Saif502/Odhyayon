import {createInterface} from 'node:readline/promises'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import {publicConfig} from '../config.js'
const rl=createInterface({input:process.stdin,output:process.stdout})
try{
 console.log('Firebase Console > Project settings > General > Your apps > Web > Config')
 console.log('শুধু ওয়েব অ্যাপের চারটি মান লিখবে। কোটেশন বা কমা দেবে না।')
 const current=publicConfig()
 if(current && (await rl.question('বর্তমান Firebase প্রজেক্ট বদলাবে? (yes/no) ')).trim()!=='yes')process.exit(0)
 const cfg={}
 for(const name of ['projectId','apiKey','authDomain','appId']){
  const fallback=name==='authDomain'?cfg.projectId+'.firebaseapp.com':''
  cfg[name]=(await rl.question(name+(fallback?' ['+fallback+']':'')+': ')).trim().replace(/[, ]+$/,'').replace(/^["']|["']$/g,'')||fallback
 }
 const clean=publicConfig(JSON.stringify(cfg))
 if(!/^AIza[\w-]{25,}$/.test(clean.apiKey)||!/^1:\d+:web:[\da-f]+$/i.test(clean.appId))throw Error('Firebase web apiKey বা appId সঠিক নয়। Console থেকে মিলিয়ে নাও।')
 const f='firebase-web.js'
 const code=readFileSync(f,'utf8')
 const marker='export const firebaseConfig = '
 if(!code.includes(marker))throw Error('firebase-web.js ফাইলটি নিজে সম্পাদনা করো।')
 writeFileSync(f,code.split(marker)[0]+marker+JSON.stringify(clean,null,2)+'\n')
 console.log('Web config রাখা হয়েছে। Firebase-এ Google provider, Firestore rules এবং Authorized domains আলাদা করে সেট করো।')
 if(!existsSync('.env.local')){
   writeFileSync('.env.local','AI_SESSION_SECRET='+randomBytes(32).toString('hex')+'\n',{mode:0o600,flag:'wx'})
   console.log('AI-এর ঐচ্ছিক server secret .env.local-এ তৈরি হয়েছে। এটি Git-এ দেবে না।')
 }
} catch(e){console.error(e.message);process.exitCode=1}finally{rl.close()}
