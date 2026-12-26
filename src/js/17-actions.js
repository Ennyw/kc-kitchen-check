/* ================= actions ================= */
A.switchUser=()=>chooseUser();
A.themeToggle=()=>{setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');if(curView()==='settings')render()};
A.theme=d=>{setTheme(d.v);render()};
A.railToggle=()=>{const o=!document.body.classList.contains('rail-open');try{localStorage.setItem(railKey,o?'open':'closed')}catch(e){}applyRail()};
/* the Windows app (desktop/kc_app.py) offers updates through window.pywebview.api; in a browser none of this runs */
const desk={info:null};
async function deskCheck(){const api=window.pywebview?.api;if(!api)return;
  try{desk.info=await api.info()}catch(e){return}
  const el=$('#appUpd');if(!el)return;const u=desk.info?.update,av=desk.info?.portable&&desk.info.available;
  // the zip version installs nothing: it says a new version is out and opens the download
  if(av){el.classList.add('on');el.innerHTML=`<b>Version ${esc(av)} is available</b><small class="muted" style="display:block;margin:-2px 0 6px">Download the new zip and extract it over this folder. Your records stay.</small><button class="btn sm primary" data-act="appDownload">Download</button>`;return}
  el.classList.toggle('on',!!u);el.innerHTML=u?`<b>Version ${esc(u)} is ready</b><small class="muted" style="display:block;margin:-2px 0 6px">Installs when KC closes</small><button class="btn sm primary" data-act="appUpdate">Restart now</button>`:''}
window.addEventListener('pywebviewready',()=>{deskCheck();setInterval(deskCheck,30*MIN)});
setTimeout(deskCheck,5000); // the app's check for updates takes a few seconds after the window opens
A.appDownload=()=>{window.pywebview?.api?.open_download?.()};
A.appUpdate=async()=>{const api=window.pywebview?.api;if(!api)return;
  if(!await askConfirm('Restart KC to update?','KC closes, updates and opens again in about a minute. Nothing you have saved is lost.','Restart now'))return;
  const r=await api.install_update();if(!r.ok)toast(r.error||'The update could not be installed','fail')};
// on a website (https, not inside another page) KC can be added to the home screen and opens with no signal
/* installing KC as an app on a phone, tablet or computer: Chrome and Edge offer it through beforeinstallprompt; Safari on
   iPhone and iPad has no prompt, so Settings says how (Share, then Add to Home Screen) */
const install={prompt:null};
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const iosSafari=()=>/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();install.prompt=e;if(location.hash.startsWith('#settings')&&!modalOpen())render()});
addEventListener('appinstalled',()=>{install.prompt=null;toast('KC is installed. Open it from your home screen or app list.');if(location.hash.startsWith('#settings'))render()});
A.installApp=async()=>{const p=install.prompt;if(!p)return;install.prompt=null;p.prompt();try{await p.userChoice}catch(e){}render()};
function installCard(){
  if(standalone()||window.pywebview||EMBED||location.protocol==='file:')return'';
  const body=install.prompt?`<p class="muted">Opens from the home screen or app list in its own window, works with no signal, and keeps the same records as this browser.</p><button class="btn primary" data-act="installApp">Install KC</button>`
    :iosSafari()?`<p class="muted">In Safari, tap <b>Share</b> then <b>Add to Home Screen</b>. KC then opens full screen and works with no signal, and Safari won't clear its records after a week unused. The home-screen app keeps its own records, apart from Safari's: to move what's here, save a full backup first and restore it there.</p>`
    :`<p class="muted">In Chrome or Edge, open the browser menu and choose <b>Install KC</b> (or <b>Add to Home screen</b> on Android). KC then opens in its own window and works with no signal.</p>`;
  return `<section class="card"><div class="card-h"><h2>Use KC as an app</h2></div>${body}</section>`}
if(location.protocol==='https:'&&window.top===window&&'serviceWorker' in navigator&&!TEST){
  const l=document.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';document.head.appendChild(l);
  addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}
