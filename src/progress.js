import {getFirestore,doc,getDoc,runTransaction,serverTimestamp} from 'firebase/firestore/lite'
export function cloudProgress(app,uid){
 const db=getFirestore(app)
 const ref=doc(db,'odhyayonProgress',uid)
 return documentStore(db,ref)
}
export function siteSettings(app,uid){
 const db=getFirestore(app)
 return {
  ...documentStore(db, doc(db,'odhyayonSite','main')),
  async admin(){return (await getDoc(doc(db,'odhyayonAdmin',uid))).data()?.enabled===true}
 }
}
function documentStore(db,ref){
 return {
  async load(){
   const snap=await getDoc(ref)
   if(!snap.exists())return {state:null,rev:0}
   const record=snap.data()
   return {state:JSON.parse(record.data),rev:record.rev}
  },
  async save(rev,data){
   if(new TextEncoder().encode(data).byteLength>840000)return {status:413}
   return runTransaction(db,async tx=>{
    const snap=await tx.get(ref)
    if((snap.exists()?snap.data().rev:0)!==rev)return {status:409}
    tx.set(ref,{data,rev:rev+1,updated:serverTimestamp()})
    return {status:200,rev:rev+1}
   })
  }
 }
}
export function demoProgress(storage,key='odhyayon-demo-v2'){
 function load(){return JSON.parse(storage.getItem(key)||'null')||{rev:0,state:null}}
 return {load,async save(rev,data){
   if(load().rev!==rev)return {status:409}
   storage.setItem(key,JSON.stringify({rev:rev+1,state:JSON.parse(data)}))
   return {status:200,rev:rev+1}
 }}
}
