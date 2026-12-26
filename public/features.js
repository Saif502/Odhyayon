// All calendar keys use Dhaka civil dates, independent of the device time zone.
const iso=d=>new Date(d).toISOString().slice(0,10)
const plus=(d,n)=>iso(Date.parse(d)+n*86400000)
const formatter=new Intl.DateTimeFormat('bn-BD',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
const pretty=d=>formatter.format(new Date(d))
const civil=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&iso(d)===d
function schedule(n,state=S){
 let d=plus(state.start,n)
 for(const off of Object.keys(state.breaks||{}).sort()){
  if(off>d)break
  if(off>=state.start)d=plus(d,1)
 }
 return d
}
function dayAt(d){
 const off=Object.keys(S.breaks||{}).filter(x=>x>=S.start&&x<d).length
 return Math.max(0,Math.min(181,(Date.parse(d)-Date.parse(S.start))/dayms-off))
}
function validExtras(s){
 const map=o=>o===undefined||(o&&typeof o==='object'&&!Array.isArray(o))
 return map(s.breaks)&&Object.entries(s.breaks||{}).every(([k,v])=>civil(k)&&typeof v==='string'&&v.trim()&&v.length<=320)
 &&map(s.practice)&&Object.entries(s.practice||{}).every(([k,v])=>civil(k)&&Number.isSafeInteger(v)&&v>0)
}
function logPractice(){
 const d=today();S.practice??={};S.practice[d]=(S.practice[d]||0)+1
}
function activity(){
 const counts=new Map()
 function entry(d){
  if(!counts.has(d))counts.set(d,{topics:0,tests:0})
  return counts.get(d)
 }
 for(const d of Object.values(S.ticks))entry(d).topics++
 for(const a of Object.values(S.history))for(const r of a)if(r.ok+r.err>0)entry(r.date).tests++
 for(const [d,v] of Object.entries(S.practice||{}))entry(d).tests+=v
 const now=today(),days=[...new Set([...counts.keys(),...Object.keys(S.breaks||{})])].filter(d=>d<=now).sort()
 let streak=0,best=0,last=''
 for(const d of days){
  if(last&&plus(last,1)!==d)streak=0
  if(counts.has(d))streak++
  best=Math.max(streak,best)
  last=d
 }
 if(!last||last<plus(now,-1))streak=0
 return {counts,streak,best,active:counts.size}
}
function dailyStatus(){
 const {counts,streak}=activity(),d=today(),v=counts.get(d)
 const off=S.breaks?.[d]
 return `<div class="pulse row wrap"><div class="flex wrap"><button class="mini" onclick="go(9)">${icon(paths[9])} ${bn(streak)} দিনের স্ট্রিক</button><small>${off?'আজ বিরতি · পরের পড়া '+dt(current(),true):'আজ '+bn(v?.topics||0)+' টপিক ও '+bn(v?.tests||0)+' পরীক্ষা শেষ'}</small></div>
 <button class="mini" onclick="useDayForLeave()">${dt(day)} বিরতি নেব ${right}</button></div>`
}
let selectedDate='',chartOffset=0
function cellInfo(d,counts){
 const c=counts.get(d),n=(c?.topics||0)+(c?.tests||0)
 const level=n?Math.min(4,n):S.breaks?.[d]?'off':d>today()?'ahead':0
 const text=pretty(d)+' · '+(n?bn(c.topics)+' টপিক, '+bn(c.tests)+' পরীক্ষা':level==='off'?'বিরতি':level==='ahead'?'আগামী দিন':'কাজ রেকর্ড হয়নি')
 return {level,text}
}
function selectCell(d){
 selectedDate=d
 $('cellText').textContent=cellInfo(d,activity().counts).text
 document.querySelectorAll('.square[data-day]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.day===d)))
}
function calendarPage(){
 const {counts,streak,best,active}=activity(),now=today()
 const end=plus(now,6-new Date(now).getUTCDay()-chartOffset*182),first=plus(end,-181)
 if(!selectedDate||selectedDate<first||selectedDate>end)selectedDate=end>now?now:end
 let squares='',months='',lastMonth='',total=0
 for(let i=0;i<182;i++){
  const d=plus(first,i),dt=new Date(d),{level,text}=cellInfo(d,counts)
  if(counts.has(d))total+=counts.get(d).topics
  if(i%7===0){
   const m=d.slice(0,7)
   if(m!==lastMonth&&i<=168)months+=`<span style="grid-column:${i/7+1}/span 2">${dt.toLocaleDateString('bn-BD',{month:'short',timeZone:'UTC'})}</span>`
   lastMonth=m
  }
  squares+=`<button class="square l${level} ${d===now?'present':''}" data-day="${d}" aria-label="${text}" title="${text}" aria-pressed="${d===selectedDate}" onclick="selectCell('${d}')"></button>`
 }
 const list=Object.entries(S.breaks||{}).sort(([a],[b])=>b.localeCompare(a))
 const initial=now<S.start?S.start:now<=schedule(181)?now:schedule(181)
 return `<div class="stack"><div class="row wrap"><h1>পড়ার ধারাবাহিকতা</h1><button onclick="go(0,current())">দিনের পড়া ${right}</button></div>
 <div class="metrics">${[['চলতি স্ট্রিক',streak],['সেরা স্ট্রিক',best],['মোট পড়েছ',active]].map(([label,k])=>`<section class="card"><small>${label}</small><strong>${bn(k)} <small>দিন</small></strong></section>`).join('')}</div>
 <section class="card"><div class="row wrap"><div><h2>২৬ সপ্তাহে ${bn(total)} টপিক</h2><small>${pretty(first)} থেকে ${pretty(end)}</small></div>
 <div class="flex"><button class="mini" aria-label="আগের ২৬ সপ্তাহ" onclick="chartOffset++;render()">${left}</button><button class="mini" onclick="chartOffset=0;selectedDate='';render()">আজ</button><button class="mini" aria-label="পরের ২৬ সপ্তাহ" ${!chartOffset?'disabled':''} onclick="chartOffset--;render()">${right}</button></div></div>
 <div class="scrollHeat"><div class="chart"><div class="months">${months}</div><div class="weekAxis">${wd.map(s=>'<span>'+s+'</span>').join('')}</div><div class="heat">${squares}</div></div></div>
 <div class="row wrap"><b id="cellText" aria-live="polite">${cellInfo(selectedDate,counts).text}</b><div class="legend"><i class="loff"></i> বিরতি　কম ${[0,1,2,3,4].map(k=>'<i class="l'+k+'"></i>').join('')} বেশি</div></div>
 <small>ঘরে চাপলে দিনের হিসাব দেখবে আর রুটিনের মধ্যে হলে নিচে তারিখ বসবে। গাঢ় সবুজ মানে ৪টি বা বেশি কাজ। টপিকের টিক বা অন্তত একটি উত্তরসহ পরীক্ষা গণনা হয়। টিক তুলে নিলে সেই কাজও বাদ যায়। বিরতিতে স্ট্রিক থেমে থাকে। সময় বাংলাদেশ অনুযায়ী।</small></section>
 <section class="card"><div class="row wrap"><h2>পড়ার বিরতি</h2><span class="pill">শেষ দিন ${dt(181,true)}</span></div>
 <p>আজ, আগের কোনো ফাঁকা দিন বা সামনের তারিখ বেছে নাও। টানা কয়েক দিনের জন্য শেষ তারিখ দাও। প্রতিটি বিরতিতে ওই দিনের কাজসহ পরের রুটিন ও পরীক্ষা এক দিন করে পিছোবে।</p>
 <form class="stack editor" id="leaveForm" onsubmit="event.preventDefault();requestLeave(this)">
 <div class="pair"><label>বিরতির তারিখ<input required type="date" name="from" value="${initial}" min="${S.start}" max="${schedule(181)}" onchange="this.form.elements.until.min=this.value;this.form.elements.until.value=''"></label>
 <label>শেষ তারিখ (ঐচ্ছিক)<input type="date" name="until" min="${initial}" max="${plus(schedule(181),30)}"></label></div>
 <label>কেন পড়া হবে না?<textarea name="reason" maxlength="320" required placeholder="যেমন, আগামীকাল আমার বিশ্ববিদ্যালয়ের পরীক্ষা আছে।"></textarea></label>
 <div class="row wrap"><small>কারণ শুধু তোমার প্রোফাইলে থাকবে।</small><button class="primary">বিরতি জমা দাও</button></div></form>
 <p role="status" id="leaveMsg"></p></section>
 <section class="card"><h2>আমার বিরতি · ${bn(list.length)} দিন</h2>${list.map(([d,r])=>`<div class="line row wrap"><div><b>${pretty(d)} ${d>now?'· আসন্ন':''}</b><p>${esc(r)}</p></div><div class="flex"><button class="mini" onclick="editReason('${d}')">কারণ বদলাও</button><button class="mini" onclick="cancelLeave('${d}')">বাতিল</button></div></div>`).join('')||'<small>এখনও কোনো বিরতি নেই।</small>'}</section></div>`
}
function useDayForLeave(){
 const d=schedule(day)
 go(9)
 const f=$('leaveForm')
 f.elements.from.value=d;f.elements.until.min=d;f.elements.reason.focus()
}
function leaveError(msg){$('leaveMsg').textContent=msg;toast(msg)}
async function saveBreaks(breaks,msg){
 S.breaks=breaks;save();day=current();w=Math.floor(day/7);render()
 $('leaveMsg').textContent=msg
 if(await flush())toast(msg)
}
async function requestLeave(f){
 const a=f.elements.from.value,b=f.elements.until.value||a,r=f.elements.reason.value.trim()
 if(!r||r.length>320)return leaveError('বিরতির কারণ লিখে জমা দাও।')
 if(!civil(a)||!civil(b)||a<S.start||b<a||a>schedule(181)||b>plus(a,30))return leaveError('রুটিনের মধ্যে শুরুর দিন বেছে নাও। একবারে সর্বোচ্চ ৩১ দিন।')
 const breaks={...S.breaks}, {counts}=activity(), n=dayAt(a)
 for(let d=a;d<=b;d=plus(d,1)){
  if(breaks[d])return leaveError(pretty(d)+' ইতিমধ্যে বিরতি।')
  if(counts.has(d))return leaveError(pretty(d)+' পড়া হয়েছে। এই দিনটি বাদ দিয়ে জমা দাও।')
  breaks[d]=r
 }
 const next=schedule(n,{...S,breaks})
 if(!confirm('দিন '+bn(n+1)+'-এর কাজ '+pretty(next)+' তারিখে যাবে। পরের কাজ ও পরীক্ষাও পিছোবে। জমা দেবে?'))return
 await saveBreaks(breaks,'বিরতি যোগ হয়েছে। দিন '+bn(n+1)+' এখন '+pretty(next)+'।')
}
function cancelLeave(d){
 if(!confirm('বিরতি বাতিল করলে পরের রুটিন এক দিন এগিয়ে আসবে। নিশ্চিত?'))return
 const b={...S.breaks};delete b[d];return saveBreaks(b,'বিরতি বাতিল হয়েছে।')
}
function editReason(d){
 const r=prompt('বিরতির কারণ (সর্বোচ্চ ৩২০ অক্ষর)',S.breaks[d])?.trim()
 if(!r||r.length>320)return toast('কারণ বদলায়নি।')
 return saveBreaks({...S.breaks,[d]:r},'কারণ বদলানো হয়েছে।')
}

// Site-wide changes are separate from the signed-in student's private progress.
let site={},siteRev=0,isAdmin=false,adminTab=0,adminDay=0,publishing=false
const switches={2:'IT চেকলিস্ট',4:'রিভিশন',5:'নির্দেশিকা',habits:'প্রতিদিনের অভ্যাস',share:'শেয়ার বোতাম',8:'AI শিক্ষক মেনু'}
const visible=k=>site.hidden?.[k]!==true
const uidKey=()=>crypto.randomUUID().replaceAll('-','')
const safeKey=k=>/^(?:\d{1,3}_\d+|[a-f0-9]{32})$/.test(k)
function appliedTopics(data){
 const rows=baseTasks.map(t=>({...t})),added=[]
 for(const [id,t] of Object.entries(data.changes||{})){
  if(!safeKey(id)||!t||typeof t.s!=='string'||typeof t.t!=='string'||!Number.isInteger(t.n)||t.n<0||t.n>181||t.n%7===6)continue
  let row=rows.find(x=>x.id===id)
  if(!row){
   if(id.includes('_'))continue
   row={id};added.push(row)
  }
  Object.assign(row,{s:t.s,t:t.t,n:t.n,w:Math.floor(t.n/7),p:['MUST','SHOULD','SKIM','অতিরিক্ত','প্রয়োগ','রিভিশন'].includes(t.p)?t.p:'',hidden:!!t.hidden})
 }
 return rows.concat(added)
}
function applySite(data){
 site=data||{}
 for(const [i,x] of Object.entries(site.weeks||{})){
  if(!/^\d+$/.test(i)||!W[i]||!Array.isArray(x)||!x.every(v=>typeof v==='string')||x.length!==2)continue
  W[i][0]=x[0];W[i][1]=x[1]
 }
 tasks=appliedTopics(site).filter(t=>!t.hidden)
 $('shareTop').hidden=!visible('share')||location.protocol==='file:'
}
async function loadSite(){
 if(!cloud.site)return
 const [r,role]=await Promise.all([cloud.site.load(),cloud.site.admin()])
 siteRev=r.rev;isAdmin=role;applySite(r.state)
}
async function publish(next){
 if(!isAdmin||publishing)return false
 publishing=true
 try{
  const result=await cloud.site.save(siteRev,JSON.stringify(next))
  if(result.status!==200){
   alert(result.status===409?'অন্য ট্যাবে পরিবর্তন হয়েছে। রিলোড করে আবার চেষ্টা করো।':'সাইটের কনটেন্টের জায়গা পূর্ণ।')
   return false
  }
  siteRev=result.rev;applySite(next)
  if($('modal').open)$('modal').close()
  render();toast(cloud.configured?'প্রকাশিত হয়েছে। অন্যরা রিলোড করলে দেখবে।':'ডেমোর এই ব্রাউজারে সেভ হয়েছে।')
  return true
 }catch{alert('প্রকাশ হয়নি। অ্যাডমিন অনুমতি, Firestore Rules ও ইন্টারনেট দেখো।');return false}
 finally{publishing=false}
}
function adminHome(){
 if(!isAdmin)return daily()
 return `<div class="stack"><div class="row wrap"><div><small>অধ্যয়ন / ব্যবস্থাপনা</small><h1>অ্যাডমিন প্যানেল</h1></div><span class="pill">সংস্করণ ${bn(siteRev)}</span></div>
 <small>${cloud.configured?'প্রকাশের পর সাইট রিলোড করলে সবাই পরিবর্তন দেখবে।':'ডেমোতে পরিবর্তন শুধু এই ব্রাউজারে থাকবে।'}</small>
 <div class="flex wrap tabs">${['টপিক','ফিচার ও পেজ','ঘোষণা ও মেনু'].map((n,k)=>`<button class="${adminTab===k?'primary':''}" onclick="adminTab=${k};render()">${n}</button>`).join('')}</div>
 ${[topicPanel,featurePanel,optionPanel][adminTab]()}</div>`
}
function dayOptions(n){
 return Array.from({length:182},(_,k)=>k%7===6?'':`<option value="${k}" ${sel(n===k)}>সপ্তাহ ${num(1+Math.floor(k/7))} · দিন ${bn(k+1)}</option>`).join('')
}
function topicPanel(){
 return `<section class="card"><div class="row wrap"><h2>পাঠ্যসূচি · ${bn(tasks.length)} টপিক</h2><button class="primary" onclick="editTopic()">+ টপিক যোগ করো</button></div>
 <div class="pair"><select aria-label="পড়ার দিন" onchange="adminDay=+this.value;render()">${dayOptions(adminDay)}</select>
 <input type="search" placeholder="সব সপ্তাহে টপিক খোঁজো" oninput="$('topicRows').innerHTML=topicList(this.value)"></div>
 <div class="row wrap"><div class="grow"><strong>${esc(W[Math.floor(adminDay/7)][0])}</strong><small style="display:block">${esc(W[Math.floor(adminDay/7)][1])}</small></div><button class="mini" onclick="editWeek()">সপ্তাহের লক্ষ্য বদলাও</button></div>
 <small>প্রতি সপ্তম দিন পরীক্ষা। টপিক লুকিয়ে রাখলে আগের টিক অক্ষত থাকবে। নতুন পাঠের জন্য নতুন টপিক বানাও।</small>
 <div id="topicRows">${topicList('')}</div></section>`
}
function topicList(q){
 q=q.trim().toLowerCase()
 const matches=appliedTopics(site).filter(x=>q?(x.s+' '+x.t).toLowerCase().includes(q):x.n===adminDay)
 return matches.map(x=>`<div class="line row wrap"><div class="grow"><small>দিন ${bn(x.n+1)} · ${esc(x.s)} ${x.hidden?'· লুকানো':''}</small><h3>${esc(x.t)}</h3></div>
 <div class="flex wrap"><button class="mini" onclick="editTopic('${x.id}')">সম্পাদনা</button>
 <button class="mini" onclick="hideTopic('${x.id}')">${x.hidden?'ফিরিয়ে আনো':'লুকাও'}</button></div></div>`).join('')||'<p>টপিক পাওয়া যায়নি।</p>'
}
function editor(title,content,command){
 $('popup').innerHTML=`<div class="row"><h2>${title}</h2><button aria-label="বন্ধ করো" onclick="$('modal').close()">×</button></div>
 <form class="stack editor pad" onsubmit="event.preventDefault();${command}">${content}<button class="primary">প্রকাশ করো</button></form>`
 $('modal').showModal()
}
function editTopic(id=''){
 const x=appliedTopics(site).find(t=>t.id===id)||{n:adminDay}
 editor(id?'টপিক সম্পাদনা':'নতুন টপিক',`<label>পড়ার দিন<select name="slot">${dayOptions(x.n)}</select></label>
 <label>বিষয়<input name="subject" type="text" required maxlength="65" placeholder="যেমন IT বা গণিত" value="${esc(x.s)}"></label>
 <label>টপিক<textarea name="topic" maxlength="500" required>${esc(x.t)}</textarea></label>
 <label>অগ্রাধিকার<select name="priority">${['','MUST','SHOULD','SKIM','অতিরিক্ত','প্রয়োগ','রিভিশন'].map(k=>`<option value="${k}" ${sel(x.p===k)}>${k||'সাধারণ'}</option>`).join('')}</select></label>`,`saveTopic(this,'${id}')`)
}
function saveTopic(f,id){
 const t=f.elements.topic.value.trim(),s=f.elements.subject.value.trim(),n=Number(f.elements.slot.value)
 if(!s||!t)return alert('বিষয় ও টপিক লিখো।')
 const x=appliedTopics(site).find(v=>v.id===id)
 return updateTopic(id||uidKey(),{s,t,n,p:f.elements.priority.value,hidden:!!x?.hidden})
}
function hideTopic(id){
 const x=appliedTopics(site).find(v=>v.id===id)
 if(!x||!confirm(x.hidden?'সবার রুটিনে ফিরিয়ে দেবে?':'সবার রুটিন থেকে টপিকটি লুকাবে?'))return
 return updateTopic(id,{n:x.n,t:x.t,s:x.s,p:x.p||'',hidden:!x.hidden})
}
function updateTopic(id,x){
 const next={...site,changes:{...site.changes,[id]:x}}
 const seen=new Set(appliedTopics(next).filter(t=>!t.hidden).map(t=>t.n))
 if(seen.size!==156)return alert('প্রতিটি পড়ার দিনে অন্তত একটি টপিক রাখো।')
 adminDay=x.n
 return publish(next)
}
const kinds={text:'পড়ার পেজ',list:'চেকলিস্ট',link:'রিসোর্স লিংক'}
function modules(){return Object.entries(site.modules||{}).filter(([id,m])=>/^[a-f0-9]{32}$/.test(id)&&m&&Object.hasOwn(kinds,m.kind))}
function featurePanel(){
 return `<section class="card"><div class="row wrap"><h2>নিজের ফিচার তৈরি করো</h2><button class="primary" onclick="editModule()">+ ফিচার যোগ করো</button></div>
 <p>পড়ার পেজ, অনুশীলনের চেকলিস্ট বা রিসোর্স লিংক যোগ করো। প্রকাশিত ফিচার “রিসোর্স” মেনুতে দেখা যাবে।</p>
 ${modules().map(([id,m])=>`<div class="row wrap line"><div class="grow"><small>${kinds[m.kind]} · ${m.hidden?'লুকানো':'প্রকাশিত'}</small><h3>${esc(m.title)}</h3></div>
 <div class="flex wrap"><button class="mini" onclick="editModule('${id}')">সম্পাদনা</button><button class="mini" onclick="moduleAction('${id}')">${m.hidden?'প্রকাশ':'লুকাও'}</button><button class="mini danger" onclick="moduleAction('${id}',true)">মুছো</button></div></div>`).join('')}</section>`
}
function optionPanel(){
 return `<form class="card editor" onsubmit="event.preventDefault();saveOptions(this)">
 <h2>দিনের পাতায় ঘোষণা</h2><textarea name="notice" placeholder="সবার জন্য বার্তা লিখো। মুছতে খালি রেখে প্রকাশ করো।" maxlength="700">${esc(site.notice)}</textarea>
 <h2>যা যা দেখাবে</h2><small>এগুলো ইন্টারফেসের নিয়ন্ত্রণ। মেনু লুকালে ডেটা মুছবে না বা API বন্ধ হবে না।</small>
 <div class="pair">${Object.entries(switches).map(([k,v])=>`<label class="task"><input type="checkbox" name="f${k}" ${checked(visible(k))}>${v}</label>`).join('')}</div>
 <button class="primary">প্রকাশ করো</button></form>`
}
function saveOptions(f){
 const hidden={}
 for(const k of Object.keys(switches))hidden[k]=!f.elements['f'+k].checked
 return publish({...site,notice:f.elements.notice.value.trim(),hidden})
}
function editModule(id=''){
 const x=site.modules?.[id]||{}
 editor('ফিচারের তথ্য',`<label>ধরন<select name="kind">${Object.entries(kinds).map(([k,v])=>`<option value="${k}" ${sel(x.kind===k)}>${v}</option>`).join('')}</select></label>
 <label>শিরোনাম<input name="heading" type="text" maxlength="90" required value="${esc(x.title)}"></label>
 <label>বিস্তারিত<textarea name="content" required maxlength="7000" placeholder="চেকলিস্টের জন্য প্রতি লাইনে একটি করে কাজ লিখো।">${esc(x.body)}</textarea></label>
 <label>রিসোর্স লিংক<input type="url" name="url" placeholder="https://" maxlength="800" value="${esc(x.url)}"></label>`,`saveModule(this,'${id}')`)
}
function resourceUrl(url){
 try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}
}
function saveModule(f,id){
 const title=f.elements.heading.value.trim(),body=f.elements.content.value.trim(),kind=f.elements.kind.value,url=resourceUrl(f.elements.url.value)
 if(!title||!body||((kind==='link'||f.elements.url.value)&&!url))return alert('শিরোনাম ও বিস্তারিত লিখো। লিংকের জন্য https:// ব্যবহার করো।')
 const before=site.modules?.[id]
 const items=kind==='list'?Array.from(new Set(body.split('\n').map(s=>s.trim()).filter(Boolean))).map(t=>({t,id:before?.items?.find(x=>x.t===t)?.id||uidKey()})):[]
 return publish({...site,modules:{...site.modules,[id||uidKey()]:{title,body,kind,url,items}}})
}
function moduleAction(id,remove=false){
 const next={...site.modules}
 if(remove){if(!confirm('এই ফিচারটি সবার জন্য মুছবে?'))return;delete next[id]}
 else next[id]={...next[id],hidden:!next[id].hidden}
 return publish({...site,modules:next})
}
function resources(){
 return `<div class="stack"><h1>রিসোর্স</h1>${modules().filter(([,m])=>!m.hidden).map(([id,m])=>`<section class="card"><small>${kinds[m.kind]}</small><h2>${esc(m.title)}</h2>
 ${m.kind==='list'?m.items.filter(i=>/^[a-f0-9]{32}$/.test(i.id)).map(i=>habit(esc(i.t),'module'+i.id)).join(''):`<p class="preline">${esc(m.body)}</p>`}
 ${resourceUrl(m.url)?`<a target="_blank" rel="noopener noreferrer" href="${esc(resourceUrl(m.url))}">${esc(new URL(m.url).hostname)} খুলে দেখো ↗</a>`:''}</section>`).join('')}</div>`
}

function lessonBlocks(A,m){
 const groups=new Map()
 for(const x of A){
  if(!groups.has(x.s))groups.set(x.s,[])
  groups.get(x.s).push(x)
 }
 const general=[...groups.keys()].filter(s=>s!=='IT').length
 return [...groups].map(([s,rows],k)=>{
  const tech=s==='IT',time=tech?m[3]:Math.round((m[0]+m[1])/general)
  const book=tech?(rows.some(x=>x.ref)?'BB AD (ICT) PDF ও একাডেমিক নোট':'নিজের নোট ও IT প্রশ্নব্যাংক'):Object.hasOwn(books,s)?books[s]:'বিষয়ভিত্তিক বই ও নিজের নোট'
  return `<div class="part"><div class="row"><span class="pill ${tech?'':k?'gold':'blue'}">${tech?'Technical IT':esc(s)}</span>
  <small class="flex">${clock}${bn(time)} মিনিট</small></div>${rows.map(x=>task(x)+`<button class="formCTA" onclick="askTopic('${x.id}')">AI দিয়ে বুঝি</button>`).join('')}<span class="book">বই · ${esc(book)}</span></div>`
 }).join('')
}
function checkBreak(){
 if(!S.breaks?.[today()])return true
 toast('আজ বিরতি। পড়া শুরু করতে ক্যালেন্ডারে আজকের বিরতি বাতিল করো।')
 return false
}



function editWeek(){
 const i=Math.floor(adminDay/7)
 editor('সপ্তাহ '+bn(i+1),`<label>শিরোনাম<input type="text" name="heading" required maxlength="100" value="${esc(W[i][0])}"></label>
 <label>লক্ষ্য<textarea name="objective" required maxlength="450">${esc(W[i][1])}</textarea></label>`,`saveWeek(this,${i})`)
}
function saveWeek(f,i){
 const title=f.elements.heading.value.trim(),goal=f.elements.objective.value.trim()
 if(!title||!goal)return alert('শিরোনাম ও লক্ষ্য দুটোই লিখো।')
 return publish({...site,weeks:{...site.weeks,[i]:[title,goal]}})
}