A.logTemp=async d=>{
  const u=state.settings.units.find(x=>x.id===d.id);if(!u)return;
  const t=await askTemp({title:u.name,kind:u.type,hint:lastHint(r=>r.kind==='temp'&&r.unitId===u.id)});if(t==null)return;
  const result=judge(u.type,t);let action;
  if(result!=='pass'){const c=await askChoice({title:result==='fail'?`${u.name} is too warm`:`${u.name} is borderline`,sub:`${fmtT(t)} — ${rule(u.type)}. What did you do?`,options:ACTIONS.unit});
    action=c?[...c.choices,c.note].filter(Boolean).join(' · '):''}
  const rec=addRec({kind:'temp',unitId:u.id,unitName:u.name,unitType:u.type,slot:curSlot(),temp:t,result,action});
  render();savedToast(rec,u.name);
};
A.addAction=async d=>{
  const r=state.records.find(x=>x.id===d.id);if(!r)return;
  const [,desc,v]=describe(r);
  const opts={temp:ACTIONS.unit,salad:ACTIONS.salad,goodsin:ACTIONS.goods,rotis:ACTIONS.hold}[r.kind]||ACTIONS[r.check]||ACTIONS.unit;
  const c=await askChoice({title:`${desc} · ${v}`,sub:`Logged ${fmtTime(r.ts)} by ${first(r.user)}. What was done about it?`,options:opts,cancel:'Cancel'});
  if(!c)return;r.action=[...c.choices,c.note].filter(Boolean).join(' · ');r.actionBy=state.user;r.actionTs=Date.now();save();render();toast('Corrective action recorded');
};
A.giPick=d=>{ui.gi.supplier=d.v;const o=giOrder(d.v);if(o&&!ui.gi.lines)ui.gi.lines=o.lines.map(l=>({code:l.code||'',name:l.name,ordered:l.qty,noted:null,got:l.qty}));render();$('select[data-bind="gi.supplier"]')?.scrollIntoView({behavior:'smooth',block:'center'})};
A.giMissed=async d=>{
  const c=await askChoice({title:`${d.v}: didn't arrive?`,sub:'This closes today’s delivery check and is kept in the records.',options:['Supplier told us it is late','No contact from supplier','Cancelled the order','Arrived at another site'],multi:false,confirm:'Mark as not arrived',cancel:'Cancel'});
  if(!c)return;addRec({kind:'goodsin',supplier:d.v,outcome:'missed',note:[c.choices[0],c.note].filter(Boolean).join(' · '),result:'info'});render();toast(`${d.v} marked as not arrived`);
};
// records are never deleted after the fact: a wrong entry is voided, with who, when and why kept on it
const VOIDABLE=['temp','salad','probe','goodsin','checklist','calibration','label','photo'];
A.voidRec=async d=>{
  const r=state.records.find(x=>x.id===d.id);if(!r)return;
  const [,desc,v]=describe(r);
  const c=await askChoice({title:'Void this record?',sub:`${desc} ${v} · ${fmtTime(r.ts)} by ${first(r.user)}. It stays in the log, crossed out, with your reason.`,options:['Typed the wrong number','Logged against the wrong unit or item','Duplicate entry','Logged by mistake'],multi:false,confirm:'Void record',cancel:'Cancel',noteLabel:'Anything to add? (optional)'});
  if(!c)return;
  r.void={by:state.user||'Unknown',ts:Date.now(),reason:[c.choices[0],c.note].filter(Boolean).join(' · ')};save();render();toast('Record voided. Log the correct reading if needed.');
};
A.logSalad=async d=>{
  const item=d.v,t=await askTemp({title:`Salad bar · ${item}`,sub:LIM().chill.max>LIM().chill.target?`Probe the centre of the item. Target ${deg(LIM().chill.target)} or below; above ${deg(LIM().chill.max)} it must come off the bar.`:`Probe the centre of the item. Above ${deg(LIM().chill.max)} it must come off the bar.`,kind:'display',hint:lastHint(r=>r.kind==='salad'&&r.item===item)});if(t==null)return;
  const result=judge('display',t);let action;
  if(result!=='pass'){const c=await askChoice({title:result==='fail'?`${item} is too warm`:`${item} is borderline`,sub:`${fmtT(t)} on the salad bar. What did you do?`,options:ACTIONS.salad});action=c?[...c.choices,c.note].filter(Boolean).join(' · '):''}
  const rec=addRec({kind:'salad',item,slot:curSlot(),temp:t,result,action});
  render();savedToast(rec,item);
};
A.rotisLoad=async()=>{
  const S=state.settings.rotis,busy=new Set(state.batches.map(b=>b.spit));
  const free=[...Array(S.spits)].map((_,i)=>i+1).filter(n=>!busy.has(n));
  if(!free.length)return toast('All spits are in use. Finish a batch first.','warn');
  const r=await askQty({title:'Load new batch',sub:`Starts the ${S.cookMins}-minute cook timer.`,value:S.defaultQty,min:1,max:40,confirm:'Start cooking',
    extra:`<div class="fld"><span>Spit</span><div class="seg" data-extra="spit">${free.map((n,i)=>`<button data-v="${n}" class="${i===0?'on':''}">Spit ${n}</button>`).join('')}</div></div>`});
  if(!r)return;
  const b={id:uid(),spit:+r.spit||free[0],qty:r.n,loadTs:Date.now(),loadUser:state.user,status:'cooking',checks:[],reheated:false};
  state.batches.push(b);addRec({kind:'rotis',batchId:b.id,spit:b.spit,event:'load',qty:b.qty,result:'info'});
  toast(`Spit ${b.spit} loaded · ${b.qty} birds`);render();
};
A.rotisCook=async d=>{
  const b=state.batches.find(x=>x.id===d.id);if(!b)return;
  const t=await askTemp({title:`Spit ${b.spit} · core temperature`,sub:`Probe the thickest part of the thigh on 2 birds and enter the lowest reading. Must be ${deg(LIM().cook)} or above.`,kind:'cook'});if(t==null)return;
  const result=judge('cook',t);
  if(result==='pass'){b.status='holding';b.cookTemp=t;b.cookTs=Date.now();b.holdStart=Date.now();addRec({kind:'rotis',batchId:b.id,spit:b.spit,event:'cook',temp:t,result});toast(`Spit ${b.spit} cooked at ${fmtT(t)} · hold timer started`)}
  else{addRec({kind:'rotis',batchId:b.id,spit:b.spit,event:'cook',temp:t,result,action:'Continued cooking and re-probed'});toast(`${fmtT(t)} is below ${deg(LIM().cook)}. Keep cooking and probe again.`,'fail')}
  save();render();
};
A.rotisHold=async d=>{
  const b=state.batches.find(x=>x.id===d.id);if(!b)return;
  const t=await askTemp({title:`Spit ${b.spit} · hold check`,kind:'hold'});if(t==null)return;
  if(judge('hold',t)==='pass'){b.checks.push({ts:Date.now(),temp:t,user:state.user});addRec({kind:'rotis',batchId:b.id,spit:b.spit,event:'hold',temp:t,result:'pass'});toast(`Hold check OK · ${fmtT(t)}`);save();render();return}
  const opts=b.reheated?['Discarded']:[ACTIONS.hold[0],'Discarded'];
  const c=await askChoice({title:`Spit ${b.spit} has dropped below ${deg(LIM().hold)}`,sub:`${fmtT(t)}. ${b.reheated?'This batch has already been reheated once, so it must be discarded.':`Reheat once to ${deg(LIM().reheat)}, or discard.`}`,options:opts,multi:false,confirm:'Continue'});
  const reheat=c&&c.choices[0].startsWith('Reheat');
  addRec({kind:'rotis',batchId:b.id,spit:b.spit,event:'hold',temp:t,result:'fail',action:c?c.choices[0]:''});
  if(reheat){const t2=await askTemp({title:`Spit ${b.spit} · reheat`,kind:'reheat'});
    if(t2!=null&&judge('reheat',t2)==='pass'){b.reheated=true;b.checks.push({ts:Date.now(),temp:t2,user:state.user});addRec({kind:'rotis',batchId:b.id,spit:b.spit,event:'reheat',temp:t2,result:'pass'});toast(`Reheated to ${fmtT(t2)}`);save();render();return}
    if(t2!=null)toast(`Reheat did not reach ${deg(LIM().reheat)}. Batch discarded.`,'fail');else{save();render();return}}
  if(c){endBatch(b,'discard',b.qty,`Dropped below ${deg(LIM().hold)}`);toast(`Spit ${b.spit} discarded · ${b.qty} birds logged as waste`,'warn')}
  render();
};
A.rotisSold=d=>{const b=state.batches.find(x=>x.id===d.id);if(!b)return;endBatch(b,'sold');toast(`Spit ${b.spit} sold out`);render()};
A.rotisDiscard=async d=>{
  const b=state.batches.find(x=>x.id===d.id);if(!b)return;
  const r=await askQty({title:`Discard spit ${b.spit}`,sub:'How many birds are going in the bin?',value:b.qty,min:0,max:b.qty,confirm:'Log waste & clear spit',
    extra:`<div class="fld"><span>Reason</span><div class="seg" data-extra="reason">${['Hold time reached',`Below ${deg(LIM().hold)}`,'Dropped / damaged','Overcooked'].map((x,i)=>`<button data-v="${x}" class="${i===0?'on':''}">${x}</button>`).join('')}</div></div>`});
  if(!r)return;endBatch(b,'discard',r.n,r.reason);toast(`${r.n} birds logged as waste`,'warn');render();
};
A.probeCheck=d=>{ui.probe.check=d.v;render()};
A.probeItem=d=>probeFood(d.v);
A.probeQuick=d=>{ui.probe.check='cook';probeFood(d.v)};
// pick from a list or type a name
function askItem(title,sub,opts){
  return new Promise(res=>{
    modal(`${mh(title,sub)}<label class="fld"><span>Item</span><input class="inp" id="itemName" placeholder="Type a name, or tap one below" autocomplete="off"></label>
      <div class="picks">${opts.map(o=>`<button type="button" data-pick="${esc(o)}">${esc(o)}</button>`).join('')}</div>
      <div class="mf"><button class="btn" data-k="cancel">Cancel</button><button class="btn primary" data-k="ok">Next</button></div>`,el=>{
      const inp=$('#itemName',el);setTimeout(()=>inp.focus(),50);
      const done=v=>{closeModal();res(v)},go2=()=>{const n=inp.value.trim();if(!n){inp.focus();return}done(n)};
      el.addEventListener('click',e=>{const p=e.target.closest('[data-pick]');if(p){done(p.dataset.pick);return}const k=e.target.closest('[data-k]')?.dataset.k;if(k==='cancel')done(null);if(k==='ok')go2()});
      inp.addEventListener('keydown',e=>{if(e.key==='Enter')go2()});
      keyHandler=e=>{if(e.key==='Escape')done(null)};
    });
  });
}
function coolList(){
  const L=state.cooling||[];if(!L.length)return '<p class="empty">Nothing cooling right now.</p>';
  return `<div class="cool-l">${L.map(c=>{const i=coolInfo(c);return `<div class="cool ${i.late?'late':''}"><div class="cool-m"><b>${esc(c.item)}</b><small>From ${fmtT(c.startTemp)} at ${fmtTime(c.startTs)} · ${esc(first(c.user))}</small></div>
    <div class="cool-t"><small>${i.late?'Over by':'Probe within'}</small><b data-until="${i.due}" data-over="1">${fmtDur(Math.abs(i.left))}</b></div><button class="btn sm ${i.late?'primary':''}" data-act="coolCheck" data-id="${c.id}">Probe</button></div>`}).join('')}</div>`;
}
A.coolStart=async()=>{
  const opts=[...new Set([...state.settings.grillItems.map(g=>g.name),...PROBE_EXTRAS])],S=LIM().cool,due=()=>fmtTime(Date.now()+S[0].mins*MIN);
  const item=await askItem('What are you cooling?',S.length===1?`Starts a ${S[0].mins}-minute timer. It must be ${deg(S[0].t)} or below when you probe it.`:`Starts a timer. ${coolText()}.`,opts);if(!item)return;
  const t=await askTemp({title:`${item}: starting temperature`,sub:'Probe it as it goes into the blast chiller or fridge'});if(t==null)return;
  // a batch keeps the stages it started with, so a change of limits mid-way doesn't move its deadline
  (state.cooling||(state.cooling=[])).push({id:uid(),item,startTs:Date.now(),startTemp:t,user:state.user||'Unknown',...(limId()==='uk'?{}:{stages:S,stage:0})});
  addRec({kind:'probe',item,check:'cool',temp:t,result:'info',note:`Cooling started · probe by ${due()}`});
  render();toast(`${item}: cooling timer started. Probe it by ${due()}.`);
};
A.coolCheck=async d=>{
  const c=(state.cooling||[]).find(x=>x.id===d.id);if(!c)return;
  const i=coolInfo(c),S=coolStages(c);
  const t=await askTemp({title:`${c.item}: cooling check`,sub:`Started ${fmtTime(c.startTs)} at ${fmtT(c.startTemp)}. Must be ${deg(i.target)} or below within ${S.length===1?i.mins+' minutes':i.mins/60+' hours of the start'}.`,kind:'cool'});if(t==null)return;
  const mins=Math.round((Date.now()-c.startTs)/MIN),late=Date.now()>i.due;
  if(t>i.target&&!late){addRec({kind:'probe',item:c.item,check:'cool',temp:t,result:'info',note:`Not cool yet after ${mins} min · timer still running`});render();toast(`${fmtT(t)}: not cool yet. Keep cooling and probe again by ${fmtTime(i.due)}.`,'warn');return}
  // an early stage reached in time: on to the next one
  if(t<=i.target&&!i.last){const nx=S[i.stage+1];c.stage=i.stage+1;
    addRec({kind:'probe',item:c.item,check:'cool',temp:t,result:Date.now()>i.due+10*MIN?'warn':'pass',note:`Cooling stage ${i.stage+1}: ${deg(i.target)} or below in ${mins} min · next ${deg(nx.t)} or below by ${fmtTime(c.startTs+nx.mins*MIN)}`});
    save();render();toast(`${c.item}: ${fmtT(t)}. Now get it to ${deg(nx.t)} or below by ${fmtTime(c.startTs+nx.mins*MIN)}.`);return}
  let result=t<=i.target?'pass':'fail';if(result==='pass'&&Date.now()>i.due+10*MIN)result='warn';
  let action='';
  if(result!=='pass'){const ch=await askChoice({title:`${c.item}: ${fmtT(t)} after ${mins} min`,sub:result==='fail'?'It did not cool in time. What did you do?':'Cool enough, but checked late. What did you do?',options:ACTIONS.cool});action=ch?[...ch.choices,ch.note].filter(Boolean).join(' · '):''}
  addRec({kind:'probe',item:c.item,check:'cool',temp:t,result,action,note:`Cooled from ${fmtT(c.startTemp)} in ${mins} min`});
  state.cooling=state.cooling.filter(x=>x!==c);save();render();
  toast(result==='pass'?`${c.item} cooled to ${fmtT(t)} in ${mins} min`:`${c.item} logged with a corrective action`,result==='pass'?'':'warn');
};
A.probeOther=()=>{
  modal(`${mh('Probe another item')}<label class="fld"><span>Item name</span><input class="inp" id="otherName" placeholder="e.g. Halloumi skewer" autocomplete="off"></label>
    <div class="mf"><button class="btn" data-k="cancel">Cancel</button><button class="btn primary" data-k="ok">Enter temperature</button></div>`,el=>{
    const inp=$('#otherName',el);setTimeout(()=>inp.focus(),50);
    const go2=()=>{const n=inp.value.trim();if(!n){inp.focus();return}closeModal();probeFood(n)};
    el.addEventListener('click',e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(k==='cancel')closeModal();if(k==='ok')go2()});
    inp.addEventListener('keydown',e=>{if(e.key==='Enter')go2()});
  });
};
async function probeFood(item){
  const p=ui.probe;item=String(item||'').trim();if(!item)return;
  const g=p.check==='cook'?grillItem(item):null,target=g?g.target:undefined;
  const t=await askTemp({title:`${item} · ${CHECK[p.check]}`,sub:g?`Core temperature must reach ${target}°C`:undefined,kind:p.check,target});if(t==null)return;
  const result=g?judgeCook(t,target):judge(p.check,t);let action;
  if(result!=='pass'){const c=await askChoice({title:`${item} failed the ${CHECK[p.check].toLowerCase()} check`,sub:`${fmtT(t)} — ${g?`must reach ${target}°C`:rule(p.check)}`,options:ACTIONS[p.check]});action=c?[...c.choices,c.note].filter(Boolean).join(' · '):''}
  const rec=addRec({kind:'probe',item:g?g.name:item,check:p.check,target,temp:t,result,action});render();savedToast(rec,item);
}
A.calibrate=async()=>{
  const ice=await askTemp({title:'Calibration 1 of 2 · iced water',kind:'cal-ice'});if(ice==null)return;
  const boil=await askTemp({title:'Calibration 2 of 2 · boiling water',kind:'cal-boil'});if(boil==null)return;
  const ok=judge('cal-ice',ice)==='pass'&&judge('cal-boil',boil)==='pass';
  addRec({kind:'calibration',probe:'Probe 1',ice,boil,result:ok?'pass':'fail',action:ok?'':'Probe taken out of use, replacement requested'});
  toast(ok?'Probe calibrated OK':'Probe out of tolerance. Take it out of use.',ok?'':'fail');render();
};
A.giTemp=async(d,el)=>{const k=el.dataset.k,t=await askTemp({title:k==='chilled-in'?'Chilled delivery temperature':'Frozen delivery temperature',kind:k});if(t==null)return;ui.gi[k==='chilled-in'?'chilled':'frozen']=t;render()};
A.giAllOk=()=>{const c=ui.gi.checks||(ui.gi.checks={});$$('[data-gc]').forEach(x=>{x.checked=true;c[x.dataset.gc]=true})};
A.giSave=async d=>{
  const g=ui.gi,checks={};$$('[data-gc]').forEach(x=>checks[x.dataset.gc]=x.checked);
  const outcome=d.v,tempRes=[g.chilled!=null?judge('chilled-in',g.chilled):null,g.frozen!=null?judge('frozen-in',g.frozen):null].filter(Boolean);
  if(g.chilled==null&&g.frozen==null){toast('Probe at least one chilled or frozen item first','warn');return}
  const L=g.lines,bad=L?L.filter(l=>lineStatus(l)!=='ok'):[];
  if(L)checks.qty=!bad.length; // the line-by-line check answers "items and quantities match"
  if(outcome==='accepted'&&bad.length){toast(`${bad.length} line${bad.length>1?'s are':' is'} not right. Choose "Accept with issues" or "Reject".`,'warn');return}
  const badChecks=Object.values(checks).some(v=>!v);
  if(outcome==='accepted'&&tempRes.includes('fail')){toast('A temperature failed. Choose "Accept with issues" or "Reject".','warn');return}
  if(outcome==='accepted'&&badChecks){toast('Tick each delivery check you have done, or tap All OK. If one is not OK, choose "Accept with issues".','warn');return}
  let action='';
  if(outcome!=='accepted'){const c=await askChoice({title:outcome==='rejected'?'Rejecting delivery':'Accepting with issues',sub:'Record what was done.',options:ACTIONS.goods});action=c?[...c.choices,c.note].filter(Boolean).join(' · '):''}
  const result=outcome==='rejected'?'fail':outcome==='issues'||tempRes.includes('warn')?'warn':'pass';
  const supName=g.supplier||state.suppliers[0].name,lines=L?L.map(l=>({code:l.code||'',name:l.name,ordered:l.ordered,got:l.got,status:lineStatus(l)})):undefined;
  const note=[g.note||'',bad.length?bad.map(l=>`${GL[lineStatus(l)].t}: ${l.name} (${lineStatus(l)==='extra'?l.got:`${l.got} of ${l.ordered??l.noted??l.got}`})`).join('; '):''].filter(Boolean).join(' · ');
  addRec({kind:'goodsin',supplier:supName,ref:g.ref||'',chilled:g.chilled,frozen:g.frozen,checks,outcome,note,action,result,...(lines?{lines}:{})});
  // what arrived goes into stock on hand, so the next order starts from the right numbers
  let n=0;if(lines&&outcome!=='rejected'){const sup=state.suppliers.find(s=>s.name===supName),its=state.stock.filter(k=>!sup||k.sup===sup.id);
    for(const l of lines){if(!l.got||l.status==='damaged'||l.status==='sub')continue;const k=(l.code&&its.find(k=>k.code&&normCode(k.code)===normCode(l.code)))||its.find(k=>normName(k.name)===normName(l.name));if(k){k.onHand+=l.got;n++}}
    if(n)save()}
  ui.gi={};toast(`Delivery ${OUT[outcome].toLowerCase()}${n?` · stock updated for ${n} item${n>1?'s':''}`:''}`,result==='pass'?'':result);render();
};
/* ---- line-by-line delivery check: against the order, the delivery note, or both ---- */
const GL={ok:{t:'OK',c:'pass'},short:{t:'Short',c:'warn'},missing:{t:'Missing',c:'fail'},over:{t:'Too many',c:'warn'},extra:{t:'Not ordered',c:'warn'},damaged:{t:'Damaged',c:'fail'},sub:{t:'Substituted',c:'warn'}};
function lineStatus(l){if(l.flag)return l.flag;if(l.ordered===0)return'extra';const exp=l.ordered??l.noted??l.got;return l.got===0&&exp>0?'missing':l.got<exp?'short':l.got>exp?'over':'ok'}
const giOrder=sup=>expectedToday().find(x=>x.o.supplier===sup&&!x.g)?.o||null;
function giLinesView(sup){const L=ui.gi.lines,o=giOrder(sup);
  if(!L)return `<div class="fld"><span>What came</span><div class="row" style="gap:8px;flex-wrap:wrap">${o?`<button type="button" class="btn sm" data-act="giFromOrder">Check against the order (${o.lines.length} lines)</button>`:''}<button type="button" class="btn sm" data-act="giNote">Load the delivery note</button></div>
    <small class="muted" style="display:block;margin-top:6px;font-size:12.5px">Optional. Tick off each line so shortages and damaged items go on the record, and stock on hand updates itself.</small></div>`;
  const c={};L.forEach(l=>{const s=lineStatus(l);c[s]=(c[s]||0)+1});
  return `<div class="fld"><span>What came <button type="button" class="btn sm" data-act="giAllCame" style="margin-left:8px">All arrived</button><button type="button" class="btn sm" data-act="giLinesClear" style="margin-left:6px">Remove</button></span>
    <div class="gl-sum">${Object.entries(c).map(([s,n])=>`<span class="chip ${GL[s].c}">${n} ${GL[s].t.toLowerCase()}</span>`).join('')}<small class="muted">Tap a status to mark an item damaged or substituted</small></div>
    ${L.map((l,i)=>{const s=lineStatus(l);return `<div class="gl"><div><b>${esc(l.name)}</b><small>${l.code?`<span class="code">${esc(l.code)}</span> `:''}${[l.ordered!=null?`ordered ${l.ordered}`:'',l.noted!=null?`on note ${l.noted}`:''].filter(Boolean).join(' · ')}</small></div>
      <div class="step"><button type="button" data-act="glStep" data-i="${i}" data-d="-1" aria-label="One fewer">−</button><output>${l.got}</output><button type="button" data-act="glStep" data-i="${i}" data-d="1" aria-label="One more">+</button></div>
      <button type="button" class="chip ${GL[s].c}" data-act="glFlag" data-i="${i}">${GL[s].t}</button></div>`}).join('')}</div>`}
