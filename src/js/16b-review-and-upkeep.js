/* ================= food safety: the 4-weekly review, and equipment & contractors =================
   Safer Food, Better Business asks for a signed review every four weeks: what went wrong, what changed, and whether
   the safe methods still match. KC fills in the figures from its own records, the manager answers four questions,
   and the signed review is sealed like any other record.
   Equipment & contractors keeps the visits and certificates an inspector asks about (pest control, gas safety,
   extraction cleaning and so on), each with its next due date, and faults reported until they are fixed. */
const FW_DAYS=28;
const FW_Q=[
  ['problems','Were there any food safety problems in these four weeks?'],
  ['changes','Has anything changed: menu or recipes, suppliers, equipment, or staff?'],
  ['updated','Do the food safety plan and the allergen matrix still match how the kitchen works?'],
  ['staff','Do all staff know the safe methods, and is their training in date?']];
const fmtDateY=ts=>new Date(ts).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
function fwLast(){return lastOf(r=>r.kind==='fourweek')}
// when the next review is due: four weeks after the last one, or four weeks after the first record
function fwDue(now=Date.now()){
  const last=fwLast();if(last)return last.ts+FW_DAYS*DAY;
  const first=state.records[0];return first?first.ts+FW_DAYS*DAY:now+FW_DAYS*DAY;
}
function fwStats(from,to=Date.now()){
  const rs=since(from).filter(r=>r.ts<to),live=rs.filter(r=>!r.void);
  const fails=live.filter(r=>r.result==='fail'||r.result==='warn');
  // a day with no records at all is taken as closed (or before KC was in use), not as a day of missed checks
  const days=[];let empty=0;for(let d=sod(from);d<sod(to);d+=DAY){if(live.some(r=>r.ts>=d&&r.ts<d+DAY))days.push(daySummary(d));else empty++}
  const rev=lastOf(r=>r.kind==='review');
  return{from,to,days:days.length,empty,missedDays:days.filter(d=>d.missed.length).length,
    fails:fails.length,failsNoAction:fails.filter(r=>!noteOf(r)).length,
    deliveryIssues:live.filter(r=>r.kind==='goodsin'&&['issues','rejected'].includes(r.outcome)).length,
    voids:state.records.filter(r=>r.void&&r.void.ts>=from&&r.void.ts<to).length,
    calibrations:live.filter(r=>r.kind==='calibration').length,
    wastage:Math.round(live.filter(r=>r.kind==='waste').reduce((a,r)=>a+(+r.cost||0),0)*100)/100,
    training:trainDue().length,planChanged:!rev||rev.planKey!==planKey(),
    faults:openFaults().length,upkeepDue:upkeepStatus().filter(u=>u.s==='overdue').length}
}
function fwFlags(s){return[
  s.missedDays&&`Checks missed on ${s.missedDays} of ${s.days} days`,
  s.empty&&`${s.empty} day${s.empty>1?'s':''} with nothing recorded: closed, or not using KC?`,
  s.failsNoAction&&`${s.failsNoAction} out-of-range reading${s.failsNoAction>1?'s':''} with no corrective action`,
  s.calibrations<Math.floor(s.days/7)&&`Probe calibrated ${s.calibrations} time${s.calibrations===1?'':'s'} (expected weekly)`,
  s.training&&`${s.training} training certificate${s.training>1?'s':''} expired or running out`,
  s.planChanged&&'The food safety plan needs reviewing',
  s.faults&&`${s.faults} equipment fault${s.faults>1?'s':''} not yet fixed`,
  s.upkeepDue&&`${s.upkeepDue} contractor visit${s.upkeepDue>1?'s or certificates':' or certificate'} overdue`].filter(Boolean)}
