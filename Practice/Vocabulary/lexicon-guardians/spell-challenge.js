/* Lexicon Guardians — Rune Spell mini-game.
   Original 5x5 adjacent-letter spelling challenge with carry-over ember tiles. */
(()=>{'use strict';
if(window.LexiconSpellChallenge)return;
const SIZE=5,LETTERS='EEEEAAAAARRRRIIIIOOOONNNNTTTTSSSSLLLLCCCCUUUUDDDDPPPPMMMGGHHBBFFYYWVKJXQZ';
const pick=a=>a[Math.floor(Math.random()*a.length)];
const el=id=>document.getElementById(id);
let active=null,dragging=false,lastPointerCell=-1;
const root=document.createElement('section');
root.id='spellChallenge';root.hidden=true;
root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby','spellTitle');
root.innerHTML='<div class="spell-backdrop"></div><div class="spell-dialog">'+
 '<div class="spell-topline"><span class="spell-kicker">LEXICA · RUNE SPELL</span><span class="spell-chain" id="spellChainLabel">EMBER CHAIN ×1</span><button type="button" class="spell-close" id="spellClose" aria-label="Đóng">×</button></div>'+
 '<div class="spell-heading"><div><span class="spell-eyebrow">PHÉP ĐÁNH VẦN</span><h2 id="spellTitle">Đánh thức cổ ngữ</h2><p id="spellClue"></p></div><div class="spell-rune">✦</div></div>'+
 '<div class="spell-example" id="spellExample"></div>'+
 '<div class="spell-board-wrap"><div class="spell-board-heading"><span>TRACE THE RUNE</span><small>Chạm hoặc kéo qua các chữ liền kề · cho phép đi chéo</small></div><div class="spell-board" id="spellBoard" aria-label="Bảng chữ cái 5 nhân 5"></div></div>'+
 '<div class="spell-word-row"><span>YOUR SPELL</span><strong id="spellCurrent">—</strong><small id="spellLength">0 chữ</small></div>'+
 '<div class="spell-feedback" id="spellFeedback" aria-live="polite">Nối các chữ để tạo thành từ đúng với gợi ý.</div>'+
 '<div class="spell-actions"><button type="button" class="spell-btn quiet" id="spellUndo">↶ Hoàn tác</button><button type="button" class="spell-btn quiet" id="spellReset">Xóa đường đi</button><button type="button" class="spell-btn primary" id="spellSubmit">GIẢI PHÓNG PHÉP THUẬT ✦</button></div>'+
 '<div class="spell-footnote">Ô lửa cam là dấu vết từ lần đánh vần trước. Nối qua chúng để tăng Ember Chain.</div></div>';
document.body.append(root);
const board=el('spellBoard'),current=el('spellCurrent'),length=el('spellLength'),feedback=el('spellFeedback');
function neighbours(a,b){const ar=Math.floor(a/SIZE),ac=a%SIZE,br=Math.floor(b/SIZE),bc=b%SIZE;return Math.max(Math.abs(ar-br),Math.abs(ac-bc))===1}
function findPath(word,preferred){
 const total=SIZE*SIZE,starts=[...new Set([...(preferred||[]).filter(n=>n>=0&&n<total),...Array.from({length:total},(_,i)=>i).sort(()=>Math.random()-.5)])];
 for(const start of starts){
  const used=new Set([start]),path=[start];
  function walk(pos){
   if(path.length===word.length)return true;
   const row=Math.floor(pos/SIZE),col=pos%SIZE,options=[];
   for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){
    if(!dr&&!dc)continue;const nr=row+dr,nc=col+dc;
    if(nr<0||nr>=SIZE||nc<0||nc>=SIZE)continue;
    const n=nr*SIZE+nc;if(!used.has(n))options.push(n);
   }
   options.sort(()=>Math.random()-.5);
   for(const n of options){used.add(n);path.push(n);if(walk(n))return true;path.pop();used.delete(n)}
   return false;
  }
  if(walk(start))return path.slice();
 }
 const snake=[];for(let row=0;row<SIZE;row++){const cols=Array.from({length:SIZE},(_,col)=>col);if(row%2)cols.reverse();cols.forEach(col=>snake.push(row*SIZE+col))}return snake.slice(0,Math.min(word.length,total));
}
function buildBoard(word,embers){
 const path=findPath(word,embers),letters=Array(SIZE*SIZE).fill('');
 path.forEach((index,i)=>letters[index]=word[i]);
 for(let i=0;i<letters.length;i++)if(!letters[i])letters[i]=pick(LETTERS);
 return {letters,path};
}
function render(){
 if(!active)return;
 board.innerHTML=active.letters.map((letter,index)=>{
  const p=active.path.indexOf(index),ember=active.embers.includes(index),last=p===active.path.length-1;
  let cls='spell-cell'+(ember?' ember':'')+(p>=0?' selected':'')+(last?' last':'');
  return '<button type="button" class="'+cls+'" data-cell="'+index+'" aria-label="Chữ '+letter+(ember?' · ô lửa':'')+'">'+letter+(p>=0?'<i>'+(p+1)+'</i>':'')+(ember?'<b class="ember-mark">✦</b>':'')+'</button>';
 }).join('');
 const text=active.path.map(i=>active.letters[i]).join('');
 current.textContent=text||'—';length.textContent=active.path.length+' chữ';
 el('spellUndo').disabled=!active.path.length;el('spellReset').disabled=!active.path.length;
}
function setFeedback(message,kind){feedback.textContent=message;feedback.className='spell-feedback '+(kind||'info')}
function choose(index){
 if(!active||!Number.isInteger(index))return;
 const at=active.path.indexOf(index);
 if(at>=0){if(at<active.path.length-1){active.path=active.path.slice(0,at+1);render()}return}
 if(active.path.length&&!neighbours(active.path[active.path.length-1],index)){setFeedback('Chọn một ô ở cạnh ô vừa nối nhé. Có thể đi chéo.','bad');return}
 active.path.push(index);render();setFeedback('Đang ghép chữ…','info');
}
function cellFromPoint(x,y){const node=document.elementFromPoint(x,y)?.closest?.('[data-cell]');return node&&board.contains(node)?Number(node.dataset.cell):-1}
function onDown(event){const cell=event.target.closest('[data-cell]');if(!cell||!active)return;event.preventDefault();dragging=true;lastPointerCell=Number(cell.dataset.cell);choose(lastPointerCell)}
function onMove(event){if(!dragging||!active)return;const index=cellFromPoint(event.clientX,event.clientY);if(index>=0&&index!==lastPointerCell){lastPointerCell=index;choose(index)}}
function onUp(){dragging=false;lastPointerCell=-1}
board.addEventListener('pointerdown',onDown);
document.addEventListener('pointermove',onMove,{passive:true});
document.addEventListener('pointerup',onUp);document.addEventListener('pointercancel',onUp);
el('spellUndo').addEventListener('click',()=>{if(active?.path.length){active.path.pop();render();setFeedback('Đã lùi một chữ.','info')}});
el('spellReset').addEventListener('click',()=>{if(active){active.path=[];render();setFeedback('Đường đi đã được xóa. Thử lại nhé.','info')}});
function finish(result){const callback=active?.onComplete;active=null;dragging=false;root.hidden=true;if(typeof callback==='function')callback(result)}
function submit(){
 if(!active)return;const attempt=active.path.map(i=>active.letters[i]).join('');
 if(!attempt){setFeedback('Hãy nối các chữ trước khi giải phóng phép thuật.','bad');return}
 active.attempts++;
 if(attempt===active.word){
  const touched=active.path.some(i=>active.embers.includes(i)),level=touched?Math.min(4,active.chainLevel+1):0;
  const multiplier=1+(level*.5),result={correct:true,word:active.word,path:active.path.slice(),chained:touched,chainLevel:level,multiplier,attempts:active.attempts};
  setFeedback('✓ CỔ NGỮ ĐƯỢC KÍCH HOẠT · '+(touched?'EMBER CHAIN ×'+multiplier:'SPELL SURGE'),'good');
  root.classList.add('spell-success');setTimeout(()=>{root.classList.remove('spell-success');finish(result)},430);
 }else if(active.attempts>=2){
  setFeedback('✕ Cổ ngữ chưa chính xác. Từ này sẽ trở lại trong trận tiếp theo.','bad');
  const result={correct:false,word:active.word,path:active.path.slice(),attempts:active.attempts};setTimeout(()=>finish(result),500);
 }else{
  setFeedback('Chưa đúng chính tả. Hãy thử lần nữa — em còn một lượt.','bad');active.path=[];render();
 }
}
el('spellSubmit').addEventListener('click',submit);
el('spellClose').addEventListener('click',()=>finish({cancelled:true,attempts:active?.attempts||0}));
root.querySelector('.spell-backdrop').addEventListener('click',()=>finish({cancelled:true,attempts:active?.attempts||0}));
document.addEventListener('keydown',event=>{
 if(root.hidden||!active)return;
 if(event.key==='Escape'){finish({cancelled:true,attempts:active.attempts});return}
 if(event.key==='Enter'){event.preventDefault();submit()}
 if(event.key==='Backspace'){event.preventDefault();active.path.pop();render()}
});
function open(options){
 if(!options||!String(options.word||'').trim())return false;
 const word=String(options.word).normalize('NFKC').trim().toUpperCase();if(!/^[A-Z]{3,25}$/.test(word))return false;
 const embers=Array.isArray(options.emberCells)?options.emberCells.slice(0,SIZE*SIZE):[];
 const boardState=buildBoard(word,embers);
 active={word,letters:boardState.letters,path:[],embers,chainLevel:Number(options.chainLevel)||0,attempts:0,onComplete:options.onComplete};
 el('spellClue').textContent=options.clue||'Hãy đánh vần từ vựng được ôn trong Sách Phép.';
 const example=String(options.example||'').trim(),re=new RegExp(word,'i');
 el('spellExample').textContent=example?example.replace(re,'________'):'Nhớ lại từ vựng từ gợi ý phía trên.';
 el('spellChainLabel').textContent=embers.length?'EMBER CHAIN CÓ THỂ KÍCH HOẠT':'EMBER CHAIN ×1';
 el('spellTitle').textContent='Ghép cổ ngữ để tạo phép';el('spellSubmit').disabled=false;
 setFeedback('Nối các chữ liền kề để đánh vần từ đúng.','info');render();root.hidden=false;root.classList.remove('spell-success');el('spellSubmit').focus();return true;
}
window.LexiconSpellChallenge={open,close:()=>{if(active)finish({cancelled:true,attempts:active.attempts})}};
})();