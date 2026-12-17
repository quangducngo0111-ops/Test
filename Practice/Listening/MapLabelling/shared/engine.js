(()=>{
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id=document.body.dataset.lesson,lesson=window.MAP_LESSONS?.[id];
if(!lesson){$('app').innerHTML='<section class="ml-card"><h2>Không tìm thấy bài tập</h2></section>';return;}
function identity(){try{const u=JSON.parse(localStorage.getItem('IELTS_PRACTICE_STUDENT')||'null');return ((u?.name||'guest')+'_'+(u?.className||'')).toLowerCase().replace(/[^a-z0-9_-]+/g,'_')}catch(e){return 'guest'}}
const progressKey='SC_MAP_LABELLING_V1_'+identity();
const all=()=>{try{return JSON.parse(localStorage.getItem(progressKey)||'{}')}catch(e){return {}}};
function saveLesson(s){const p=all();p[id]=s;localStorage.setItem(progressKey,JSON.stringify(p));}
function fresh(){return {phase:1,vocabPlayed:[],answersA:{},answersB:{},mapAnswers:{},verifiedA:false,verifiedB:false,complete:false};}
let states=all(),state=states[id]||fresh();
const previous=id==='01'?null:String(Number(id)-1).padStart(2,'0');
if(previous&&!states[previous]?.complete){
 $('app').innerHTML='<section class="ml-card"><h2>Bài này đang được khóa</h2><p class="ml-muted">Hoàn thành Bài '+previous+' trước khi chuyển sang bài tiếp theo nhé.</p><a class="ml-link" href="../">Quay lại danh sách bài</a></section>';return;
}
function persist(){saveLesson(state);}
function speak(text){
 if(!('speechSynthesis' in window)){alert('Trình duyệt này chưa hỗ trợ phát audio. Hãy thử Chrome hoặc Edge.');return;}
 window.speechSynthesis.cancel();
 const clean=String(text).replace(/\.\.\./g,', ').replace(/\s+/g,' ').trim();
 const u=new SpeechSynthesisUtterance(clean);u.lang='en-GB';u.rate=.88;u.pitch=1;
 const voices=window.speechSynthesis.getVoices();
 const v=voices.find(x=>/^en-GB/i.test(x.lang))||voices.find(x=>/^en/i.test(x.lang));if(v)u.voice=v;
 window.speechSynthesis.speak(u);
}
const speaker='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4.03v8.05A4.5 4.5 0 0 0 16.5 12zm-2.5-9v2.06A7 7 0 0 1 14 18.94V21a9 9 0 0 0 0-18z"/></svg>';
function audioButton(text,vocabIndex){return '<button type="button" class="ml-audio" data-audio="'+esc(text)+'" '+(vocabIndex!==undefined?'data-vocab="'+vocabIndex+'"':'')+' aria-label="Phát audio">'+speaker+'</button>'}
function stepBar(){const names=['Từ vựng','Bài tập A','Bài tập B','Map labelling'];return '<div class="ml-progress">'+names.map((n,i)=>'<div class="ml-step '+(state.phase===i+1?'active':state.phase>i+1?'done':'')+'"><b>'+(i+1)+'</b><span>'+n+'</span></div>').join('')+'</div>';}
function base(title,desc,body){$('app').innerHTML='<section class="ml-hero"><div class="ml-eyebrow">LISTENING · MAP LABELLING · BÀI '+id+'</div><h1>'+esc(lesson.title)+'</h1><p class="ml-muted">'+esc(desc)+'</p></section>'+stepBar()+body;}
function actions(nextText,disabled,back){return '<div class="ml-actions">'+(back?'<button class="ml-btn secondary" data-back>← Phần trước</button>':'<span></span>')+'<button class="ml-btn" data-next '+(disabled?'disabled':'')+'>'+nextText+' →</button></div>'}
function renderVocab(){
 const rows=lesson.vocabulary.map((v,i)=>'<tr><td>'+(i+1)+'</td><td><div style="display:flex;align-items:center;gap:9px;flex-wrap:wrap"><span>'+esc(v[0])+'</span>'+audioButton(v[0],i)+'</div></td><td>'+esc(v[1])+'</td></tr>').join('');
 const played=state.vocabPlayed.length,ready=played===lesson.vocabulary.length;
 base('Từ vựng','Giữ nguyên bảng từ vựng; bấm biểu tượng loa cạnh mỗi cụm từ để nghe cách đọc.','<section class="ml-card"><h2>Phase 1 · Vocabulary</h2><p class="ml-muted">'+played+'/'+lesson.vocabulary.length+' từ/cụm từ đã được nghe.</p><div style="overflow-x:auto;margin-top:14px"><table class="ml-table"><thead><tr><th>No.</th><th>Vocabulary</th><th>Nghĩa tiếng Việt</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+actions('Hoàn thành phase 1',!ready,false)+'<p class="ml-feedback '+(ready?'good':'')+'">'+(ready?'Đã nghe đủ toàn bộ từ vựng. Bạn có thể sang Bài tập A.':'Hãy nghe tất cả các mục từ vựng để mở phase tiếp theo.')+'</p></section>');
}
function renderA(){
 const choices=lesson.a.choices.map(c=>'<div class="ml-choice"><span class="ml-letter">'+esc(c[0])+'</span><span>'+esc(c[1])+'</span></div>').join('');
 const qs=lesson.a.items.map((it,i)=>'<div class="ml-question"><span class="ml-qnum">'+(i+1)+'.</span><div class="ml-audio-prompt">'+audioButton(it[0])+'<span class="ml-muted">Nghe cụm từ</span></div><label class="ml-muted">Đáp án <input class="ml-answer '+(state.verifiedA?(state.answersA[i]?.toUpperCase()===it[1]?'correct':'wrong'):'')+'" data-answer="A" data-index="'+i+'" maxlength="1" value="'+esc(state.answersA[i]||'')+'" placeholder="A–H" aria-label="Đáp án câu '+(i+1)+'"></label></div>').join('');
 base('Bài tập A',lesson.a.instruction,'<section class="ml-card"><h2>Phase 2 · Vocabulary Check A</h2><p class="ml-muted">'+esc(lesson.a.instruction)+'</p><h3 style="margin-top:17px">Các lựa chọn nghĩa</h3><div class="ml-choices">'+choices+'</div><h3>Nghe và nhập chữ cái tương ứng</h3>'+qs+'<div class="ml-actions"><button class="ml-btn secondary" data-check="A">Kiểm tra đáp án</button><span class="ml-muted">Đúng tất cả để mở phase tiếp theo.</span></div><div id="feedback" class="ml-feedback"></div>'+actions('Sang phase 3',!state.verifiedA,true)+'</section>');
}
function renderB(){
 const qs=lesson.b.items.map((it,i)=>'<div class="ml-question"><span class="ml-qnum">'+(i+1)+'.</span><div class="ml-audio-prompt">'+audioButton(it[0])+'<span class="ml-muted">Nghe tình huống</span></div><label class="ml-muted">Đáp án <input class="ml-answer '+(state.verifiedB?(state.answersB[i]?.toUpperCase()===it[2]?'correct':'wrong'):'')+'" data-answer="B" data-index="'+i+'" maxlength="1" value="'+esc(state.answersB[i]||'')+'" placeholder="A/B" aria-label="Đáp án câu '+(i+1)+'"></label><div class="ml-optionrow">'+it[1].map(o=>'<div class="ml-option"><span class="ml-letter">'+esc(o[0])+'</span>'+esc(o[1])+'</div>').join('')+'</div></div>').join('');
 base('Bài tập B',lesson.b.instruction,'<section class="ml-card"><h2>Phase 3 · Vocabulary Check B</h2><p class="ml-muted">'+esc(lesson.b.instruction)+'</p><p class="ml-muted">Mỗi câu chỉ phát audio tình huống; đọc hai lựa chọn A/B và nhập chữ cái vào ô bên cạnh loa.</p>'+qs+'<div class="ml-actions"><button class="ml-btn secondary" data-check="B">Kiểm tra đáp án</button><span class="ml-muted">Đúng tất cả để mở phần Map Labelling.</span></div><div id="feedback" class="ml-feedback"></div>'+actions('Sang phần Map Labelling',!state.verifiedB,true)+'</section>');
}
function renderMap(){
 const qs=lesson.mapTest.questions.map(q=>'<label class="ml-mapq"><strong>'+q[0]+'.</strong><span>'+esc(q[1])+'</span><input class="ml-answer" data-map-answer="'+q[0]+'" maxlength="1" value="'+esc(state.mapAnswers[q[0]]||'')+'" placeholder="'+lesson.mapTest.letters[0]+'–'+lesson.mapTest.letters.slice(-1)+'" aria-label="Đáp án câu '+q[0]+'"></label>').join('');
 const ready=lesson.mapTest.questions.every(q=>String(state.mapAnswers[q[0]]||'').trim());
 base('Map Labelling','Nghe audio phần thi và nhập chữ cái chỉ vị trí trên sơ đồ.','<section class="ml-card"><h2>Phase 4 · Map Labelling</h2><p class="ml-muted">'+esc(lesson.mapTest.instruction)+'</p><div class="ml-map-audio"><div><b>🎧 '+esc(lesson.audioLabel||'Audio bài nghe')+'</b><p class="ml-muted">Đây là audio đầy đủ của Part 2; phần Map Labelling nằm ở đoạn cuối.</p></div><audio controls preload="metadata" src="'+esc(lesson.audioUrl||'')+'">Trình duyệt không hỗ trợ audio.</audio></div><img class="ml-map" src="'+esc(lesson.map)+'" alt="Sơ đồ '+esc(lesson.mapTest.title)+'"><h3>Nhập đáp án theo sơ đồ</h3><div class="ml-mapanswers">'+qs+'</div><div class="ml-actions"><a class="ml-btn secondary" href="../">← Danh sách bài</a><button class="ml-btn" data-finish '+(!ready?'disabled':'')+'>'+(id==='03'?'Hoàn thành chuỗi bài':'Hoàn thành bài '+id)+'</button></div><p class="ml-feedback '+(ready?'good':'')+'">'+(ready?'Đã điền đủ '+lesson.mapTest.questions.length+' câu. Bấm Hoàn thành để lưu tiến độ.':'Điền đủ các ô đáp án để hoàn thành bài này.')+'</p><p class="ml-mapnote">Lưu ý: Phần map được dùng để luyện xác định vị trí; hệ thống ghi nhận việc hoàn thành khi đã điền đủ đáp án.</p></section>');
}
function render(){if(state.phase===1)renderVocab();else if(state.phase===2)renderA();else if(state.phase===3)renderB();else renderMap();persist();window.scrollTo({top:0,behavior:'smooth'});}
function grade(which){
 const items=which==='A'?lesson.a.items:lesson.b.items,ans=which==='A'?state.answersA:state.answersB;
 let count=0;items.forEach((x,i)=>{if(String(ans[i]||'').trim().toUpperCase()===x[which==='A'?1:2])count++;});
 const ok=count===items.length;
 if(which==='A')state.verifiedA=ok;else state.verifiedB=ok;
 persist();render();
 const box=$('feedback');if(box){box.className='ml-feedback '+(ok?'good':'bad');box.textContent=ok?'Chính xác! '+count+'/'+items.length+' câu đúng.': 'Bạn đúng '+count+'/'+items.length+' câu. Hãy xem lại đáp án và thử lại nhé.';}
}
$('app').addEventListener('click',ev=>{
 const play=ev.target.closest('[data-audio]');
 if(play){speak(play.dataset.audio);if(play.dataset.vocab!==undefined){const n=Number(play.dataset.vocab);if(!state.vocabPlayed.includes(n))state.vocabPlayed.push(n);persist();const row=play.closest('tr');const status=row?.querySelector('.ml-heard')||row?.querySelector('td:last-child');if(row){const button=row.querySelector('[data-audio]');if(button){button.classList.add('played');button.title='Đã nghe · Bấm để nghe lại';}}const count=$('app').querySelector('.ml-card .ml-muted');if(count)count.textContent=state.vocabPlayed.length+'/'+lesson.vocabulary.length+' từ/cụm từ đã được nghe.';const next=$('app').querySelector('[data-next]');if(next&&state.vocabPlayed.length===lesson.vocabulary.length)next.disabled=false;}return;}
 if(ev.target.closest('[data-check="A"]')){grade('A');return;}
 if(ev.target.closest('[data-check="B"]')){grade('B');return;}
 if(ev.target.closest('[data-next]')){if(state.phase===1&&state.vocabPlayed.length===lesson.vocabulary.length)state.phase=2;else if(state.phase===2&&state.verifiedA)state.phase=3;else if(state.phase===3&&state.verifiedB)state.phase=4;render();return;}
 if(ev.target.closest('[data-back]')){state.phase=Math.max(1,state.phase-1);render();return;}
 if(ev.target.closest('[data-finish]')){if(!lesson.mapTest.questions.every(q=>String(state.mapAnswers[q[0]]||'').trim()))return;state.complete=true;persist();window.location.href='../';return;}
});
$('app').addEventListener('input',ev=>{
 const el=ev.target;
 if(el.matches('[data-answer]')){const which=el.dataset.answer,i=el.dataset.index;const bucket=which==='A'?state.answersA:state.answersB;bucket[i]=el.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,1);if(which==='A')state.verifiedA=false;else state.verifiedB=false;persist();}
 if(el.matches('[data-map-answer]')){state.mapAnswers[el.dataset.mapAnswer]=el.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,1);persist();const btn=$('[data-finish]');if(btn)btn.disabled=!lesson.mapTest.questions.every(q=>String(state.mapAnswers[q[0]]||'').trim());}
});
render();
})();