const giSup=()=>ui.gi.supplier||($('select[data-bind="gi.supplier"]')?.value)||state.suppliers[0]?.name;
A.giFromOrder=()=>{const sup=giSup(),o=giOrder(sup);if(!o)return;ui.gi.supplier=sup;ui.gi.lines=o.lines.map(l=>({code:l.code||'',name:l.name,ordered:l.qty,noted:null,got:l.qty}));render()};
A.giNote=async()=>{const sup=giSup(),rows=await askTable({title:'Load the delivery note',sub:`${sup}: the lines on the delivery note or invoice`,ok:'Check these',
    hint:'Paste the delivery note lines here, from the supplier’s website or email',fields:[['code','Product code'],['name','Description',true],['got','Quantity delivered',true]]});
  if(!rows||!rows.length)return;ui.gi.supplier=sup;
  const o=giOrder(sup),base=ui.gi.lines||(o?o.lines.map(l=>({code:l.code||'',name:l.name,ordered:l.qty,noted:null,got:l.qty})):[]),seen=new Set();
  for(const r of rows.slice(0,400)){const q=Math.max(0,Math.round(numOf(r.got)||0)),code=String(r.code||'').slice(0,30),name=String(r.name||'').slice(0,80)||code;
    const l=base.find(l=>!seen.has(l)&&(code&&l.code&&normCode(l.code)===normCode(code)||normName(l.name)===normName(name)));
    if(l){l.noted=(seen.has(l)?l.noted:0)+q;l.got=l.noted;seen.add(l)}else{const n={code,name,ordered:o?0:null,noted:q,got:q};base.push(n);seen.add(n)}}
  // order lines the note doesn't mention weren't sent
  if(o)base.forEach(l=>{if(!seen.has(l)&&l.ordered>0){l.noted=0;l.got=0}});
  ui.gi.lines=base;render();const miss=base.filter(l=>lineStatus(l)!=='ok').length;toast(miss?`${miss} line${miss>1?'s':''} differ from the order`:'Everything on the note matches the order',miss?'warn':'')};
