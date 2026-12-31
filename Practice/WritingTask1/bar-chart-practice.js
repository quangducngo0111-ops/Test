(()=>{'use strict';
const $=id=>document.getElementById(id),slug=document.body.dataset.barSlug,steps=['Phân tích','Introduction','Overview','Body 1','Body 2','Hoàn thiện'],parts=['intro','overview','body1','body2'],colors=['#3b0e90','#9377de','#f39b32','#408ec4','#75b9a2'];let data,student,store,state,roster;
const words=t=>(t.trim().match(/\b[\w’'-]+\b/g)||[]).length;
function esc(x){return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]))}
function canonicalWritingClass(value){
 const code=String(value||'').trim().replace(/\\s+/g,'').toUpperCase();
 return roster?.classes.find(item=>item.code.toUpperCase()===code)?.code||'';
}
function loadRosterClient(){
 if(window.SmartcomRoster?.version===1)return Promise.resolve();
 return new Promise((resolve,reject)=>{
  const existing=document.querySelector('script[data-sc-writing-roster]');
  if(existing){
   if(window.SmartcomRoster?.version===1){resolve();return}
   existing.addEventListener('load',resolve,{once:true});
   existing.addEventListener('error',()=>reject(new Error('Không tải được danh sách học sinh.')),{once:true});
   return;
  }
  const tag=document.createElement('script');
  tag.dataset.scWritingRoster='1';
  tag.src=new URL('../../../../assets/student-roster.js?v=20261221-roster02',location.href).href;
  tag.onload=resolve;
  tag.onerror=()=>reject(new Error('Không tải được danh sách học sinh.'));
  document.head.append(tag);
 });
}
function matchingWritingStudent(saved){
 if(!saved||!roster)return null;
 const savedClass=canonicalWritingClass(saved.className);
 const byId=saved.studentId?window.SmartcomRoster.find(saved.studentId):null;
 if(byId&&byId.classCode===savedClass)return byId;
 return roster.students.find(item=>
  item.classCode===savedClass&&
  item.name.toLocaleLowerCase('vi')===String(saved.name||'').trim().toLocaleLowerCase('vi')
 )||null;
}
function fillWritingStudents(classCode,selectedId=''){
 const select=$('studentName');
 select.replaceChildren(new Option(classCode?'— Chọn tên học sinh —':'— Chọn lớp trước —',''));
 const students=roster.students.filter(item=>item.classCode===classCode)
  .sort((a,b)=>a.name.localeCompare(b.name,'vi'));
 students.forEach(item=>{
  const option=new Option(item.name,item.id);
  option.dataset.studentName=item.name;
  select.add(option);
 });
 select.disabled=!students.length;
 select.value=students.some(item=>item.id===selectedId)?selectedId:'';
}
function setupWritingRoster(saved){
 const classSelect=$('studentClass');
 classSelect.replaceChildren(new Option('— Chọn lớp —',''));
 roster.classes.slice().sort((a,b)=>a.code.localeCompare(b.code,'vi')).forEach(item=>{
  classSelect.add(new Option(item.name&&item.name!==item.code?item.code+' · '+item.name:item.code,item.code));
 });
 const matched=matchingWritingStudent(saved);
 const savedClass=matched?.classCode||canonicalWritingClass(saved?.className);
 classSelect.value=savedClass;
 fillWritingStudents(savedClass,matched?.id||'');
 classSelect.addEventListener('change',()=>fillWritingStudents(classSelect.value));
 return matched;
}
function saveWritingStudent(studentRecord){
 const profile={studentId:studentRecord.id,name:studentRecord.name,className:studentRecord.classCode};
 try{
  localStorage.setItem('IELTS_PRACTICE_STUDENT',JSON.stringify(profile));
  for(const storage of [localStorage,sessionStorage]){
   storage.setItem('IELTS_STUDENT_NAME',profile.name);
   storage.setItem('IELTS_STUDENT_CLASS',profile.className);
  }
 }catch(e){}
}
function getStudent(){try{return JSON.parse(localStorage.getItem('IELTS_PRACTICE_STUDENT')||'null')}catch{return null}}
function makeStudentStore(studentRecord){
 return 'SC_WT1_BAR_V1_'+slug+'_'+((studentRecord?.name||'guest')+'|'+(studentRecord?.classCode||'')).toLowerCase();
}
function ensurePracticeState(){
 state=state||{started:false,name:'',className:'',step:0,checked:{},analysisAnswers:{},analysisChoices:{},notes:'',drafts:{}};
 state.drafts=state.drafts||{};
 state.checked=state.checked||{};
 state.analysisAnswers=state.analysisAnswers||{};
 state.analysisChoices=state.analysisChoices||{};
 state.quizzes=state.quizzes||{};
 state.reviews=state.reviews||{};
 state.passed=state.passed||{};
 if(!Number.isInteger(state.step)||state.step<0||state.step>=steps.length)state.step=0;
}
function save(){try{localStorage.setItem(store,JSON.stringify(state))}catch{};try{const text=Object.values(state.drafts||{}).filter(Boolean).join('\n\n');if(text.trim()&&window.SmartcomHistory){window.SmartcomHistory.draft({attemptId:'draft-'+location.pathname,kind:'Practice',skill:'Writing',title:data?.title||document.title,exerciseId:location.pathname,path:location.pathname,text:state.drafts?.full||text,wordCount:(text.match(/\b[\w'-]+\b/g)||[]).length,step:state.step})}}catch{}}
function section(i){return steps[i]}
function showProvenance(){const el=document.querySelector('.task .source:last-of-type');if(!el)return;if(slug==='public-transport-2000-2020'){el.hidden=true;return}const type=data.sourceType||'user-pdf';const messages={'external-example':'Số liệu lấy từ bài hướng dẫn luyện IELTS trên website được ghi nguồn. Đây là bài luyện tham khảo, không khẳng định là đề IELTS chính thức.','original':'Bộ số liệu Bar Chart giả định, được biên soạn để luyện IELTS Writing Task 1. Không phải thống kê thực tế hoặc đề IELTS chính thức.','source':'Số liệu dựng lại từ tài liệu tham khảo công khai; đề và biểu đồ được trình bày lại để luyện tập.','adapted':'Số liệu tổng hợp lại theo nhóm từ một bài tham khảo công khai; không giữ nguyên toàn bộ cách chia nhóm trong nguồn.','source-simulation':'Dữ liệu minh họa giả định từ một bài hướng dẫn trực tuyến; không phải số liệu thực tế.','user-pdf':'Số liệu chuyển từ PDF bài tập người dùng cung cấp.'};el.textContent=messages[type]||messages.original;if(data.sourceUrl){el.append(' ');const link=document.createElement('a');link.href=data.sourceUrl;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Xem nguồn tham khảo';el.append(link)}}
function charts(){const w=700,h=350,left=61,right=20,top=20,bottom=69;const categories=data.categories,series=data.series;const maxRaw=Math.max(...series.flatMap(s=>s.values));const ceiling=Math.max(10,Math.ceil(maxRaw/10)*10);const plotW=w-left-right,plotH=h-top-bottom;const rowW=plotW/categories.length,cluster=rowW*.75,barW=cluster/series.length, y=v=>top+(1-v/ceiling)*plotH;let grid=Array.from({length:6},(_,i)=>{const val=ceiling*i/5;return '<line x1="'+left+'" x2="'+(w-right)+'" y1="'+y(val)+'" y2="'+y(val)+'" stroke="#e9e5f4" /><text text-anchor="end" x="'+(left-9)+'" y="'+(y(val)+4)+'" fill="#645b81" font-size="11">'+Number(val.toFixed(1))+'</text>'}).join('');let bars='',labels='';categories.forEach((cat,j)=>{const x=left+j*rowW+rowW/2;labels+='<text x="'+x+'" y="'+(h-34)+'" text-anchor="middle" fill="#4e4069" font-size="'+(categories.length>7?10:12)+'">'+esc(cat)+'</text>';series.forEach((s,i)=>{const value=s.values[j],x0=left+j*rowW+(rowW-cluster)/2+i*barW;bars+='<rect x="'+x0.toFixed(2)+'" y="'+y(value).toFixed(2)+'" width="'+Math.max(3,barW-2).toFixed(2)+'" height="'+(top+plotH-y(value)).toFixed(2)+'" rx="2" fill="'+colors[i%colors.length]+'"><title>'+esc(s.name)+' · '+esc(cat)+': '+value+' '+esc(data.unit)+'</title></rect>'})});return '<div class="line-chart bar-chart"><svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(data.title)+'"><rect width="'+w+'" height="'+h+'" fill="white" />'+grid+bars+labels+'</svg></div><div class="legend">'+series.map((s,i)=>'<span><span class="swatch" style="background:'+colors[i%colors.length]+'"></span>'+esc(s.name)+'</span>').join('')+'</div><p class="source">Đơn vị: '+esc(data.unit)+'</p>'}
function renderTask(){$('taskTitle').textContent=data.title;$('prompt').textContent=data.prompt;$('chartHost').innerHTML=charts();$('dataTable').innerHTML='<summary>Xem số liệu chi tiết</summary><div style="overflow-x:auto"><table style="border-collapse:collapse;width:100%;font-size:12px"><thead><tr><th style="text-align:left">Nhóm</th>'+data.categories.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+data.series.map(s=>'<tr><th style="text-align:left">'+esc(s.name)+'</th>'+s.values.map(v=>'<td style="text-align:center">'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function currentText(){return state.drafts[parts[state.step-1]]||''}
function updateText(){const ta=$('writing');if(!ta)return;const part=state.step===5?'full':parts[state.step-1];state.drafts[part]=ta.value;save();$('wordCount').textContent=words(ta.value)+' từ'}
function introVocabHTML(){
 if(!Array.isArray(data.introVocab)||!data.introVocab.length)return '';
 return '<div class="intro-vocab"><h3>Từ vựng hỗ trợ viết Introduction</h3><p>Chọn cụm từ phù hợp để paraphrase đề bài. Không cần dùng tất cả cụm từ trong bảng.</p>'+data.introVocab.map(group=>'<section class="intro-vocab-group"><h4>'+esc(group.group)+'</h4>'+group.items.map(item=>'<div class="intro-vocab-row"><strong>'+esc(item[0])+'</strong><span>'+esc(item[1])+'</span></div>').join('')+'</section>').join('')+'<div class="intro-frame"><b>Checklist trước khi viết:</b><ul><li>Paraphrase loại biểu đồ và động từ mô tả.</li><li>Nêu đúng đối tượng được đo lường và ba nhóm phương tiện.</li><li>Đưa đủ bốn mốc năm.</li><li>Nêu đơn vị “million journeys”.</li><li>Chỉ giới thiệu thông tin; chưa viết xu hướng (để dành cho Overview).</li></ul></div></div>';
}
function analysisQuizHTML(){
 const rows=Array.isArray(data.analysisQuestions)?data.analysisQuestions:[];
 return rows.map((q,index)=>{
  const id='analysis-'+index;
  const selected=state.analysisChoices?.[index];
  const show=state.reviews?.analysisQuiz===true;
  const options=(q.options||[]).map((option,i)=>
   '<label class="choice"><input type="radio" name="'+id+'" data-quiz="analysis" data-question="'+id+'" value="'+i+'" '+(selected===i?'checked':'')+'><span>'+esc(option)+'</span></label>'
  ).join('');
  const feedback=selected===Number(q.answer)
   ?'<span class="success">✓ Đúng</span>'
   :'<span class="error">Chưa đúng.</span> '+esc(q.explanation||'');
  return '<fieldset class="quiz-item"><legend>'+(index+1)+'. '+esc(q.label)+'</legend>'+options+'<div class="inline-feedback" data-feedback="'+id+'" '+(show?'':'hidden')+'>'+feedback+'</div></fieldset>';
 }).join('');
}
function vocabularyHTML(part){
 const groups=part==='intro'?data.introVocab:(data.writingSteps?.[part]?.vocab||[]);
 if(!Array.isArray(groups)||!groups.length)return '<p class="meta">Chưa có bảng từ vựng cho bước này.</p>';
 const title=part==='intro'?'Từ vựng hỗ trợ viết Introduction':'Từ vựng & cấu trúc cho '+section(state.step);
 return '<div class="stage-vocabulary"><h3>1. Học từ vựng & cấu trúc</h3><p class="meta">'+title+'. Hãy chọn cách diễn đạt phù hợp, không cần sử dụng tất cả các cụm từ.</p>'+
  groups.map(group=>'<section class="stage-vocab-group"><h4>'+esc(group.group)+'</h4><table class="word-table"><thead><tr><th>Từ / cụm từ</th><th>Ý nghĩa</th></tr></thead><tbody>'+
   group.items.map(item=>'<tr><td>'+esc(item[0])+'</td><td>'+esc(item[1])+'</td></tr>').join('')+
  '</tbody></table></section>').join('')+
  (part==='intro'?'<div class="intro-frame"><b>Checklist trước khi viết:</b><ul><li>Paraphrase loại biểu đồ bằng “the bar chart”.</li><li>Nêu đúng đối tượng: số lượt hành trình ở ba thành phố.</li><li>Đưa đủ bốn mốc năm: 2000, 2005, 2010 và 2020.</li><li>Nêu đơn vị: “in millions of journeys”.</li><li>Chỉ giới thiệu thông tin, chưa mô tả xu hướng.</li></ul></div>':'')+
 '</div>';
}
function stageQuizHTML(part){
 const questions=data.writingSteps?.[part]?.questions||[];
 return questions.map((q,index)=>{
  const id=part+'-'+index;
  const selected=state.quizzes?.[part]?.[index];
  const show=state.reviews?.[part+'Quiz']===true;
  const correct=selected===Number(q.answer);
  const options=(q.options||[]).map((option,k)=>
   '<label class="choice"><input type="radio" name="'+id+'" data-stage-quiz="'+part+'" data-stage-question="'+index+'" value="'+k+'" '+(selected===k?'checked':'')+'><span>'+esc(option)+'</span></label>'
  ).join('');
  const feedback=correct?'<span class="success">✓ Chính xác</span>':'<span class="error">✗ Chưa đúng.</span> '+esc(q.explanation||'');
  return '<fieldset class="quiz-item"><legend>'+(index+1)+'. '+esc(q.question)+'</legend>'+options+
   '<div class="inline-feedback" data-stage-feedback="'+id+'" '+(show?'':'hidden')+'>'+feedback+'</div></fieldset>';
 }).join('');
}
function stageQuizScore(part){
 const questions=data.writingSteps?.[part]?.questions||[];
 const answers=state.quizzes?.[part]||{};
 return questions.reduce((sum,q,index)=>sum+(answers[index]===Number(q.answer)?1:0),0);
}
function stepBody(){
 const s=state.step;
 if(s===0){
  return '<h2>Phân tích dữ liệu</h2><p class="question">Quan sát biểu đồ và chọn câu trả lời chính xác. Kết quả sẽ giúp em xác định xu hướng và cách nhóm thông tin trước khi viết.</p>'+
   analysisQuizHTML()+
   '<div class="actions"><button class="btn" id="checkQuiz" data-category="analysis">Kiểm tra phân tích</button></div>'+
   '<div class="feedback" id="quizSummary" hidden></div>'+
   '<div class="info">Không cần sao chép toàn bộ số liệu. Hãy chọn xu hướng chung, điểm nổi bật và những so sánh đáng chú ý.</div>';
 }
 if(s===5){
  const combined=parts.map(p=>state.drafts[p]||'').filter(Boolean).join('\n\n');
  return '<h2>Bài viết hoàn chỉnh</h2><p class="meta">Tổng hợp Introduction, Overview, Body 1 và Body 2 thành bài IELTS Writing Task 1 (khuyến nghị từ 150 từ).</p>'+
   '<div class="field"><label for="writing">Bài viết của em</label><textarea id="writing" rows="17">'+esc(state.drafts.full||combined)+'</textarea></div>'+
   '<div class="meta" id="wordCount">'+words(state.drafts.full||combined)+' từ</div>'+
   '<div class="buttons"><button class="btn secondary" id="assemble" type="button">Gộp lại từ 4 phần</button><button class="btn" id="download" type="button">Tải bài viết (.txt)</button></div>'+
   '<div class="buttons"><button class="btn secondary" id="review" type="button">Kiểm tra cơ bản</button></div><div class="feedback" id="feedback" hidden></div>';
 }
 const part=parts[s-1],meta=data.writingSteps?.[part]||{},passed=state.passed?.[part]===true;
 const hints={
  intro:'Paraphrase loại biểu đồ, đối tượng, phạm vi so sánh, thời gian và đơn vị. Không nêu xu hướng cụ thể.',
  overview:'Chọn 2–3 đặc điểm lớn nhất: xu hướng chung và điểm tương phản nổi bật. Không liệt kê toàn bộ số liệu.',
  body1:'Mô tả hai thành phố có cùng xu hướng tăng, chọn số liệu đầu kỳ, cuối kỳ và mức thay đổi đáng chú ý.',
  body2:'Mô tả thành phố có xu hướng giảm, sau đó đối chiếu thứ hạng giữa các thành phố ở cuối kỳ.'
 };
 const questions=meta.questions||[],score=stageQuizScore(part),checked=state.reviews?.[part+'Quiz']===true;
 return '<h2>Viết '+esc(section(s))+'</h2><p class="question">'+esc(hints[part]||'')+'</p>'+
  vocabularyHTML(part)+
  '<h3 class="subhead">2. Kiểm tra trước khi viết</h3><p class="mini">Chọn đáp án phù hợp. Cần đạt '+questions.length+'/'+questions.length+' câu đúng để mở phần thực hành viết. Có thể làm lại sau khi xem giải thích.</p>'+
  stageQuizHTML(part)+
  '<div class="actions"><button class="btn secondary" id="checkStageQuiz" data-stage="'+part+'">Kiểm tra '+esc(section(s))+'</button></div>'+
  '<div class="feedback" id="stageQuizSummary" '+(checked?'':'hidden')+'>'+(checked?'<strong>'+score+'/'+questions.length+' câu đúng</strong>'+(passed?' · Đã mở khóa phần viết.':' · Ôn lại câu sai và kiểm tra lại.'):'')+'</div>'+
  (passed?
   '<h3 class="subhead">3. Thực hành viết '+esc(section(s))+'</h3><p class="question">'+esc(meta.writingPrompt||'')+'</p>'+
   '<div class="field"><label for="writing">Bài viết của em</label><textarea id="writing" spellcheck="true" placeholder="Nhập đoạn viết tiếng Anh của em...">'+esc(state.drafts[part]||'')+'</textarea></div>'+
   '<div class="meta" id="wordCount">'+words(state.drafts[part]||'')+' từ</div>'+
   '<div class="buttons"><button class="btn secondary" id="review" type="button">Kiểm tra cơ bản</button>'+(part==='overview'?'<button class="btn secondary" id="modelToggle" type="button">Xem ví dụ Overview</button>':'')+'</div>'+
   '<div class="feedback" id="feedback" hidden></div>'+(part==='overview'?'<div class="model" id="model" hidden><b>Gợi ý Overview (tham khảo)</b><p>'+esc(data.overview||'')+'</p></div>':'')
   :'<div class="unlock-notice">Hoàn thành phần từ vựng và đạt toàn bộ câu hỏi trắc nghiệm để mở ô viết '+esc(section(s))+'.</div>');
}
function render(){
 if(!data)return;
 const s=state.step;
 $('welcome').hidden=state.started;
 $('workspace').hidden=!state.started;
 if(!state.started){$('studentName').value=student?.id||'';$('studentClass').value=student?.classCode||$('studentClass').value;return}
 $('studentInfo').textContent=state.name+' · '+state.className;
 $('stepNav').innerHTML=steps.map((x,i)=>'<button type="button" data-step="'+i+'" class="'+(i===s?'active':'')+' '+(i<s?'done':'')+'">'+(i+1)+'. '+x+'</button>').join('');
 $('progress').style.width=(s+1)/steps.length*100+'%';
 $('stepTitle').textContent=section(s);
 $('stepRoot').innerHTML=stepBody();
 $('backButton').disabled=s===0;
 $('nextButton').hidden=s===5;
 $('nextButton').textContent=s===4?'Hoàn thiện bài →':'Bước tiếp →';
 $('stepNav').querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>move(Number(b.dataset.step)));
 document.querySelectorAll('[data-quiz]').forEach(input=>input.onchange=()=>{
  const id=input.dataset.question,index=Number(id.split('-').pop());
  state.analysisChoices=state.analysisChoices||{};
  state.analysisChoices[index]=Number(input.value);
  state.reviews=state.reviews||{};
  state.reviews.analysisQuiz=false;
  state.passed.analysis=false;
  save();render();
 });
 document.querySelectorAll('[data-stage-quiz]').forEach(input=>input.onchange=()=>{
  const part=input.dataset.stageQuiz,index=Number(input.dataset.stageQuestion);
  state.quizzes=state.quizzes||{};
  state.quizzes[part]=state.quizzes[part]||{};
  state.quizzes[part][index]=Number(input.value);
  state.reviews=state.reviews||{};
  state.reviews[part+'Quiz']=false;
  state.passed[part]=false;
  save();render();
 });
 const check=$('checkQuiz');if(check)check.onclick=gradeAnalysis;
 const stageCheck=$('checkStageQuiz');if(stageCheck)stageCheck.onclick=()=>gradeStageQuiz(stageCheck.dataset.stage);
 if($('backButton'))$('backButton').onclick=()=>move(state.step-1);
 if($('nextButton'))$('nextButton').onclick=()=>move(state.step+1);
 document.querySelectorAll('[data-check]').forEach(b=>b.onchange=e=>{state.checked[Number(e.target.dataset.check)]=e.target.checked;save()});
 if($('writing'))$('writing').oninput=updateText;
 if($('modelToggle'))$('modelToggle').onclick=()=>{$('model').hidden=!$('model').hidden};
 if($('review'))$('review').onclick=review;
 if($('assemble'))$('assemble').onclick=()=>{state.drafts.full=parts.map(p=>state.drafts[p]||'').filter(Boolean).join('\n\n');save();render()};
 if($('download'))$('download').onclick=()=>{
  const blob=new Blob([data.title+'\n'+state.name+' | '+state.className+'\n\n'+(state.drafts.full||'')],{type:'text/plain;charset=utf-8'});
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='IELTS_Writing_Task1_'+slug+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
 };
}

function gradeStageQuiz(part){
 const rows=data.writingSteps?.[part]?.questions||[];
 const answers=state.quizzes?.[part]||{};
 let score=0;
 rows.forEach((q,index)=>{if(answers[index]===Number(q.answer))score++;});
 state.reviews=state.reviews||{};
 state.reviews[part+'Quiz']=true;
 state.passed=state.passed||{};
 state.passed[part]=rows.length>0&&score===rows.length;
 save();
 render();
}
function gradeAnalysis(){
 const rows=Array.isArray(data.analysisQuestions)?data.analysisQuestions:[];
 let score=0;
 rows.forEach((q,index)=>{
  const selected=state.analysisChoices?.[index];
  const correct=selected===Number(q.answer);
  if(correct)score++;
  const feedback=document.querySelector('[data-feedback="analysis-'+index+'"]');
  if(feedback){
   feedback.hidden=false;
   feedback.innerHTML=correct
    ?'<span class="success">✓ Chính xác</span>'
    :'<span class="error">✗ Chưa đúng.</span> '+esc(q.explanation||'');
  }
 });
 state.reviews=state.reviews||{};
 state.reviews.analysisQuiz=true;
 state.passed=state.passed||{};
 state.passed.analysis=score===rows.length;
 save();
 const summary=$('quizSummary');
 if(summary){
  summary.hidden=false;
  summary.innerHTML='<strong>'+score+'/'+rows.length+' câu đúng</strong>'+
   (score===rows.length?' · Đã hoàn thành phần phân tích.':' · Ôn lại những câu sai rồi kiểm tra lại.');
 }
}
function review(){const t=$('writing')?.value.trim()||'',found=[];if(!t)found.push('Chưa có nội dung để kiểm tra.');if(state.step===5&&words(t)<150)found.push('Task 1 thường yêu cầu tối thiểu 150 từ.');if(state.step!==1&&!/\d/.test(t)&&state.step!==2)found.push('Nên có số liệu phù hợp để hỗ trợ các nhận xét chính.');const el=$('feedback');el.hidden=false;el.textContent=found.length?found.join(' '):'Chưa thấy lỗi theo các quy tắc kiểm tra cơ bản. Đây không phải chấm band IELTS tự động.'}
function move(i){if(i<0||i>=6)return;state.step=i;save();render();const top=$('stepNav').getBoundingClientRect().top+scrollY-90;scrollTo({top,behavior:'smooth'})}
async function init(){try{
 const r=await fetch('../../bar-chart-data.json?v=20261229-stageflow04',{cache:'no-store'});
 if(!r.ok)throw Error('Không tải được dữ liệu đề');
 data=(await r.json())[slug];if(!data)throw Error('Không tìm thấy bài');
 document.title=data.title+' — Writing Task 1';$('title').textContent=data.title;
 $('type').textContent='BAR CHART · '+data.dataType.toUpperCase();renderTask();showProvenance();

 await loadRosterClient();
 roster=await window.SmartcomRoster.load();
 if(!roster.classes.length||!roster.students.length)throw Error('Danh sách lớp/học sinh hiện chưa có dữ liệu đang hoạt động.');
 const savedStudent=getStudent();
 student=setupWritingRoster(savedStudent);
 store=makeStudentStore(student);
 try{state=JSON.parse(localStorage.getItem(store)||'null')}catch{}
 ensurePracticeState();
 if(student&&!state.started){
  state.started=true;state.name=student.name;state.className=student.classCode;save();
 }
 $('start').onclick=()=>{
  const chosen=roster.students.find(item=>item.id===$('studentName').value&&item.classCode===$('studentClass').value);
  if(!chosen){$('startError').textContent='Vui lòng chọn lớp và đúng tên học sinh trong danh sách.';return}
  const nextStore=makeStudentStore(chosen);
  if(nextStore!==store){
   store=nextStore;
   try{state=JSON.parse(localStorage.getItem(store)||'null')}catch{state=null}
   ensurePracticeState();
  }
  student=chosen;
  state.name=chosen.name;state.className=chosen.classCode;state.started=true;
  saveWritingStudent(chosen);save();render();
 };
 render();
 }catch(e){$('loadError').textContent='Không tải được bài: '+e.message;$('startError').textContent='Chưa tải được danh sách học sinh. Vui lòng tải lại trang.';$('start').disabled=true}}
init();
})();