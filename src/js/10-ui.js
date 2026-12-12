/* ================= UI primitives ================= */
let keyHandler=null;
// pop-ups are proper dialogs: announced with their title, focus moves in (to the sheet itself, so a tablet's
// keyboard doesn't pop up over the buttons), Tab stays inside, the page behind is inert, and focus goes back
// to where it was when the pop-up closes
let modalReturn=null;
function modal(html,onMount,cls=''){
  const m=$('#modal');if(!modalOpen())modalReturn=document.activeElement;
  m.innerHTML=`<div class="sheet ${cls}" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`;m.classList.add('open');
  const sh=m.firstElementChild,h=sh.querySelector('h3');if(h){h.id='modal-title';sh.setAttribute('aria-labelledby','modal-title')}
  $$('body>aside,body>main').forEach(e=>e.inert=true);
  if(onMount)onMount(sh);
  if(!sh.contains(document.activeElement))sh.focus({preventScroll:true});
}
document.addEventListener('keydown',e=>{if(e.key!=='Tab'||!modalOpen())return;
  const f=$$('#modal .sheet :is(button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])):not([disabled]):not([hidden])').filter(x=>x.offsetParent!==null);
  if(!f.length){e.preventDefault();return}
  const a=document.activeElement,i=f.indexOf(a);
  if(e.shiftKey&&(i<=0)){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&(i===-1||i===f.length-1)){e.preventDefault();f[0].focus()}});
let modalCleanup=null; // set by a modal that holds something open (e.g. the microphone)
function closeModal(){if(typeof modalCleanup==='function'){const f=modalCleanup;modalCleanup=null;try{f()}catch(e){}}const m=$('#modal');m.classList.remove('open');m.innerHTML='';keyHandler=null;
  $$('body>aside,body>main').forEach(e=>e.inert=false);
  const r=modalReturn;modalReturn=null;if(r&&r.isConnected&&r.focus)try{r.focus({preventScroll:true})}catch(e){}}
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

