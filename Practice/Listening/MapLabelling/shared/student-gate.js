/* Roster-based student gate for standalone Listening Map Labelling lessons. */
(function(){
'use strict';
const script=document.currentScript;
if(!script||window.__SC_MAP_ENGINE_LOADED)return;
const PROFILE_KEY='IELTS_PRACTICE_STUDENT';
const $=id=>document.getElementById(id);
let roster=null,retryButton=null;
function clean(v){return String(v==null?'':v).trim().replace(/\\s+/g,' ')}
function canonicalClass(value){
 let code=clean(value).replace(/\\s+/g,'').toUpperCase();
 if(code==='SS25A1.1')code='SS25A01.1';
 return roster&&roster.classes.find(c=>c.code.toUpperCase()===code)?roster.classes.find(c=>c.code.toUpperCase()===code).code:'';
}
function readProfile(){try{return JSON.parse(localStorage.getItem(PROFILE_KEY)||'null')}catch(e){return null}}
function matchProfile(saved){
 if(!saved||!roster)return null;
 const classCode=canonicalClass(saved.className);
 if(!classCode)return null;
 const byId=saved.studentId&&window.SmartcomRoster.find(saved.studentId);
 if(byId&&byId.classCode===classCode)return byId;
 return roster.students.find(s=>s.classCode===classCode&&s.name.toLocaleLowerCase('vi')===clean(saved.name).toLocaleLowerCase('vi'))||null;
}
function saveProfile(student){
 const p={studentId:student.id,name:student.name,className:student.classCode};
 try{localStorage.setItem(PROFILE_KEY,JSON.stringify(p))}catch(e){}
 [localStorage,sessionStorage].forEach(store=>{
  try{store.setItem('IELTS_STUDENT_NAME',p.name);store.setItem('IELTS_STUDENT_CLASS',p.className)}catch(e){}
 });
 return p;
}
function showStudent(student){
 const label=student.name+' · '+student.classCode;
 document.querySelectorAll('.sc-unified-user,#studentInfo,#student').forEach(el=>el.textContent=label);
 document.body.dataset.scStudentId=student.id;
}
function loadRosterScript(){
 if(window.SmartcomRoster&&window.SmartcomRoster.version===1)return Promise.resolve();
 return new Promise((resolve,reject)=>{
  const existing=document.querySelector('script[data-sc-map-roster-source]');
  if(existing){existing.addEventListener('load',resolve,{once:true});existing.addEventListener('error',reject,{once:true});return}
  const tag=document.createElement('script');
  tag.dataset.scMapRosterSource='1';
  tag.src=new URL('../../../../assets/student-roster.js?v=20261221-roster02',script.src).href;
  tag.onload=resolve;tag.onerror=()=>reject(new Error('Không tải được nguồn danh sách học sinh.'));
  document.head.append(tag);
 });
}
function loadLessonEngine(){
 if(window.__SC_MAP_ENGINE_LOADED)return;
 window.__SC_MAP_ENGINE_LOADED=true;
 const engine=document.createElement('script');
 engine.src=new URL('engine.js?v=20261218-evidence01',script.src).href;
 engine.onerror=()=>{
  window.__SC_MAP_ENGINE_LOADED=false;
  const error=$('ml-gate-error');if(error)error.textContent='Chưa tải được bài tập. Vui lòng tải lại trang.';
 };
 document.body.append(engine);
}
function mountGate(saved){
 const style=document.createElement('style');
 style.textContent='#ml-student-gate{position:fixed;inset:0;z-index:2147482000;display:grid;place-items:center;overflow-y:auto;padding:20px;background:rgba(10,28,55,.68);backdrop-filter:blur(8px)}\n'+
 '#ml-student-gate .ml-gate-card{width:min(460px,100%);padding:28px;border:1px solid #d9e8fb;border-radius:22px;background:#fff;box-shadow:0 24px 80px #061a3b40;color:#172d4b;font:14px/1.55 Inter,system-ui,Arial,sans-serif}\n'+
 '#ml-student-gate .ml-gate-eyebrow{font-size:11px;font-weight:900;letter-spacing:.12em;color:#2773c8}\n'+
 '#ml-student-gate h2{margin:8px 0;font-size:25px;color:#153c69}\n'+
 '#ml-student-gate p{margin:0 0 18px;color:#62748b;font-size:13px;line-height:1.6}\n'+
 '#ml-student-gate label{display:block;margin:13px 0 6px;font-size:13px;font-weight:800;color:#25496f}\n'+
 '#ml-student-gate select{display:block;width:100%;min-height:46px;padding:10px 12px;border:1px solid #c8d8e9;border-radius:10px;background:#fff;color:#1b3555;font:inherit}\n'+
 '#ml-student-gate button{width:100%;margin-top:18px;padding:13px;border:0;border-radius:11px;background:linear-gradient(100deg,#176fc1,#328edb);color:#fff;font:800 14px system-ui;cursor:pointer}\n'+
 '#ml-student-gate button:disabled{opacity:.5;cursor:wait}\n'+
 '#ml-gate-error{min-height:18px;margin-top:8px;color:#c03950;font-size:12px;font-weight:700}';
 document.head.append(style);
 const overlay=document.createElement('div');
 overlay.id='ml-student-gate';
 overlay.innerHTML='<section class="ml-gate-card" role="dialog" aria-modal="true" aria-labelledby="ml-gate-title"><div class="ml-gate-eyebrow">IELTS PRACTICE · LISTENING</div><h2 id="ml-gate-title">Thông tin học sinh</h2><p>Chọn lớp và tên của bạn trong danh sách để bắt đầu bài nghe.</p><form id="ml-gate-form"><label for="ml-gate-class">Lớp</label><select id="ml-gate-class" required disabled><option value="">Đang tải danh sách lớp…</option></select><label for="ml-gate-name">Họ và tên học sinh</label><select id="ml-gate-name" required disabled><option value="">Chọn lớp trước</option></select><div id="ml-gate-error" role="alert" aria-live="polite"></div><button id="ml-gate-submit" type="submit" disabled>Xác nhận và vào bài →</button></form></section>';
 document.body.append(overlay);
 const classSelect=$('ml-gate-class'),nameSelect=$('ml-gate-name'),submit=$('ml-gate-submit'),error=$('ml-gate-error');
 function fillNames(classCode,selectedId){
  nameSelect.replaceChildren(new Option(classCode?'— Chọn tên học sinh —':'— Chọn lớp trước —',''));
  const students=roster.students.filter(s=>s.classCode===classCode).sort((a,b)=>a.name.localeCompare(b.name,'vi'));
  students.forEach(s=>nameSelect.add(new Option(s.name,s.id)));
  nameSelect.disabled=!students.length;
  nameSelect.value=students.some(s=>s.id===selectedId)?selectedId:'';
 }
 async function load(){
  if(retryButton){retryButton.remove();retryButton=null}
  error.textContent='Đang tải danh sách học sinh…';submit.disabled=true;
  try{
   await loadRosterScript();
   roster=await window.SmartcomRoster.load();
   if(!roster.classes.length||!roster.students.length)throw new Error('Danh sách lớp/học sinh hiện chưa có dữ liệu.');
   classSelect.replaceChildren(new Option('— Chọn lớp —',''));
   roster.classes.slice().sort((a,b)=>a.code.localeCompare(b.code,'vi')).forEach(c=>classSelect.add(new Option(c.name&&c.name!==c.code?c.code+' · '+c.name:c.code,c.code)));
   classSelect.disabled=false;
   const match=matchProfile(saved),chosenClass=match?match.classCode:canonicalClass(saved&&saved.className);
   if(chosenClass){classSelect.value=chosenClass;fillNames(chosenClass,match&&match.id)}else fillNames('');
   error.textContent=match?'Đã nhận diện học sinh đã lưu. Em có thể xác nhận để tiếp tục.':'Chọn lớp trước, sau đó chọn tên học sinh.';
   submit.disabled=false;
   classSelect.onchange=()=>{fillNames(classSelect.value,'');error.textContent=''};
  }catch(e){
   error.textContent=(e.message||'Không tải được danh sách.')+' Nhấn nút bên dưới để thử lại.';
   classSelect.replaceChildren(new Option('Không tải được danh sách lớp',''));
   nameSelect.replaceChildren(new Option('Chưa có danh sách học sinh',''));
   retryButton=document.createElement('button');retryButton.type='button';retryButton.textContent='Tải lại danh sách';
   retryButton.onclick=load;submit.before(retryButton);
  }
 }
 overlay.querySelector('form').addEventListener('submit',event=>{
  event.preventDefault();
  const student=roster&&roster.students.find(s=>s.id===nameSelect.value&&s.classCode===classSelect.value);
  if(!student){error.textContent='Vui lòng chọn lớp và đúng tên học sinh trong danh sách.';return}
  const profile=saveProfile(student);showStudent(student);
  overlay.remove();style.remove();loadLessonEngine();
  window.dispatchEvent(new CustomEvent('sc:student-ready',{detail:profile}));
 });
 load();
}
async function init(){
 try{
  await loadRosterScript();
  roster=await window.SmartcomRoster.load();
  const match=matchProfile(readProfile());
  if(match){const p=saveProfile(match);showStudent(match);loadLessonEngine();window.dispatchEvent(new CustomEvent('sc:student-ready',{detail:p}));return}
 }catch(e){}
 mountGate(readProfile());
}
init();
})();