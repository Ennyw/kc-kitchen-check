/* ================= food safety: HACCP plan, allergen matrix, training ================= */
const safetyTabs=cur=>`<div class="tabs">${[['haccp','HACCP plan'],['review','4-weekly review'],['allergens','Allergens'],['training','Training'],['upkeep','Equipment']].map(([k,n])=>`<a href="#safety/${k}" class="${k===cur?'on':''}">${n}</a>`).join('')}</div>`;
V.safety=tab=>{tab=['haccp','review','allergens','training','upkeep'].includes(tab)?tab:'haccp';
  const sub={haccp:'Your food safety plan, written from how this kitchen is set up in KC',allergens:'Which dishes contain which of the 14 allergens',training:'Who is trained, and when it runs out',review:'Every four weeks: what went wrong, what changed, and whether the safe methods still match',upkeep:'Faults, contractor visits and certificates, with when each is next due'}[tab];
  return `<header class="page-h"><div><h1>Food safety</h1><p class="muted">${sub}</p></div><div class="h-actions"><a class="btn" href="#inspect">Practise an inspection</a></div></header>${safetyTabs(tab)}${tab==='allergens'?algView():tab==='training'?trainView():tab==='review'?fwView():tab==='upkeep'?upkeepView():haccpView()}`};

/* ---- allergen matrix ---- */
const ALG_SHORT={Celery:'Cel',Gluten:'Glu',Crustaceans:'Cru',Eggs:'Egg',Fish:'Fish',Lupin:'Lup',Milk:'Milk',Molluscs:'Mol',Mustard:'Mus','Tree nuts':'Nuts',Peanuts:'Pnut',Sesame:'Ses',Soya:'Soya',Sulphites:'Sul'};
function algView(){
  const D=state.settings.dishes||[],av=ui.algAvoid||(ui.algAvoid=[]),safe=D.filter(d=>!d.allergens.some(a=>av.includes(a)));
  const last=lastOf(r=>r.kind==='allergen');
  return `<section class="card"><div class="card-h"><h2>Find dishes for a guest</h2>${av.length?'<button class="btn sm" data-act="algClear">Clear</button>':''}</div>
    <p class="muted" style="margin:-4px 0 10px;font-size:13.5px">Tap what the guest can't eat.</p>
    <div class="picks">${ALLERGENS.map(a=>`<button data-act="algAvoid" data-v="${esc(a)}" class="${av.includes(a)?'on':''}">${esc(a)}</button>`).join('')}</div>
    ${av.length?`<div class="alg-safe"><b>${safe.length} of ${D.length} dishes contain none of these:</b> ${safe.length?safe.map(d=>esc(d.name)).join(', '):'none'}</div>
      <p class="muted" style="font-size:12.5px;margin:8px 0 0">Based on the recipes as recorded. Always tell the kitchen about the guest's allergy so they can check ingredients and avoid cross-contact.</p>`:''}</section>
  <section class="card" id="algMatrix"><div class="card-h"><h2>Allergen matrix · ${esc(state.settings.site)}</h2><div class="h-actions"><button class="btn sm nop" data-act="algPrint">Print</button><button class="btn sm nop" data-act="algEdit">+ Add dish</button></div></div>
    ${D.length?`<div class="tblwrap"><table class="tbl algm"><thead><tr><th>Dish</th>${ALLERGENS.map(a=>`<th title="${esc(a)}"><span>${esc(ALG_SHORT[a])}</span></th>`).join('')}<th class="nop"></th></tr></thead><tbody>
      ${D.map(d=>`<tr><td><b>${esc(d.name)}</b></td>${ALLERGENS.map(a=>`<td class="${d.allergens.includes(a)?'y':''}">${d.allergens.includes(a)?'●':''}</td>`).join('')}<td class="nop"><button class="btn sm" data-act="algEdit" data-id="${esc(d.id)}">Edit</button></td></tr>`).join('')}
    </tbody></table></div>`:'<p class="empty">No dishes yet. Add each dish on the menu and the allergens it contains.</p>'}
    <p class="muted" style="font-size:12.5px;margin:10px 0 0">● contains. ${ALLERGENS.map(a=>`${ALG_SHORT[a]} ${a}`).join(' · ')}.${last?` Last changed ${fmtDate(last.ts)} by ${esc(first(last.user))}.`:''}</p></section>`}
A.algAvoid=d=>{const a=ui.algAvoid||(ui.algAvoid=[]),i=a.indexOf(d.v);i<0?a.push(d.v):a.splice(i,1);render()};
A.algClear=()=>{ui.algAvoid=[];render()};
A.algPrint=()=>printEl($('#algMatrix'));
A.algEdit=d=>{
  const D=state.settings.dishes||(state.settings.dishes=[]),it=d&&d.id?D.find(x=>x.id===d.id):null,sel=new Set(it?it.allergens:[]);
  modal(`${mh(it?'Edit dish':'Add a dish','Tick every allergen in the dish, including in sauces, dressings and garnishes. Each change is saved to the records with your name.')}
    <label class="fld"><span>Dish</span><input class="inp" id="dgName" value="${esc(it?it.name:'')}" placeholder="e.g. Chicken Caesar salad"></label>
    <div class="fld"><span>Contains</span><div class="picks" style="margin-top:0">${ALLERGENS.map(a=>`<button type="button" data-ag="${esc(a)}" class="${sel.has(a)?'on':''}">${esc(a)}</button>`).join('')}</div></div>
    <div class="mf">${it?'<button class="btn" data-k="del" style="color:var(--fail)">Remove</button>':''}<button class="btn" data-k="cancel">Cancel</button><button class="btn primary" data-k="ok">Save</button></div>`,el=>{
    el.addEventListener('click',async e=>{const g=e.target.closest('[data-ag]');if(g){g.classList.toggle('on');return}
      const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;if(k==='cancel')return closeModal();
      if(!state.user){closeModal();chooseUser();return}
      if(k==='del'){closeModal();if(await askConfirm(`Remove ${it.name}?`,'It comes off the matrix. The change is kept in the records.','Remove',true)){state.settings.dishes=D.filter(x=>x!==it);addRec({kind:'allergen',dish:it.name,allergens:[],removed:true,prev:it.allergens,result:'info'});render();toast(`${it.name} removed`)}return}
      const name=$('#dgName',el).value.trim();if(!name){$('#dgName',el).focus();return}
      const al=ALLERGENS.filter(a=>$(`[data-ag="${a}"]`,el).classList.contains('on')),prev=it?it.allergens:null;
      if(it&&it.name===name&&prev.join()===al.join())return closeModal();
      if(it)Object.assign(it,{name,allergens:al});else D.push({id:'d'+uid(),name,allergens:al});
      addRec({kind:'allergen',dish:name,allergens:al,prev,result:'info'});closeModal();render();toast(`${name} saved`)})});
};

/* ---- training ---- */
const trainMap=memo(()=>{const m=new Map();for(const r of state.records)if(r.kind==='training'&&!r.void)m.set(r.person+'|'+r.course,r);return m});
function trainStatus(person,c){const r=trainMap().get(person+'|'+c.id);if(!r)return{s:'missing'};
  if(!r.expires)return{s:'ok',r};const left=r.expires-Date.now();return{s:left<0?'expired':left<30*DAY?'soon':'ok',r}}
function trainDue(){const out=[];for(const p of state.settings.staff)for(const c of state.settings.courses||[]){const t=trainStatus(p,c);if(t.s==='expired'||t.s==='soon')out.push({p,c,t})}return out}
function trainView(){
  const C=state.settings.courses||[],staff=state.settings.staff,due=trainDue();
  const cell=(p,c)=>{const t=trainStatus(p,c),lbl={ok:t.r&&t.r.expires?'To '+fmtDate(t.r.expires):'Done',soon:'Ends '+fmtDate(t.r?.expires),expired:'Ran out '+fmtDate(t.r?.expires),missing:c.required?'Needed':'Add'}[t.s];
    return `<td><button class="tcell ${t.s}${t.s==='missing'&&c.required?' req':''}" data-act="trainAdd" data-p="${esc(p)}" data-c="${esc(c.id)}">${esc(lbl)}</button></td>`};
  return `${due.length?`<div class="done-banner warn">${due.length} certificate${due.length>1?'s':''} ran out or run out within 30 days: ${due.map(x=>`${esc(first(x.p))} (${esc(x.c.name)})`).join(', ')}</div>`:''}
  <section class="card"><div class="card-h"><h2>Training record</h2><button class="btn sm" data-act="trainPrint">Print</button></div>
    <div class="tblwrap" id="trainTbl"><table class="tbl trainm"><thead><tr><th>Staff</th>${C.map(c=>`<th>${esc(c.name)}${c.months?`<br><small>every ${c.months>=12&&c.months%12===0?c.months/12+' yr':c.months+' mo'}</small>`:'<br><small>once</small>'}</th>`).join('')}</tr></thead>
    <tbody>${staff.map(p=>`<tr><td><b>${esc(p)}</b></td>${C.map(c=>cell(p,c)).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="muted" style="font-size:12.5px;margin:10px 0 0">Tap a box to record a course. Each entry is saved to the records with who logged it. Food handlers must be trained or supervised in food hygiene; Level 2 is the usual standard in UK kitchens.</p></section>
  <section class="card"><div class="card-h"><h2>Courses</h2><button class="btn sm" data-act="courseAdd">+ Add course</button></div>
    ${C.map((c,i)=>`<div class="wrow"><input class="inp" data-set="course.${i}.name" value="${esc(c.name)}" aria-label="Course"><label class="money"><span>Months</span><input class="inp" type="number" min="0" max="120" data-set="course.${i}.months" value="${c.months}" aria-label="Valid for months (0 = never runs out)"></label><label class="toggle" style="margin:0"><input type="checkbox" data-set="course.${i}.required" ${c.required?'checked':''}><span>Needed</span></label><button class="btn sm" data-act="courseDel" data-i="${i}" aria-label="Remove">✕</button></div>`).join('')}
    <p class="muted" style="font-size:12.5px;margin:6px 0 0">Months is how long a course lasts before it must be redone; 0 means it never runs out.</p></section>`}
A.trainPrint=()=>printEl($('#trainTbl').closest('.card'));
A.trainAdd=d=>{const c=(state.settings.courses||[]).find(x=>x.id===d.c);if(!c)return;
  modal(`${mh(`${c.name} · ${d.p}`,c.months?`Lasts ${c.months} months from the day it was completed.`:'Done once; it does not run out.')}
    <div class="row"><label class="fld"><span>Completed on</span><input class="inp" type="date" id="trDone" value="${dayKey(Date.now())}" max="${dayKey(Date.now())}"></label>
    <label class="fld"><span>Certificate number or provider (optional)</span><input class="inp" id="trRef" autocomplete="off"></label></div>
    <div class="mf"><button class="btn" data-k="cancel">Cancel</button><button class="btn primary" data-k="ok">Save</button></div>`,el=>{
    el.addEventListener('click',e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;if(k==='cancel')return closeModal();
      if(!state.user){closeModal();chooseUser();return}
      const v=$('#trDone',el).value;if(!v){$('#trDone',el).focus();return}
      const done=new Date(v+'T12:00').getTime(),exp=c.months?new Date(new Date(done).setMonth(new Date(done).getMonth()+c.months)).getTime():null;
      addRec({kind:'training',person:d.p,course:c.id,courseName:c.name,done,expires:exp,ref:$('#trRef',el).value.trim(),result:'info'});closeModal();render();toast(`${c.name} saved for ${first(d.p)}`)})});
};
A.courseAdd=()=>{(state.settings.courses||(state.settings.courses=[])).push({id:'c'+uid(),name:'New course',months:12,required:false});save();render()};
A.courseDel=async d=>{const c=state.settings.courses[+d.i];if(c&&await askConfirm(`Stop tracking "${c.name}"?`,'Past training records are kept.','Remove',true)){state.settings.courses.splice(+d.i,1);save();render()}};

/* ---- HACCP plan ---- */
// a fingerprint of the parts of the set-up the plan is written from, so KC can tell when the plan needs reviewing
const planKeyOf=st=>{const S=st.settings;return sha256(JSON.stringify([S.units,S.grillItems,S.services,S.saladItems,S.modules,S.rotis,S.schedule,S.lists,st.suppliers.map(s=>[s.name,s.days]),(S.dishes||[]).map(d=>[d.name,d.allergens]),(S.courses||[]).map(c=>c.name)])).slice(0,12)};
const planKey=memo(()=>planKeyOf(state));
function planSteps(){
  const S=state.settings,U=t=>S.units.filter(u=>u.type===t).map(u=>u.name),sc=S.schedule,days=s=>s.days.map(d=>DOTS[d][0]).join(', ');
  const act=k=>ACTIONS[k].join('; '),steps=[],L=LIM();
  steps.push(['Delivery','Harmful bacteria growing in chilled or frozen food that arrived too warm; damaged packaging; out-of-date or wrongly labelled food',
    `${rule('chilled-in').replace('Chilled deliveries','Chilled food')}; ${rule('frozen-in').replace('Frozen deliveries','frozen')}; packaging intact; in date`,
    `Probe and sign every delivery in Goods in by ${sc.deliveryBy}. ${state.suppliers.map(s=>`${s.name}: ${days(s)}`).join('; ')}`,act('goods'),'Goods in']);
  if(U('fridge').length||U('display').length)steps.push(['Chilled storage','Bacteria growing in food kept too warm',
    L.chill.max>L.chill.target?`${deg(L.chill.max)} or below (legal maximum); target 0–${deg(L.chill.target)}`:`${deg(L.chill.max)} or below`,`Every unit twice a day: AM by ${sc.amBy}, PM by ${sc.pmBy}. Units: ${[...U('fridge'),...U('display')].join(', ')}`,act('unit'),'Fridge/freezer']);
  if(U('freezer').length)steps.push(['Frozen storage','Food thawing and bacteria growing',`${deg(L.freeze.target)} or colder${L.freeze.warn!=null?`; investigate above ${deg(L.freeze.warn)}`:''}`,
    `Twice a day with the fridges. Units: ${U('freezer').join(', ')}`,act('unit'),'Fridge/freezer']);
  steps.push(['Preparation','Cross-contamination from raw to ready-to-eat food; allergens getting into the wrong dish; food used past its use-by',
    'Separate boards, knives and areas for raw and ready-to-eat food; hands washed; every prepared item labelled with use-by and allergens',
    'Opening and daily cleaning checklists; prep labels printed from KC','Discard food that is unlabelled, past its use-by or may be contaminated; re-clean the area','Checklist, Label']);
  if(mod('grill')&&S.grillItems.length)steps.push(['Cooking','Bacteria surviving undercooking',
    `Core temperature ${deg(L.cook)} or above (${S.grillItems.filter(g=>g.target!==L.cook).map(g=>`${g.name} ${g.target}°C`).join(', ')||'all items'})`,
    `${PN()}: probe each item every service. Items: ${S.grillItems.map(g=>g.name).join(', ')}. Services: ${S.services.map(s=>`${s.name} ${s.from}–${s.to}`).join(', ')}`,act('cook'),'Food probe']);
  if(mod('rotis'))steps.push(['Rotisserie','Undercooked chicken; bacteria growing during hot holding',
    `Cook to ${deg(L.cook)} or above; hold at ${holdText()} for no more than ${S.rotis.holdMins} minutes`,
    `Probe every spit when cooked; hold check every ${S.rotis.checkEvery} minutes; KC times the maximum hold`,act('hold'),'Rotisserie']);
  steps.push(['Hot holding',`Bacteria growing in food kept below ${deg(L.hold)}`,holdText(),'Probe hot-held food during service',act('hold'),'Food probe']);
  if(mod('cooling'))steps.push(['Cooling','Bacteria growing while cooked food cools slowly',L.cool.length===1?`${deg(L.cool[0].t)} or below within ${L.cool[0].mins} minutes`:coolText(),
    L.cool.length===1?`Start a cooling timer when food goes in to chill; probe it before ${L.cool[0].mins} minutes`:'Start a cooling timer when food goes in to chill; probe it at each stage before its deadline',act('cool'),'Food probe (cooling)']);
  steps.push(['Reheating','Bacteria surviving in reheated food',`${deg(L.reheat)} or above${L.reheatOnce?', reheated once only':''}`,'Probe reheated food',act('reheat'),'Food probe']);
  if(mod('salad')&&S.saladItems.length)steps.push(['Chilled display','Bacteria growing in food on display',`${deg(L.chill.max)} or below`,
    `Probe each item twice a day: by ${S.saladTimes.am} and ${S.saladTimes.pm}. Items: ${S.saladItems.join(', ')}`,act('salad'),'Salad bar']);
  steps.push(['Serving','A guest with an allergy given a dish containing it',
    'Accurate allergen information for every dish; staff trained in allergens',
    `Allergen matrix in KC (${(S.dishes||[]).length} dishes); allergen training tracked in KC`,'Stop service of the dish; check the recipe and update the matrix; tell the manager','Allergens, Training']);
  steps.push(['Cleaning','Bacteria spreading from dirty surfaces and equipment; chemical contamination',
    'Cleaning schedule followed; dishwasher final rinse 82°C or above; chemicals used as directed',
    `${['cleaning','closing'].filter(l=>S.lists?.[l]!==false).map(l=>CHECKLISTS[l].name).join(' and ')||'Cleaning'} signed off daily`,'Re-clean; report faulty equipment; retrain staff','Checklist']);
  return steps}
function planBody(){
  const S=state.settings,rev=lastOf(r=>r.kind==='review'),C=S.courses||[];
  const t=(h,rows)=>`<div class="tblwrap"><table class="tbl plan"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td>${i===0?`<b>${esc(c)}</b>`:esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  return `<h3>1. About this business</h3>
  <p><b>${esc(S.site)}</b> · ${esc(TEMPLATES[S.type]?.name||'Kitchen')}. Person responsible for food safety: <b>${esc(S.haccp?.owner||'not set')}</b>.
  Services: ${S.services.map(s=>`${esc(s.name)} ${s.from}–${s.to}`).join(', ')}. Kitchen opens ${S.schedule.openAt||'—'}, closes ${S.schedule.closeAt||'—'}.
  ${rev?`Last reviewed ${fmtDate(rev.ts)} by ${esc(rev.user)}.`:'Not reviewed yet.'}</p>
  <h3>2. Hazards, controls and critical limits</h3>
  <p class="muted">Each step of how food moves through this kitchen, what could go wrong, how it is controlled, how it is checked, and what staff do if a check fails. Every check is recorded, signed and timed in KC.</p>
  ${t(['Step','Hazard','Control and critical limit','Monitoring','If it goes wrong','KC record'],planSteps())}
  ${limitSources(true)}
  <h3>3. Prerequisites</h3>
  ${t(['Area','What we do'],[
    ['Suppliers',`Approved suppliers only: ${state.suppliers.map(s=>`${s.name} (deliveries ${s.days.map(d=>DOTS[d][0]).join(', ')})`).join('; ')}. Every delivery is temperature-checked and signed.`],
    ['Training',`Tracked in KC: ${C.map(c=>`${c.name}${c.months?` (every ${c.months} months)`:''}${c.required?', needed':''}`).join('; ')||'no courses set'}.`],
    ['Personal hygiene','Staff wash hands before handling food and after breaks; report illness (sickness and diarrhoea: 48 hours symptom-free before returning); clean uniforms; cuts covered with blue plasters.'],
    ['Pest control','Checked as part of the opening and closing checks; pest control contractor visits recorded; any sign of pests reported to the manager immediately.'],
    ['Allergens',`Allergen matrix kept in KC for every dish (${(S.dishes||[]).length} dishes); prep labels show allergens; every change to the matrix is recorded with who made it.`],
    ['Equipment',`Probe thermometers checked weekly in iced water (0°C ±1°C) and boiling water (100°C ±1°C); ${S.units.length} fridges and freezers checked twice daily; faults reported and repaired.`]])}
  <h3>4. Verification and review</h3>
  <p>The manager reviews KC's records each week, including every failed reading and its corrective action. Probe calibration is checked weekly. KC seals every record so changes made outside KC show. The inspector pack in Records summarises any period for an inspection. This plan is reviewed at least once a year, and whenever the menu, equipment or ways of working change; KC flags when the set-up has changed since the last review.</p>`}
function haccpView(){
  const rev=lastOf(r=>r.kind==='review'),changed=rev&&rev.planKey!==planKey(),old=!rev||Date.now()-rev.ts>365*DAY;
  return `${!rev?'<div class="done-banner warn">This plan has not been reviewed yet. Read it through, change anything that does not match how the kitchen works, then mark it reviewed.</div>':changed?`<div class="done-banner warn">The kitchen set-up has changed since this plan was reviewed on ${fmtDate(rev.ts)}. Read it through and mark it reviewed again.</div>`:old?`<div class="done-banner warn">Last reviewed ${fmtDate(rev.ts)}: more than a year ago.</div>`:`<div class="done-banner">✓ Reviewed ${fmtDate(rev.ts)} by ${esc(rev.user)}</div>`}
  <section class="card"><div class="row" style="align-items:flex-end"><label class="fld" style="margin:0"><span>Person responsible for food safety</span><input class="inp" data-set="haccp.owner" value="${esc(state.settings.haccp?.owner||'')}" placeholder="e.g. Head chef's name"></label>
    <div class="h-actions" style="flex:0 0 auto"><button class="btn" data-act="planPrint">Print or save</button><button class="btn primary" data-act="planReview">Mark as reviewed</button></div></div></section>
  <section class="card plan-doc">${planBody()}</section>`}
function planHtml(){return `<!doctype html><html><head><meta charset="utf-8"><title>Food safety plan · ${esc(state.settings.site)}</title><style>
  body{font:13px/1.45 system-ui,Segoe UI,Arial,sans-serif;color:#1c1c1a;margin:28px}h1{font-size:22px;margin:0 0 4px}h3{font-size:15px;margin:22px 0 6px}
  table{width:100%;border-collapse:collapse;margin:6px 0 10px}th,td{border:1px solid #ccc;padding:5px 7px;text-align:left;vertical-align:top}th{background:#f2f1ec}.muted{color:#666}
  @media print{body{margin:10mm}tr{break-inside:avoid}}</style></head><body><h1>Food safety plan (HACCP)</h1><p class="muted">${esc(state.settings.site)} · printed ${fmtDate(Date.now())} · written from the kitchen's set-up in KC – Kitchen Check</p>${planBody()}</body></html>`}
A.planPrint=()=>{const html=planHtml();
  if(!EMBED){const w=window.open('','_blank');if(w){w.document.write(html);w.document.close();setTimeout(()=>{try{w.print()}catch(_){}},400);return}}
  download(`food-safety-plan-${dayKey(Date.now())}.html`,html,'text/html').then(ok=>{if(ok!==false)toast('Plan saved')})};
A.planReview=async()=>{if(!state.user){chooseUser();return}
  if(!(state.settings.haccp?.owner||'').trim()){toast('Add the person responsible for food safety first','warn');return}
  if(!await askConfirm('Mark the plan as reviewed?',`Confirms ${first(state.user)} has read the plan and it matches how this kitchen works today. Saved to the records with your name.`,'Mark as reviewed'))return;
  addRec({kind:'review',what:'haccp',planKey:planKey(),owner:state.settings.haccp.owner,result:'info'});render();toast('Plan marked as reviewed')};

/* ---- site readiness: everything a site needs, set up and working ----
   each item: ok true (ready), 'warn' (works, needs attention), false (not ready); optional items don't count */
let persisted=null;
function readiness(){
  const S=state.settings,L=state.backupLog||{},B=S.backup||{},now=Date.now(),it=[];
  const add=(title,ok,detail,fix,optional)=>it.push({title,ok,detail,fix,optional:!!optional});
  const go=(href,label)=>({href,label}),act=(a,label)=>({act:a,label});
  add('Site and staff',!!S.site.trim()&&S.staff.length>0,S.staff.length?`${esc(S.site)} · ${S.staff.length} staff`:'Add the staff who sign checks',go('#settings/site','Edit'));
  const sup=state.suppliers.filter(s=>s.days?.length),probe=!mod('grill')||S.grillItems.length>0;
  add('Fridges, probes and suppliers',S.units.length>0&&probe&&sup.length>0,
    `${S.units.length} fridges and freezers${mod('grill')?` · ${S.grillItems.length} probe items`:''} · ${sup.length} supplier${sup.length===1?'':'s'} with delivery days`,go('#settings/kitchen','Edit'));
  add('Storage on this tablet',!DB.db?false:persisted===false?'warn':true,
    !DB.db?'This browser keeps only about 5 MB, and may not keep it. Use Chrome, Edge or Safari, not a private window.':persisted===false?'The browser may clear KC\'s data if the tablet runs low on space.':'Kept permanently, with room for many years',
    DB.db&&persisted===false?act('persist','Keep permanently'):null);
  add('Company backup',!B.url?false:L.err?false:!B.key?'warn':!L.lastOk&&!L.testOk?'warn':L.lastOk&&now-L.lastOk>2*DAY?'warn':true,
    !B.url?'Not set up: the records live only on this tablet':L.err?`Not sending: ${esc(L.err)}`:!B.key?'Add this site\'s receiver key from head office':!L.lastOk&&!L.testOk?'Address added, but nothing sent yet':L.lastOk?`Last sent ${fmtDate(L.lastOk)} ${fmtTime(L.lastOk)}`:`Test sent ${fmtDate(L.testOk)}`,
    !B.url?go('#settings/backup','Set up'):!B.key&&!L.err?go('#settings/backup','Add key'):L.err||!L.testOk&&!L.lastOk?act('backupTest','Send a test'):null);
  const rev=lastOf(r=>r.kind==='review'),owner=(S.haccp?.owner||'').trim();
  add('Food safety plan',!owner||!rev?false:rev.planKey!==planKey()||now-rev.ts>365*DAY?'warn':true,
    !owner?'Name the person responsible for food safety':!rev?'Read it through and sign it off':rev.planKey!==planKey()?'The set-up has changed since it was signed off':now-rev.ts>365*DAY?'Due its yearly review':`Signed off ${fmtDate(rev.ts)} · ${esc(owner)}`,go('#safety/haccp','Open'));
  add('Allergens',(S.dishes||[]).length>0,(S.dishes||[]).length?`${S.dishes.length} dishes on the matrix`:'Add the dishes on your menu and their allergens',go('#safety/allergens','Open'));
  let miss=0,out=0,soon=0;for(const p of S.staff)for(const c of S.courses||[]){const t=trainStatus(p,c).s;if(t==='expired')out++;else if(t==='soon')soon++;else if(t==='missing'&&c.required)miss++}
  add('Staff training',out||miss?false:soon?'warn':true,out||miss||soon?[out&&`${out} ran out`,miss&&`${miss} required course${miss>1?'s':''} not recorded`,soon&&`${soon} run${soon>1?'':'s'} out within 30 days`].filter(Boolean).join(' · '):'Everyone is in date',go('#safety/training','Open'));
  if(mod('order')&&state.suppliers[0]){const s0=state.suppliers[0],its=state.stock.filter(k=>k.sup===s0.id),nc=its.filter(k=>!k.code).length;
    add('Ordering',nc?'warn':true,`${its.length-nc} of ${its.length} items have product codes · ${S.orders?.url?'orders go to '+esc(new URL(S.orders.url).host):'no order address, so orders are copied or downloaded'}${s0.account?'':' · no account number'}`,nc?go('#order','Load codes'):!S.orders?.url?go('#settings/orders','Set up'):null,true)}
  if(BT.ok)add('Bluetooth probe',BT.live()?true:null,BT.live()?`${esc(BT.name)} connected`:'Optional: connect one from the temperature keypad',null,true);
  const need=it.filter(x=>!x.optional);
  return{items:it,ready:need.filter(x=>x.ok===true).length,total:need.length,left:need.filter(x=>x.ok!==true)}}
// on Today until every required item is ready; not in the ?demo showcase
const DEMO=new URLSearchParams(location.search).has("demo");
function readyBanner(){if(DEMO||practice||(state.readyHideUntil||0)>Date.now())return"";const R=readiness();if(!R.left.length)return"";
  return `<div class="ready-b"><a href="#settings/ready"><b>Finish setting up this site: ${R.left.length} thing${R.left.length>1?"s":""} left</b><small>${R.left.map(x=>x.title).join(" · ")}</small></a><button class="btn sm" data-act="readyHide">Hide for a week</button></div>`}
function readyCard(){const R=readiness(),all=R.ready===R.total;
  const row=x=>`<div class="rd ${x.ok===true?'ok':x.ok==='warn'?'warn':x.ok===false?'no':'idle'}"><i></i><div><b>${x.title}</b><small>${x.detail}</small></div>${x.fix?x.fix.href?`<a class="btn sm" href="${x.fix.href}">${x.fix.label}</a>`:`<button class="btn sm" data-act="${x.fix.act}">${x.fix.label}</button>`:''}</div>`;
  return `<section class="card" id="sec-ready"><div class="card-h"><h2>Site readiness</h2><span class="pill ${all?'done':'overdue'}">${R.ready} of ${R.total} ready</span></div>
    <p class="muted" style="margin:-4px 0 10px;font-size:13.5px">${all?'Everything this site needs is set up and working.':'What this site still needs before it can rely on KC. Each item updates on its own.'}</p>
    ${R.items.map(row).join('')}</section>`}
A.persist=()=>navigator.storage?.persist?.().then(v=>{persisted=v;render();toast(v?'KC\'s data will be kept permanently':'The browser said no. Add KC to the home screen, open it from there, then try again.',v?'':'warn')}).catch(()=>{});
A.readyHide=()=>{state.readyHideUntil=Date.now()+7*DAY;save();render()};
A.setupLink=async()=>{let link;try{link=await setupLink()}catch(e){toast('Could not make the link here','warn');return}
  const B=state.settings.backup||{};
  modal(`${mh('Set-up link','Open it on a new tablet and the kitchen sets itself up')}
    <textarea class="inp" id="slTxt" rows="4" readonly style="font-size:12px;word-break:break-all">${esc(link)}</textarea>
    <p class="muted" style="font-size:13px;margin:8px 0 0">The whole set-up is inside the link (${Math.round(link.length/1024)} KB): fridges, probe items, checklists, check times, suppliers, stock, dishes and allergens, training courses${B.url?' and the backup address'+(B.key?' and key':''):''}. No records, staff or site name. The set-up travels after the #, which is never sent to any server.${B.key?' Because it carries the backup key, send it only to your own sites.':''}</p>
    <div class="mf"><button class="btn" data-k="cancel">Close</button>${navigator.share?'<button class="btn" data-k="share">Share</button>':''}<button class="btn primary" data-k="copy">Copy link</button></div>`,el=>{
    el.addEventListener('click',async e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;if(k==='cancel')return closeModal();
      if(k==='share'){try{await navigator.share({title:'KC set-up',url:link})}catch(_){}return}
      try{await navigator.clipboard.writeText(link);toast('Link copied')}catch(_){const t=$('#slTxt',el);t.select();toast('Select and copy the link','warn')}})})};
// opened from a set-up link: show what it sets up, then use it
async function setupFromLink(t){let j;try{j=await unpackSetup(t)}catch(e){toast('That set-up link is damaged or incomplete','warn');if(firstRun)setupWizard();return}
  if(firstRun){setupWizard(j);return}
  if(!await askConfirm(`Load the set-up from ${j.from||'this link'}?`,'Fridges, probe items, services, checklists, check times, suppliers, stock, dishes and training courses are replaced. Records, staff and the site name stay as they are.'+(j.settings.backup?.url?` Records will be backed up to ${new URL(j.settings.backup.url).host}.`:''),'Load set-up'))return;
  applySetup(j);migrate(state);applyChecklists();applyTheme();save();render();toast('Set-up loaded')}

V.records=()=>{
  const day=new Date(ui.recDate+'T00:00').getTime(),s0=sod();
  let recs=since(day).filter(r=>r.ts<day+DAY);
  const shown=ui.recKind==='all'?recs:recs.filter(r=>r.kind===ui.recKind);
  const tiles=[];for(let i=6;i>=0;i--){const d0=s0-i*DAY,rs=since(d0).filter(r=>!r.void&&r.ts<d0+DAY&&r.result!=='info'),p=rs.length?Math.round(rs.filter(r=>r.result==='pass').length/rs.length*100):null;
    tiles.push(`<div class="day ${dayKey(d0)===ui.recDate?'on':''} ${p!=null&&p<85?'bad':p!=null&&p<100?'lo':''}" data-act="recDay" data-v="${dayKey(d0)}"><small>${fmtDate(d0)}</small><b>${p==null?'—':p+'%'}</b><div class="bar"><i style="width:${p||0}%"></i></div></div>`)}
  return `<header class="page-h"><div><h1>Records</h1><p class="muted">Every check, signed and time-stamped. Export or print for an inspection.</p></div>
    <div class="h-actions"><input type="date" class="inp" style="width:auto" value="${ui.recDate}" data-act-change="recDate" aria-label="Day to show"><button class="btn" data-act="exportCsv" data-v="day">Export day (CSV)</button><button class="btn" data-act="exportCsv" data-v="30">Export 30 days</button><button class="btn" data-act="exportCsv" data-v="all">Export all</button>${EMBED?"":`<button class="btn" data-act="printReport">Print day</button>`}<a class="btn" href="#inspect">Practise an inspection</a><button class="btn primary" data-act="inspectorPack">Inspector pack</button></div></header>
  ${(()=>{const c=verifyChain(),sl=signLine();return `<div class="seal ${c.ok&&!sl?.bad?'ok':'bad'}">${svgI('seal')}<div><b>${c.ok?'Records sealed and unchanged':`${c.bad.length} record${c.bad.length>1?'s':''} changed outside KC`}</b><small>${c.ok?`${c.sealed.toLocaleString()} records, each fingerprinted with the one before it. Editing or deleting any of them after saving would show here.`:`The first was ${esc(describe(c.bad[0])[1])} on ${fmtDate(c.bad[0].ts)} at ${fmtTime(c.bad[0].ts)}. Its saved fingerprint no longer matches.`}${sl?`<br><span class="sig${sl.bad?' bad':''}">${esc(sl.text)}</span>`:''}</small></div><code title="Fingerprint of the latest record">${c.head?c.head.slice(0,12):'—'}</code></div>`})()}
  <div class="week">${tiles.join('')}</div>
  <div class="picks" style="margin:0 0 14px">${[['all','All'],...Object.entries(KIND).filter(([k])=>ui.recKind===k||recs.some(r=>r.kind===k))].map(([k,v])=>`<button data-act="recKind" data-v="${k}" class="${ui.recKind===k?'on':''}">${v} ${k==='all'?recs.length:recs.filter(r=>r.kind===k).length}</button>`).join('')}</div>
  <section class="card" id="report"><div class="card-h"><h2>${esc(state.settings.site)} · ${longDate(day)}</h2><small>${shown.length} records</small></div>
  ${shown.length?`<div class="tblwrap"><table class="tbl"><thead><tr><th>Time</th><th>Type</th><th>Detail</th><th>Reading</th><th>Result</th><th>By</th><th>Corrective action / notes</th><th class="noprint"></th></tr></thead><tbody>
    ${shown.map(r=>{const [k,d,v]=describe(r);return `<tr class="${r.void?'voided':''}"><td class="num">${fmtTime(r.ts)}</td><td>${esc(k)}</td><td>${esc(d)}</td><td class="num">${esc(v)}</td><td>${r.void?'<span class="chip">Voided</span>':chip(r.result)}</td><td>${esc(first(r.user))}</td><td><small>${r.void?`Voided by ${esc(first(r.void.by))} at ${fmtTime(r.void.ts)}: ${esc(r.void.reason)}`:esc(noteOf(r))}</small></td>
      <td class="noprint" style="white-space:nowrap">${photoBtns(r)}${!r.void&&VOIDABLE.includes(r.kind)?`<button class="btn sm" data-act="voidRec" data-id="${r.id}">Void</button>`:''}</td></tr>`}).join('')}</tbody></table></div>`:'<p class="empty">No records for this day.</p>'}</section>`;
};

V.settings=()=>{
  const S=state.settings;
  const num=(path,label,v)=>`<label class="fld"><span>${label}</span><input class="inp" type="number" min="1" data-set="${path}" data-num="1" value="${v}"></label>`;
  const time=(path,label,v)=>`<label class="fld"><span>${label}</span><input class="inp" type="time" data-set="${path}" value="${v}"></label>`;
  return `<header class="page-h"><div><h1>Settings</h1><p class="muted">Changes save automatically on this device</p></div></header>
  <div class="grid2"><div>
    ${readyCard()}
    ${installCard()}
    <section class="card" id="sec-kitchen"><div class="card-h"><h2>Your kitchen</h2><div class="h-actions"><button class="btn sm" data-act="tour">Show me around</button><button class="btn sm" data-act="setup">Run set-up again</button></div></div>
      <label class="fld"><span>Type of kitchen</span><div class="row" style="align-items:center"><select class="inp" id="tplSel">${Object.entries(TEMPLATES).map(([k,t])=>`<option value="${k}" ${S.type===k?'selected':''}>${esc(t.name)}</option>`).join('')}</select><button class="btn" data-act="applyTemplate" style="flex:0 0 auto">Load its starting set-up</button></div></label>
      <div class="row" style="margin:-4px 0 10px"><button class="btn" data-act="setupLink">Copy a set-up link</button><button class="btn" data-act="exportSetup">Save as a file</button><button class="btn" data-act="importSetup">Import a set-up file</button></div>
      <p class="muted" style="margin:-4px 0 14px;font-size:13.5px">A set-up link or file holds how this kitchen is organised: fridges, probe items, services, checklists, check times, suppliers, the stock list, dishes and allergens, training courses and the backup address. It never includes records, staff or the site name, so head office can build one and send it to every site: open the link on a new tablet and it sets itself up. Loading a type replaces fridges, probe items, services, wastage items and the stock list with a starting point for that kind of kitchen. Records are never touched.</p>
      <label class="fld"><span>Name for the probe checks</span><input class="inp" data-set="probeName" value="${esc(PN())}" placeholder="e.g. Grill probes, Oven probes"></label>
      <div class="fld"><span>Colour</span><div class="swatches">${ACCENTS.map(c=>`<button type="button" class="sw ${S.accent===c?'on':''}" style="background:${c}" data-act="accent" data-v="${c}" aria-label="Colour ${c}"></button>`).join('')}<label class="sw custom" title="Pick any colour"><input type="color" data-set="accent" value="${esc(S.accent||'#c96442')}" aria-label="Custom colour"></label></div></div>
      <div class="fld"><span>Light or dark, on this device</span><div class="seg">${[['light','Light'],['dark','Dark'],['auto','Match this device']].map(([v,n])=>`<button type="button" class="${themePref()===v?'on':''}" data-act="theme" data-v="${v}">${n}</button>`).join('')}</div></div>
      <div class="fld" style="margin:4px 0 0"><span>What this kitchen does</span><div class="mods">
      ${MODULES.map(([k,n,d])=>`<label class="toggle mod"><input type="checkbox" data-set="mod.${k}" ${mod(k)?'checked':''}><span><b>${n}</b><small>${d}</small></span></label>`).join('')}</div></div></section>
    <section class="card" id="sec-site"><div class="card-h"><h2>Site</h2></div>
      <label class="fld"><span>Site name (shown on reports)</span><input class="inp" data-set="site" value="${esc(S.site)}"></label>
      <label class="fld"><span>Staff (one per line)</span><textarea class="inp" rows="6" data-set="staff">${esc(S.staff.join('\n'))}</textarea></label>
      <label class="toggle"><input type="checkbox" data-set="sound" ${S.sound?'checked':''}>Play a chime when something needs doing (overdue checks, spits, cooling)</label>
      <label class="toggle"><input type="checkbox" data-set="overdueAlarm" ${S.overdueAlarm!==false?'checked':''}>Warn when a check goes overdue, and again every 15 minutes until it is done</label>
      <label class="toggle"><input type="checkbox" data-set="notify" ${S.notify?'checked':''}>Also show a notification when KC is behind another window</label>
      <label class="toggle"><input type="checkbox" data-set="keepAwake" ${(S.keepAwake??true)?'checked':''}>Keep the screen on while the app is open</label>
      <label class="fld" style="margin-top:6px"><span>Ask who is using the tablet after this many quiet minutes (0 = never)</span><input class="inp" type="number" min="0" max="240" data-set="idleMins" value="${S.idleMins??20}" style="max-width:120px"></label></section>
    ${pinsCard()}
    ${langCard()}
    ${limitsCard()}
    <section class="card"><div class="card-h"><h2>Check cycle times</h2><button class="btn sm" data-act="replan">Plan from opening time</button></div><div class="row">
      ${time('schedule.openAt','Kitchen opens for work',S.schedule.openAt||'07:00')}${time('schedule.closeAt','Kitchen closes',S.schedule.closeAt||'23:00')}</div><div class="row">
      ${time('schedule.amBy','AM fridge temps by',S.schedule.amBy)}${time('schedule.deliveryBy','Deliveries checked by',S.schedule.deliveryBy||'10:30')}${time('schedule.openBy','Opening checks by',S.schedule.openBy)}${time('schedule.cleanBy','Daily cleaning by',S.schedule.cleanBy)}</div><div class="row">
      ${time('schedule.pmBy','PM temps by',S.schedule.pmBy)}${time('schedule.closeBy','Closing checks by',S.schedule.closeBy)}</div></section>
    ${mod('rotis')?`<section class="card"><div class="card-h"><h2>Rotisserie</h2></div><div class="row">
      ${num('rotis.cookMins','Cook time (min)',S.rotis.cookMins)}${num('rotis.holdMins','Max hold time (min)',S.rotis.holdMins)}${num('rotis.checkEvery','Hold check every (min)',S.rotis.checkEvery)}</div><div class="row">
      ${num('rotis.spits','Number of spits',S.rotis.spits)}${num('rotis.defaultQty','Birds per batch (default)',S.rotis.defaultQty)}</div></section>`:''}
    <section class="card"><div class="card-h"><h2>Wastage items and costs</h2></div>
      <p class="muted" style="margin:-6px 0 12px">These are the quick-tap items on the Wastage page. Cost is per unit and drives the £ totals.</p>
      ${['food','bar'].map(a=>`<h3 class="sub-h">${a==='food'?'Food':'Bar'}</h3>${wasteItems(a).map((w,i)=>`<div class="wrow"><input class="inp" data-set="waste.${a}.${i}.name" value="${esc(w.name)}" aria-label="Item"><input class="inp" data-set="waste.${a}.${i}.unit" value="${esc(w.unit)}" aria-label="Unit"><label class="money"><span>£</span><input class="inp" type="number" min="0" step="0.05" inputmode="decimal" data-set="waste.${a}.${i}.cost" value="${(+w.cost||0).toFixed(2)}" aria-label="Cost each"></label><button class="btn sm" data-act="wasteDel" data-area="${a}" data-i="${i}" aria-label="Remove">✕</button></div>`).join('')}<button class="btn sm" data-act="wasteAdd" data-area="${a}" style="margin:2px 0 14px">+ Add ${a} item</button>`).join('')}
    </section>
    ${(()=>{const s=storeInfo();return`<section class="card"><div class="card-h"><h2>Storage and records</h2></div>
      <p class="muted">${s.count.toLocaleString()} records${s.oldest<Infinity?` since ${fmtDate(s.oldest)}`:''} · ${mb(s.used)} of ${s.db?mb(s.limit)+' available':'about '+mb(s.limit)} on this device · last backup ${state.lastBackup?fmtDate(state.lastBackup):'never'}</p>
      <div style="height:10px;border-radius:6px;background:var(--line,#e5e5e5);overflow:hidden;margin:8px 0 12px"><div style="height:100%;width:${s.pct}%;background:${s.pct>80?'var(--fail,#c0392b)':s.pct>60?'var(--warn,#d68910)':'var(--pass,#1e8449)'}"></div></div>
      <p class="muted" style="font-size:.9em">${s.db?'A busy site makes about 60 records a day, roughly 6 MB a year, so this tablet has room for many years. The records live only on this tablet, though: if it is lost or reset, they go with it, unless the company backup is on. KC reminds you each week to save a full backup; it is the file that restores every record, seals and all, on a new tablet.':'A busy site makes about 60 records a day, roughly 6 MB a year, which is more than this browser keeps. Download a full CSV each month for your due-diligence file, then archive older records off the tablet.'} Keep the CSVs for as long as your company policy says.</p>
      <div class="row"><button class="btn primary" data-act="downloadBackup">Save a full backup</button>${navigator.canShare?'<button class="btn" data-act="shareAll">Share full backup (email, Drive…)</button>':''}<button class="btn" data-act="restoreBackup">Restore from a backup</button></div>
      <div class="row" style="margin-top:8px"><button class="btn" data-act="exportCsv" data-v="all">Download full history (CSV, for Excel)</button><button class="btn" data-act="archiveOld">Archive records older than 90 days</button></div>
      ${(()=>{const P=errorLog();return P.length?`<details class="problems" style="margin-top:14px"><summary>Problems on this tablet (${P.length})</summary><ul style="font-size:13px;margin:8px 0;padding-left:18px">${P.slice(-10).reverse().map(p=>`<li><span class="muted">${fmtDate(p.ts)} ${fmtTime(p.ts)} · ${esc(p.where)}</span> ${esc(p.msg)}</li>`).join('')}</ul><div class="row"><button class="btn sm" data-act="copyProblems">Copy for support</button><button class="btn sm" data-act="clearProblems">Clear</button></div></details>`:''})()}</section>`})()}
    ${(()=>{const B=S.backup||{},L=state.backupLog||{},on=!!B.url;return`<section class="card" id="sec-backup"><div class="card-h"><h2>Company backup</h2>${on?`<span class="pill ${L.err?'overdue':'done'}">${L.err?'Not sending':'On'}</span>`:''}</div>
      <p class="muted" style="margin:-4px 0 12px;font-size:13.5px">When the tablet is on Wi-Fi, KC sends the new records to your company's receiver, which emails them to your records address and can file a copy. If the tablet breaks or goes missing, every record up to the last send is safe. <a href="https://github.com/Ennyw/kc-kitchen-check/blob/main/docs/email-backup.md" target="_blank" rel="noopener">How to set up the receiver (5 minutes)</a></p>
      <label class="fld"><span>Receiver address</span><input class="inp" data-set="backup.url" value="${esc(B.url||'')}" placeholder="https://script.google.com/macros/s/…/exec" inputmode="url" autocomplete="off"></label>
      <div class="row"><label class="fld"><span>Receiver key (from head office, one per site)</span><input class="inp" data-set="backup.key" value="${esc(B.key||'')}" autocomplete="off"></label>
        <label class="fld"><span>Send</span><select class="inp" data-set="backup.every"><option value="day" ${B.every!=='hour'?'selected':''}>Daily, after closing</option><option value="hour" ${B.every==='hour'?'selected':''}>Every hour</option></select></label></div>
      ${on?`<p class="muted" style="font-size:13.5px;margin:0 0 10px">${L.lastOk?`Last sent ${fmtDate(L.lastOk)} at ${fmtTime(L.lastOk)} · ${L.count??0} record(s)${L.confirmed===false?' (sent, but the receiver did not confirm)':''}`:'Nothing sent yet'}${L.err?` · <b style="color:var(--fail)">${esc(L.err)}</b>, KC will try again`:''}</p>`:''}
      <div class="row"><button class="btn" data-act="backupTest">Send a test</button><button class="btn" data-act="backupAll">Send the full history now</button></div></section>`})()}
    <section class="card"><div class="card-h"><h2>${esc(PN())}: items to probe every service</h2><button class="btn sm" data-act="grillAdd">+ Add item</button></div>
      <p class="muted" style="margin-top:0;font-size:14px">Each item needs a passing core-temperature probe in every service. ${deg(LIM().cook)} is the ${esc(LIM().name)} guidance (${esc(LIM().by)}); only lower a target if your food safety plan says so.</p>
      ${S.grillItems.map((g,i)=>`<div class="row" style="align-items:center;margin-bottom:8px"><input class="inp" data-set="grill.${i}.name" value="${esc(g.name)}" aria-label="Item name"><label style="display:flex;align-items:center;gap:6px;flex:0 0 auto;min-width:0"><input class="inp" type="number" style="width:84px" data-set="grill.${i}.target" value="${g.target}" aria-label="Target core temperature">°C</label><button class="btn sm" style="flex:0;min-width:0" data-act="grillDel" data-i="${i}" aria-label="Remove">✕</button></div>`).join('')}
      <h3 class="sub-h" style="margin-top:18px">Services</h3>
      ${S.services.map((sv,i)=>`<div class="wrow"><input class="inp" data-set="service.${i}.name" value="${esc(sv.name)}" aria-label="Service name"><input class="inp" type="time" data-set="service.${i}.from" value="${sv.from}" aria-label="From"><input class="inp" type="time" data-set="service.${i}.to" value="${sv.to}" aria-label="To">${S.services.length>1?`<button class="btn sm" data-act="serviceDel" data-i="${i}" aria-label="Remove">✕</button>`:''}</div>`).join('')}
      <button class="btn sm" data-act="serviceAdd">+ Add service</button></section>
    ${mod('salad')?`<section class="card"><div class="card-h"><h2>Salad or deli counter items</h2></div>
      <label class="fld"><span>Items to probe (one per line)</span><textarea class="inp" rows="6" data-set="salad">${esc(S.saladItems.join('\n'))}</textarea></label>
      <div class="row">${time('saladTimes.am','Morning salad check by',S.saladTimes.am)}${time('saladTimes.pm','Evening salad check by',S.saladTimes.pm)}</div></section>`:''}
  </div><div>
    <section class="card"><div class="card-h"><h2>Suppliers</h2><button class="btn sm" data-act="supAdd">+ Add supplier</button></div>
      ${state.suppliers.map(s=>`<div style="border-top:1px solid var(--line);padding:10px 0"><div class="row" style="align-items:center"><input class="inp" data-set="sup.${s.id}.name" value="${esc(s.name)}" aria-label="Supplier name"><label style="display:flex;align-items:center;gap:6px;flex:0 0 auto;min-width:0"><small>Cut-off</small><input class="inp" type="time" style="width:auto" data-set="sup.${s.id}.cutoff" value="${s.cutoff}"></label><button class="btn sm" style="flex:0;min-width:0" data-act="supDel" data-id="${s.id}" aria-label="Remove">✕</button></div>
        <div class="picks">${[1,2,3,4,5,6,0].map(d=>`<button data-act="supDay" data-id="${s.id}" data-v="${d}" class="${s.days.includes(d)?'on':''}">${DOTS[d][0]}</button>`).join('')}</div>
        <label class="fld" style="margin:8px 0 0"><span>This site's account number with ${esc(s.name)}</span><input class="inp" data-set="sup.${s.id}.account" value="${esc(s.account||'')}" placeholder="On your invoices" autocomplete="off" style="max-width:260px"></label></div>`).join('')}</section>
    ${mod('order')?(()=>{const O=S.orders||{};return`<section class="card" id="sec-orders"><div class="card-h"><h2>Sending orders</h2>${O.url?'<span class="pill done">On</span>':''}</div>
      <p class="muted" style="margin:-4px 0 12px;font-size:13.5px">With an order address, <b>Send order</b> on the Order page sends the order straight to your company: its purchasing system, its EDI provider, or a simple flow that emails the supplier. Each order carries the site, account number, delivery date, product codes and quantities. Without one, orders can be copied as text or downloaded as a file. <a href="https://github.com/Ennyw/kc-kitchen-check/blob/main/docs/ordering.md" target="_blank" rel="noopener">How ordering works</a></p>
      <label class="fld"><span>Order address</span><input class="inp" data-set="orders.url" value="${esc(O.url||'')}" placeholder="https://… (from head office)" inputmode="url" autocomplete="off"></label>
      <label class="fld"><span>Order key (if your order address uses one)</span><input class="inp" data-set="orders.key" value="${esc(O.key||'')}" autocomplete="off" style="max-width:260px"></label></section>`})():''}
    <section class="card"><div class="card-h"><h2>Fridges & freezers</h2><button class="btn sm" data-act="unitAdd">+ Add unit</button></div>
      ${S.units.map(u=>`<div class="row" style="align-items:center;margin-bottom:8px"><input class="inp" data-set="unit.${u.id}.name" value="${esc(u.name)}" aria-label="Fridge or freezer name"><select class="inp" data-set="unit.${u.id}.type" style="max-width:180px" aria-label="Type of unit">${Object.entries(UTYPE).map(([k,v])=>`<option value="${k}" ${u.type===k?'selected':''}>${v}</option>`).join('')}</select><button class="btn sm" style="flex:0;min-width:0" data-act="unitDel" data-id="${u.id}" aria-label="Remove">✕</button></div>`).join('')}</section>
    <section class="card"><div class="card-h"><h2>Checklists</h2>${S.checklists?'<button class="btn sm" data-act="clReset">Back to built-in lists</button>':''}</div>
      <p class="muted" style="margin:0 0 12px;font-size:13.5px">One check per line. A line with "rinse" and "temp" in it asks for a dishwasher rinse temperature.</p>
      ${Object.entries(CHECKLISTS).map(([k,v])=>`${k!=='weekly'?`<label class="toggle" style="margin-top:4px"><input type="checkbox" data-set="list.${k}" ${S.lists?.[k]!==false?'checked':''}><span><b>${esc(v.name)}</b> every day</span></label>`:''}<label class="fld"><span>${esc(v.name)}</span><textarea class="inp" rows="5" data-set="cl.${k}">${esc(v.items.map(i=>i.t).join('\n'))}</textarea></label>`).join('')}</section>
    <section class="card about"><div class="card-h"><h2>About this concept</h2></div>
      <p style="margin-top:0">A demo of a modern, tablet-first kitchen compliance suite. The limits follow public UK guidance:</p>
      <ul><li>FSA <i>Safer Food, Better Business</i>: opening & closing checks, daily diary</li><li>Cook / reheat to 75°C core, hot hold at 63°C or above</li><li>Chilled storage at 8°C or below (target 5°C), frozen at −18°C</li><li>Cool to 8°C within 90 minutes; probe calibration with iced & boiling water</li><li>The 14 UK allergens on prep labels</li></ul>
      <p>Data is stored only in this browser. Demo data is generated for the last 7 days.</p>
      <div class="row"><button class="btn" data-act="resetDemo">Reset demo data</button><button class="btn danger" data-act="wipe">Start empty</button></div></section>
  </div></div>`;
};


// where this site's temperature limits come from: shown in Settings and printed in the HACCP plan
function limitSources(plan){const L=LIM();
  return `<p class="muted"${plan?'':' style="font-size:13.5px"'}>${plan?`Critical limits follow the ${esc(L.name)} limits (${esc(L.by)}). Sources:`:'Where each number comes from:'}</p>
  <ul class="lim-src">${L.src.map(([what,s])=>`<li>${esc(what)}: <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a></li>`).join('')}</ul>
  ${L.gaps.length?`<p class="muted"${plan?'':' style="font-size:13.5px"'}>Where ${esc(L.by)} gives no figure, KC uses the UK check instead:</p><ul class="lim-src">${L.gaps.map(g=>`<li>${esc(g)}</li>`).join('')}</ul>`:''}`}
function limitsCard(){const k=limId();
  return `<section class="card" id="sec-limits"><div class="card-h"><h2>Temperature limits</h2></div>
    <label class="fld"><span>Which country's food-safety limits this kitchen follows</span><select class="inp" data-act-change="limits">${Object.entries(LIMIT_SETS).map(([id,L])=>`<option value="${id}" ${id===k?'selected':''}>${esc(L.name)} (${esc(L.by)})</option>`).join('')}</select></label>
    ${limitSources(false)}
    <p class="muted" style="font-size:13.5px">A change applies to readings from now on. Records already saved keep the result they were given, and each new reading notes the limits it was judged against.</p></section>`}
document.addEventListener('change',e=>{const t=e.target;if(t.dataset?.actChange!=='limits'||!Object.hasOwn(LIMIT_SETS,t.value))return;
  state.settings.limits=t.value;save();render();toast(`Temperature limits: ${LIMIT_SETS[t.value].name} (${LIMIT_SETS[t.value].by})`)});
