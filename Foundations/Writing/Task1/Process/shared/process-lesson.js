(function(){
'use strict';
// Reuse Smartcom's detailed proofreader only when the learner requests a check.
document.body.dataset.scProofAfterBodyOnly='1';
const PAGE=document.body.dataset;
const kind=PAGE.processKind, mode=PAGE.processMode;
const entries=window.SC_FOUNDATION_PROCESS_DATA||{};
const subject=entries[kind], tasks=subject&&(mode==='guided'?subject.guided:subject.construction);
if(!tasks){document.getElementById('work-root').textContent='Không tìm thấy học liệu của dạng bài này.';return;}
const CLASSES=['XD25A02.1','XD25A02.2','XD26A03.1','SS26.1','SS25A01.1','SS25IE2','OP.AD.07','OP.ESS.11','TEST'];
const KEY_STUDENT='IELTS_PRACTICE_STUDENT';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const root=document.getElementById('work-root'), login=document.getElementById('student-login');
let student=null,store={},active=0;
try{const v=JSON.parse(localStorage.getItem(KEY_STUDENT)||'null');if(v&&String(v.name||'').trim()&&CLASSES.includes(v.className))student={name:String(v.name).trim(),className:v.className};}catch(e){}
function storeKey(){const version=['linear','cyclical','life'].includes(kind)?'V2':'V1';return 'SC_FOUNDATIONS_WRITING_PROCESS_'+version+'__'+kind+'__'+mode+'__'+encodeURIComponent(student.name.trim().toLowerCase()+'|'+student.className);}
function persist(){try{localStorage.setItem(storeKey(),JSON.stringify(store));}catch(e){}}
function load(){try{store=JSON.parse(localStorage.getItem(storeKey())||'{}')||{};}catch(e){store={};}}
function completed(){return tasks.filter((t,i)=>Boolean(String(store[i]?.answer||'').trim())).length;}
function reviewed(){return tasks.filter((t,i)=>Boolean(store[i]?.reviewed)).length;}
function initIdentity(){
 login.innerHTML='<h2>Thông tin học viên</h2><p class="note">Điền tên và chọn lớp theo danh sách để lưu riêng bản dịch và tiến độ trên thiết bị này.</p><form id="identity-form"><label for="student-name">Họ tên học viên</label><input id="student-name" maxlength="110" required autocomplete="name" placeholder="Nhập họ và tên"><label for="student-class">Lớp</label><select id="student-class" required><option value="">Chọn lớp</option>'+CLASSES.map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join('')+'</select><button class="btn" type="submit">Bắt đầu học</button><small>Học viên có thể đổi thông tin trong Trang chủ. Bản làm ở đây không làm thay đổi các bài Practice.</small></form>';
 login.classList.remove('hidden');root.classList.add('hidden');
 document.getElementById('identity-form').addEventListener('submit',e=>{
   e.preventDefault();const name=document.getElementById('student-name').value.trim().replace(/\s+/g,' '),className=document.getElementById('student-class').value;
   if(!name||!CLASSES.includes(className))return;
   student={name,className};
   try{localStorage.setItem(KEY_STUDENT,JSON.stringify(student));}catch(e){}
   login.classList.add('hidden');root.classList.remove('hidden');run();
 });
}
function htmlPage(){
 const m=mode==='guided',title=m?'Luyện dịch Việt → Anh':'Luyện viết câu từ các bước';
 return '<section class="hero"><span class="ey">'+esc(subject.category||'WRITING TASK 1 · PROCESS')+' · KIẾN THỨC BỔ TRỢ</span><h1>'+esc(subject.title)+' · '+title+'</h1><p>'+esc(m?'Học cấu trúc, đọc ví dụ và dịch từng câu tiếng Việt sang tiếng Anh.':'Nhận các bước/công đoạn và cấu trúc gợi ý, sau đó tự kết hợp thành câu mô tả Process hoàn chỉnh.')+'</p><div class="tags"><span class="tag">'+tasks.length+' câu</span><span class="tag">'+esc(subject.vi)+'</span><span class="tag">Lưu nháp trên thiết bị</span><span class="tag" id="student-chip">'+esc(student.name)+' · '+esc(student.className)+'</span></div></section><div class="workarea"><aside class="sidebar"><div class="sidehead">DANH SÁCH CÂU · <span id="total-progress">0/'+tasks.length+'</span></div><nav id="question-nav" class="lesson-nav"></nav></aside><section class="workspace"><div class="workhead"><div><div class="ey">'+(m?'BÀI 01 · GUIDED TRANSLATION':'BÀI 02 · SENTENCE CONSTRUCTION')+'</div><h2 id="question-title"></h2></div><span id="review-progress" class="counter"></span></div><div id="question-body"></div><label for="student-answer">'+(m?'Bản dịch tiếng Anh':'Câu tiếng Anh hoàn chỉnh')+'</label><textarea id="student-answer" spellcheck="true" placeholder="'+(m?'Viết câu dịch tiếng Anh tại đây...':'Dựa vào các bước, tự viết thành một hoặc hai câu hoàn chỉnh...')+'"></textarea><div class="actions"><button class="btn" type="button" id="check-answer">Chấm & chữa câu viết</button><button class="btn secondary" type="button" id="show-hint">Gợi ý cách viết</button><button class="btn ghost" type="button" id="clear-answer">Làm lại câu này</button></div><div id="hint-panel" class="scaffold hidden"></div><div id="feedback" class="feedback hidden"></div><div id="language-feedback" class="sc-proof-result" hidden></div><div class="actions" style="margin-top:25px"><button class="btn secondary" type="button" id="prev">← Câu trước</button><span class="spacer"></span><button class="btn secondary" type="button" id="next">Câu tiếp →</button></div></section></div><p class="note" style="margin-top:16px">Hệ thống đối chiếu cấu trúc, các ý chính và dùng bộ kiểm tra chính tả – ngữ pháp đang dùng cho Writing. Phản hồi tự động không thay thế nhận xét của giáo viên hoặc điểm IELTS. Khi bấm chấm, câu tiếng Anh có thể được gửi tới LanguageTool để kiểm tra ngôn ngữ.</p>';
}
function formatQuestion(i){
 const t=tasks[i],n=i+1;
 const sourceCategory={linear:'LinearProcess',cyclical:'CyclicalProcess',life:'LifeCycle'}[kind];
 let h=(sourceCategory&&t.sourceTaskId?'<div class="source-pill">Bối cảnh: <strong>'+esc(t.sourceTitle||'Process')+'</strong> · <a href="../../../../../../Practice/WritingTask1/Process/'+sourceCategory+'/'+esc(t.sourceTaskId)+'/" target="_blank" rel="noopener noreferrer">Xem đề gốc trong Practice</a></div>':'')+'<div class="formulabox">'+esc(t.structure)+'</div>';
 if(mode==='guided'){
  h+='<div class="stage"><div class="stage-title">Giải thích cấu trúc</div><p>'+esc(t.explanation)+'</p></div><div class="stage"><div class="stage-title">Ví dụ tiếng Anh</div><div class="example">'+esc(t.example)+'</div></div><div class="stage"><div class="stage-title">Câu cần dịch Việt → Anh</div><p class="prompt">'+esc(t.prompt)+'</p></div>';
 }else{
  h+='<div class="stage"><div class="stage-title">Các bước cần chuyển thành câu</div><ol class="steps">'+t.steps.map((s,j)=>'<li><span class="stepnum">'+(j+1)+'</span><span>'+esc(s)+'</span></li>').join('')+'</ol></div><div class="stage"><div class="stage-title">Yêu cầu</div><p class="prompt">Kết hợp các bước thành câu tiếng Anh, sử dụng cấu trúc gợi ý ở trên. Không thêm hoặc bỏ công đoạn.</p></div>';
 }
 return h;
}
function hintFor(t){
 if(mode==='guided')return '<strong>Gợi ý 4 bước</strong><ol><li>Xác định chủ thể và hành động chính trong câu tiếng Việt.</li><li>Tìm động từ tiếng Anh và chọn chủ động/bị động phù hợp.</li><li>Áp dụng đúng cấu trúc: <strong>'+esc(t.structure)+'</strong>.</li><li>Soát thứ tự công đoạn, nghĩa, giới từ và dấu câu.</li></ol>';
 return '<strong>Gợi ý 4 bước dựng câu</strong><ol><li>Xác định chủ thể của từng bước (S).</li><li>Chọn động từ và dạng V3 hoặc V(s/es) theo quy trình.</li><li>Nối các bước bằng cấu trúc <strong>'+esc(t.structure)+'</strong>.</li><li>Đọc lại để kiểm tra thứ tự, chủ–vị và ý nghĩa.</li></ol>';
}
function renderNav(){
 const node=document.getElementById('question-nav');
 node.innerHTML=tasks.map((t,i)=>'<button class="'+(i===active?'active ':'')+(store[i]?.reviewed?'done':'')+'" type="button" data-q="'+i+'">Câu '+String(i+1).padStart(2,'0')+'</button>').join('');
 node.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{active=Number(b.dataset.q);renderQuestion();}));
 document.getElementById('total-progress').textContent=completed()+'/'+tasks.length+' đã viết';
 document.getElementById('review-progress').textContent=reviewed()+'/'+tasks.length+' đã đối chiếu';
}

