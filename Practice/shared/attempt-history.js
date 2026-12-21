/* Unified resilient IELTS attempt recording.
 * Local completion is distinct from server acknowledgment.
 * The current cross-origin Apps Script uses no-cors: requests are unverifiable
 * unless the endpoint explicitly supports a readable acknowledgement.
 */
(()=>{'use strict';
if(window.SmartcomHistory?.version>=9)return;
const STORAGE='SC_ATTEMPT_HISTORY_V1';
// V4: an opaque response is NOT proof that Apps Script saved the row.
// Retain the original body for recovery but never silently resend it (duplicate risk).
const QUEUE='SC_RESULT_OUTBOX_V2';
const ENDPOINT='https://script.google.com/macros/s/AKfycbwfwWjJ7Q3VTJEF5ldKGnFKYoziQdntAzRjq1Yqy6HSmbZSc69ijSdOvMCC_Zogbpcm/exec';
const nativeFetch=window.fetch?.bind(window);
function profile(){
 try{
  const p=JSON.parse(localStorage.getItem('IELTS_PRACTICE_STUDENT')||'null');
  if(p?.name&&p?.className)return p;
 }catch(e){}
 return null;
}
function identity(p){return [p?.studentId||'',p?.name||'',p?.className||''].join('|').trim().toLowerCase()}
function read(key){
 try{const a=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(a)?a:[]}
 catch(e){return []}
}
function write(key,value){
 try{localStorage.setItem(key,JSON.stringify(value));return true}
 catch(e){console.error('Cannot persist attempt',e);return false}
}
function all(){return read(STORAGE)}
function list(){const id=identity(profile());return id?all().filter(x=>x.owner===id).sort((a,b)=>Date.parse(b.submittedAt||b.savedAt)-Date.parse(a.submittedAt||a.savedAt)):[]}
function newId(){return 'sc-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,11)}
function save(payload){
 const p=profile();
 if(!p?.name||!p?.className){
  window.dispatchEvent(new CustomEvent('sc:attempt-needs-profile',{detail:payload}));
  return null;
 }
 const entries=all();
 const record={
  ...payload,owner:identity(p),studentId:p.studentId||'',name:p.name,className:p.className,
  skill:payload.skill||'Unknown',kind:payload.kind==='Test'?'Test':'Practice',
  attemptId:payload.attemptId||newId(),savedAt:new Date().toISOString()
 };
 const at=entries.findIndex(x=>x.owner===record.owner&&x.attemptId===record.attemptId);
 if(at>=0)entries[at]={...entries[at],...record};else entries.push(record);
 if(!write(STORAGE,entries.slice(-3000)))return null;
 window.dispatchEvent(new CustomEvent('sc:attempt-saved',{detail:record}));
 return record;
}
function submit(payload){return save({...payload,status:'completed',submittedAt:payload.submittedAt||new Date().toISOString()})}
function draft(payload){return save({...payload,status:'draft'})}
function formBody(record){
 const detail={...(record.details&&typeof record.details==='object'?record.details:{}),
  title:record.title||document.title,source:record.path||location.pathname,
  answers:record.answers||null,attemptId:record.attemptId,
  kind:record.kind,skill:record.skill,exerciseId:record.exerciseId||record.path||location.pathname,
  band:record.band??null};
 return new URLSearchParams({
  mode:record.kind==='Test'?'TEST':'PRACTICE',
  name:record.name,className:record.className,studentId:record.studentId||profile()?.studentId||'',skill:record.skill,
  practiceType:record.title||record.skill,practiceId:String(record.exerciseId||record.path||location.pathname),
  activity:record.title||record.skill,testId:String(record.exerciseId||record.path||location.pathname),
  score:record.score==null?'':String(record.score),
  total:record.total==null?'':String(record.total),
  maxScore:record.total==null?'':String(record.total),
  percent:record.total>0&&record.score!=null?String(Math.round(Number(record.score)/Number(record.total)*10000)/100):'',
  attemptId:record.attemptId,
  durationSeconds:String(record.durationSeconds||0),
  submittedAt:record.submittedAt||new Date().toISOString(),
  details:JSON.stringify(detail)
 }).toString();
}
// Read-only server receipt check via JSONP; Google Apps Script does not supply CORS headers.
function receiptStatus(endpoint,attemptId){
 return new Promise(resolve=>{
  if(!endpoint||!attemptId){resolve(null);return}
  const callback='scAck_'+Math.random().toString(36).slice(2,13);
  const u=new URL(endpoint);
  u.searchParams.set('action','status');
  u.searchParams.set('attemptId',attemptId);
  u.searchParams.set('callback',callback);
  const script=document.createElement('script');
  let done=false;
  const clear=()=>{delete window[callback];script.remove();clearTimeout(timer)};
  const finish=v=>{if(done)return;done=true;clear();resolve(v)};
  const timer=setTimeout(()=>finish(null),4500);
  window[callback]=data=>{
   if(data?.ok===true&&data.attemptId===attemptId&&typeof data.recorded==='boolean')
    finish(data.recorded);
   else finish(null);
  };
  script.onerror=()=>finish(null);
  script.src=u.href;
  document.head.append(script);
 });
}
function outbox(){return read(QUEUE)}
function queue(record,endpoint=ENDPOINT,body,safeRetry=true){
 if(!record)return false;
 if(all().some(x=>x.owner===record.owner&&x.attemptId===record.attemptId&&x.syncStatus==='acknowledged'))return true;
 const rows=outbox(),item={
  attemptId:record.attemptId,owner:record.owner,endpoint,
  body:body||formBody(record),safeRetry:!!safeRetry,queuedAt:new Date().toISOString(),
  attempts:0,nextTry:0
 };
 const existing=rows.findIndex(x=>x.attemptId===item.attemptId&&x.owner===item.owner);
 if(existing>=0)return true;
 if(!write(QUEUE,[...rows,item].slice(-2000)))return false;
 window.dispatchEvent(new CustomEvent('sc:result-queued',{detail:item}));
 return true;
}
function updateStatus(id,owner,patch){
 const rows=all(),index=rows.findIndex(x=>x.attemptId===id&&x.owner===owner);
 if(index<0)return;
 rows[index]={...rows[index],...patch};
 write(STORAGE,rows);
 window.dispatchEvent(new CustomEvent('sc:result-status',{detail:rows[index]}));
}
// Persist the dispatch marker BEFORE invoking fetch, so reloads and multiple
// tabs cannot repeatedly POST a result that may already be in Google Sheets.
const dispatchKey=item=>item.owner+'|'+item.attemptId;
const pendingDispatch=new Set();
const dispatchLedger='SC_RESULT_DISPATCH_V7';
function wasDispatched(item){
 try{return !!JSON.parse(localStorage.getItem(dispatchLedger)||'{}')[dispatchKey(item)]}catch{return false}
}
function markDispatch(item){
 const key=dispatchKey(item);
 if(pendingDispatch.has(key)||wasDispatched(item))return false;
 const rows=outbox(),idx=rows.findIndex(x=>dispatchKey(x)===key);
 if(idx<0||rows[idx].sentUnverified||rows[idx].dispatchStartedAt||Number(rows[idx].attempts)>0)return false;
 try{
  const ledger=JSON.parse(localStorage.getItem(dispatchLedger)||'{}');
  if(ledger[key])return false;
  ledger[key]=new Date().toISOString();
  localStorage.setItem(dispatchLedger,JSON.stringify(ledger));
  rows[idx]={...rows[idx],sentUnverified:true,dispatchStartedAt:ledger[key],attempts:1,nextTry:Date.now()+60000};
  if(!write(QUEUE,rows))return false;
  pendingDispatch.add(key);return true;
 }catch(e){console.warn('Unable to safely mark score delivery',e);return false}
}
function withDispatchLock(fn){
 if(navigator.locks?.request)return navigator.locks.request('smartcom-result-dispatch-v7',{mode:'exclusive'},fn);
 return Promise.resolve().then(fn);
}
function acknowledge(item){
 write(QUEUE,outbox().filter(x=>dispatchKey(x)!==dispatchKey(item)));
 updateStatus(item.attemptId,item.owner,{syncStatus:'acknowledged',lastVerifiedAt:new Date().toISOString()});
}
function keepUnverified(item){
 const rows=outbox(),idx=rows.findIndex(x=>dispatchKey(x)===dispatchKey(item));
 if(idx>=0){
  rows[idx]={...rows[idx],sentUnverified:true,nextTry:Date.now()+300000};
  write(QUEUE,rows);
 }
 updateStatus(item.attemptId,item.owner,{syncStatus:'sent-unverified',lastSentAt:new Date().toISOString()});
}
function jsonpData(url,timeoutMs=12000){
 return new Promise((resolve,reject)=>{
  const callback='scHistory_'+Math.random().toString(36).slice(2,13);
  const target=new URL(url,location.href),script=document.createElement('script');
  target.searchParams.set('callback',callback);
  let done=false;
  const cleanup=()=>{delete window[callback];script.remove();clearTimeout(timer)};
  const finish=(fn,value)=>{if(done)return;done=true;cleanup();fn(value)};
  const timer=setTimeout(()=>finish(reject,new Error('Máy chủ đồng bộ lịch sử không phản hồi.')),timeoutMs);
  window[callback]=data=>finish(resolve,data);
  script.onerror=()=>finish(reject,new Error('Không tải được dữ liệu lịch sử từ máy chủ.'));
  script.src=target.href;
  document.head.append(script);
 });
}
let historySyncRunning=false,lastHistorySync=0;
async function syncFromServer(force=false){
 const p=profile();
 if(!p?.name||!p?.className||historySyncRunning||!navigator.onLine)return {synced:0};
 if(!force&&Date.now()-lastHistorySync<120000)return {synced:0};
 historySyncRunning=true;
 try{
  const url=new URL(ENDPOINT);
  url.searchParams.set('mode','attemptHistory');
  url.searchParams.set('name',p.name);
  url.searchParams.set('className',p.className);
  const data=await jsonpData(url.href);
  if(data?.ok!==true||data.schema!=='sc-attempt-history-v1'||!Array.isArray(data.history))
   throw new Error(data?.error||'Máy chủ chưa bật chức năng đồng bộ lịch sử.');
  const owner=identity(p),rows=all(),now=new Date().toISOString();
  let added=0,updated=0;
  for(const item of data.history){
   if(!item?.attemptId)continue;
   const record={
    attemptId:String(item.attemptId),owner,name:p.name,className:p.className,
    skill:item.skill||'Unknown',kind:item.kind==='Test'?'Test':'Practice',
    title:item.title||item.testId||'Bài luyện',exerciseId:item.exerciseId||item.testId||item.path||'',
    path:item.path||'',score:item.score===''||item.score==null?null:Number(item.score),
    total:item.total===''||item.total==null?null:Number(item.total),
    percent:item.percent===''||item.percent==null?null:Number(item.percent),
    band:item.band===''||item.band==null?null:Number(item.band),
    durationSeconds:Number(item.durationSeconds)||0,
    submittedAt:item.submittedAt||item.timestamp||now,
    savedAt:item.timestamp||item.submittedAt||now,
    status:'completed',syncStatus:'acknowledged',source:'server',
    serverConfirmedAt:now
   };
   const index=rows.findIndex(x=>x.owner===owner&&x.attemptId===record.attemptId);
   if(index>=0){
    rows[index]={...record,...rows[index],syncStatus:'acknowledged',serverConfirmedAt:now};
    updated++;
   }else{
    rows.push(record);added++;
   }
   if(outbox().some(x=>x.owner===owner&&x.attemptId===record.attemptId))
    acknowledge({owner,attemptId:record.attemptId});
  }
  if(!write(STORAGE,rows.slice(-3000)))throw new Error('Không thể lưu lịch sử đã đồng bộ vào trình duyệt.');
  lastHistorySync=Date.now();
  window.dispatchEvent(new CustomEvent('sc:attempt-sync',{detail:{added,updated,total:data.history.length}}));
  return {synced:data.history.length,added,updated};
 }catch(error){
  window.dispatchEvent(new CustomEvent('sc:attempt-sync-error',{detail:{message:error.message||String(error)}}));
  console.warn('History sync unavailable:',error);
  return {synced:0,error:error.message||String(error)};
 }finally{historySyncRunning=false}
}

async function checkOnly(item){
 if((await receiptStatus(item.endpoint,item.attemptId))===true){acknowledge(item);return true}
 // A missing or unknown receipt is NOT authorization to resend old data.
 keepUnverified(item);return false;
}
async function dispatchOnce(item,options){
 return withDispatchLock(async()=>{
  const live=outbox().find(x=>dispatchKey(x)===dispatchKey(item));
  if(!live)return null;
  if(live.sentUnverified||live.dispatchStartedAt||Number(live.attempts)>0||wasDispatched(live)){
   if(!live.nextTry||live.nextTry<=Date.now())await checkOnly(live);
   return null;
  }
  if(!navigator.onLine||!markDispatch(live))return null;
  let response;
  try{
   response=await nativeFetch(live.endpoint,options||{
    method:'POST',mode:'no-cors',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},
    body:live.body,keepalive:live.body.length<60000
   });
   await checkOnly(live);
   return response;
  }catch(e){
   // A network error can happen after the server writes the row. Preserve
   // the full payload for recovery, but never issue a second automatic POST.
   keepUnverified(live);throw e;
  }finally{pendingDispatch.delete(dispatchKey(live))}
 });
}
let flushing=false;
async function flush(){
 if(flushing||!nativeFetch||!navigator.onLine)return;
 flushing=true;
 try{
  for(const item of outbox()){
   if(item.nextTry>Date.now())continue;
   try{await dispatchOnce(item)}catch(e){console.warn('Result saved for manual recovery',e)}
  }
 }finally{flushing=false}
}
function report(payload){
 const p=profile();
 const prior=payload.attemptId&&all().find(x=>x.owner===identity(p)&&x.attemptId===payload.attemptId&&x.status==='completed');
 if(prior&&prior.syncStatus==='acknowledged')return prior;
 const saved=submit({...payload,syncStatus:'queued'});
 if(saved&&queue(saved))flush();
 return saved;
}
function recordLegacyPost(rawBody,endpoint){
 let p;try{p=new URLSearchParams(rawBody)}catch(e){return null}
 const mode=String(p.get('mode')||'').toUpperCase();
 if(!['TEST','PRACTICE'].includes(mode)||!p.get('skill'))return null;
 const user=profile();
 if(!user||user.name.trim()!==String(p.get('name')||'').trim()||user.className.trim().toLowerCase()!==String(p.get('className')||'').trim().toLowerCase())return null;
 let details={};try{details=JSON.parse(p.get('details')||'{}')}catch(e){}
 // One stable ID must accompany the FIRST network request and every retry.
 // The server uses this ID for deduplication and for its status endpoint.
 const attemptId=p.get('attemptId')||details.attemptId||newId();
 details={...details,attemptId,kind:mode==='TEST'?'Test':'Practice',
  skill:p.get('skill')||details.skill||'Unknown',
  title:details.title||p.get('practiceType')||p.get('testId')||document.title,
  source:details.source||location.pathname,
  exerciseId:p.get('practiceId')||p.get('testId')||location.pathname};
 p.set('attemptId',attemptId);
 p.set('details',JSON.stringify(details));
 const record=submit({
  attemptId,kind:mode==='TEST'?'Test':'Practice',
  skill:p.get('skill'),title:details.title||p.get('practiceType')||p.get('testId')||document.title,
  exerciseId:p.get('practiceId')||p.get('testId')||location.pathname,
  path:location.pathname,score:p.get('score')!==null?Number(p.get('score')):null,
  total:p.get('total')!==null?Number(p.get('total')):null,
  band:p.get('band')||null,durationSeconds:Number(p.get('durationSeconds')||0),
  answers:details.answers||null,details,
  submittedAt:p.get('submittedAt')||new Date().toISOString(),
  syncStatus:'queued'
 });
 const encoded=p.toString();
 if(record)queue(record,endpoint,encoded,false);
 return {record,encoded};
}
if(nativeFetch){
 window.fetch=function(input,options){
  const opts=options||{},url=typeof input==='string'?input:input?.url||'';
  const body=opts.body;
  const supported=typeof body==='string'||body instanceof URLSearchParams;
  if(String(opts.method||'GET').toUpperCase()==='POST'
      &&supported&&url.startsWith('https://script.google.com/macros/s/')){
   // Centralize all Reading Practice result submissions on one receiver.
   // Individual lessons may still carry older hardcoded endpoints.
   const receiverUrl=/\/Practice\/Reading\//i.test(location.pathname)?ENDPOINT:url;
   const captured=recordLegacyPost(body.toString(),receiverUrl);
   if(!captured)return nativeFetch(input,options);
   const {record,encoded}=captured;
   const forwarded={...opts,body:body instanceof URLSearchParams?new URLSearchParams(encoded):encoded};
   if(!record)return nativeFetch(receiverUrl,forwarded);
   const item=outbox().find(x=>x.attemptId===record.attemptId&&x.owner===record.owner);
   if(!item){
    // The local score was saved but its outbox could not be persisted.
    // Avoid an untracked POST that could later be duplicated.
    return Promise.reject(new Error('Result saved locally; delivery could not be safely queued'));
   }
   return dispatchOnce(item,forwarded).then(response=>{
    // Existing lessons often use only fetch completion; return a local
    // response for a previously dispatched attempt without sending it again.
    return response||new Response(JSON.stringify({queued:true,attemptId:record.attemptId}),{status:202,headers:{'Content-Type':'application/json'}});
   });
  }
  return nativeFetch(input,options);
 };
}
// Closing the recovery notification is an explicit user preference for
// the current attempt. Keep its saved data intact, but do not revive the UI
// on sync events or navigation to another lesson.
const hiddenReceipts=new Set();
const receiptHiddenKey=id=>'SC_RECEIPT_HIDDEN_'+String(id||'');
function isReceiptHidden(id){
 if(!id)return false;
 if(hiddenReceipts.has(String(id)))return true;
 try{return sessionStorage.getItem(receiptHiddenKey(id))==='1'}catch{return false}
}
function hideReceipt(id){
 if(!id)return;
 hiddenReceipts.add(String(id));
 try{sessionStorage.setItem(receiptHiddenKey(id),'1')}catch{}
}
// Visible receipt: distinguishes saved-on-device from verified-on-server.
function showReceipt(record){
 if(!record||record.status!=='completed'||!document.body||isReceiptHidden(record.attemptId))return;
 let panel=document.getElementById('sc-result-receipt');
 if(!panel){
  panel=document.createElement('aside');panel.id='sc-result-receipt';
  panel.setAttribute('role','status');
  panel.style.cssText='position:fixed;right:12px;bottom:84px;z-index:2147482600;max-width:min(360px,calc(100vw - 24px));background:#fff;border:1px solid #bfd4e9;box-shadow:0 7px 23px #1c34522c;border-radius:12px;padding:12px 35px 12px 14px;font:12px/1.5 system-ui,Arial;color:#22436b';
  // Recovery control: never deletes an attempt, lets a learner share exact saved data.
  const recover=document.createElement('button');
  recover.type='button';
  recover.textContent='Sao chép bản ghi';
  recover.style.cssText='margin-top:8px;border:1px solid #b4c9df;background:#f3f8ff;border-radius:7px;padding:5px 9px;font-size:11px;color:#17406d;cursor:pointer';
  recover.onclick=()=>{
   const current=window.SmartcomHistory?.list()?.find(x=>x.attemptId===panel.dataset.attemptId);
   if(!current)return;
   const packet=JSON.stringify({schema:'smartcom-attempt-recovery-v1',record:current,queued:window.SmartcomHistory?.outbox()?.find(x=>x.attemptId===current.attemptId)||null},null,2);
   if(navigator.clipboard?.writeText)navigator.clipboard.writeText(packet).then(()=>{recover.textContent='Đã sao chép ✓'},()=>window.prompt('Sao chép bản ghi sau:',packet));
   else window.prompt('Sao chép bản ghi sau:',packet);
  };
  panel.append(recover);
  const close=document.createElement('button');
  close.type='button';close.textContent='×';close.setAttribute('aria-label','Đóng trạng thái kết quả');
  close.style.cssText='position:absolute;top:5px;right:8px;border:0;background:none;font-size:19px;cursor:pointer;color:#334';
  close.onclick=()=>{hideReceipt(panel.dataset.attemptId);panel.remove()};panel.append(close);
  const content=document.createElement('div');content.className='sc-receipt-text';panel.append(content);
  document.body.append(panel);
 }
 const message=record.syncStatus==='acknowledged'
  ?'Máy chủ đã xác nhận nhận kết quả.'
  :record.syncStatus==='sent-unverified'
  ?'Đã gửi yêu cầu lên hệ thống, nhưng chưa xác minh được kết quả đã vào bảng điểm.'
  :'Đã lưu tại thiết bị; đang chờ gửi kết quả khi có kết nối.';
 panel.dataset.attemptId=record.attemptId;
 const box=panel.querySelector('.sc-receipt-text');
 box.textContent=(record.score!=null?'Kết quả: '+record.score+'/'+(record.total??'?')+'. ':'')+
  message+' Mã lượt làm: '+record.attemptId;
}
window.SmartcomHistory={version:9,save,submit,draft,list,all,profile,report,flush,outbox,receiptStatus,syncFromServer};
window.addEventListener('sc:attempt-completed',event=>{if(event.detail)report(event.detail)});
window.addEventListener('sc:attempt-saved',event=>showReceipt(event.detail));
window.addEventListener('sc:result-status',event=>showReceipt(event.detail));
window.addEventListener('online',()=>{flush();syncFromServer(true)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){flush();syncFromServer(true)}});
function startupSync(){
 flush();
 syncFromServer(true);
}
if(document.readyState==='complete')startupSync();
else window.addEventListener('load',startupSync,{once:true});
// Keep cloud history fresh across devices while retaining local-first operation.
setInterval(flush,60000);
setInterval(()=>syncFromServer(),180000);
})();
