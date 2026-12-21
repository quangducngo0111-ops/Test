/* Public read-only roster client. The Apps Script endpoint returns only active class/student labels. */
(()=>{'use strict';
if(window.SmartcomRoster?.version===1)return;
const ENDPOINT='https://script.google.com/macros/s/AKfycbwfwWjJ7Q3VTJEF5ldKGnFKYoziQdntAzRjq1Yqy6HSmbZSc69ijSdOvMCC_Zogbpcm/exec';
let cached=null,expires=0,pending=null;
function request(){
 return new Promise((resolve,reject)=>{
  const callback='scRoster_'+Math.random().toString(36).slice(2,13),script=document.createElement('script'),url=new URL(ENDPOINT);
  let settled=false;const timer=setTimeout(()=>finish(new Error('Máy chủ danh sách lớp chưa phản hồi.')),12000);
  function finish(error,data){if(settled)return;settled=true;clearTimeout(timer);delete window[callback];script.remove();if(error)reject(error);else resolve(data)}
  window[callback]=data=>{if(data?.ok===true&&data.schema==='sc-student-roster-v1'&&Array.isArray(data.classes)&&Array.isArray(data.students))finish(null,data);else finish(new Error(data?.error||'Danh sách lớp/học sinh chưa sẵn sàng.'))};
  script.onerror=()=>finish(new Error('Không kết nối được máy chủ danh sách lớp.'));
  url.searchParams.set('action','roster');url.searchParams.set('callback',callback);url.searchParams.set('_',String(Date.now()));
  script.src=url.href;document.head.append(script);
 });
}
async function load(options={}){
 if(!options.force&&cached&&Date.now()<expires)return cached;
 if(pending)return pending;
 pending=request().then(data=>{
  const canonicalClassCode=value=>{
   const code=String(value||'').trim().replace(/\s+/g,'').toUpperCase();
   return code==='SS25A1.1'?'SS25A01.1':code;
  };
  const classMap=new Map();
  data.classes.forEach(item=>{
   const code=canonicalClassCode(item.code);if(!code)return;
   if(!classMap.has(code))classMap.set(code,{code,name:String(item.name||code).trim()});
  });
  const classes=[...classMap.values()];
  const allowed=new Set(classes.map(item=>item.code));
  const students=data.students.map(s=>({id:String(s.id||'').trim(),name:String(s.name||'').trim().replace(/\s+/g,' '),classCode:canonicalClassCode(s.classCode)}))
   .filter(s=>s.id&&s.name&&allowed.has(s.classCode));
  cached={classes,students};expires=Date.now()+60000;return cached;
 }).finally(()=>{pending=null});
 return pending;
}
function studentsFor(classCode){return cached?.students.filter(s=>s.classCode.toUpperCase()===String(classCode||'').trim().toUpperCase())||[]}
function find(studentId){return cached?.students.find(s=>s.id===String(studentId||''))||null}
window.SmartcomRoster={version:1,load,studentsFor,find,get cached(){return cached},endpoint:ENDPOINT};
})();