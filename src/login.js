import {configured,auth,signIn} from './auth.js'
const login=document.querySelector('#login'),msg=document.querySelector('#message')
if(!configured){
 login.hidden=true;document.querySelector('#demo').hidden=false
 msg.textContent='ডেমো সংস্করণ। Firebase সেটআপ হয়নি। এখানে ডেটা শুধু এই ব্রাউজারে থাকবে।'
}else{
 const enter=()=>location.replace('/study.html')
 const errors={'auth/popup-closed-by-user':'লগইন শেষ হয়নি। আবার চেষ্টা করো।','auth/popup-blocked':'ব্রাউজারে এই সাইটের পপআপ চালু করো।','auth/unauthorized-domain':'Firebase-এর Authorized domains-এ এই ডোমেইন যোগ করো।','auth/operation-not-allowed':'Firebase Authentication-এ Google চালু করো।','auth/invalid-api-key':'Firebase web config-এর apiKey যাচাই করো।'}
 login.onclick=async()=>{
  login.disabled=true
  try{await signIn();enter()}catch(e){msg.textContent=errors[e.code]||'লগইন হয়নি। ইন্টারনেট ও Firebase সেটআপ পরীক্ষা করো। '+(e.code||'');login.disabled=false}
 }
 auth.authStateReady().then(()=>{
  if(auth.currentUser)return enter()
  login.disabled=false;msg.textContent='তোমার টিক, নোট ও স্কোর নিজের Google অ্যাকাউন্টের সঙ্গে সেভ হবে।'
 }).catch(()=>{msg.textContent='ব্রাউজারে স্টোরেজ চালু করে রিলোড করো।'})
}