A.glStep=d=>{const l=ui.gi.lines?.[+d.i];if(!l)return;l.got=Math.max(0,l.got+(+d.d));render()};
A.glFlag=d=>{const l=ui.gi.lines?.[+d.i];if(!l)return;l.flag=!l.flag?'damaged':l.flag==='damaged'?'sub':undefined;render()};
A.giAllCame=()=>{(ui.gi.lines||[]).forEach(l=>{l.got=l.ordered||l.noted||l.got;l.flag=undefined});render()};
A.giLinesClear=()=>{delete ui.gi.lines;render()};
A.resetCounts=()=>{state.orderQty={};save();render();toast('Order reset to suggested amounts.')};
A.buildOrder=()=>{
  const P=orderPlan(),s=P.s,items=state.stock.filter(k=>k.sup===s.id),O=state.settings.orders||{};
  const groups=catsOf(s).map(c=>({c,lines:items.filter(k=>k.cat===c).map(k=>({name:k.name,code:k.code||'',unit:k.unit,cat:c,qty:qtyOf(k),price:k.price??null})).filter(l=>l.qty>0)})).filter(g=>g.lines.length);
  if(!groups.length)return toast('Nothing to order. Everything is at par.');
  const lines=groups.flatMap(g=>g.lines),n=lines.length,noCode=lines.filter(l=>!l.code).length,total=orderTotal(lines);
  const text=`${s.name.toUpperCase()} ORDER · ${state.settings.site}${s.account?` · account ${s.account}`:''}\nFor delivery ${dayShort(P.forTs)}\n\n`+groups.map(g=>g.c.toUpperCase()+'\n'+g.lines.map(l=>`  ${l.code?l.code.padEnd(8)+' ':''}${l.qty} x ${l.name} (${l.unit})`).join('\n')).join('\n\n');
  const log=(extra={})=>{const r=addRec({kind:'order',supplier:s.name,deliveryTs:P.forTs+7*HOUR,lines,result:'info',...extra});state.orderQty={};save();return r};
  modal(`${mh('Review order',`${esc(s.name)} · ${n} items${total?` · about ${money(total)}`:''} · for ${dayShort(P.forTs)}`)}
    <div class="orev">${groups.map(g=>`<div class="orev-g"><h3>${esc(g.c)}<small>${g.lines.length}</small></h3>${g.lines.map(l=>`<div class="orev-l"><span>${l.code?`<span class="code">${esc(l.code)}</span> `:'<span class="code none">No code</span> '}${esc(l.name)} <small>${esc(l.unit)}</small></span><b>${l.qty}</b></div>`).join('')}</div>`).join('')}</div>
    ${noCode?`<p class="muted" style="margin:10px 0 0;color:var(--warn)">${noCode} line${noCode>1?'s have':' has'} no product code. ${O.url?'The order address may not be able to match '+(noCode>1?'them':'it')+'. ':''}Load your supplier's product list on the Order page to fill codes in.</p>`:''}
    ${P.sent?`<p class="muted" style="margin:10px 0 0">An order was already sent today at ${fmtTime(P.sent.ts)}. Sending again makes a second order.</p>`:''}
    <div class="mf"><button class="btn" data-k="copy">Copy as text</button><button class="btn" data-k="csv">Download file</button>
      ${O.url?`<button class="btn" data-k="manual">Mark as sent</button><button class="btn primary" data-k="post">Send order</button>`:`<button class="btn primary" data-k="send">Mark as sent</button>`}</div>`,el=>{
    el.addEventListener('click',async e=>{const b=e.target.closest('[data-k]'),k=b?.dataset.k;if(!k)return;
      if(k==='cancel')closeModal();
      if(k==='copy'){try{await navigator.clipboard.writeText(text);toast(`Order copied. Paste it into the ${s.name} website or an email.`)}catch(_){download('order.txt',text,'text/plain')}}
      if(k==='csv')download(`order-${normCode(s.name)||'supplier'}-${dayKey(P.forTs)}.csv`,orderCsv(lines,s,P.forTs),'text/csv').then(ok=>{if(ok!==false)toast('Order file saved. Upload it to the supplier or your purchasing system.')});
      if(k==='send'||k==='manual'){const r=log({sentVia:'manual'});closeModal();toast(`Order logged for ${dayName(P.forTs)}'s delivery`,'',{undo:()=>undoRec(r)});render()}
      if(k==='post'){if(navigator.onLine===false){toast('No connection. Copy or download the order, or try again when back online.','warn');return}
        b.disabled=true;b.textContent='Sending…';const ref='KC-'+uid().slice(0,8).toUpperCase(),res=await postOrder({ref,supplier:s,deliveryTs:P.forTs,lines});
        if(!res.ok){b.disabled=false;b.textContent='Send order';toast(`Not sent: ${res.err}. Copy or download the order instead.`,'fail');return}
        log({sentVia:'receiver',orderRef:res.ref||ref,confirmed:res.confirmed});closeModal();
        toast(res.confirmed?`Order sent for ${dayName(P.forTs)}'s delivery`:`Order sent, but the order address didn't confirm it. Check with head office before sending again.`,res.confirmed?'':'warn');render()}});
  },'wide');
};
const orderTotal=lines=>{const p=lines.filter(l=>l.price!=null);return p.length?Math.round(sum(p.map(l=>l.price*l.qty))*100)/100:0};
function orderCsv(lines,s,forTs){const q=v=>`"${String(v??'').replace(/"/g,'""')}"`;
  return '\uFEFF'+['Product code,Description,Pack,Quantity,Unit price,Account,Delivery date',...lines.map(l=>[l.code,l.name,l.unit,l.qty,l.price??'',s.account||'',dayKey(forTs)].map(q).join(','))].join('\r\n')}
