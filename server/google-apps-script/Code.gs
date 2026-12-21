/**
 * Smartcom IELTS result receiver + student roster API.
 * Deploy as Web App: Execute as Me. Student roster is public read-only;
 * only this receiver writes result rows. Teacher roster writes live in Admin/Code.gs.
 */
const RESULT_SPREADSHEET_ID = '1pBSYFuiN6FNVrce1nMTUQa2INLyTrqrx4r7XWs_rVAA';
const RESULT_RECEIVER_VERSION = '2026-12-21-roster-v2';
const RESULT_TABS = {PRACTICE:'PRACTICE_RESULTS',TEST:'TEST_RESULTS'};
const PRACTICE_HEADER = ['Timestamp','Họ tên','Lớp','Skill','Dạng bài','Practice ID','Điểm','Tổng','% Đúng','Thời gian','Chi tiết','Student ID'];
const TEST_HEADER = ['Timestamp','Họ tên','Lớp','Điểm','Tổng','% Đúng','Thời gian','Chi tiết','Kiểm tra điểm','Student ID'];
const INDEX_TAB = '_SC_ATTEMPT_INDEX';
const CLASS_TAB = 'CLASSES';
const STUDENT_TAB = 'STUDENTS';
const CLASS_HEADER = ['Class ID','Mã lớp','Tên lớp','Trạng thái','Cập nhật lúc'];
const STUDENT_HEADER = ['Student ID','Họ tên','Mã lớp','Trạng thái','Cập nhật lúc'];
const LEGACY_CLASSES = ['XD25A02.1','XD25A02.2','XD26A03.1','SS26.1','SS25A01.1','SS25IE2','OP.AD.07','OP.ESS.11','TEST'];
const INITIAL_ROSTER = {
  "SS25A1.1": [
    "Ngô Bảo Minh",
    "Phù Linh Phong",
    "Lê Hà Anh Thư",
    "Trần Khánh Ngọc A",
    "Nguyễn Gia Phúc",
    "Dương Đức Duy",
    "Võ Danh Sơn",
    "Đoàn Chí Huy",
    "Chử Minh Đức Anh",
    "Trần Lương Huy",
    "Lê Gia Hưng",
    "Lê Quý Thiên",
    "Trần Thanh An",
    "Tạ Phan Tuấn Khang",
    "Lê Quốc Bắc",
    "Nguyễn Mai Phương",
    "Trần Thảo Phương",
    "Trần Khánh Ngọc B",
    "Nguyễn Thị Linh Nhi",
    "Bùi Thiên Phú",
    "Ngô Bảo Châu",
    "Lưu Ngọc Linh",
    "Nguyễn Quốc Đạt"
  ],
  "XD25A02.1": [
    "Nguyễn Công Thái Lâm",
    "Nguyễn Tuấn Minh",
    "Đỗ Hoàng Khánh Vân",
    "Nguyễn Đăng Dương",
    "Lưu An Huy",
    "Vũ Lam Ngọc",
    "Đặng Ngọc Anh",
    "Trần Anh Minh",
    "Nguyễn Thanh Trang",
    "Nguyễn Sơn Tùng",
    "Lại Hiền Anh",
    "Nguyễn Ngọc Minh Anh",
    "Bùi Văn Hà",
    "Trịnh Ngọc Tuệ Lâm",
    "Phạm Đình Bảo Nam",
    "Nguyễn Lê Bảo Nhi",
    "Đỗ Tuấn Phong",
    "Vũ Hoàng Sơn",
    "Trần Thủy Trúc",
    "Nguyễn Hải Đăng",
    "Nguyễn Hà Gia Huân",
    "Dương Diệu Linh",
    "Phạm Gia Phong",
    "Trần Quang Huy"
  ],
  "XD25A02.2": [
    "Nguyễn Mai Hoài Anh",
    "Chu Bích Diệp",
    "Nguyễn Thị Hương Giang",
    "Phạm Thiên Huy",
    "Đinh Anh Khoa",
    "Đinh Hoàng Bảo Linh",
    "Dương Quỳnh Mai",
    "Trần Bảo Ngọc",
    "Hoàng Gia Nguyên",
    "Nguyễn Ngân Thư",
    "Vũ Hà Chi",
    "Nguyễn Minh Hưng",
    "Phạm An Hoàng Minh",
    "Hồ Bá Hải",
    "Hoàng Bảo Châu",
    "Vũ Nguyễn Hà An",
    "Nguyễn Thành Vinh",
    "Nguyễn Đỗ Ngọc Hà",
    "Bùi Tuấn Tú",
    "Nguyễn Hải Bình",
    "Nguyễn Hoàng Minh",
    "Vũ Nhật Minh"
  ],
  "XD26A03.1": [
    "Dương Quỳnh Anh",
    "Trần Trung Anh",
    "Nguyễn Hữu Hoàng Bách",
    "Phạm Linh Đan",
    "Trần Thanh Huyền",
    "Lưu Anh Khoa",
    "Phí Bảo Lam",
    "Nguyễn Phương Lâm",
    "Nguyễn Diệu Phương Linh",
    "Nguyễn Hà Phương Linh",
    "Đặng Trần Bảo Lộc",
    "Đỗ Ánh Ngọc",
    "Vũ Đình Nguyên",
    "Bùi Hạnh Như",
    "Phạm Lý Hà Phương",
    "Nguyễn Phương Thảo",
    "Nguyễn Hữu Thịnh",
    "Trần Huyền Thư",
    "Trịnh Minh Trí",
    "Trần Danh Tùng",
    "Chu Phương Bảo Uyên",
    "Nguyễn Hà Uyên",
    "Lê Nguyên Ngọc"
  ],
  "OP.ESS.11": [
    "Mai Vân Anh",
    "Nguyễn Chu Bảo Khánh",
    "Nguyễn Hà Châu",
    "Phan Thị Thảo Chi",
    "Nguyễn Minh Đức",
    "Đỗ Diệu Linh",
    "Nguyễn Đức Anh",
    "Trần Thị Nhài",
    "Ngô Thế Bách 2011",
    "Nguyễn Khánh Linh",
    "Nguyễn Hải Thanh",
    "Đỗ Quỳnh Nga",
    "Vũ Khánh Ngọc",
    "Ngọc Hà",
    "Nguyễn Nhật Minh",
    "Lý Hiển Minh"
  ],
  "OP.AD.07": [
    "Vũ Tiến Huy",
    "Lê Thanh Vân",
    "Bùi Bảo Châu",
    "Nguyễn Kiên Trung",
    "Lê Huyền Thư",
    "Đỗ Thị Bạch Dương"
  ],
  "TEST": [
    "Ngô Quảng Đức",
    "Lý Quốc Trưởng"
  ]
};


