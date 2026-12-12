/* ================= sign-in PINs: optional, so "signed by" means that person, and Settings needs a manager =================
   A 4-digit PIN is about who signed, not secrecy: someone who copies the tablet's data could try all 10,000.
   PINs are kept salted and hashed, so they can't simply be read off a backup file. The first time someone signs
   in after PINs are switched on, they choose their own. A manager can clear anyone's PIN in Settings, and the
   recovery code shown when PINs are switched on unlocks Settings if every manager forgets theirs. */
let userAuth=null,mgrUntil=0,pinFails=0,pinWaitUntil=0; // userAuth is 'pin' once the person signed in with it (this window only)
const pinsOn=()=>!!state.settings.pinsOn;
const hasPin=n=>!!state.settings.pins?.[n];
const isManager=n=>!!n&&(state.settings.managers||[]).includes(n);
const pinManagers=()=>(state.settings.managers||[]).filter(n=>state.settings.staff.includes(n)&&hasPin(n));
const pinHash=(pin,salt=uid())=>salt+':'+sha256(salt+':'+pin);
const pinMatch=(h,pin)=>!!h&&pinHash(pin,h.split(':')[0])===h;
const pinOk=(n,pin)=>pinMatch(state.settings.pins?.[n],pin);
// Settings is locked when PINs are on, until a manager signs in or unlocks it (for 10 minutes)
const settingsLocked=()=>pinsOn()&&pinManagers().length>0&&Date.now()>=mgrUntil&&!(isManager(state.user)&&userAuth==='pin');

// a keypad for a PIN: resolves with the PIN, or null if cancelled; check(pin) false means "wrong, try again"
function askPin({title,sub,check,len=4,extra=''}){
  return new Promise(res=>{let v='';
    modal(`${mh(title,sub)}<div class="pin-dots" aria-hidden="true">${'<i></i>'.repeat(len)}</div><p class="pin-msg muted" role="status" aria-live="polite"></p>
      <div class="kp pin-kp">${['1','2','3','4','5','6','7','8','9','','0','del'].map(k=>k?`<button data-k="${k}"${k==='del'?' aria-label="Delete"':''}>${k==='del'?'⌫':k}</button>`:'<span></span>').join('')}</div>${extra}`,el=>{
      const dots=$$('.pin-dots i',el),msg=$('.pin-msg',el);
      const upd=()=>dots.forEach((d,i)=>d.classList.toggle('on',i<v.length));
      const press=k=>{
        if(k==='cancel'){closeModal();res(null);return}
        if(k==='del'){v=v.slice(0,-1);upd();return}
        if(k==='recover'){closeModal();res('recover');return}
        if(!/^\d$/.test(k)||v.length>=len)return;
        if(Date.now()<pinWaitUntil){msg.textContent=`Too many wrong tries. Wait ${Math.ceil((pinWaitUntil-Date.now())/1000)} seconds.`;return}
        v+=k;upd();if(v.length<len)return;
        if(!check||check(v)){pinFails=0;closeModal();res(v);return}
        if(++pinFails>=5){pinFails=0;pinWaitUntil=Date.now()+30000}
        msg.textContent='That isn’t right. Try again.';v='';setTimeout(upd,150);try{navigator.vibrate?.(80)}catch(e){}};
      el.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)press(b.dataset.k)});
      keyHandler=e=>{if(e.key==='Escape')press('cancel');else if(e.key==='Backspace')press('del');else if(/^\d$/.test(e.key))press(e.key)};
      $('.pin-kp button',el)?.focus();
    },'pin');
  });
}
async function newPin(name){
  const a=await askPin({title:`Choose a PIN for ${first(name)}`,sub:'Four numbers only you know. You type it each time you sign in.'});if(!a)return false;
  const b=await askPin({title:'Type it again',sub:'To check it.',check:p=>p===a});if(!b)return false;
  (state.settings.pins||(state.settings.pins={}))[name]=pinHash(a);save();toast(`PIN saved for ${first(name)}`);return true}
// signing in: with PINs on, the person's PIN, or a new one the first time
async function verifySignIn(name){
  userAuth=null;if(!pinsOn())return true;
  if(!hasPin(name)){if(!await newPin(name))return false}
  else if(!await askPin({title:`${first(name)}, your PIN`,sub:'Checks are signed in your name.',check:p=>pinOk(name,p)}))return false;
  userAuth='pin';return true}
