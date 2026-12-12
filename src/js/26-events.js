/* ================= events ================= */
// idle check: first tap after a quiet spell asks who's there instead of acting under the last person's name
let lastAct=Date.now(),swallowClick=false;
document.addEventListener('pointerdown',e=>{
  const idle=(state.settings.idleMins??20)*MIN;
  if(idle&&state.user&&!modalOpen()&&Date.now()-lastAct>idle){swallowClick=true;lastAct=Date.now();chooseUser(true);return}
  lastAct=Date.now();keepAwake();
},true);
document.addEventListener('click',e=>{if(swallowClick&&!e.target.closest('#modal')){swallowClick=false;e.stopPropagation();e.preventDefault()}else swallowClick=false},true);
// keep the tablet screen on while the app is open (where the browser allows it)
let wakeLock=null;
async function keepAwake(){if(!state)return;
  if(!(state.settings.keepAwake??true)||!('wakeLock' in navigator)||document.visibilityState!=='visible'||wakeLock)return;
  try{wakeLock=await navigator.wakeLock.request('screen');wakeLock.addEventListener('release',()=>{wakeLock=null})}catch(e){}
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){keepAwake();render()}});
document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('donelist'))ui.showDone=e.target.open},true);
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');if(!el||el.tagName==='SELECT'||el.tagName==='INPUT')return;
  const f=A[el.dataset.act];if(f){e.preventDefault();f(el.dataset,el)}
});
document.addEventListener('keydown',e=>{if(keyHandler){if(e.target.matches&&e.target.matches('input,textarea,select')&&e.key!=='Escape')return;keyHandler(e);if(['Enter','Backspace','Escape'].includes(e.key)||/^[\d.,-]$/.test(e.key))e.preventDefault()}});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.dataset.bind){const p=t.dataset.bind.split('.');let o=ui;for(let i=0;i<p.length-1;i++)o=o[p[i]]||(o[p[i]]={});o[p.at(-1)]=t.value;
    if(t.dataset.live&&$('#lpItem'))$('#lpItem').textContent=t.value||'Item name'}
  if(t.dataset.filter==='order'){ui.orderQ=t.value;const pos=t.selectionStart;render();
    const s=$('[data-filter="order"]');if(s){s.focus();try{s.setSelectionRange(pos,pos)}catch(_){}}}
});
document.addEventListener('change',e=>{
  const t=e.target,S=state.settings;
  if(t.dataset.gc){(ui.gi.checks||(ui.gi.checks={}))[t.dataset.gc]=t.checked;return}
  if(t.dataset.actChange==='labelPreset'){ui.label.preset=+t.value;render();return}
  if(t.dataset.actChange==='recDate'){if(t.value){ui.recDate=t.value;render()}return}
  if(t.dataset.bind&&t.tagName==='SELECT'){/* handled by input */}
  const p=t.dataset.set;if(!p)return;
  if(p==='site')S.site=t.value.trim()||'Your Restaurant';
  else if(p==='staff')S.staff=t.value.split('\n').map(x=>x.trim()).filter(Boolean);
  else if(p==='sound')S.sound=t.checked;
  else if(p==='overdueAlarm')S.overdueAlarm=t.checked;
  else if(p==='notify'){S.notify=t.checked;askNotify(t.checked)}
  else if(p==='keepAwake'){S.keepAwake=t.checked;if(!t.checked&&wakeLock){wakeLock.release();wakeLock=null}}
  else if(p==='idleMins')S.idleMins=Math.max(0,Math.min(240,+t.value||0));
  else if(p==='salad')S.saladItems=t.value.split('\n').map(x=>x.trim()).filter(Boolean);
  else if(p.startsWith('course.')){const [,i,f]=p.split('.');const c=(S.courses||[])[+i];if(c){if(f==='required')c.required=t.checked;else if(f==='months'){c.months=Math.max(0,Math.min(120,Math.round(+t.value||0)));t.value=c.months}else c.name=t.value.trim()||c.name}save();render();return}
  else if(p.startsWith('grill.')){const [,i,f]=p.split('.');const g=S.grillItems[+i];if(g)g[f]=f==='target'?Math.min(100,Math.max(50,+t.value||75)):(t.value.trim()||g.name);if(f==='target')t.value=g.target}
  else if(p.startsWith('waste.')){const [,a,i,f]=p.split('.');const w=wasteItems(a)[+i];if(w){if(f==='cost'){w.cost=Math.max(0,Math.round((+t.value||0)*100)/100);t.value=w.cost.toFixed(2)}else w[f]=t.value.trim()||w[f]}}
  else if(p.startsWith('service.')){const [,i,f]=p.split('.');if(S.services[+i]&&t.value)S.services[+i][f]=t.value}
  else if(p.startsWith('sup.')&&!p.endsWith('.account')){const [,id,f]=p.split('.');const s=state.suppliers.find(x=>x.id===id);if(s&&t.value.trim())s[f]=t.value.trim()}
  else if(p.startsWith('unit.')){const [,id,f]=p.split('.');const u=S.units.find(x=>x.id===id);if(u)u[f]=t.value}
  else if(p.startsWith('list.')){(S.lists||(S.lists={}))[p.slice(5)]=t.checked;save();render();toast(t.checked?'Added to the daily checks':'Taken off the daily checks. You can still fill it in from Checks.');return}
  else if(p==='probeName')S.probeName=t.value.trim()||'Service probes';
  else if(p==='accent'){S.accent=t.value;applyTheme();save();render();return}
  else if(p.startsWith('mod.')){(S.modules||(S.modules={}))[p.slice(4)]=t.checked;applyChecklists();save();render();toast('Saved');return}
  else if(p.startsWith('cl.')){(S.checklists||(S.checklists={}))[p.slice(3)]=t.value.split('\n').map(x=>x.trim()).filter(Boolean);for(const k of Object.keys(CHECKLISTS))if(!S.checklists[k])S.checklists[k]=CHECKLISTS[k].items.map(i=>i.t);applyChecklists()}
  else if(p==='orders.url'){const v=t.value.trim();if(v&&!/^https:\/\/[^\s"'<>]+$/.test(v)){toast('The order address must start with https://','warn');t.value=S.orders.url||'';return}S.orders.url=v;save();render();toast('Saved');return}
  else if(p==='orders.key'){S.orders.key=t.value.trim().slice(0,80)}
  else if(/^sup\.[^.]+\.account$/.test(p)){const s=state.suppliers.find(x=>x.id===p.split('.')[1]);if(s)s.account=t.value.trim().slice(0,40)}
  else if(p==='backup.url'){const v=t.value.trim();if(v&&!/^https:\/\/[^\s"'<>]+$/.test(v)){toast('The receiver address must start with https://','warn');t.value=S.backup.url||'';return}S.backup.url=v;state.backupLog={};save();render();return}
  else{const [a,b]=p.split('.');S[a][b]=t.dataset.num?Math.max(1,+t.value||1):t.value}
  save();$('#siteName').textContent=S.site;toast('Saved');
});