function workbook_(){return SpreadsheetApp.openById(RESULT_SPREADSHEET_ID)}
function json_(value,callback){
 const str=JSON.stringify(value);
 if(callback&&/^sc(?:Ack|Roster)_[A-Za-z0-9_]{1,80}$/.test(callback))
  return ContentService.createTextOutput(callback+'('+str+');').setMimeType(ContentService.MimeType.JAVASCRIPT);
 return ContentService.createTextOutput(str).setMimeType(ContentService.MimeType.JSON);
}
function getSheet_(ss,name,headers){
 let sh=ss.getSheetByName(name);
 if(!sh){sh=ss.insertSheet(name);sh.appendRow(headers)}
 else if(sh.getLastRow()===0)sh.appendRow(headers);
 return sh;
}
function makeId_(prefix){return prefix+'-'+Utilities.getUuid().replace(/-/g,'').slice(0,16).toUpperCase()}
function ensureColumn_(sheet,header){
 const last=sheet.getLastColumn();
 const names=last?sheet.getRange(1,1,1,last).getDisplayValues()[0]:[];
 if(!names.includes(header))sheet.getRange(1,last+1).setValue(header);
}
function studentName_(value){
 const lower=String(value||'').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('vi');
 return lower.split(' ').map(word=>word.split('-').map(part=>part?part.charAt(0).toLocaleUpperCase('vi')+part.slice(1):part).join('-')).join(' ');
}
function norm_(v){return String(v||'').trim().replace(/\s+/g,' ').normalize('NFC').toLocaleLowerCase('vi')}
function classCode_(value){
 const code=String(value||'').trim().replace(/\s+/g,'').toUpperCase();
 return code==='SS25A1.1'?'SS25A01.1':code;
}
function collapseClassRows_(sheet){
 const last=sheet.getLastRow();
 const rows=last>1?sheet.getRange(2,1,last-1,CLASS_HEADER.length).getValues():[];
 const keep=new Map(),remove=[];
 rows.forEach((r,i)=>{
  const code=classCode_(r[1]);if(!code)return;
  const rowNumber=i+2,oldCode=String(r[1]||'').trim();
  const title=String(r[2]||'').trim();
  const status=String(r[3]||'ACTIVE').toUpperCase();
  if(!keep.has(code)){
   keep.set(code,{rowNumber,title:(!title||title.toUpperCase()===oldCode.toUpperCase())?code:title,status});
  }else{
   const current=keep.get(code);
   if(status==='ACTIVE')current.status='ACTIVE';
   remove.push(rowNumber);
  }
 });
 keep.forEach((item,code)=>{
  sheet.getRange(item.rowNumber,2,1,3).setValues([[code,item.title,item.status]]);
 });
 remove.sort((a,b)=>b-a).forEach(row=>sheet.deleteRow(row));
 return new Set(keep.keys());
}
function ensureRosterSheets_(ss){
 const classes=getSheet_(ss,CLASS_TAB,CLASS_HEADER);
 const students=getSheet_(ss,STUDENT_TAB,STUDENT_HEADER);
 const classCodes=collapseClassRows_(classes);
 const now=new Date(),newClasses=[];
 // Normalize old class aliases and merge the two spellings into one class.
 const studentLast=students.getLastRow();
 if(studentLast>1){
  const studentRows=students.getRange(2,1,studentLast-1,STUDENT_HEADER.length).getValues();
  let changed=false;
  studentRows.forEach(r=>{
   const normalized=classCode_(r[2]),capitalized=studentName_(r[1]);
   if(normalized&&String(r[2]||'').trim()!==normalized){r[2]=normalized;changed=true;}
   if(capitalized&&String(r[1]||'')!==capitalized){r[1]=capitalized;changed=true;}
  });
  if(changed)students.getRange(2,1,studentRows.length,STUDENT_HEADER.length).setValues(studentRows);
 }
 LEGACY_CLASSES.forEach(rawCode=>{
  const code=classCode_(rawCode);
  if(!classCodes.has(code)){newClasses.push([makeId_('C'),code,code,'ACTIVE',now]);classCodes.add(code);}
 });
 // Seed teacher-provided students idempotently, using canonical class codes.
 const existingPairs=new Set();
 if(students.getLastRow()>1){
  students.getRange(2,1,students.getLastRow()-1,STUDENT_HEADER.length).getDisplayValues()
   .forEach(r=>existingPairs.add(norm_(r[1])+'|'+classCode_(r[2])));
 }
 const seedRows=[];
 Object.entries(INITIAL_ROSTER).forEach(([rawCode,names])=>{
  const code=classCode_(rawCode);
  if(!classCodes.has(code)){newClasses.push([makeId_('C'),code,code,'ACTIVE',now]);classCodes.add(code);}
  names.forEach(name=>{
   const key=norm_(name)+'|'+code;
   if(!existingPairs.has(key)){seedRows.push([makeId_('S'),studentName_(name),code,'ACTIVE',now]);existingPairs.add(key);}
  });
 });
 // Append new classes once only. Previously this array was written twice.
 if(newClasses.length)classes.getRange(classes.getLastRow()+1,1,newClasses.length,CLASS_HEADER.length).setValues(newClasses);
 if(seedRows.length)students.getRange(students.getLastRow()+1,1,seedRows.length,STUDENT_HEADER.length).setValues(seedRows);
 if(students.getLastRow()<=1){
  const pairs=new Set(),rows=[];
  [RESULT_TABS.PRACTICE,RESULT_TABS.TEST].forEach(tab=>{
   const sh=ss.getSheetByName(tab);if(!sh||sh.getLastRow()<2)return;
   const values=sh.getRange(2,1,sh.getLastRow()-1,Math.min(3,sh.getLastColumn())).getDisplayValues();
   values.forEach(row=>{
    const name=String(row[1]||'').trim().replace(/\s+/g,' '),code=classCode_(row[2]);
    if(!name||!code)return;
    if(!classCodes.has(code)){rows.push(['C-'+Utilities.getUuid().slice(0,12),code,code,'ACTIVE',now]);classCodes.add(code);}
    const key=norm_(name)+'|'+code;if(pairs.has(key))return;pairs.add(key);
    rows.push(['S-'+Utilities.getUuid().replace(/-/g,'').slice(0,16).toUpperCase(),name,code,'ACTIVE',now]);
   });
  });
  const discoveredClasses=rows.filter(r=>String(r[0]).startsWith('C-'));
  const discoveredStudents=rows.filter(r=>String(r[0]).startsWith('S-'));
  if(discoveredClasses.length)classes.getRange(classes.getLastRow()+1,1,discoveredClasses.length,CLASS_HEADER.length).setValues(discoveredClasses);
  if(discoveredStudents.length)students.getRange(students.getLastRow()+1,1,discoveredStudents.length,STUDENT_HEADER.length).setValues(discoveredStudents);
 }
 return {classes,students};
}
function activeRoster_(){
 const ss=workbook_(),tabs=ensureRosterSheets_(ss);
 const classRows=tabs.classes.getLastRow()>1?tabs.classes.getRange(2,1,tabs.classes.getLastRow()-1,CLASS_HEADER.length).getDisplayValues():[];
 const studentRows=tabs.students.getLastRow()>1?tabs.students.getRange(2,1,tabs.students.getLastRow()-1,STUDENT_HEADER.length).getDisplayValues():[];
 const classMap=new Map();
 classRows.forEach(r=>{
  const code=classCode_(r[1]);
  if(!code||String(r[3]).toUpperCase()!=='ACTIVE')return;
  if(!classMap.has(code))classMap.set(code,{code,name:String(r[2]||code).trim()});
 });
 const classes=[...classMap.values()],allowed=new Set(classes.map(c=>c.code));
 const students=studentRows.filter(r=>String(r[3]).toUpperCase()==='ACTIVE'&&r[0]&&r[1]&&allowed.has(classCode_(r[2])))
  .map(r=>({id:String(r[0]),name:String(r[1]).trim(),classCode:classCode_(r[2])}));
 classes.sort((a,b)=>a.code.localeCompare(b.code,'vi'));
 students.sort((a,b)=>a.name.localeCompare(b.name,'vi'));
 return {classes,students};
}
function validateRosterStudent_(p){
 const roster=activeRoster_();
 const name=String(p.name||'').trim().replace(/\s+/g,' '),code=classCode_(p.className),studentId=String(p.studentId||'').trim();
 if(studentId)return roster.students.some(s=>s.id===studentId&&norm_(s.name)===norm_(name)&&s.classCode.toUpperCase()===code);
 return roster.students.filter(s=>norm_(s.name)===norm_(name)&&s.classCode.toUpperCase()===code).length===1;
}
function doPost(e){
 const p=e?.parameter||{},mode=String(p.mode||'').trim().toUpperCase();
 const supplied=String(p.attemptId||'').trim();
 const fallback=[p.mode,p.name,p.className,p.practiceId||p.testId,p.submittedAt||'',p.score,p.total,p.durationSeconds,p.details].join('|');
 const digest=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,fallback,Utilities.Charset.UTF_8);
 const legacyId=supplied||'legacy-'+digest.map(b=>('0'+(b&255).toString(16)).slice(-2)).join('').slice(0,40);
 if(!RESULT_TABS[mode])return json_({ok:false,error:'INVALID_MODE'});
 if(!legacyId||legacyId.length>160)return json_({ok:false,error:'MISSING_ATTEMPT_ID'});
 if(!String(p.name||'').trim()||!String(p.className||'').trim())return json_({ok:false,error:'MISSING_STUDENT'});
 const score=String(p.score??''),total=String(p.total??''),details=String(p.details||'{}').slice(0,48000);
 const ss=workbook_(),lock=LockService.getScriptLock();
 if(!lock.tryLock(20000))return json_({ok:false,error:'BUSY'});
 try{
  ensureRosterSheets_(ss);
  if(!validateRosterStudent_(p))return json_({ok:false,error:'STUDENT_NOT_IN_ACTIVE_ROSTER'});
  const index=getSheet_(ss,INDEX_TAB,['Attempt ID','Sheet','Row','Timestamp']);
  const existing=index.createTextFinder(legacyId).matchEntireCell(true).findNext();
  if(existing&&existing.getColumn()===1)return json_({ok:true,duplicate:true,attemptId:legacyId});
  const now=new Date(),name=studentName_(p.name),cls=classCode_(p.className);
  const safeNumber=value=>value!==''&&Number.isFinite(Number(value))?Number(value):'';
  let sheet,row;
  if(mode==='PRACTICE'){
   sheet=getSheet_(ss,RESULT_TABS.PRACTICE,PRACTICE_HEADER);ensureColumn_(sheet,'Student ID');
   const percent=p.percent!==undefined&&p.percent!==''?safeNumber(p.percent):(Number(total)>0&&score!==''?Math.round(Number(score)/Number(total)*100):'');
   row=[now,name,cls,String(p.skill||''),String(p.practiceType||p.activity||''),String(p.practiceId||''),safeNumber(score),safeNumber(total),percent===''?'':String(percent)+'%',safeNumber(String(p.durationSeconds||'')),details,String(p.studentId||'')];
  }else{
   sheet=getSheet_(ss,RESULT_TABS.TEST,TEST_HEADER);ensureColumn_(sheet,'Student ID');
   const percent=Number(total)>0&&score!==''?Math.round(Number(score)/Number(total)*100):'';
   row=[now,name,cls,safeNumber(score),safeNumber(total),percent===''?'':String(percent)+'%',safeNumber(String(p.durationSeconds||'')),details,'Hợp lệ',String(p.studentId||'')];
  }
  sheet.appendRow(row);const rowNo=sheet.getLastRow();index.appendRow([legacyId,sheet.getName(),rowNo,now]);SpreadsheetApp.flush();
  return json_({ok:true,attemptId:legacyId,sheet:sheet.getName(),row:rowNo});
 }catch(err){console.error(err);return json_({ok:false,error:'SERVER_WRITE_FAILED'})}
 finally{lock.releaseLock()}
}
function doGet(e){
 const p=e?.parameter||{};
 if(p.action==='roster'){
  try{return json_({ok:true,schema:'sc-student-roster-v1',...activeRoster_()},p.callback)}
  catch(error){console.error(error);return json_({ok:false,error:'ROSTER_UNAVAILABLE'},p.callback)}
 }
 if(p.action==='health'){
  try{const book=workbook_();return json_({ok:true,service:'Smartcom IELTS result receiver',version:RESULT_RECEIVER_VERSION,ready:!!book.getSheetByName('PRACTICE_RESULTS')})}
  catch(error){console.error(error);return json_({ok:false,error:'SHEET_UNAVAILABLE'},p.callback)}
 }
 if(p.action!=='status')return json_({ok:true,service:'Smartcom IELTS result receiver',version:RESULT_RECEIVER_VERSION},p.callback);
 const id=String(p.attemptId||'').trim();if(!id)return json_({ok:false,error:'MISSING_ATTEMPT_ID'},p.callback);
 const index=workbook_().getSheetByName(INDEX_TAB);if(!index)return json_({ok:true,recorded:false,attemptId:id},p.callback);
 const cell=index.createTextFinder(id).matchEntireCell(true).findNext();
 return json_({ok:true,recorded:!!(cell&&cell.getColumn()===1),attemptId:id},p.callback);
}
function setupRosterSheets(){const ss=workbook_();ensureRosterSheets_(ss);return 'Đã khởi tạo CLASSES và STUDENTS.'}