function fwView(){
  const last=fwLast(),now=Date.now(),from=last?last.ts:Math.max(state.records[0]?.ts||now,now-FW_DAYS*DAY),s=fwStats(from,now),flags=fwFlags(s),due=fwDue(now);
  const f=ui.fw||(ui.fw={a:{},notes:''});
  const stat=(n,l,bad)=>kpi(l,String(n),bad?'fail':'');
  const recent=lastOf(r=>r.kind==='fourweek',6).reverse();
  return `${now>=due?`<div class="done-banner warn">The 4-weekly review is due${last?`: the last one was on ${fmtDateY(last.ts)}`:''}.</div>`:last?`<div class="done-banner">Reviewed on ${fmtDateY(last.ts)} by ${esc(last.user)}. Next due ${fmtDateY(due)}.</div>`:''}
  <section class="card"><div class="card-h"><h2>Since ${fmtDateY(from)}</h2><span class="muted">${s.days} day${s.days===1?'':'s'} with records</span></div>
    <div class="kpis">${stat(s.missedDays,'days with missed checks',s.missedDays)}${stat(s.fails,'out-of-range readings')}${stat(s.failsNoAction,'with no action',s.failsNoAction)}${stat(s.deliveryIssues,'deliveries not right')}${stat(s.voids,'records voided')}${stat(s.calibrations,'probe calibrations',s.calibrations<Math.floor(s.days/7))}${stat('£'+s.wastage.toFixed(2),'wastage')}</div>
    ${flags.length?`<ul>${flags.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p class="muted">Nothing for KC to flag. Check anything it can\'t see, such as complaints or pest sightings.</p>'}</section>
  <section class="card"><div class="card-h"><h2>The review</h2></div>
    ${FW_Q.map(([k,q])=>`<div class="fld"><span>${esc(q)}</span><div class="seg">${[['yes','Yes'],['no','No']].map(([v,n])=>`<button type="button" class="${f.a[k]===v?'on':''}" data-act="fwAns" data-q="${k}" data-v="${v}" aria-pressed="${f.a[k]===v}">${n}</button>`).join('')}</div></div>`).join('')}
    <label class="fld"><span>What was found, and what will be done about it</span><textarea class="inp" rows="4" data-bind="fw.notes" placeholder="e.g. Walk-in ran warm twice: engineer booked. New supplier for fish from Monday: added to the plan.">${esc(f.notes)}</textarea></label>
    <div class="h-actions"><button class="btn primary" data-act="fwSign">Sign off the review</button></div></section>
  ${recent.length?`<section class="card"><div class="card-h"><h2>Past reviews</h2></div><div class="feed">${recent.map(r=>`<div class="fi"><time>${fmtDateY(r.ts)}</time><div class="fd"><b>${esc(r.notes||'No notes')}</b><small>${esc(first(r.user))}${r.flags?.length?` · ${esc(r.flags.join(' · '))}`:''}</small></div></div>`).join('')}</div></section>`:''}`;
}
A.fwAns=d=>{const f=ui.fw||(ui.fw={a:{},notes:''});f.a[d.q]=d.v;render()};
A.fwSign=async()=>{if(!state.user){chooseUser();return}
  const f=ui.fw||(ui.fw={a:{},notes:''});
  if(FW_Q.some(([k])=>!f.a[k])){toast('Answer all four questions first','warn');return}
  const worry=f.a.problems==='yes'||f.a.changes==='yes'||f.a.updated==='no'||f.a.staff==='no';
  if(worry&&!(f.notes||'').trim()){toast('Say what was found and what will be done','warn');return}
  if(!await askConfirm('Sign off the 4-weekly review?',`Saved to the records as reviewed by ${first(state.user)}.`,'Sign off'))return;
  const last=fwLast(),now=Date.now(),from=last?last.ts:Math.max(state.records[0]?.ts||now,now-FW_DAYS*DAY),s=fwStats(from,now);
  addRec({kind:'fourweek',from,answers:FW_Q.map(([k,q])=>({q,a:f.a[k]})),notes:(f.notes||'').trim(),flags:fwFlags(s),
    stats:{days:s.days,missedDays:s.missedDays,fails:s.fails,failsNoAction:s.failsNoAction,voids:s.voids},result:'info'});
  ui.fw={a:{},notes:''};render();toast('4-weekly review signed off')};

/* ---- equipment & contractors ---- */
const UPKEEP_DEFAULT=[
  {id:'pest',name:'Pest control visit',months:2},
  {id:'gas',name:'Gas safety check (Gas Safe engineer)',months:12},
  {id:'extract',name:'Extraction and ductwork deep clean',months:6},
  {id:'fridge',name:'Fridge and freezer service',months:12},
  {id:'fire',name:'Fire extinguishers serviced',months:12},
  {id:'pat',name:'Electrical safety (PAT) testing',months:12}];
const upkeepTypes=()=>state.settings.upkeep||(state.settings.upkeep=UPKEEP_DEFAULT.map(x=>({...x})));
const addMonths=(ts,m)=>{const d=new Date(ts);d.setMonth(d.getMonth()+m);return d.getTime()};
function upkeepStatus(now=Date.now()){
  return upkeepTypes().map(t=>{const r=lastOf(x=>x.kind==='upkeep'&&x.typeId===t.id);
    const due=r?(r.nextDue||addMonths(r.done||r.ts,t.months)):null;
    return{t,r,due,s:!r?'never':now>due?'overdue':due-now<30*DAY?'soon':'ok'}})
}
function openFaults(){return state.records.filter(r=>r.kind==='fault'&&!r.void&&!r.action)}
function upkeepView(){
  const st=upkeepStatus(),F=openFaults(),fixed=lastOf(r=>r.kind==='fault'&&!!r.action,5).reverse();
  const pill={never:['','Not recorded'],overdue:['overdue','Overdue'],soon:['soon','Due soon'],ok:['done','In date']};
  return `<section class="card"><div class="card-h"><h2>Faults</h2><button class="btn sm primary" data-act="faultAdd">Report a fault</button></div>
    ${F.length?`<div class="feed">${F.map(r=>`<div class="fi"><time>${fmtDate(r.ts)}</time><div class="fd"><b>${esc(r.item)}: ${esc(r.problem)}</b><small>Reported by ${esc(first(r.user))}</small></div>${photoBtns(r)}<button class="btn sm" data-act="faultFix" data-id="${esc(r.id)}">Mark fixed</button></div>`).join('')}</div>`:'<p class="muted">No open faults.</p>'}
    ${fixed.length?`<p class="muted" style="margin-top:10px">Recently fixed: ${fixed.map(r=>`${esc(r.item)} (${esc(r.action)})`).join(' · ')}</p>`:''}</section>
  <section class="card"><div class="card-h"><h2>Visits and certificates</h2><button class="btn sm" data-act="upkeepType">Add a kind</button></div>
    <div class="tblwrap"><table class="tbl"><thead><tr><th>What</th><th>Every</th><th>Last done</th><th>Next due</th><th></th></tr></thead><tbody>
    ${st.map(u=>`<tr><td><b>${esc(u.t.name)}</b>${u.r?.contractor?`<br><small class="muted">${esc(u.r.contractor)}${u.r.ref?' · '+esc(u.r.ref):''}</small>`:''}</td><td>${u.t.months} month${u.t.months===1?'':'s'}</td>
      <td>${u.r?fmtDateY(u.r.done||u.r.ts)+(u.r.outcome==='issues'?' · <span class="pill overdue">Issues</span>':''):'—'}</td>
      <td><span class="pill ${pill[u.s][0]}">${u.due?fmtDateY(u.due):pill[u.s][1]}</span></td>
      <td style="white-space:nowrap"><button class="btn sm" data-act="upkeepLog" data-id="${esc(u.t.id)}">Log a visit</button> <button class="btn sm ghost" data-act="upkeepDel" data-id="${esc(u.t.id)}" aria-label="Remove ${esc(u.t.name)}">×</button></td></tr>`).join('')}
    </tbody></table></div><p class="muted">Today shows anything overdue. Past visits stay in the records when a kind is removed.</p></section>`;
}
// a small form in a pop-up; resolves with the values, or null if cancelled
function formModal(title,sub,fields,ok){
  return new Promise(res=>{
    modal(`${mh(title,sub)}${fields.map(f=>f.type==='select'?`<label class="fld"><span>${esc(f.label)}</span><select class="inp" name="${f.name}">${f.options.map(o=>`<option${o===f.value?' selected':''}>${esc(o)}</option>`).join('')}</select></label>`
      :`<label class="fld"><span>${esc(f.label)}</span><input class="inp" name="${f.name}" type="${f.type||'text'}" value="${esc(f.value??'')}"${f.min!=null?` min="${f.min}"`:''}${f.max!=null?` max="${f.max}"`:''} placeholder="${esc(f.ph||'')}"></label>`).join('')}
      <div class="mf"><button class="btn" data-k="cancel">Cancel</button><button class="btn primary" data-k="ok">${esc(ok)}</button></div>`,el=>{
      const read=()=>Object.fromEntries(fields.map(f=>[f.name,el.querySelector(`[name="${f.name}"]`).value.trim()]));
      el.addEventListener('click',e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;
        if(k==='ok'){const v=read();const miss=fields.find(f=>f.required&&!v[f.name]);if(miss){toast(`Fill in: ${miss.label}`,'warn');return}closeModal();res(v)}else{closeModal();res(null)}});
      keyHandler=e=>{if(e.key==='Escape'){closeModal();res(null)}};
    });
  });
}
A.faultAdd=async()=>{if(!state.user){chooseUser();return}
  const v=await formModal('Report a fault','It stays on Today until someone marks it fixed.',[
    {name:'item',label:'Equipment',type:'select',options:[...state.settings.units.map(u=>u.name),'Oven or grill','Dishwasher','Probe thermometer','Hand-wash sink','Extraction','Other']},
    {name:'problem',label:'What is wrong',required:true,ph:'e.g. Door seal split, not closing'}],'Report');
  if(!v)return;addRec({kind:'fault',item:v.item,problem:v.problem,result:'info'});render();toast('Fault reported')};
A.faultFix=async d=>{const r=state.records.find(x=>x.id===d.id);if(!r)return;if(!state.user){chooseUser();return}
  const v=await formModal(`Fixed: ${r.item}`,r.problem,[{name:'what',label:'What was done',required:true,ph:'e.g. Engineer replaced the seal'}],'Mark fixed');
  if(!v)return;r.action=v.what;r.actionBy=state.user;r.actionTs=Date.now();save();render();toast('Marked fixed')};
A.upkeepLog=async d=>{const t=upkeepTypes().find(x=>x.id===d.id);if(!t)return;if(!state.user){chooseUser();return}
  const today=dayKey(Date.now());
  const v=await formModal(t.name,`Next due ${t.months} month${t.months===1?'':'s'} after the visit, unless you set a date.`,[
    {name:'done',label:'Date of the visit',type:'date',value:today,max:today,required:true},
    {name:'contractor',label:'Contractor or engineer',ph:'Company name'},
    {name:'outcome',label:'Result',type:'select',options:['All fine','Issues found']},
    {name:'ref',label:'Certificate or report number (optional)'},
    {name:'next',label:'Next due (optional)',type:'date'}],'Save');
  if(!v)return;const done=new Date(v.done+'T12:00').getTime();if(!isFinite(done)){toast('Check the date','warn');return}
  const next=v.next?new Date(v.next+'T12:00').getTime():null;
  addRec({kind:'upkeep',typeId:t.id,name:t.name,done,nextDue:isFinite(next)&&next>done?next:addMonths(done,t.months),contractor:v.contractor,ref:v.ref,outcome:v.outcome==='Issues found'?'issues':'ok',result:'info'});
  render();toast('Visit recorded')};
A.upkeepType=async()=>{
  const v=await formModal('Add a kind of visit or certificate','For example a legionella risk assessment or a deep clean.',[
    {name:'name',label:'Name',required:true},{name:'months',label:'Every how many months',type:'number',value:12,min:1,max:120}],'Add');
  if(!v)return;upkeepTypes().push({id:'k'+uid(),name:v.name.slice(0,80),months:Math.max(1,Math.min(120,Math.round(+v.months||12)))});save();render()};
A.upkeepDel=async d=>{const T=upkeepTypes(),t=T.find(x=>x.id===d.id);if(!t)return;
  if(await askConfirm(`Remove "${t.name}"?`,'Past visits stay in the records.','Remove',true)){state.settings.upkeep=T.filter(x=>x!==t);save();render()}};
