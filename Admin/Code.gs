/**
 * Standalone teacher dashboard. Create a SEPARATE Apps Script project.
 * Deploy as user accessing the web app. Never publish as "execute as me".
 * Script property SC_ADMIN_EMAILS contains the comma-separated teacher emails.
 * No data is returned to unauthenticated visitors or written to the spreadsheet.
 */
const ADMIN_BOOK_ID='1pBSYFuiN6FNVrce1nMTUQa2INLyTrqrx4r7XWs_rVAA';
const ADMIN_TABS=['PRACTICE_RESULTS','TEST_RESULTS','Writing Full','Writing Task 1'];
function assertTeacher_(){
 const email=String(Session.getActiveUser().getEmail()||'').trim().toLowerCase();
 const allowed=String(PropertiesService.getScriptProperties().getProperty('SC_ADMIN_EMAILS')||'').split(/[,;\n]/).map(v=>v.trim().toLowerCase()).filter(Boolean);
 if(!email||!allowed.includes(email))throw new Error('Tài khoản chưa được cấp quyền quản trị.');
 // Execute as accessing user: the account must also have access to the original Sheet.
 return email;
}
function doGet(){
 try{assertTeacher_();return HtmlService.createHtmlOutputFromFile('Index').setTitle('Smartcom · Quản trị học tập')}
 catch(e){return HtmlService.createHtmlOutput('<h2>Không có quyền truy cập</h2><p>Đăng nhập tài khoản giáo viên đã được cấp quyền.</p>')}
}
function getAdminResults(){
 assertTeacher_();
 const book=SpreadsheetApp.openById(ADMIN_BOOK_ID);
 const sheets=ADMIN_TABS.map(name=>{
  const sh=book.getSheetByName(name);if(!sh)throw new Error('Thiếu tab: '+name);
  const n=sh.getLastRow(),cols=sh.getLastColumn();if(!n||!cols)return {name,rows:[]};
  const rows=sh.getRange(1,1,n,cols).getDisplayValues();
  // Only send fields needed for the dashboard. Do not transfer essays or prompts.
  const headers=rows[0],keep=new Set(['Attempt ID','Timestamp','Họ tên','Lớp','Skill','Dạng bài','Practice ID','Điểm','Tổng','% Đúng','Thời gian','Chi tiết','Nhóm bài','Kiểm tra điểm','Exam Type','Test ID','Test Title','Thời gian (s)','Status','Displayed Band']);
  const indices=headers.map((h,i)=>keep.has(h)?i:-1).filter(i=>i>=0);
  return {name,rows:rows.map((r,i)=>indices.map(j=>{
   if(i===0||headers[j]!=='Chi tiết')return r[j];
   // Keep limited metadata and a stable fingerprint for suspected duplicate detection.
   try{const d=JSON.parse(r[j]||'{}'),text=JSON.stringify(d.answers??d.userAnswers??d.responses??d),digest=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,text,Utilities.Charset.UTF_8).map(b=>('0'+(b&255).toString(16)).slice(-2)).join('');
    return JSON.stringify({title:d.title,activity:d.activity,testTitle:d.testTitle,testId:d.testId,skill:d.skill,band:d.band,overallBand:d.overallBand,attemptId:d.attemptId,answers:text==='{}'?undefined:digest});
   }catch(e){return ''}
  }))};
 });
 return {sheets,updatedAt:new Date().toISOString()};
}
