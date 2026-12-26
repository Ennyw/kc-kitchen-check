/* ================= render & clock ================= */
const ICONS={
  today:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  temps:'<path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/>',
  rotis:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  probe:'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  waste:'<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>',
  mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8"/>',
  order:'<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L21.5 8H6"/>',
  deliveries:'<path d="M1 4h14v12H1z"/><path d="M15 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  safety:'<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6L12 3z"/><path d="m9 12 2 2 4-4"/>',
  checks:'<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="m9 14 2 2 4-4"/>',
  labels:'<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5"/>',
  records:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
  settings:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  salad:'<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M7 11c0-3 2-5 5-5M12 11c0-2.5 1.5-4.5 4-5"/>',
  cool:'<path d="M12 2v20M4.9 6l14.2 12M4.9 18 19.1 6"/><path d="m9 4 3 2 3-2M9 20l3-2 3 2"/>',
  seal:'<path d="M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>'
};
const NAV=[['Daily'],['today','Today'],['temps','Temps'],['probe','Probe'],['rotis','Rotisserie'],['checks','Checks'],['Stock'],['order','Order'],['deliveries','Goods in'],['waste','Wastage'],['Admin'],['records','Records'],['safety','Food safety'],['settings','Settings']];
function renderNav(view){
  const tasks=todayTasks(),over=tasks.filter(t=>t.state==='overdue').length;
  const rot=state.batches.filter(b=>['ready','checkdue','expired'].includes(batchInfo(b).phase)).length;
  const badge={today:over,rotis:rot};
  const P=state.suppliers[0]&&mod('order')?orderPlan():null;if(P&&P.isOrderDay&&!P.sent)badge.order='!';
  $('#nav').innerHTML=NAV.filter(([k,n])=>!n||!({rotis:!mod('rotis'),order:!mod('order')}[k])).map(([k,n])=>!n?`<div class="nav-g">${k}</div>`:`<a href="#${k}" class="${k===view?'on':''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg><span class="nl">${n}</span>${badge[k]?`<span class="badge">${badge[k]}</span>`:''}</a>`).join('');
  $('#whoName').textContent=state.user?first(state.user):'Sign in';$('#whoAv').textContent=state.user?initials(state.user):'?';
  $('#siteName').textContent=state.settings.site;
}
let lastPhaseKey='';
function phaseKey(){return state.batches.map(b=>b.id+':'+batchInfo(b).phase).join('|')+'#'+(state.cooling||[]).map(c=>{const i=coolInfo(c);return c.id+'.'+i.stage+':'+i.late}).join('|')}
let route=location.hash.slice(1)||'today';
const curView=()=>route.split('/')[0];
function go(r){
  if(r===route)return;
  route=r;window.scrollTo(0,0);
  const v=$("#view");v.style.animation="none";void v.offsetWidth;v.style.animation=""; // replay the quick fade-in for the new page
  try{history.pushState(null,'','#'+r)}catch(e){}
  render();
  // #settings/backup and the like open the page at that section
  const sec=r.split('/')[1]&&document.getElementById('sec-'+r.split('/')[1]);if(sec)sec.scrollIntoView({block:'start'});
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');if(!a||e.ctrlKey||e.metaKey)return;
  e.preventDefault();go(a.getAttribute('href').slice(1)||'today');
},true);
window.addEventListener('popstate',()=>{route=location.hash.slice(1)||'today';render()});
function render(){if(!state)return;
  applyLang();
  const [view,arg]=route.split('/');
  const fn=view==='settings'&&settingsLocked()?V.locked:V[view]||V.today;
  const y=window.scrollY;
  $('#view').innerHTML=fn(arg);
  renderNav(view==='labels'?'checks':view==='inspect'?'safety':V[view]?view:'today');
  window.scrollTo(0,y);
  lastPhaseKey=phaseKey();
}
let shownDay=dayKey(Date.now());
function tick(){if(!state)return;if(DB.stale)pickUpOther();bkTick();
  const now=Date.now();
  if(dayKey(now)!==shownDay){shownDay=dayKey(now);ui.recDate=shownDay;if(!modalOpen())render()}
  $('#clock').textContent=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
  $$('[data-since]').forEach(el=>el.textContent=fmtDur(now-+el.dataset.since));
  $$('[data-until]').forEach(el=>el.textContent=fmtDur(el.dataset.over?Math.abs(+el.dataset.until-now):+el.dataset.until-now));
  $$('[data-pf]').forEach(el=>{const f=+el.dataset.pf,t=+el.dataset.pt;el.style.width=Math.min(100,Math.max(0,(now-f)/(t-f)*100))+'%'});
  if(now-lastOverScan>=30000){lastOverScan=now;overdueAlerts(now)}
  const k=phaseKey();
  if(k!==lastPhaseKey){
    const urgent=state.batches.filter(b=>['ready','checkdue','expired'].includes(batchInfo(b).phase));
    const prev=lastPhaseKey;
    urgent.forEach(b=>{const ph=batchInfo(b).phase;if(!prev.includes(b.id+':'+ph)){beep();toast({ready:`Spit ${b.spit}: cook time reached. Probe the core temperature.`,checkdue:`Spit ${b.spit}: hold check due`,expired:`Spit ${b.spit}: hold time over. Discard the batch.`}[ph],ph==='expired'?'fail':'warn')}});
    if(mod('cooling'))(state.cooling||[]).forEach(c=>{const i=coolInfo(c);if(i.late&&!prev.includes(c.id+'.'+i.stage+':true')){beep();toast(`${c.item}: ${i.mins} minutes are up. Probe it now: it must be ${deg(i.target)} or below.`,'warn')}});
    lastPhaseKey=k;
    if(!modalOpen()&&!document.activeElement?.matches('input,textarea,select'))render();else renderNav(curView());
  }
}
// Overdue checks: the first time a job goes overdue KC chimes, shows a toast and, where the manager allowed it, a
// system notification (seen when the app is behind another window). While any stay overdue it reminds every 15
// minutes, and the window title carries the count. Spits and cooling have their own alerts; admin jobs (training,
// plan review, backup) wait for the end of the day and never chime.
const NAG_EVERY=15*MIN,baseTitle=document.title;
let alertedOver=new Set(),lastNag=0,lastOverScan=0;
const alarmTask=t=>t.state==='overdue'&&(t.rank??5)<6&&t.act!=='coolCheck'&&t.go!=='#rotis';
function overdueAlerts(now=Date.now()){
  const over=todayTasks().filter(alarmTask),keys=new Set(over.map(t=>t.title+'@'+t.due));
  document.title=(over.length?`(${over.length} overdue) `:'')+baseTitle;
  const fresh=over.filter(t=>!alertedOver.has(t.title+'@'+t.due));
  alertedOver=keys;
  if(state.settings.overdueAlarm===false||!over.length){lastNag=now;return null}
  let msg=null;
  if(fresh.length)msg=fresh.length===1?`Overdue: ${fresh[0].title}`:`${fresh.length} checks are overdue: ${fresh.slice(0,2).map(t=>t.title).join(', ')}${fresh.length>2?'…':''}`;
  else if(now-lastNag>=NAG_EVERY)msg=over.length===1?`Still overdue: ${over[0].title}`:`${over.length} checks are still overdue`;
  if(!msg)return null;
  lastNag=now;beep();toast(msg,'warn');
  if(state.settings.notify&&window.Notification&&Notification.permission==='granted'&&document.hidden)
    try{new Notification('KC — '+state.settings.site,{body:msg,tag:'kc-overdue',icon:'kc-logo.png'})}catch(e){}
  return msg;
}
function askNotify(on){
  if(!on||!window.Notification)return;
  if(Notification.permission==='default')Notification.requestPermission().then(p=>{if(p!=='granted')toast('Notifications are blocked for KC in this browser. The chime and the banner still work.','warn')}).catch(()=>{});
  else if(Notification.permission==='denied')toast('Notifications are blocked for KC in this browser. The chime and the banner still work.','warn');
}
(async()=>{
await load();
// ?demo opens straight into the example kitchen (for links and screenshots): no set-up, first staff member signed in
if(new URLSearchParams(location.search).has('demo')){if(firstRun){firstRun=false}if(!state.user)state.user=state.settings.staff[0]}
// a set-up link (#setup=…): take the set-up out of the address so a reload doesn't ask again
const link=route.startsWith('setup=')?route.slice(6):null;
if(link){route='today';try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
navigator.storage?.persisted?.().then(v=>{persisted=v;if(curView()==='settings'&&!modalOpen())render()}).catch(()=>{});
render();tick();setInterval(tick,1000);
setInterval(()=>{const v=curView();if(['today','deliveries'].includes(v)&&!modalOpen()&&!document.activeElement?.matches('input,textarea,select'))render()},60000);
if(link)setupFromLink(link);else if(firstRun)setupWizard();else if(!state.user||pinsOn())chooseUser();
// check the seals in a quiet moment after opening, so the first screen isn't held up
(window.requestIdleCallback||setTimeout)(()=>{verifyChain();checkSignatures().then(()=>scheduleSign())},{timeout:4000});
navigator.storage?.estimate?.().then(e=>DB.est=e).catch(()=>{});
})();
