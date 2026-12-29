(()=>{'use strict';
const $=id=>document.getElementById(id),slug=document.body.dataset.barSlug,steps=['Phân tích','Introduction','Overview','Body 1','Body 2','Hoàn thiện'],parts=['intro','overview','body1','body2'],colors=['#3b0e90','#9377de','#f39b32','#408ec4','#75b9a2'];let data,student,store,state;
const words=t=>(t.trim().match(/\b[\w’'-]+\b/g)||[]).length;
function esc(x){return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]))}
const WRITING_CLASSES=['XD25A02.1','XD25A02.2','XD26A03.1','SS26.1','SS25A01.1','SS25IE2','OP.AD.07','OP.ESS.11','TEST'];
function canonicalWritingClass(value){return WRITING_CLASSES.find(x=>x.toLowerCase()===String(value||'').trim().toLowerCase())||''}
function setupWritingClassSelect(){
 const input=$('studentClass');if(!input||input.tagName==='SELECT')return;
 const select=document.createElement('select');select.id='studentClass';select.name=input.name||'studentClass';select.required=true;
 select.className=input.className;select.style.width='100%';
 select.append(new Option('— Chọn lớp —',''));
 WRITING_CLASSES.forEach(code=>select.append(new Option(code,code)));
 select.value=canonicalWritingClass(input.value);
 input.replaceWith(select);
}
function saveWritingStudent(name,className){
 const profile={name,className};
 try{localStorage.setItem('IELTS_PRACTICE_STUDENT',JSON.stringify(profile));for(const storage of [localStorage,sessionStorage]){storage.setItem('IELTS_STUDENT_NAME',name);storage.setItem('IELTS_STUDENT_CLASS',className)}}catch(e){}
}
function getStudent(){try{return JSON.parse(localStorage.getItem('IELTS_PRACTICE_STUDENT')||'null')}catch{return null}}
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
function stepBody(){
 const s=state.step;
 if(s===0){
  return '<p class="question">Quan sát biểu đồ và chọn câu trả lời chính xác. Kết quả sẽ được lưu thành ghi chú để sử dụng khi viết bài.</p>'+
   analysisQuizHTML()+
   '<div class="actions"><button class="btn" id="checkQuiz" data-category="analysis">Kiểm tra phân tích</button></div>'+
   '<div class="feedback" id="quizSummary" hidden></div>'+
   '<div class="info">Không cần sao chép toàn bộ số liệu. Chọn xu hướng chung và những số liệu đáng chú ý.</div>';
 }
 if(s===5){
  const combined=parts.map(p=>state.drafts[p]||'').filter(Boolean).join('\n\n');
  return '<h2>Bài viết hoàn chỉnh</h2><p class="meta">Tổng hợp 4 phần thành bài IELTS Writing Task 1 (khuyến nghị từ 150 từ).</p><div class="field"><label for="writing">Bài viết của em</label><textarea id="writing" rows="17">'+esc(state.drafts.full||combined)+'</textarea></div><div class="meta" id="wordCount">'+words(state.drafts.full||combined)+' từ</div><div class="buttons"><button class="btn secondary" id="assemble" type="button">Gộp lại từ 4 phần</button><button class="btn" id="download" type="button">Tải bài viết (.txt)</button></div><div class="buttons"><button class="btn secondary" id="review" type="button">Kiểm tra cơ bản</button></div><div class="feedback" id="feedback" hidden></div>';
 }
 const part=parts[s-1],hints={intro:"Paraphrase loại biểu đồ, đối tượng, các nhóm, thời gian và đơn vị. Không nêu xu hướng cụ thể.",overview:"Nêu 2–3 đặc điểm nổi bật nhất, chưa cần liệt kê toàn bộ số liệu.",body1:"Nhóm thông tin theo đặc điểm nổi bật hoặc xu hướng tương đồng.",body2:"Trình bày các nhóm còn lại và so sánh có chọn lọc."};
 return '<h2>Viết '+esc(section(s))+'</h2><div class="question">'+esc(hints[part])+'</div>'+(part==='intro'?introVocabHTML():'')+'<div class="field"><label for="writing">Bài viết của em</label><textarea id="writing" placeholder="Write in English...">'+esc(state.drafts[part]||'')+'</textarea></div><div class="meta" id="wordCount">'+words(state.drafts[part]||'')+' từ</div><div class="buttons"><button class="btn secondary" id="review" type="button">Kiểm tra cơ bản</button>'+(part==='overview'?'<button class="btn secondary" id="modelToggle" type="button">Xem ví dụ Overview</button>':'')+'</div><div class="feedback" id="feedback" hidden></div>'+(part==='overview'?'<div class="model" id="model" hidden><b>Gợi ý Overview (tham khảo)</b><p>'+esc(data.overview)+'</p></div>':'');
}
function render(){if(!data)return;const s=state.step;$('welcome').hidden=state.started;$('workspace').hidden=!state.started;if(!state.started){$('studentName').value=student?.name||'';$('studentClass').value=student?.className||'';return}$('studentInfo').textContent=state.name+' · '+state.className;$('stepNav').innerHTML=steps.map((x,i)=>'<button type="button" data-step="'+i+'" class="'+(s===i?'active':'')+' '+(i<s?'done':'')+'">'+(i+1)+'. '+x+'</button>').join('');$('progress').style.width=(s+1)/steps.length*100+'%';$('stepTitle').textContent=section(s);$('stepRoot').innerHTML=stepBody();$('stepNav').querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>move(Number(b.dataset.step)));document.querySelectorAll('[data-quiz]').forEach(input=>input.onchange=()=>{const id=input.dataset.question;const index=Number(id.split('-').pop());state.analysisChoices=state.analysisChoices||{};state.analysisChoices[index]=Number(input.value);state.reviews=state.reviews||{};state.reviews.analysisQuiz=false;save();document.querySelectorAll('[data-feedback]').forEach(node=>node.hidden=true);if($('quizSummary'))$('quizSummary').hidden=true});const check=$('checkQuiz');if(check)check.onclick=gradeAnalysis;document.querySelectorAll('[data-check]').forEach(b=>b.onchange=e=>{state.checked[Number(e.target.dataset.check)]=e.target.checked;save()});if($('writing'))$('writing').oninput=updateText;if($('modelToggle'))$('modelToggle').onclick=()=>{$('model').hidden=!$('model').hidden};if($('review'))$('review').onclick=review;if($('assemble'))$('assemble').onclick=()=>{state.drafts.full=parts.map(p=>state.drafts[p]||'').filter(Boolean).join('\n\n');save();render()};if($('download'))$('download').onclick=()=>{const blob=new Blob([data.title+'\n'+state.name+' | '+state.className+'\n\n'+(state.drafts.full||'')],{type:'text/plain;charset=utf-8'});const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='IELTS_Writing_Task1_'+slug+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}}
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
async function init(){try{setupWritingClassSelect();const r=await fetch('../../bar-chart-data.json?v=20261117-02',{cache:'no-store'});if(!r.ok)throw Error('Không tải được dữ liệu đề');data=(await r.json())[slug];if(!data)throw Error('Không tìm thấy bài');document.title=data.title+' — Writing Task 1';$('title').textContent=data.title;$('type').textContent='BAR CHART · '+data.dataType.toUpperCase();renderTask();showProvenance();student=getStudent();store='SC_WT1_BAR_V1_'+slug+'_'+((student?.name||'guest')+'|'+(student?.className||'')).toLowerCase();try{state=JSON.parse(localStorage.getItem(store)||'null')}catch{}state=state||{started:false,name:'',className:'',step:0,checked:{},analysisAnswers:{},analysisChoices:{},notes:'',drafts:{}};state.drafts=state.drafts||{};state.checked=state.checked||{};state.analysisAnswers=state.analysisAnswers||{};state.analysisChoices=state.analysisChoices||{};state.reviews=state.reviews||{};state.passed=state.passed||{};if(!Number.isInteger(state.step)||state.step<0||state.step>=steps.length)state.step=0;if(!state.started&&student?.name?.trim()&&canonicalWritingClass(student.className)){state.started=true;state.name=student.name.trim();state.className=student.className.trim();save();}$('start').onclick=()=>{const name=$('studentName').value.trim(),cls=$('studentClass').value.trim();if(!name){$('startError').textContent='Vui lòng nhập họ tên.';return}const chosen=canonicalWritingClass(cls);if(!chosen){$('startError').textContent='Vui lòng chọn lớp trong danh sách có sẵn.';return}state.name=name;state.className=chosen;state.started=true;saveWritingStudent(name,chosen);store='SC_WT1_BAR_V1_'+slug+'_'+(name+'|'+chosen).toLowerCase();save();render()};render()}catch(e){$('loadError').textContent='Không tải được bài: '+e.message}}
init();
})();