function checkGrammarCue(t, answer){
 const structure=String(t.structure||'').toLowerCase();
 const rules=[
  ['after this stage',/after this stage/i],['before being',/before being/i],
  ['having been',/having been/i],['after which',/after which/i],
  ['whose',/\bwhose\b/i],['where',/\bwhere\b/i],
  ['following',/\bfollowing\b/i],['subsequently',/\bsubsequently\b/i],
  ['once',/\bonce\b/i],['gradually',/\bgradually\b/i],
  ['eventually',/\beventually\b/i],['the cycle repeats',/cycle repeats/i],
  ['the cycle begins again',/cycle begins again/i],['hatch',/\bhatch\w*/i],
  ['begins its life',/\bbegins?\b/i],['begins when',/\bbegins?\b[^.!?]*\bwhen\b/i],['after +',/\bafter\b/i],
  ['as +',/\bas\b/i],['then',/\bthen\b/i],['before',/\bbefore\b/i]
 ];
 const found=rules.find(([cue])=>structure.includes(cue));
 return found?{label:found[0],ok:found[1].test(answer)}:null;
}
function renderFeedback(){
 const box=document.getElementById('feedback'),current=store[active]||{};
 if(!current.reviewed){box.classList.add('hidden');box.innerHTML='';return;}
 const t=tasks[active],answer=String(current.answer||'').trim(),norm=answer.toLowerCase().replace(/[–—]/g,'-').replace(/\s+/g,' ');
 const groups=(Array.isArray(t.concepts)?t.concepts:[]).map(group=>({
  label:group[0],matched:group.some(c=>norm.includes(String(c).toLowerCase()))
 }));
 const present=groups.filter(g=>g.matched),missing=groups.filter(g=>!g.matched);
 const cue=checkGrammarCue(t,answer);
 const mechanics=[];
 if(answer&&!/^[A-Z]/.test(answer))mechanics.push('Kiểm tra chữ viết hoa ở đầu câu.');
 if(answer&&!/[.!?]$/.test(answer))mechanics.push('Kiểm tra dấu kết câu.');
 const matched='<p><strong>'+present.length+'/'+groups.length+'</strong> nhóm ý được hệ thống nhận diện trong câu viết (không phải điểm số).</p>';
 const details=missing.length?'<p><strong>Các ý nên đối chiếu:</strong> '+missing.map(x=>'<code>'+esc(x.label)+'</code>').join(' · ')+'</p>':'<p>Đã nhận diện đủ các nhóm ý chính theo đáp án tham khảo.</p>';
 const grammatical=cue?('<p>'+(cue.ok?'<span class="success-text">✓ Đã thấy dấu hiệu của cấu trúc trọng tâm: </span>':'<span class="review-text">△ Chưa nhận diện rõ cấu trúc trọng tâm: </span>')+'<strong>'+esc(t.structure)+'</strong></p>'):'<p>Hãy so sánh cách liên kết các bước với cấu trúc trọng tâm của bài.</p>';
 const mechan=mechanics.length?'<ul>'+mechanics.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'';
 box.innerHTML='<h3>1. Nội dung & cấu trúc câu</h3>'+matched+details+grammatical+mechan
  +'<div class="model"><strong>Câu tham khảo:</strong><p>'+esc(t.answer)+'</p></div>'
  +'<p class="note">Kiểm tra ý bằng từ khóa có thể bỏ sót cách diễn đạt đồng nghĩa; không kết luận sai chỉ vì khác câu mẫu. Nếu ý đã đúng nhưng chưa được nhận diện, giáo viên có thể xác nhận.</p>'
  +'<h3 style="margin-top:19px">2. Chấm và chữa ngôn ngữ</h3><p class="note">Các lỗi chính tả, hòa hợp chủ–vị, từ loại, mạo từ, giới từ và cách diễn đạt được kiểm tra bằng bộ quy tắc Writing và dịch vụ LanguageTool khi kết nối được. Có thể áp dụng sửa trực tiếp từng lỗi.</p>';
 box.classList.remove('hidden');
}
function renderQuestion(){
 const i=active,t=tasks[i];
 document.getElementById('question-title').textContent='Câu '+String(i+1).padStart(2,'0')+' / '+tasks.length;
 document.getElementById('question-body').innerHTML=formatQuestion(i);
 const input=document.getElementById('student-answer');input.value=store[i]?.answer||'';
 input.oninput=(event)=>{store[i]={answer:input.value,reviewed:false};persist();renderNav();renderFeedback();const lang=document.getElementById('language-feedback');if(event&&!event.isTrusted){lang.hidden=false;lang.textContent='Đã áp dụng gợi ý sửa. Bấm “Chấm & chữa câu viết” để kiểm tra lại.';}else{lang.hidden=true;lang.innerHTML='';}};
 document.getElementById('hint-panel').classList.add('hidden');document.getElementById('hint-panel').innerHTML=hintFor(t);
 document.getElementById('prev').disabled=i===0;
 document.getElementById('next').disabled=i===tasks.length-1;
 renderNav();renderFeedback();const lang=document.getElementById('language-feedback');lang.hidden=true;lang.innerHTML='';
}
function run(){
 load();
 root.innerHTML=htmlPage();
 document.getElementById('prev').onclick=()=>{if(active>0){active--;renderQuestion();window.scrollTo({top:0,behavior:'smooth'});}};
 document.getElementById('next').onclick=()=>{if(active<tasks.length-1){active++;renderQuestion();window.scrollTo({top:0,behavior:'smooth'});}};
 document.getElementById('clear-answer').onclick=()=>{if(!confirm('Làm lại câu này và xoá bản nháp của câu?'))return;delete store[active];persist();renderQuestion();document.getElementById('student-answer').focus();};
 document.getElementById('show-hint').onclick=()=>document.getElementById('hint-panel').classList.toggle('hidden');
 document.getElementById('check-answer').onclick=async()=>{
  const input=document.getElementById('student-answer'),val=input.value.trim(),button=document.getElementById('check-answer');
  if(!val){const b=document.getElementById('feedback');b.innerHTML='<p>Hãy viết câu tiếng Anh trước khi chấm.</p>';b.classList.remove('hidden');input.focus();return;}
  const question=active;
  store[question]={answer:input.value,reviewed:true};persist();renderNav();renderFeedback();
  const language=document.getElementById('language-feedback');
  language.hidden=false;language.innerHTML='<p>Đang chuẩn bị kiểm tra chính tả và ngữ pháp…</p>';
  if(window.SmartcomWritingProofreaderAPI?.check){
   await window.SmartcomWritingProofreaderAPI.check(input,button,language);
  }else{
   language.innerHTML='<p>Chưa tải được bộ kiểm tra ngôn ngữ. Nội dung, cấu trúc và câu tham khảo đã được đối chiếu phía trên. Hãy tải lại trang để thử kiểm tra chính tả – ngữ pháp.</p>';
  }
};
 renderQuestion();
}
if(student){login.classList.add('hidden');root.classList.remove('hidden');run();}else initIdentity();
})();