/* Shared student identity gate for standalone Listening Full Tests.
   Uses the same live roster as IELTS Practice Portal and Reading Practice. */
(()=>{'use strict';
const script=document.currentScript;
if(!script||window.__SC_LISTENING_ROSTER_GATE__)return;
window.__SC_LISTENING_ROSTER_GATE__=true;
const PROFILE_KEY='IELTS_PRACTICE_STUDENT';
let roster=null,retryButton=null;
const $=id=>document.getElementById(id);
const clean=v=>String(v??'').trim().replace(/\\s+/g,' ');
function canonicalClass(value){
 let code=clean(value).replace(/\\s+/g,'').toUpperCase();
 if(code==='SS25A1.1')code='SS25A01.1';
 return roster?.classes.find(c=>c.code.toUpperCase()===code)?.code||'';
}
function readProfile(){
 try{const v=JSON.parse(localStorage.getItem(PROFILE_KEY)||'null');return v&&typeof v==='object'?v:null}catch(_){return null}
}
function matchProfile(saved){
 if(!saved||!roster)return null;
 const classCode=canonicalClass(saved.className);
 if(!classCode)return null;
 const byId=saved.studentId?window.SmartcomRoster.find(saved.studentId):null;
 if(byId&&byId.classCode===classCode)return byId;
 return roster.students.find(s=>s.classCode===classCode&&s.name.toLocaleLowerCase('vi')===clean(saved.name).toLocaleLowerCase('vi'))||null;
}
function saveProfile(student){
 const p={studentId:student.id,name:student.name,className:student.classCode};
 try{localStorage.setItem(PROFILE_KEY,JSON.stringify(p))}catch(_){}
 for(const storage of [localStorage,sessionStorage]){
  try{storage.setItem('IELTS_STUDENT_NAME',p.name);storage.setItem('IELTS_STUDENT_CLASS',p.className)}catch(_){}
 }
 return p;
}
function updatePage(student){
 const label=student.name+' · '+student.classCode;
 ['student','studentInfo','studentNameDisplay'].forEach(id=>{const el=$(id);if(el)el.textContent=label});
 document.body.dataset.scStudentId=student.id;
}
function beginLegacyTest(student){
 const startButton=$('startBtn'),nameInput=$('studentName'),classInput=$('studentClass');
 if(!nameInput||!classInput)return;
 nameInput.value=student.name;
 classInput.value=student.classCode;
 if(startButton){
  // Older Part 3+4 lessons initialize their timer and autosave through this button.
  startButton.click();
 }else if(typeof window.startPractice==='function'){
  // Older Full Test / Note Completion pages initialize their own timer and audio here.
  try{window.startPractice()}catch(error){console.warn('Listening start handler:',error)}
 }
 // Legacy handlers store only name/class; restore the shared roster student ID.
 saveProfile(student);
}
function hideLegacyGates(){
 ['start','startModal','startScreen'].forEach(id=>{
  const el=$(id);if(el){el.style.setProperty('display','none','important');el.setAttribute('aria-hidden','true')}
 });
 document.body.style.overflow='';
}
function ensureRosterScript(){
 if(window.SmartcomRoster?.version===1)return Promise.resolve();
 return new Promise((resolve,reject)=>{
  const existing=document.querySelector('script[data-sc-listening-roster-source]');
  if(existing){
   if(window.SmartcomRoster?.version===1){resolve();return}
   existing.addEventListener('load',resolve,{once:true});
   existing.addEventListener('error',()=>reject(new Error('Không tải được nguồn danh sách học sinh.')),{once:true});
   return;
  }
  const tag=document.createElement('script');
  tag.dataset.scListeningRosterSource='1';
  tag.src=new URL('../../../assets/student-roster.js?v=20261221-roster02',script.src).href;
  tag.onload=resolve;
  tag.onerror=()=>reject(new Error('Không tải được nguồn danh sách học sinh.'));
  document.head.append(tag);
 });
}
function mount(){
 const style=document.createElement('style');
 style.textContent=`
 #sc-listening-roster-gate{position:fixed;inset:0;z-index:2147483500;display:grid;place-items:center;overflow-y:auto;padding:20px;background:rgba(13,31,59,.76);backdrop-filter:blur(8px)}
 #sc-listening-roster-gate *{box-sizing:border-box}
 #sc-listening-roster-gate .sc-roster-card{width:min(470px,100%);padding:26px;border:1px solid #d8e7f5;border-radius:21px;background:#fff;box-shadow:0 24px 80px #061a3b48;color:#17304f;font:14px/1.55 Inter,system-ui,Arial,sans-serif}
 #sc-listening-roster-gate .sc-roster-tag{font-size:10px;font-weight:900;letter-spacing:.13em;color:#2775b9}
 #sc-listening-roster-gate h2{margin:7px 0;color:#163e68;font-size:24px}
 #sc-listening-roster-gate p{margin:0 0 15px;color:#62748b}
 #sc-listening-roster-gate label{display:block;margin:13px 0 6px;font-weight:800;color:#254b70}
 #sc-listening-roster-gate select{display:block;width:100%;min-height:47px;padding:10px 12px;border:1px solid #c7d9e9;border-radius:10px;background:#fff;color:#173452;font:inherit}
 #sc-listening-roster-gate select:focus{outline:2px solid #4b9bd6;outline-offset:1px}
 #sc-listening-roster-gate button{width:100%;margin-top:17px;padding:13px;border:0;border-radius:11px;background:linear-gradient(100deg,#176fc1,#328edb);color:#fff;font:800 14px system-ui;cursor:pointer}
 #sc-listening-roster-gate button:disabled{opacity:.5;cursor:wait}
 #sc-listening-roster-gate .sc-roster-note{margin-top:12px;color:#718298;font-size:11px}
 #sc-listening-roster-gate .sc-roster-error{min-height:18px;margin-top:9px;color:#bd344c;font-size:12px;font-weight:700}
 @media(max-width:480px){#sc-listening-roster-gate .sc-roster-card{padding:20px}#sc-listening-roster-gate h2{font-size:21px}}
 `;
 document.head.append(style);
 const overlay=document.createElement('div');
 overlay.id='sc-listening-roster-gate';
 overlay.innerHTML='<section class="sc-roster-card" role="dialog" aria-modal="true" aria-labelledby="sc-listening-roster-title"><div class="sc-roster-tag">IELTS LISTENING PRACTICE</div><h2 id="sc-listening-roster-title">Thông tin học sinh</h2><p>Chọn lớp và tên của bạn trong danh sách để bắt đầu hoặc lưu kết quả đúng hồ sơ.</p><form id="sc-listening-roster-form"><label for="sc-listening-class">Lớp</label><select id="sc-listening-class" required disabled><option value="">Đang tải danh sách lớp…</option></select><label for="sc-listening-name">Họ và tên học sinh</label><select id="sc-listening-name" required disabled><option value="">Chọn lớp trước</option></select><div class="sc-roster-error" id="sc-listening-roster-error" role="alert" aria-live="polite"></div><button id="sc-listening-roster-submit" type="submit" disabled>Xác nhận và bắt đầu →</button></form><p class="sc-roster-note">Danh sách được lấy trực tiếp từ nguồn lớp và học sinh của IELTS Practice Portal.</p></section>';
 document.body.append(overlay);
 document.body.style.overflow='hidden';
 const classSelect=$('sc-listening-class'),nameSelect=$('sc-listening-name'),submit=$('sc-listening-roster-submit'),error=$('sc-listening-roster-error');
 const saved=readProfile();
 function fillNames(code,selectedId=''){
  nameSelect.replaceChildren(new Option(code?'— Chọn tên học sinh —':'— Chọn lớp trước —',''));
  const students=roster.students.filter(s=>s.classCode===code).sort((a,b)=>a.name.localeCompare(b.name,'vi'));
  students.forEach(s=>nameSelect.add(new Option(s.name,s.id)));
  nameSelect.disabled=!students.length;
  nameSelect.value=students.some(s=>s.id===selectedId)?selectedId:'';
 }
 async function load(){
  retryButton?.remove();retryButton=null;
  error.textContent='Đang kết nối nguồn danh sách học sinh…';
  submit.disabled=true;
  classSelect.disabled=true;
  nameSelect.disabled=true;
  try{
   await ensureRosterScript();
   roster=await window.SmartcomRoster.load();
   if(!roster.classes.length||!roster.students.length)throw new Error('Danh sách lớp hoặc học sinh hiện chưa có dữ liệu.');
   classSelect.replaceChildren(new Option('— Chọn lớp —',''));
   roster.classes.slice().sort((a,b)=>a.code.localeCompare(b.code,'vi')).forEach(c=>classSelect.add(new Option(c.name&&c.name!==c.code?c.code+' · '+c.name:c.code,c.code)));
   classSelect.disabled=false;
   const match=matchProfile(saved);
   if(match){classSelect.value=match.classCode;fillNames(match.classCode,match.id)}
   else fillNames('');
   error.textContent=match?'Đã tìm thấy hồ sơ học sinh đã lưu. Em có thể xác nhận để tiếp tục.':'Chọn lớp trước, sau đó chọn tên học sinh.';
   submit.disabled=false;
   classSelect.onchange=()=>{fillNames(classSelect.value);error.textContent=''};
   nameSelect.onchange=()=>{error.textContent=''};
  }catch(e){
   error.textContent=(e?.message||'Không tải được danh sách học sinh.')+' Nhấn nút bên dưới để thử lại.';
   classSelect.replaceChildren(new Option('Không tải được danh sách lớp',''));
   nameSelect.replaceChildren(new Option('Chưa có danh sách học sinh',''));
   retryButton=document.createElement('button');retryButton.type='button';retryButton.textContent='Tải lại danh sách';
   retryButton.onclick=()=>load();
   submit.before(retryButton);
  }
 }
 overlay.querySelector('form').addEventListener('submit',event=>{
  event.preventDefault();
  const chosen=roster?.students.find(s=>s.id===nameSelect.value&&s.classCode===classSelect.value);
  if(!chosen){error.textContent='Vui lòng chọn lớp và đúng tên học sinh trong danh sách.';return}
  const profile=saveProfile(chosen);
  beginLegacyTest(chosen);saveProfile(chosen);
  updatePage(chosen);
  hideLegacyGates();
  overlay.remove();
  style.remove();
  window.dispatchEvent(new CustomEvent('sc:student-ready',{detail:profile}));
 });
 load();
}
async function init(){
 try{
  await ensureRosterScript();
  roster=await window.SmartcomRoster.load();
  const match=matchProfile(readProfile());
  if(match){
   saveProfile(match);beginLegacyTest(match);saveProfile(match);updatePage(match);hideLegacyGates();return;
  }
 }catch(_){/* The selection overlay will display an actionable retry state. */}
 mount();
}
init();
})();