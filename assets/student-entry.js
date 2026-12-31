/* Shared roster-based identity selector for standalone Reading and Listening practice pages. */
(()=>{'use strict';
const current=document.currentScript;
if(!current)return;
if(!window.__scQuickLoaderQueued&&!document.querySelector('script[data-sc-quick-bootstrap]')){
 const tag=document.createElement('script');tag.dataset.scQuickBootstrap='1';
 tag.src=new URL('quick-access-loader.js?v=20261126-results-receiver04',current.src).href;
 (document.body||document.head).append(tag);
}
if(!window.SmartcomHistory&&!document.querySelector('script[data-sc-result-ledger]')){
 const tag=document.createElement('script');tag.dataset.scResultLedger='1';
 tag.src=new URL('../Practice/shared/attempt-history.js?v=20261221-roster02',current.src).href;
 (document.head||document.documentElement).append(tag);
}
const STUDENT_KEY='IELTS_PRACTICE_STUDENT';
const errorBox=document.getElementById('startError')||document.getElementById('startErr');
function toSelect(element,placeholder){
 if(!element)return null;
 if(element.tagName==='SELECT')return element;
 const select=document.createElement('select');
 select.id=element.id;select.name=element.name||element.id;
 select.className=element.className||'';
 select.required=true;select.disabled=true;
 select.style.cssText=element.style.cssText||'';
 select.setAttribute('aria-label',element.getAttribute('aria-label')||placeholder);
 select.dataset.rosterSelector='1';
 element.replaceWith(select);
 return select;
}
const classSelect=toSelect(document.getElementById('studentClass'),'Chọn lớp');
const studentSelect=toSelect(document.getElementById('studentName'),'Chọn tên học sinh');
const startButton=document.getElementById('startBtn')
 ||document.getElementById('startButton')
 ||document.querySelector('[onclick*="startPractice"],[data-start-practice]')
 ||document.querySelector('form button[type="submit"]');
if(!classSelect||!studentSelect)return;
function readSaved(){
 try{const value=JSON.parse(localStorage.getItem(STUDENT_KEY)||'null');return value&&typeof value==='object'?value:null}
 catch(_){return null}
}
function saveIdentity(student){
 const value={studentId:student.id,name:student.name,className:student.classCode};
 try{localStorage.setItem(STUDENT_KEY,JSON.stringify(value))}catch(_){}
 for(const storage of [localStorage,sessionStorage]){
  try{storage.setItem('IELTS_STUDENT_NAME',student.name);storage.setItem('IELTS_STUDENT_CLASS',student.classCode)}catch(_){}
 }
}
function addOption(select,label,value){select.add(new Option(label,value))}
function showError(message){
 if(!errorBox)return;
 errorBox.textContent=message;
 errorBox.style.display=message?'block':'none';
 errorBox.style.color=!message||message.startsWith('Chọn lớp')?'#69758c':message.startsWith('Đã nhận diện')?'#137d50':'#ba354e';
}
function loadRosterClient(){
 if(window.SmartcomRoster?.version===1)return Promise.resolve();
 return new Promise((resolve,reject)=>{
  const existing=document.querySelector('script[data-sc-student-roster]');
  if(existing){
   if(window.SmartcomRoster?.version===1){resolve();return}
   existing.addEventListener('load',resolve,{once:true});
   existing.addEventListener('error',()=>reject(new Error('Không tải được danh sách học sinh.')),{once:true});
   return;
  }
  const tag=document.createElement('script');tag.dataset.scStudentRoster='1';
  tag.src=new URL('student-roster.js?v=20261221-roster02',current.src).href;
  tag.onload=resolve;tag.onerror=()=>reject(new Error('Không tải được danh sách học sinh.'));
  document.head.append(tag);
 });
}
function matchingStudent(saved,roster){
 if(!saved)return null;
 let classCode=String(saved.className||'').trim().replace(/\s+/g,'').toUpperCase();
 if(classCode==='SS25A1.1')classCode='SS25A01.1';
 const byId=saved.studentId?window.SmartcomRoster.find(saved.studentId):null;
 if(byId&&byId.classCode.toUpperCase()===classCode)return byId;
 return roster.students.find(item=>
  item.classCode.toUpperCase()===classCode&&
  item.name.toLocaleLowerCase('vi')===String(saved.name||'').trim().replace(/\s+/g,' ').toLocaleLowerCase('vi')
 )||null;
}
function fillStudents(roster,classCode,selectedId=''){
 studentSelect.replaceChildren();
 addOption(studentSelect,classCode?'— Chọn tên học sinh —':'— Chọn lớp trước —','');
 const list=roster.students.filter(item=>item.classCode===classCode).sort((a,b)=>a.name.localeCompare(b.name,'vi'));
 list.forEach(item=>{
  const option=new Option(item.name,item.name);
  option.dataset.studentId=item.id;
  option.dataset.studentName=item.name;
  studentSelect.add(option);
 });
 studentSelect.disabled=!list.length;
 const chosen=list.findIndex(item=>item.id===selectedId);
 studentSelect.selectedIndex=chosen>=0?chosen+1:0;
 return list;
}
async function init(){
 if(startButton)startButton.disabled=true;
 classSelect.disabled=true;studentSelect.disabled=true;
 showError('Đang tải danh sách lớp và học sinh…');
 try{
  await loadRosterClient();
  const roster=await window.SmartcomRoster.load();
  if(!roster.classes.length||!roster.students.length)throw new Error('Danh sách lớp/học sinh hiện chưa có dữ liệu đang hoạt động.');
  classSelect.replaceChildren();
  addOption(classSelect,'— Chọn lớp —','');
  roster.classes.slice().sort((a,b)=>a.code.localeCompare(b.code,'vi')).forEach(item=>{
   addOption(classSelect,item.name&&item.name!==item.code?item.code+' · '+item.name:item.code,item.code);
  });
  classSelect.disabled=false;
  const match=matchingStudent(readSaved(),roster);
  if(match){
   classSelect.value=match.classCode;
   fillStudents(roster,match.classCode,match.id);
   saveIdentity(match);
   showError('Đã nhận diện học sinh từ tài khoản IELTS Practice Portal.');
  }else{
   fillStudents(roster,'');
   showError('Chọn lớp trước, sau đó chọn đúng tên của bạn trong danh sách.');
  }
  classSelect.addEventListener('change',()=>{
   fillStudents(roster,classSelect.value,'');
   showError('');
  });
  studentSelect.addEventListener('change',()=>showError(''));
  if(startButton){
   startButton.disabled=false;
   startButton.addEventListener('click',event=>{
    const chosenOption=studentSelect.selectedOptions&&studentSelect.selectedOptions[0];
    const student=roster.students.find(item=>item.id===chosenOption?.dataset.studentId&&item.classCode===classSelect.value);
    if(!student){
     event.preventDefault();event.stopImmediatePropagation();
     showError('Vui lòng chọn lớp và đúng tên học sinh trong danh sách.');
     studentSelect.focus();return;
    }
    saveIdentity(student);
    chosenOption.dataset.studentName=student.name;
    setTimeout(()=>saveIdentity(student),0);
   },true);
  }
 }catch(error){
  classSelect.replaceChildren(new Option('Không tải được danh sách lớp',''));
  studentSelect.replaceChildren(new Option('Chưa có danh sách học sinh',''));
  showError((error?.message||'Không tải được danh sách lớp và học sinh.')+' Vui lòng tải lại trang sau khi kết nối ổn định.');
  if(startButton)startButton.disabled=true;
 }
}
init();
})();