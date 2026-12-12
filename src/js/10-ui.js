/* ================= UI primitives ================= */
let keyHandler=null;
function modal(html,onMount,cls=''){
  const m=$('#modal');m.innerHTML=`<div class="sheet ${cls}">${html}</div>`;m.classList.add('open');
  if(onMount)onMount(m.firstElementChild);
}
let modalCleanup=null; // set by a modal that holds something open (e.g. the microphone)
function closeModal(){if(typeof modalCleanup==='function'){const f=modalCleanup;modalCleanup=null;try{f()}catch(e){}}const m=$('#modal');m.classList.remove('open');m.innerHTML='';keyHandler=null}
const modalOpen=()=>$('#modal').classList.contains('open');
function toast(msg,kind='',opt={}){
  const t=document.createElement('div');t.className='toast '+kind;
  const s=document.createElement('span');s.textContent=msg;t.append(s);
  if(opt.undo){const b=document.createElement('button');b.textContent='Undo';b.onclick=()=>{opt.undo();t.remove()};t.append(b)}
  const box=$('#toasts');box.append(t);while(box.children.length>3)box.firstElementChild.remove();
  setTimeout(()=>t.remove(),opt.undo?8000:3800);
  if(kind==='fail'&&navigator.vibrate)try{navigator.vibrate([60,40,60])}catch(e){}
}
// a reading saved by mistake can be taken back within a few seconds; later it must be voided with a reason
function undoRec(r){state.records=state.records.filter(x=>x.id!==r.id);save();render();toast('Reading removed')}
const savedToast=(r,label)=>toast(`${label}: ${fmtT(r.temp)} · ${RES[r.result]}`,r.result==='pass'?'':r.result,{undo:()=>undoRec(r)});
function beep(){
  if(!state.settings.sound)return;
  try{const ctx=window._ac||(window._ac=new (window.AudioContext||window.webkitAudioContext)());
    [0,.25].forEach(off=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=880;o.connect(g);g.connect(ctx.destination);
      g.gain.setValueAtTime(.18,ctx.currentTime+off);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+off+.22);o.start(ctx.currentTime+off);o.stop(ctx.currentTime+off+.25)})}catch(e){}
}
const mh=(title,sub)=>`<div class="mh"><div><h3>${esc(title)}</h3>${sub?`<p class="muted">${esc(sub)}</p>`:''}</div><button class="x" data-k="cancel" aria-label="Close">×</button></div>`;