// the order goes to an address the company owns (its purchasing system, an EDI provider or a Power Automate flow), which passes it to the supplier
async function postOrder({ref,supplier:s,deliveryTs,lines}){const O=state.settings.orders||{};
  // with no connection the order certainly didn't go: say so, rather than 'sent, not confirmed'
  if(navigator.onLine===false)return{ok:false,err:'this tablet is offline'};
  const body=JSON.stringify({kc:'order',v:1,orderRef:ref,site:state.settings.site,key:O.key||'',supplier:s.name,account:s.account||'',orderDate:dayKey(Date.now()),deliveryDate:dayKey(deliveryTs),sentBy:state.user||'',
    lines:lines.map(l=>({code:l.code,name:l.name,pack:l.unit,qty:l.qty,price:l.price??null})),total:orderTotal(lines)||null});
  // sent once only: a second try could make a second order, so an unclear answer is reported, not retried
  try{const r=await fetch(O.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body});
    if(!r.ok)return{ok:false,err:'the order address answered '+r.status};let j=null;try{j=await r.json()}catch(_){}
    if(j&&j.ok===false)return{ok:false,err:String(j.error||'the order was refused').slice(0,120)};return{ok:true,confirmed:true,ref:j&&typeof j.ref==='string'?j.ref.slice(0,40):null}}
  catch(e){return{ok:true,confirmed:false}}}

