// Requires an isolated Firestore emulator already running with the included rules.
import {initializeApp,deleteApp} from 'firebase/app'
import {getFirestore,connectFirestoreEmulator,getDocs,collection,setDoc,doc,deleteDoc,serverTimestamp} from 'firebase/firestore/lite'
import {siteSettings,cloudProgress} from '../src/progress.js'
import assert from 'node:assert/strict'
const accounts=[]
function client(uid,provider='google.com'){
 const app=initializeApp({projectId:'demo-odhyayon',apiKey:'emulator-key'},'test'+accounts.length)
 accounts.push(app)
 const db=getFirestore(app)
 connectFirestoreEmulator(db,'127.0.0.1',8080,uid?{mockUserToken:{sub:uid,email_verified:true,email:uid+'@example.test',firebase:{sign_in_provider:provider,identities:{}}}}:{})
 return {db,site:siteSettings(app,uid||'guest'),store:target=>cloudProgress(app,target)}
}
const alice=client('alice'),bob=client('bob'),guest=client(),other=client('c','password')
const deny=async fn=>assert.rejects(fn,e=>e.code==='permission-denied')
try{
 const a=alice.store('alice'),b=bob.store('bob')
 assert.equal((await a.load()).rev,0)
 assert.deepEqual(await a.save(0,'{"notes":{"1":"টেস্ট"}}'),{status:200,rev:1})
 assert.equal((await a.load()).state.notes[1],'টেস্ট')
 assert.equal((await a.save(0,'{}')).status,409)
 assert.equal((await a.save(1,'{"notes":{}}')).rev,2)
 assert.equal((await b.load()).rev,0)
 await deny(()=>bob.store('alice').load())
 await deny(()=>deleteDoc(doc(bob.db,'odhyayonProgress','alice')))
 await deny(()=>setDoc(doc(bob.db,'odhyayonProgress','alice'),{rev:3,data:'{}',updated:serverTimestamp()}))
 await deny(()=>getDocs(collection(alice.db,'odhyayonProgress')))
 await deny(()=>guest.store('alice').load())
 await deny(()=>other.store('c').load())
 await deny(()=>setDoc(doc(alice.db,'odhyayonProgress','alice'),{rev:7,data:'{}',updated:serverTimestamp()}))
 // Seed the trusted role through the emulator owner interface only.
 const roleUrl='http://127.0.0.1:8080/v1/projects/demo-odhyayon/databases/(default)/documents/odhyayonAdmin/alice'
 await deny(()=>setDoc(doc(bob.db,'odhyayonAdmin','bob'),{enabled:true}))
 assert.equal(await bob.site.admin(),false)
 await deny(()=>bob.site.save(0,'{}'))
 assert((await fetch(roleUrl,{method:'PATCH',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:JSON.stringify({fields:{enabled:{booleanValue:true}}})})).ok)
 assert.equal(await alice.site.admin(),true)
 assert.equal((await alice.site.save(0,'{"notice":"Hello"}')).rev,1)
 assert.equal((await bob.site.load()).state.notice,'Hello')
 await deny(()=>bob.site.save(1,'{}'))
 await deny(()=>alice.store('bob').load())
 await deny(()=>guest.site.load())
 assert.equal((await alice.site.save(1,'{}')).rev,2)
 assert.equal((await alice.site.save(1,'{}')).status,409)
 await fetch(roleUrl,{method:'DELETE',headers:{Authorization:'Bearer owner'}})
 await deny(()=>alice.site.save(2,'{}'))
 console.log('PASS Admin role, publishing, student read only, private data and role revocation')
 await deleteDoc(doc(alice.db,'odhyayonProgress','alice'))
 console.log('PASS owner read, save, stale revision, user isolation, list, delete and sign-in provider')
}finally{await Promise.all(accounts.map(deleteApp))}
