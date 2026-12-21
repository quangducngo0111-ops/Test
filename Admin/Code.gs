/**
 * Private teacher workspace API. Deploy as "User accessing the web app".
 * Set SC_ADMIN_EMAILS in Script Properties; every mutation checks this allowlist.
 */
const ADMIN_BOOK_ID='1pBSYFuiN6NfvRce1nMTUQa2INLyTrqrx4r7XWs_rVAA';
const ADMIN_TABS=['PRACTICE_RESULTS','TEST_RESULTS','Writing Full','Writing Task 1'];
const ADMIN_CLASS_TAB='CLASSES',ADMIN_STUDENT_TAB='STUDENTS';
const ADMIN_CLASS_HEADER=['Class ID','Mã lớp','Tên lớp','Trạng thái','Cập nhật lúc'];
const ADMIN_STUDENT_HEADER=['Student ID','Họ tên','Mã lớp','Trạng thái','Cập nhật lúc'];
const ADMIN_DEFAULT_CLASSES=['XD25A02.1','XD25A02.2','XD26A03.1','SS26.1','SS25A01.1','SS25IE2','OP.AD.07','OP.ESS.11','TEST'];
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

function assertTeacher_(){
 const email=String(Session.getActiveUser().getEmail()||'').trim().toLowerCase();
 const allowed=String(PropertiesService.getScriptProperties().getProperty('SC_ADMIN_EMAILS')||'').split(/[,;\n]/).map(v=>v.trim().toLowerCase()).filter(Boolean);
 if(!email||!allowed.includes(email))throw new Error('Tài khoản chưa được cấp quyền quản trị.');
 return email;
}
function adminBook_(){return SpreadsheetApp.openById(ADMIN_BOOK_ID)}
function adminSheet_(book,name,headers){let sh=book.getSheetByName(name);if(!sh){sh=book.insertSheet(name);sh.appendRow(headers)}else if(!sh.getLastRow())sh.appendRow(headers);return sh}
function adminId_(prefix){return prefix+'-'+Utilities.getUuid().replace(/-/g,'').slice(0,16).toUpperCase()}
function adminStudentName_(value){
 const lower=String(value||'').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('vi');
 return lower.split(' ').map(word=>word.split('-').map(part=>part?part.charAt(0).toLocaleUpperCase('vi')+part.slice(1):part).join('-')).join(' ');
}
function adminNorm_(v){return String(v||'').trim().replace(/\s+/g,' ').normalize('NFC').toLocaleLowerCase('vi')}
function adminClassCode_(value){
 const code=String(value||'').trim().replace(/\s+/g,'').toUpperCase();
 return code==='SS25A1.1'?'SS25A01.1':code;
}
function collapseAdminClassRows_(sheet){
 const last=sheet.getLastRow();
 const rows=last>1?sheet.getRange(2,1,last-1,ADMIN_CLASS_HEADER.length).getValues():[];
 const keep=new Map(),remove=[];
 rows.forEach((r,i)=>{
  const code=adminClassCode_(r[1]);if(!code)return;
  const rowNumber=i+2,oldCode=String(r[1]||'').trim();
  const title=String(r[2]||'').trim(),status=String(r[3]||'ACTIVE').toUpperCase();
  if(!keep.has(code)){
   keep.set(code,{rowNumber,title:(!title||title.toUpperCase()===oldCode.toUpperCase())?code:title,status});
  }else{
   const current=keep.get(code);if(status==='ACTIVE')current.status='ACTIVE';remove.push(rowNumber);
  }
 });
 keep.forEach((item,code)=>sheet.getRange(item.rowNumber,2,1,3).setValues([[code,item.title,item.status]]));
 remove.sort((a,b)=>b-a).forEach(row=>sheet.deleteRow(row));
 return new Set(keep.keys());
}
function ensureAdminRoster_(){
 const book=adminBook_(),classes=adminSheet_(book,ADMIN_CLASS_TAB,ADMIN_CLASS_HEADER),students=adminSheet_(book,ADMIN_STUDENT_TAB,ADMIN_STUDENT_HEADER);
 const codes=collapseAdminClassRows_(classes),now=new Date(),newClasses=[];
 const studentLast=students.getLastRow();
 if(studentLast>1){
  const rows=students.getRange(2,1,studentLast-1,ADMIN_STUDENT_HEADER.length).getValues();let changed=false;
  rows.forEach(r=>{
   const normalized=adminClassCode_(r[2]),capitalized=adminStudentName_(r[1]);
   if(normalized&&String(r[2]||'').trim()!==normalized){r[2]=normalized;changed=true;}
   if(capitalized&&String(r[1]||'')!==capitalized){r[1]=capitalized;changed=true;}
  });
  if(changed)students.getRange(2,1,rows.length,ADMIN_STUDENT_HEADER.length).setValues(rows);
 }
 ADMIN_DEFAULT_CLASSES.forEach(rawCode=>{
  const code=adminClassCode_(rawCode);
  if(!codes.has(code)){newClasses.push([adminId_('C'),code,code,'ACTIVE',now]);codes.add(code);}
 });
 const existingPairs=new Set();
 if(students.getLastRow()>1)students.getRange(2,1,students.getLastRow()-1,ADMIN_STUDENT_HEADER.length).getDisplayValues()
  .forEach(r=>existingPairs.add(adminNorm_(r[1])+'|'+adminClassCode_(r[2])));
 const seedRows=[];
 Object.entries(INITIAL_ROSTER).forEach(([rawCode,names])=>{
  const code=adminClassCode_(rawCode);
  if(!codes.has(code)){newClasses.push([adminId_('C'),code,code,'ACTIVE',now]);codes.add(code);}
  names.forEach(name=>{const key=adminNorm_(name)+'|'+code;if(!existingPairs.has(key)){seedRows.push([adminId_('S'),adminStudentName_(name),code,'ACTIVE',now]);existingPairs.add(key);}});
 });
 // Write this batch once; the previous implementation appended it twice.
 if(newClasses.length)classes.getRange(classes.getLastRow()+1,1,newClasses.length,ADMIN_CLASS_HEADER.length).setValues(newClasses);
 if(seedRows.length)students.getRange(students.getLastRow()+1,1,seedRows.length,ADMIN_STUDENT_HEADER.length).setValues(seedRows);
 if(students.getLastRow()<=1){
  const pairs=new Set(),newStudents=[],discovered=[];
  ['PRACTICE_RESULTS','TEST_RESULTS'].forEach(tab=>{
   const sh=book.getSheetByName(tab);if(!sh||sh.getLastRow()<2)return;
   sh.getRange(2,1,sh.getLastRow()-1,Math.min(3,sh.getLastColumn())).getDisplayValues().forEach(row=>{
    const name=String(row[1]||'').trim().replace(/\s+/g,' '),code=adminClassCode_(row[2]);
    if(!name||!code)return;
    if(!codes.has(code)){discovered.push([adminId_('C'),code,code,'ACTIVE',now]);codes.add(code);}
    const key=adminNorm_(name)+'|'+code;if(pairs.has(key))return;pairs.add(key);
    newStudents.push([adminId_('S'),name,code,'ACTIVE',now]);
   });
  });
  if(discovered.length)classes.getRange(classes.getLastRow()+1,1,discovered.length,ADMIN_CLASS_HEADER.length).setValues(discovered);
  if(newStudents.length)students.getRange(students.getLastRow()+1,1,newStudents.length,ADMIN_STUDENT_HEADER.length).setValues(newStudents);
 }
 return {book,classes,students};
}
function adminListRoster(){
 assertTeacher_();const t=ensureAdminRoster_();
 const classRows=t.classes.getLastRow()>1?t.classes.getRange(2,1,t.classes.getLastRow()-1,ADMIN_CLASS_HEADER.length).getDisplayValues():[];
 const studentRows=t.students.getLastRow()>1?t.students.getRange(2,1,t.students.getLastRow()-1,ADMIN_STUDENT_HEADER.length).getDisplayValues():[];
 const classMap=new Map();
 classRows.filter(r=>r[1]).forEach(r=>{
  const code=adminClassCode_(r[1]);if(!classMap.has(code))classMap.set(code,{id:r[0],code,name:r[2]||code,status:String(r[3]||'ACTIVE').toUpperCase()});
 });
 return {
  classes:[...classMap.values()],
  students:studentRows.filter(r=>r[0]&&r[1]).map(r=>({id:r[0],name:r[1],classCode:adminClassCode_(r[2]),status:String(r[3]||'ACTIVE').toUpperCase()}))
 };
}
function adminSaveClass(code,name){
 assertTeacher_();code=adminClassCode_(code);name=String(name||'').trim()||code;
 if(!/^[A-Z0-9][A-Z0-9._-]{1,31}$/.test(code))throw new Error('Mã lớp chỉ gồm chữ in hoa, số và . _ - (2–32 ký tự).');
 const t=ensureAdminRoster_(),sh=t.classes,last=sh.getLastRow(),values=last>1?sh.getRange(2,1,last-1,ADMIN_CLASS_HEADER.length).getValues():[];
 const index=values.findIndex(r=>String(r[1]).trim().toUpperCase()===code),now=new Date();
 if(index>=0){const row=index+2,currentStatus=String(values[index][3]||'ACTIVE').toUpperCase();sh.getRange(row,3,1,3).setValues([[name,currentStatus,now]])}
 else sh.appendRow([adminId_('C'),code,name,'ACTIVE',now]);
 return adminListRoster();
}
function adminSetClassStatus(code,status){
 assertTeacher_();code=adminClassCode_(code);status=String(status||'').toUpperCase();
 if(!['ACTIVE','INACTIVE'].includes(status))throw new Error('Trạng thái không hợp lệ.');
 const t=ensureAdminRoster_(),sh=t.classes;
 if(sh.getLastRow()>1){const rows=sh.getRange(2,1,sh.getLastRow()-1,ADMIN_CLASS_HEADER.length).getValues();const i=rows.findIndex(r=>String(r[1]).trim().toUpperCase()===code);if(i<0)throw new Error('Không tìm thấy lớp.');sh.getRange(i+2,4,1,2).setValues([[status,new Date()]])}
 return adminListRoster();
}
function adminSaveStudent(studentId,name,classCode){
 assertTeacher_();studentId=String(studentId||'').trim();name=adminStudentName_(name);classCode=adminClassCode_(classCode);
 if(!name||name.length>120)throw new Error('Vui lòng nhập họ tên (tối đa 120 ký tự).');
 const t=ensureAdminRoster_(),activeClasses=t.classes.getLastRow()>1?t.classes.getRange(2,1,t.classes.getLastRow()-1,ADMIN_CLASS_HEADER.length).getDisplayValues():[];
 if(!activeClasses.some(r=>String(r[1]).trim().toUpperCase()===classCode&&String(r[3]).toUpperCase()==='ACTIVE'))throw new Error('Hãy chọn một lớp đang hoạt động.');
 const sh=t.students,last=sh.getLastRow(),values=last>1?sh.getRange(2,1,last-1,ADMIN_STUDENT_HEADER.length).getValues():[];
 if(!studentId){
  const duplicate=values.find(r=>adminNorm_(r[1])===adminNorm_(name)&&String(r[2]).trim().toUpperCase()===classCode&&String(r[3]).toUpperCase()==='ACTIVE');
  if(duplicate)throw new Error('Học sinh này đã có trong lớp.');
  sh.appendRow([adminId_('S'),name,classCode,'ACTIVE',new Date()]);
 }else{
  const i=values.findIndex(r=>String(r[0])===studentId);if(i<0)throw new Error('Không tìm thấy học sinh cần cập nhật.');
  const dupe=values.findIndex((r,j)=>j!==i&&adminNorm_(r[1])===adminNorm_(name)&&String(r[2]).trim().toUpperCase()===classCode&&String(r[3]).toUpperCase()==='ACTIVE');
  if(dupe>=0)throw new Error('Một học sinh cùng tên đã tồn tại trong lớp.');
  sh.getRange(i+2,2,1,4).setValues([[name,classCode,String(values[i][3]||'ACTIVE').toUpperCase(),new Date()]]);
 }
 return adminListRoster();
}
function adminSetStudentStatus(studentId,status){
 assertTeacher_();status=String(status||'').toUpperCase();if(!['ACTIVE','INACTIVE'].includes(status))throw new Error('Trạng thái không hợp lệ.');
 const t=ensureAdminRoster_(),sh=t.students;if(sh.getLastRow()>1){const rows=sh.getRange(2,1,sh.getLastRow()-1,ADMIN_STUDENT_HEADER.length).getValues();const i=rows.findIndex(r=>String(r[0])===String(studentId));if(i<0)throw new Error('Không tìm thấy học sinh.');sh.getRange(i+2,4,1,2).setValues([[status,new Date()]])}
 return adminListRoster();
}
function doGet(){
 try{assertTeacher_();return HtmlService.createHtmlOutputFromFile('Index').setTitle('Smartcom · Quản trị học tập')}
 catch(e){return HtmlService.createHtmlOutput('<h2>Không có quyền truy cập</h2><p>Đăng nhập tài khoản giáo viên đã được cấp quyền.</p>')}
}
function adminEnsureIdHeader_(sheet){
 const last=sheet.getLastColumn(),headers=last?sheet.getRange(1,1,1,last).getDisplayValues()[0]:[];
 if(!headers.includes('Student ID'))sheet.getRange(1,last+1).setValue('Student ID');
}
function getAdminResults(){
 assertTeacher_();const roster=ensureAdminRoster_(),book=roster.book;
 const idByPair=new Map();
 if(roster.students.getLastRow()>1){
  roster.students.getRange(2,1,roster.students.getLastRow()-1,ADMIN_STUDENT_HEADER.length).getDisplayValues().forEach(r=>{
   if(r[0]&&r[1]&&r[2])idByPair.set(adminNorm_(r[1])+'|'+String(r[2]).trim().toUpperCase(),r[0]);
  });
 }
 const sheets=ADMIN_TABS.map(name=>{
  const sh=book.getSheetByName(name);if(!sh)throw new Error('Thiếu tab: '+name);
  if(name==='PRACTICE_RESULTS'||name==='TEST_RESULTS')adminEnsureIdHeader_(sh);
  const n=sh.getLastRow(),cols=sh.getLastColumn();if(!n||!cols)return {name,rows:[]};
  const rows=sh.getRange(1,1,n,cols).getDisplayValues(),headers=rows[0];
  const keep=new Set(['Student ID','Attempt ID','Timestamp','Họ tên','Lớp','Skill','Dạng bài','Practice ID','Điểm','Tổng','% Đúng','Thời gian','Chi tiết','Nhóm bài','Kiểm tra điểm','Exam Type','Test ID','Test Title','Thời gian (s)','Status','Displayed Band']);
  const indices=headers.map((h,i)=>keep.has(h)?i:-1).filter(i=>i>=0),nameIndex=headers.indexOf('Họ tên'),classIndex=headers.indexOf('Lớp');
  const idIndex=headers.indexOf('Student ID');
  return {name,rows:rows.map((row,i)=>indices.map(j=>{
   if(i===0||headers[j]!=='Chi tiết'){
    if(i>0&&headers[j]==='Student ID'&&!row[j]&&nameIndex>=0&&classIndex>=0)
     return idByPair.get(adminNorm_(row[nameIndex])+'|'+String(row[classIndex]).trim().toUpperCase())||'';
    return row[j];
   }
   try{const d=JSON.parse(row[j]||'{}'),answers=JSON.stringify(d.answers??d.userAnswers??d.responses??d),digest=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,answers,Utilities.Charset.UTF_8).map(b=>('0'+(b&255).toString(16)).slice(-2)).join('');
    return JSON.stringify({title:d.title,activity:d.activity,testTitle:d.testTitle,testId:d.testId,skill:d.skill,band:d.band,overallBand:d.overallBand,attemptId:d.attemptId,studentId:d.studentId|| (idIndex>=0?row[idIndex]:'') ,answers:answers==='{}'?undefined:digest});
   }catch(e){return ''}
  }))};
 });
 return {sheets,updatedAt:new Date().toISOString()};
}