// a manager's PIN, for Settings, archiving and restoring
async function managerOk(){
  if(!settingsLocked()){if(pinsOn())mgrUntil=Math.max(mgrUntil,Date.now()+10*MIN);return true}
  const M=pinManagers();
  const who=M.length===1?M[0]:await new Promise(res=>modal(`${mh('A manager’s PIN is needed','Settings, archiving and restoring need a manager.')}
    <div class="staff">${M.map(n=>`<button data-u="${esc(n)}"><span class="avatar">${esc(initials(n))}</span>${esc(n)}</button>`).join('')}</div>`,el=>{
      el.addEventListener('click',e=>{const b=e.target.closest('[data-u]');if(b){closeModal();res(b.dataset.u)}else if(e.target.closest('[data-k=cancel]')){closeModal();res(null)}});
      keyHandler=e=>{if(e.key==='Escape'){closeModal();res(null)}}}));
  if(!who)return false;
  const recovery=state.settings.pinRecovery?'<p class="muted" style="text-align:center;margin:10px 0 0"><button class="tour-link" data-k="recover">Every manager forgot their PIN?</button></p>':'';
  let p=await askPin({title:`${first(who)}, your PIN`,sub:'To open Settings for the next 10 minutes.',check:x=>pinOk(who,x),extra:recovery});
  if(p==='recover')p=await askPin({title:'Recovery code',sub:'The 8-digit code shown when PINs were switched on.',len:8,check:x=>pinMatch(state.settings.pinRecovery,x)});
  if(!p)return false;mgrUntil=Date.now()+10*MIN;return true}

V.locked=()=>`<header class="page-h"><div><h1>Settings</h1><p class="muted">Sign-in PINs are on, so Settings needs a manager.</p></div></header>
  <section class="card"><p>Settings change how checks are judged and who signs them, so a manager’s PIN is needed to open them.</p><button class="btn primary" data-act="unlockSettings">Open with a manager’s PIN</button></section>`;
A.unlockSettings=async()=>{if(await managerOk())render()};
A.pinsToggle=async()=>{const S=state.settings;
  if(S.pinsOn){if(!await askConfirm('Switch sign-in PINs off?','Anyone will be able to sign in as anyone, and open Settings. PINs already chosen are kept for next time.','Switch off',true))return;S.pinsOn=false;save();render();return}
  const M=(S.managers||[]).filter(n=>S.staff.includes(n));
  if(!M.length){toast('Tick at least one manager first','warn');return}
  if(!M.some(hasPin)){const who=M.includes(state.user)?state.user:M[0];if(!await askConfirm(`${first(who)} needs a PIN first`,'A manager’s PIN is what opens Settings once PINs are on.','Choose the PIN'))return;if(!await newPin(who))return}
  const code=[...crypto.getRandomValues(new Uint8Array(8))].map(b=>b%10).join('');
  S.pinRecovery=pinHash(code);S.pinsOn=true;mgrUntil=Date.now()+10*MIN;if(isManager(state.user)&&hasPin(state.user))userAuth='pin';save();render();
  modal(`${mh('PINs are on','Write this recovery code down and keep it in the office, away from the tablet.')}<p class="pin-code">${code.slice(0,4)} ${code.slice(4)}</p>
    <p class="muted">If every manager forgets their PIN, this code opens Settings. It is shown only now.</p><div class="mf"><button class="btn primary" data-k="cancel">I’ve written it down</button></div>`,el=>{
    el.addEventListener('click',e=>{if(e.target.closest('[data-k]'))closeModal()})})};
A.pinManager=d=>{const S=state.settings,n=d.v,m=new Set(S.managers||[]);
  if(m.has(n)){m.delete(n);if(S.pinsOn&&![...m].some(x=>S.staff.includes(x)&&hasPin(x))){toast('Keep at least one manager with a PIN while PINs are on','warn');render();return}}else m.add(n);
  S.managers=[...m];save();render()};
A.pinReset=async d=>{const n=d.v;if(!await askConfirm(`Clear ${first(n)}’s PIN?`,'They choose a new one the next time they sign in.','Clear PIN',true))return;
  if(pinsOn()&&isManager(n)&&pinManagers().length===1){toast('This is the only manager with a PIN. Make someone else a manager first.','warn');return}
  delete state.settings.pins[n];save();render();toast('PIN cleared')};
A.pinSet=async d=>{if(await newPin(d.v))render()};
function pinsCard(){const S=state.settings,on=pinsOn();
  return `<section class="card" id="sec-pins"><div class="card-h"><h2>Sign-in PINs</h2><span class="pill ${on?'done':''}">${on?'On':'Off'}</span></div>
    <p class="muted" style="margin:-4px 0 12px;font-size:13.5px">With PINs on, everyone signs in with their own 4-digit PIN, so a signature on a check means that person, and records made after a PIN sign-in are marked as such. Settings, archiving and restoring need a manager. The first time someone signs in, they choose their PIN.</p>
    <table class="pins"><thead><tr><th>Staff</th><th>Manager</th><th>PIN</th></tr></thead><tbody>${S.staff.map(n=>`<tr><td>${esc(n)}</td>
      <td><input type="checkbox" class="pin-mgr" data-act="pinManager" data-v="${esc(n)}" ${isManager(n)?'checked':''} aria-label="${esc(n)} is a manager"></td>
      <td>${hasPin(n)?`Set <button class="btn sm" data-act="pinReset" data-v="${esc(n)}">Clear</button>`:`<span class="muted">Not set</span> ${n===state.user?`<button class="btn sm" data-act="pinSet" data-v="${esc(n)}">Choose</button>`:''}`}</td></tr>`).join('')}</tbody></table>
    <div class="row" style="margin-top:10px"><button class="btn ${on?'':'primary'}" data-act="pinsToggle">${on?'Switch PINs off':'Switch PINs on'}</button></div></section>`}
