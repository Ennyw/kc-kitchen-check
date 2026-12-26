/* ================= views ================= */
const kpi=(label,val,cls='',icon='',sub='')=>`<div class="kpi ${cls}"><small>${esc(label)}</small>${icon?`<span class="ki"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[icon]}</svg></span>`:''}<b>${val}</b>${sub}</div>`;
// a smooth area chart; each point shows a dark tooltip on hover. pts: [{v, label, tip}]
function areaChart(pts,unit=''){
  const W=700,H=210,pl=6,pr=6,pt=48,pb=30,n=pts.length,top=Math.max(1,...pts.map(p=>p.v)),max=top*1.12;
  const x=i=>pl+(W-pl-pr)*(n<2?.5:i/(n-1)),y=v=>pt+(H-pt-pb)*(1-v/max),base=H-pb;
  const P=pts.map((p,i)=>[x(i),y(p.v)]),f=v=>v.toFixed(1),cl=v=>Math.min(base,Math.max(pt-20,v));
  let d=`M${f(P[0][0])},${f(P[0][1])}`;
  for(let i=0;i<n-1;i++){const p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||p2;
    d+=` C${f(p1[0]+(p2[0]-p0[0])/6)},${f(cl(p1[1]+(p2[1]-p0[1])/6))} ${f(p2[0]-(p3[0]-p1[0])/6)},${f(cl(p2[1]-(p3[1]-p1[1])/6))} ${f(p2[0])},${f(p2[1])}`}
  const id='ac'+uid(),w=(W-pl-pr)/Math.max(1,n-1);
  return `<div class="achart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(pts.map(p=>p.label+' '+p.v+unit).join(', '))}">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--brand);stop-opacity:.3"/><stop offset="1" style="stop-color:var(--brand);stop-opacity:0"/></linearGradient></defs>
    ${[.5,1].map(k=>`<line class="gx" x1="${pl}" x2="${W-pr}" y1="${f(y(top*k))}" y2="${f(y(top*k))}"/>`).join('')}<line class="gx" x1="${pl}" x2="${W-pr}" y1="${base}" y2="${base}" style="stroke-dasharray:none"/>
    <path d="${d} L${f(P[n-1][0])},${base} L${f(P[0][0])},${base} Z" fill="url(#${id})"/><path class="ln" d="${d}"/>
    ${pts.map((p,i)=>(i%2===(n-1)%2)?`<text class="xl" x="${f(x(i))}" y="${H-6}" text-anchor="${i===0?'start':i===n-1?'end':'middle'}">${esc(p.label)}</text>`:'').join('')}
    ${pts.map((p,i)=>{const px=x(i),py=P[i][1],tx=Math.min(W-118,Math.max(0,px-59)),ty=Math.max(0,py-62);
      return `<g class="p"><rect class="hit" x="${f(px-w/2)}" y="0" width="${f(w)}" height="${H}"/><line class="vl" x1="${f(px)}" x2="${f(px)}" y1="${f(py)}" y2="${base}"/><circle class="dot2" cx="${f(px)}" cy="${f(py)}" r="6"/>
        <g class="tip"><rect x="${f(tx)}" y="${f(ty)}" width="118" height="46" rx="12"/><text x="${f(tx+14)}" y="${f(ty+20)}">${esc(p.v+unit)}</text><text class="t2" x="${f(tx+14)}" y="${f(ty+36)}">${esc(p.tip||p.label)}</text></g></g>`}).join('')}
  </svg></div>`;
}
// change against the week before: "+3% vs last week", green when it's the good direction
const trend=(now,before,{pct=false,lowerIsBetter=false,fmt=v=>v}={})=>{
  if(before==null||!isFinite(before)||(!pct&&!before&&!now))return '<em>&nbsp;</em>';
  const diff=pct?Math.round(now-before):now-before;if(!diff)return '<em>Same as last week</em>';
  const good=lowerIsBetter?diff<0:diff>0;
  return `<em class="${good?'up':'down'}">${diff>0?'+':'−'}${pct?Math.abs(diff)+'%':fmt(Math.abs(diff))} <span class="muted" style="font-weight:500">vs last week</span></em>`};
const V={},A={};

/* ---------- guided rounds: one keypad after another, one tap per reading ---------- */
function curService(){const now=Date.now();return state.settings.services.find(sv=>now>=hm(sv.from)&&now<=hm(sv.to))||null}
// "Last 3.4°C · 10:05" under the keypad so an odd reading (or a typo) stands out
function lastHint(fn){const r=lastOf(fn);if(!r)return '';return `Last reading ${fmtT(r.temp)} · ${sod(r.ts)===sod()?fmtTime(r.ts):fmtDate(r.ts)}`}
async function runRound(label,steps,empty){
  if(!steps.length){toast(empty||'Nothing left to check');return}
  let logged=0,issues=0,i=0,last=null;
  while(i<steps.length){
    const s=steps[i];
    const t=await askTemp({title:s.title,sub:s.sub,kind:s.kind,target:s.target,hint:s.hint,progress:{label,i:i+1,n:steps.length},skip:true,
      prev:last?`${last.title} saved at ${fmtT(last.rec.temp)}`:null});
    if(t===null)break;
    if(t==='undo'){if(last){state.records=state.records.filter(x=>x.id!==last.rec.id);save();logged--;if(last.rec.result!=='pass')issues--;i=last.i;last=null}continue}
    if(t==='skip'){i++;last=null;continue}
    const result=s.target!=null?judgeCook(t,s.target):judge(s.kind,t);
    let action='';
    if(result!=='pass'){const c=await askChoice({title:`${s.title}: ${fmtT(t)}`,sub:(result==='fail'?'Failed. ':'Borderline. ')+'What did you do?',options:s.actions});action=c?[...c.choices,c.note].filter(Boolean).join(' · '):''}
    last={i,title:s.title,rec:s.save(t,result,action)};logged++;if(result!=='pass')issues++;i++;
  }
  render();
  if(logged)toast(`${label}: ${logged} saved${issues?` · ${issues} issue${issues>1?'s':''}`:' · all OK'}`,issues?'warn':'');
}
function fridgeSteps(slot=curSlot()){
  const done=new Set(todayRecs().filter(r=>r.kind==='temp'&&r.slot===slot).map(r=>r.unitId));
  return state.settings.units.filter(u=>!done.has(u.id)).map(u=>({title:u.name,kind:u.type,actions:ACTIONS.unit,hint:lastHint(r=>r.kind==='temp'&&r.unitId===u.id),
    save:(t,result,action)=>addRec({kind:'temp',unitId:u.id,unitName:u.name,unitType:u.type,slot,temp:t,result,action})}));
}
function saladSteps(slot=curSlot()){
  const done=new Set(todayRecs().filter(r=>r.kind==='salad'&&r.slot===slot).map(r=>r.item));
  return state.settings.saladItems.filter(i=>!done.has(i)).map(item=>({title:item,sub:`Salad bar · ${displayText()}`,kind:'display',actions:ACTIONS.salad,hint:lastHint(r=>r.kind==='salad'&&r.item===item),
    save:(t,result,action)=>addRec({kind:'salad',item,slot,temp:t,result,action})}));
}
function grillSteps(sv){
  return coverage(sv).filter(x=>!x.rec).map(({g})=>({title:g.name,sub:`${sv.name} · core must reach ${g.target}°C`,kind:'cook',target:g.target,actions:ACTIONS.cook,hint:lastHint(r=>r.kind==='probe'&&r.check==='cook'&&r.item===g.name),
    save:(t,result,action)=>addRec({kind:'probe',item:g.name,check:'cook',target:g.target,temp:t,result,action})}));
}
A.roundFridge=d=>{const sl=(d&&d.v)||curSlot();runRound(`${sl} fridge & freezer round`,fridgeSteps(sl),'Every fridge and freezer is done for this check')};
A.roundSalad=d=>{const sl=(d&&d.v)||curSlot();runRound(`${sl} salad bar round`,saladSteps(sl),'Every salad bar item is done for this check')};
A.roundGrill=d=>{
  const sv=d&&d.v!==undefined&&d.v!==''?state.settings.services[+d.v]:curService();
  if(!sv)return toast('No service is running right now. Tap an item on the Probe page instead.','warn');
  if(Date.now()<hm(sv.from))return toast(`${sv.name} service starts at ${sv.from}`,'warn');
  if(Date.now()>hm(sv.to))return toast(`${sv.name} service has finished. Missed items stay flagged in the records.`,'warn');
  runRound(`${sv.name} grill probes`,grillSteps(sv),`Every grill item has been probed this ${sv.name.toLowerCase()} service`);
};
const startBtn=(t,cls="btn primary")=>t.act?`<button class="${cls}" ${taskAttrs(t)}>Start</button>`:`<a class="${cls}" href="${t.go}">Start</a>`;

V.today=()=>{
  const tasks=todayTasks(),open=tasks.filter(t=>t.state!=='done'),next=pickNext(open);
  const issues=todayRecs().filter(r=>(r.result==='fail'||r.result==='warn')&&!noteOf(r));
  const active=state.batches.filter(b=>b.status!=='done').sort((a,b)=>a.spit-b.spit);
  const sv=curService(),grillLeft=sv?coverage(sv).filter(x=>!x.rec).length:0;
  const fl=fridgeSteps().length,sl=saladSteps().length;
  const q=(icon,label,sub,attr)=>`<${attr.startsWith('href')?'a':'button'} class="qt" ${attr}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[icon]}</svg><b>${label}</b><small>${sub}</small></${attr.startsWith('href')?'a':'button'}>`;
  const now=Date.now(),doneT=tasks.filter(t=>t.state==='done'),pct=tasks.length?Math.round(doneT.length/tasks.length*100):100;
  const when=t=>t.state==='overdue'?`Overdue by ${fmtLeft(now-t.due)}`:t.due-now<HOUR?`Due in ${fmtLeft(t.due-now)}`:`Next up · due ${fmtTime(t.due)}`;
  const after=next?pickNext(open.filter(t=>t!==next)):null;
  const svg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg>`;
  const h=new Date().getHours(),hello=h<12?'Good morning':h<17?'Good afternoon':'Good evening';
  const over=open.filter(t=>t.state==='overdue').length;
  const P=state.suppliers[0]&&mod('order')?orderPlan():null,orderDue=P&&P.isOrderDay&&!P.sent;
  // this week against the week before, and records per day for the chart
  const d0=sod()-13*DAY,wk=sod()-6*DAY,rs=since(d0).filter(r=>!r.void),perDay=Array(14).fill(0);
  rs.forEach(r=>{const i=Math.floor((r.ts-d0)/DAY);if(i>=0&&i<14)perDay[i]++});
  const thisW=rs.filter(r=>r.ts>=wk),lastW=rs.filter(r=>r.ts<wk);
  const inRange=a=>{const t=a.filter(r=>r.temp!=null&&r.result);return t.length?Math.round(t.filter(r=>r.result==='pass').length/t.length*100):null};
  const tIn=inRange(thisW),tPrev=inRange(lastW),wCost=a=>sum(a.filter(r=>r.kind==='waste').map(r=>r.cost));
  const seals=verifyChain();
  const stats=`<section class="kpis">
      ${kpi('Checks done today',`${doneT.length}<small> / ${tasks.length}</small>`,over?'fail':'','checks',`<em class="${pct===100?'up':''}">${pct}% of today’s checks</em>`)}
      ${kpi('Temps in range',tIn==null?'—':`${tIn}<small>%</small>`,tIn!=null&&tIn<90?'warn':'','temps',tIn==null?'<em>No readings this week</em>':trend(tIn,tPrev,{pct:true}))}
      ${kpi('Wastage, last 7 days',money(wCost(thisW)).replace(/\.00$/,''),'','waste',trend(wCost(thisW),lastW.some(r=>r.kind==='waste')?wCost(lastW):null,{lowerIsBetter:true,fmt:v=>money(v).replace(/\.00$/,'')}))}
      ${kpi('Records today',todayRecs().length,seals.ok&&!signLine()?.bad?'':'fail','seal',seals.ok&&!signLine()?.bad?'<em class="up">All sealed</em>':'<em class="down">A seal is broken</em>')}
    </section>`;
  const chart=`<section class="card"><div class="card-h"><div><h2>Records logged</h2><small>Last 14 days · ${sum(perDay)} in all</small></div><a href="#records" class="link">Records</a></div>
      ${areaChart(perDay.map((v,i)=>{const t=d0+i*DAY;return {v,label:new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short'}),tip:fmtDate(t)}}),'')}</section>`;
  return `<header class="today-h"><div><small>${longDate(now)}</small><h1>${hello}${state.user?', '+esc(first(state.user)):''}</h1>
      <p class="muted">${over?`<b style="color:var(--fail)">${over} check${over>1?'s':''} overdue.</b> `:''}${open.length?`${open.length} still to do today.`:'Everything due so far is done. Nice work.'}</p></div></header>
    ${stats}
    <div class="today-grid"><div class="today-main">${readyBanner()}
    <section class="next ${next?next.state:'clear'}">
      <div class="next-ico">${svg(next?taskIcon(next):'checks')}</div>
      <div class="next-main"><span class="pill ${next?next.state:'done'}">${next?when(next):'All clear'}</span>
      <h2>${next?esc(next.title):'All checks done so far'}</h2><p>${next?esc(next.sub):`${tasks.length} of ${tasks.length} checks complete.`}</p>
      ${after?`<p class="next-after">Then: ${esc(after.title)} · ${after.state==='overdue'?'overdue':fmtTime(after.due)}</p>`:''}</div>
      ${next?startBtn(next,'btn'):''}</section>
    <div class="quick">
      ${q('temps','Fridge round',fl?`${fl} to do · ${curSlot()}`:'All done','data-act="roundFridge"')}
      ${mod('salad')&&state.settings.saladItems.length?q('salad',state.settings.type==='pub'?'Salad bar':'Counter items',sl?`${sl} to do · ${curSlot()}`:'All done','data-act="roundSalad"'):''}
      ${mod('grill')?q('probe',esc(PN()),sv?(grillLeft?`${grillLeft} to do · ${esc(sv.name)}`:`All done · ${esc(sv.name)}`):'Tap any item to probe','href="#probe"'):q('probe','Probe food','Cook, reheat, hold','href="#probe"')}
      ${mod('rotis')?q('rotis','Rotisserie',active.length?`${active.length} spit${active.length>1?'s':''} on`:'Load a batch','href="#rotis"'):''}
      ${mod('cooling')?q('cool','Cooling',(state.cooling||[]).length?`${state.cooling.length} cooling now`:'Start a 90-min timer','data-act="coolStart"'):''}
      ${orderDue?q('order',`${esc(P.s.name)} order`,`Send by ${P.s.cutoff}`,'href="#order"').replace('class="qt"','class="qt hot"'):q('deliveries','Goods in','Check & sign','href="#deliveries/in"')}
    </div>
    <section class="card"><div class="card-h"><h2>Today’s checks</h2><small>${open.length?`${open.length} to do`:'All done'}</small></div>
      <div class="tasks">${open.map(taskRow).join('')||'<p class="empty">Everything due today is done.</p>'}</div>
      ${doneT.length?`<details class="donelist" ${ui.showDone?'open':''}><summary>Done today (${doneT.length})</summary><div class="tasks">${doneT.map(taskRow).join('')}</div></details>`:''}</section>
    ${chart}
    </div>
    <div class="rail">
      ${issues.length?`<section class="card attention"><div class="card-h"><h2>Needs a corrective action</h2><span class="chip warn">${issues.length}</span></div>${issues.slice().reverse().map(r=>{const [,d,v]=describe(r);return `<div class="issue ${r.result}"><div><b>${esc(d)} ${v?'· '+esc(v):''}</b><small>${fmtTime(r.ts)} · ${esc(first(r.user))} · nothing recorded yet</small></div><button class="btn sm" data-act="addAction" data-id="${r.id}">Add action</button></div>`}).join('')}</section>`:''}
      ${mod('cooling')&&(state.cooling||[]).length?`<section class="card"><div class="card-h"><h2>Cooling now</h2><button class="btn sm" data-act="coolStart">+ Start</button></div>${coolList()}</section>`:''}
      ${mod('rotis')&&active.length?`<section class="card"><div class="card-h"><h2>Rotisserie</h2><a href="#rotis" class="link">Open</a></div><div class="batches compact">${active.map(b=>batchCard(b,true)).join('')}</div></section>`:''}
      ${P?`<a class="card ostat" href="#${orderDue?'order':'deliveries/in'}" style="display:flex"><div class="next-ico">${svg(orderDue?'order':'deliveries')}</div><div><b>${orderDue?`${esc(P.s.name)} order due by ${P.s.cutoff}`:P.sent?`Order sent · arrives ${dayName(P.forTs)}`:`Next ${esc(P.s.name)} order: ${dayName(P.orderDay)}`}</b><small>${orderDue?`For ${dayName(P.forTs)}’s delivery`:`Deliveries ${P.s.days.map(d=>DOTS[d][0]).join(', ')}`}</small></div></a>`:''}
      ${(()=>{const f=sum(wasteRecs(sod(),'food').map(r=>r.cost)),b=sum(wasteRecs(sod(),'bar').map(r=>r.cost));return `<a class="card ostat" href="#waste" style="display:flex"><div class="next-ico">${svg('waste')}</div><div><b>Wastage today ${money(f+b)}</b><small>${mod('bar')?`Food ${money(f)} · Bar ${money(b)} · `:''}tap to log</small></div></a>`})()}
      <section class="card"><div class="card-h"><h2>Just logged</h2><a href="#records" class="link">All records</a></div>${feed(todayRecs().slice(-5).reverse())}</section>
    </div></div>`;
};
function taskIcon(t){
  return {roundFridge:'temps',logTemp:'temps',roundSalad:'salad',logSalad:'salad',roundGrill:'probe',calibrate:'probe',coolCheck:'cool',rotisHold:'rotis',rotisCook:'rotis'}[t.act]
    ||(t.go==='#order'?'order':String(t.go).startsWith('#deliveries')?'deliveries':String(t.go).startsWith('#rotis')?'rotis':'checks');
}

function spark(unit){
  const pts=lastOf(r=>r.kind==='temp'&&r.unitId===unit.id,14).map(r=>r.temp);
  if(pts.length<2)return '';
  const lo=unit.type==='freezer'?-25:-1,hi=unit.type==='freezer'?-10:10,W=200,H=30;
  const y=t=>H-((Math.min(hi,Math.max(lo,t))-lo)/(hi-lo))*H, lim=unit.type==='freezer'?(LIM().freeze.warn??LIM().freeze.target):LIM().chill.max;
  const d=pts.map((t,i)=>`${(i/(pts.length-1)*W).toFixed(1)},${y(t).toFixed(1)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><line x1="0" x2="${W}" y1="${y(lim)}" y2="${y(lim)}" stroke="#f3b4b4" stroke-dasharray="4 4"/><polyline points="${d}" fill="none" stroke="#1f6f50" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
}
V.temps=()=>{
  const slot=curSlot(),units=state.settings.units;
  const recsToday=todayRecs().filter(r=>r.kind==='temp');
  const doneNow=new Set(recsToday.filter(r=>r.slot===slot).map(r=>r.unitId));
  return `<header class="page-h"><div><h1>Fridges & freezers</h1><p class="muted">${slot} check · ${units.filter(u=>doneNow.has(u.id)).length} of ${units.length} done</p></div>
    <div class="h-actions"><button class="btn primary" data-act="roundFridge">${fridgeSteps().length?`Start ${slot} round (${fridgeSteps().length} left)`:'Round done ✓'}</button></div></header>
  <div class="units">${units.map(u=>{
    const rs=recsToday.filter(r=>r.unitId===u.id),am=rs.find(r=>r.slot==='AM'),pm=rs.find(r=>r.slot==='PM'),last=rs.at(-1);
    return `<button class="unit ${last?last.result:''}" data-act="logTemp" data-id="${u.id}">
      <div class="unit-top"><span class="utype">${UTYPE[u.type]}</span>${last?chip(last.result):'<span class="chip">Not logged</span>'}</div>
      <div class="unit-name">${esc(u.name)}</div>
      <div class="unit-temp">${last?last.temp.toFixed(1)+'°':'—'}</div>
      <div class="slots"><span class="${am?'ok':''}">AM ${am?fmtTime(am.ts):'—'}</span><span class="${pm?'ok':''}">PM ${pm?fmtTime(pm.ts):'—'}</span></div>
      ${spark(u)}</button>`}).join('')}</div>
  ${(()=>{const items=state.settings.saladItems,sr=todayRecs().filter(r=>r.kind==='salad'),done=new Set(sr.filter(r=>r.slot===slot).map(r=>r.item));
    return `<div class="page-h" style="margin:26px 0 14px"><div><h2 style="font-size:20px">Salad bar items</h2><p class="muted">${slot} check · ${items.filter(i=>done.has(i)).length} of ${items.length} done</p></div><button class="btn primary" data-act="roundSalad">${saladSteps().length?`Start salad round (${saladSteps().length} left)`:'Round done ✓'}</button></div>
    <div class="units">${items.map(it=>{const rs=sr.filter(r=>r.item===it),am=rs.find(r=>r.slot==='AM'),pm=rs.find(r=>r.slot==='PM'),last=rs.at(-1);
      return `<button class="unit ${last?last.result:''}" data-act="logSalad" data-v="${esc(it)}"><div class="unit-top"><span class="utype">Salad bar</span>${last?chip(last.result):'<span class="chip">Not probed</span>'}</div>
      <div class="unit-name">${esc(it)}</div><div class="unit-temp">${last?last.temp.toFixed(1)+'°':'—'}</div>
      <div class="slots"><span class="${am?'ok':''}">AM ${am?fmtTime(am.ts):'—'}</span><span class="${pm?'ok':''}">PM ${pm?fmtTime(pm.ts):'—'}</span></div></button>`}).join('')}</div>`})()}
  <section class="card" style="margin-top:18px"><div class="card-h"><h2>Today's readings</h2></div>${feed(todayRecs().filter(r=>r.kind==='temp'||r.kind==='salad').reverse())}</section>
  <p class="muted" style="font-size:13px">Fridges and chilled displays: ${LIM().chill.max>LIM().chill.target?`target 0–${deg(LIM().chill.target)}, legal maximum ${deg(LIM().chill.max)}`:`${deg(LIM().chill.max)} or below`}. Freezers: ${deg(LIM().freeze.target)} or colder. Dashed line on the trend shows the limit.</p>`;
};

V.rotis=()=>{
  const S=state.settings.rotis,s0=sod(),active=state.batches.filter(b=>b.status!=='done').sort((a,b)=>a.spit-b.spit);
  const recs=since(s0).filter(r=>!r.void&&r.kind==='rotis');
  const loaded=sum(recs.filter(r=>r.event==='load').map(r=>r.qty)),wasted=sum(recs.filter(r=>r.event==='discard').map(r=>r.qty));
  const week=since(s0-6*DAY).filter(r=>!r.void&&r.kind==='rotis'),wl=sum(week.filter(r=>r.event==='load').map(r=>r.qty)),ww=sum(week.filter(r=>r.event==='discard').map(r=>r.qty));
  return `<header class="page-h"><div><h1>Rotisserie chicken</h1><p class="muted">Cook to ${deg(LIM().cook)}+ core · hold ${LIM().holdAbove?'above '+deg(LIM().hold):'at '+deg(LIM().hold)+'+'} · hold check every ${S.checkEvery} min · maximum hold ${S.holdMins} min</p></div>
    <div class="h-actions"><button class="btn primary" data-act="rotisLoad">+ Load new batch</button></div></header>
  <section class="kpis">${kpi('Birds loaded today',loaded)}${kpi('On the spits now',sum(active.map(b=>b.qty)))}${kpi('Wasted today',wasted,wasted?'warn':'pass')}${kpi('7-day waste rate',(wl?Math.round(ww/wl*100):0)+'%',wl&&ww/wl>.08?'warn':'pass')}</section>
  ${active.length?`<div class="batches">${active.map(b=>batchCard(b,false)).join('')}</div>`:`<div class="card"><p class="empty">No batches on. Load a batch to start the cook timer.</p></div>`}
  <section class="card" style="margin-top:18px"><div class="card-h"><h2>Today's rotisserie log</h2></div>${feed(recs.slice().reverse())}</section>`;
};

V.probe=()=>{
  const p=ui.probe,recs=todayRecs().filter(r=>r.kind==='probe'),cal=lastOf(r=>r.kind==='calibration');
  const calDue=!cal||Date.now()-cal.ts>7*DAY,sv=curService(),cov=sv?coverage(sv):null,left=cov?cov.filter(x=>!x.rec).length:0;
  const tile=name=>{
    const ci=cov&&p.check==='cook'?cov.find(x=>x.g.name===name):null;
    const last=recs.filter(r=>r.item===name&&r.check===p.check).at(-1);
    const st=ci?(ci.rec?'pass':'need'):last?last.result:'';
    const line=ci?(ci.rec?`✓ ${fmtT(ci.rec.temp)} · ${fmtTime(ci.rec.ts)}`:`Needs probing · ${esc(sv.name)}`):last?`${fmtT(last.temp)} · ${fmtTime(last.ts)}`:'Tap to probe';
    return `<button class="pt ${st}" data-act="probeItem" data-v="${esc(name)}"><b>${esc(name)}</b><small>${line}</small></button>`;
  };
  return `<header class="page-h"><div><h1>Probe food</h1><p class="muted">Tap an item and type the temperature. ${p.check==='cook'?'Each item has its own target (Settings).':rule(p.check)}</p></div>
    ${sv&&left&&p.check==='cook'?`<div class="h-actions"><button class="btn primary" data-act="roundGrill">Probe the ${left} left for ${esc(sv.name.toLowerCase())}</button></div>`:''}</header>
  <div class="seg" style="margin-bottom:14px">${Object.entries(CHECK).map(([k,v])=>`<button data-act="probeCheck" data-v="${k}" class="${p.check===k?'on':''}">${v}</button>`).join('')}</div>
  <div class="ptiles">${[...state.settings.grillItems.map(g=>g.name),...PROBE_EXTRAS].map(tile).join('')}<button class="pt other" data-act="probeOther"><b>+ Other item</b><small>Type a name</small></button></div>
  ${mod('cooling')?`<section class="card"><div class="card-h"><h2>${LIM().cool.length===1?`Cooling · ${LIM().cool[0].mins}-minute timers`:'Cooling timers'}</h2><button class="btn sm" data-act="coolStart">+ Start cooling</button></div>${coolList()}</section>`:''}
  <section class="card"><div class="card-h"><h2>Today's probe readings</h2></div>${feed(recs.slice().reverse())}</section>
  <section class="card"><div class="card-h"><h2>Weekly probe calibration</h2>${cal?chip(calDue?'warn':'pass'):'<span class="chip warn">Due</span>'}</div>
    <div class="row" style="align-items:center"><p class="muted" style="margin:0;flex:2">Iced water should read 0°C ±1°C, boiling water 100°C ±1°C. ${cal?`Last done ${fmtDate(cal.ts)} by ${esc(first(cal.user))}.`:'Not yet recorded.'}</p>
    <button class="btn ${calDue?'primary':''}" data-act="calibrate">Calibrate probe</button></div></section>
  ${mod('grill')?`<details class="card"><summary><b>${esc(PN())}: coverage by service</b> <small>· proof for inspections</small></summary><div style="margin-top:12px">
    <div class="tblwrap"><table class="tbl"><thead><tr><th>Item</th><th>Target</th>${state.settings.services.map(sv=>`<th>${esc(sv.name)} <small>${sv.from}–${sv.to}</small></th>`).join('')}</tr></thead><tbody>
    ${(()=>{const cov=state.settings.services.map(sv=>({sv,c:coverage(sv)}));const now=Date.now();
      return state.settings.grillItems.map((g,i)=>`<tr><td><b>${esc(g.name)}</b></td><td class="num">${g.target}°C</td>${cov.map(({sv,c})=>{const x=c[i];
        if(x.rec)return `<td class="num"><span class="chip pass">✓ ${fmtT(x.rec.temp)}</span> <small>${fmtTime(x.rec.ts)} · ${esc(first(x.rec.user))}${x.failed?' · re-probed':''}</small></td>`;
        if(now<hm(sv.from))return '<td><small>Service not started</small></td>';
        return now>hm(sv.to)?'<td><span class="chip fail">Not probed</span></td>':`<td><button class="btn sm" data-act="probeQuick" data-v="${esc(g.name)}">Probe now</button></td>`}).join('')}</tr>`).join('')})()}
    </tbody></table></div></div></details>`:''}`;
};

/* ---------- ordering: order on a delivery day, for the next delivery ---------- */
const CATS=['Fresh fruit & veg','Chilled & dairy','Raw meat & poultry','Fish','Frozen','Bakery','Dry store & sauces','Desserts'];
const dayName=ts=>new Date(ts).toLocaleDateString('en-GB',{weekday:'long'});
const dayShort=ts=>new Date(ts).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
function orderPlan(s=state.suppliers[0]){
  const now=Date.now(),isOrderDay=s.days.includes(new Date().getDay());
  let orderDay=sod();
  if(!isOrderDay)for(let i=1;i<=7;i++){const t=sod(now+i*DAY);if(s.days.includes(new Date(t).getDay())){orderDay=t;break}}
  let forTs=null;for(let i=1;i<=7;i++){const t=sod(orderDay+i*DAY+2*HOUR);if(s.days.includes(new Date(t).getDay())){forTs=t;break}}
  const sent=isOrderDay?since(sod()).filter(r=>!r.void&&r.kind==='order'&&r.supplier===s.name).at(-1)||null:null;
  const cutoff=hm(s.cutoff,orderDay);
  return {s,isOrderDay,orderDay,forTs,cutoff,sent,late:isOrderDay&&!sent&&now>cutoff};
}
// search matches the item name, or the product code ignoring spaces, dashes and case
const normCode=s=>String(s||'').toLowerCase().replace(/[\s\-/.]/g,'');
const searchKey=k=>k.name.toLowerCase()+'|'+normCode(k.code);
const keyMatch=(key,q)=>{q=String(q||'').trim().toLowerCase();if(!q)return true;const [n,c]=key.split('|');return q.split(/\s+/).every(w=>n.includes(w))||(!!c&&!!normCode(q)&&c.includes(normCode(q)))};
const stockMatch=(k,q)=>keyMatch(searchKey(k),q);
const qtyOf=k=>{const q=state.orderQty&&state.orderQty[k.id];return q!=null?q:Math.max(0,k.par-k.onHand)};
const catsOf=s=>[...CATS,...new Set(state.stock.filter(k=>k.sup===s.id&&!CATS.includes(k.cat)).map(k=>k.cat))];
V.order=()=>{
  const s=state.suppliers[0];
  if(!s)return `<header class="page-h"><div><h1>Order</h1><p class="muted">Add your supplier in Settings to start ordering.</p></div></header>`;
  const P=orderPlan(s),now=Date.now(),items=state.stock.filter(k=>k.sup===s.id),cat=ui.orderCat||'all';
  const lines=items.filter(k=>qtyOf(k)>0),cats=catsOf(s).filter(c=>items.some(k=>k.cat===c));
  const status=P.sent?`<span class="pill done">Sent ${fmtTime(P.sent.ts)} by ${esc(first(P.sent.user))}</span>`
    :P.isOrderDay?(P.late?`<span class="pill overdue">Cut-off ${s.cutoff} passed · call ${esc(s.name)}</span>`:`<span class="pill soon">Order today · ${fmtLeft(P.cutoff-now)} to cut-off</span>`)
    :`<span class="pill later">Next order day: ${dayName(P.orderDay)}</span>`;
  const row=k=>{const q=qtyOf(k),sug=Math.max(0,k.par-k.onHand),edited=state.orderQty&&state.orderQty[k.id]!=null&&state.orderQty[k.id]!==sug;
    return `<div class="oi ${q>0?'on':''}" data-name="${esc(searchKey(k))}" ${stockMatch(k,ui.orderQ)?'':'hidden'}>
      <button class="oi-n" data-act="stockAdd" data-id="${k.id}" title="Edit item"><b>${esc(k.name)}</b><small>${k.code?`<span class="code">${esc(k.code)}</span>`:'<span class="code none">No code</span>'} ${esc(k.unit)}${k.price!=null?` · ${money(k.price)}`:''} · par ${k.par}</small></button>
      <div class="oi-c"><small>On hand</small><div class="step"><button data-act="ohStep" data-id="${k.id}" data-d="-1" aria-label="Less on hand">−</button><output>${k.onHand}</output><button data-act="ohStep" data-id="${k.id}" data-d="1" aria-label="More on hand">+</button></div></div>
      <div class="oi-c"><small>Order${edited?' · edited':''}</small><div class="step strong"><button data-act="oqStep" data-id="${k.id}" data-d="-1" aria-label="Order fewer">−</button><output>${q}</output><button data-act="oqStep" data-id="${k.id}" data-d="1" aria-label="Order more">+</button></div></div></div>`};
  return `<header class="page-h"><div><h1>${esc(s.name)} order</h1><p class="muted">For <b>${dayName(P.forTs)}’s</b> delivery (${dayShort(P.forTs)}) · cut-off ${s.cutoff} ${P.isOrderDay?'today':'on '+dayName(P.orderDay)}</p></div><div class="h-actions">${status}</div></header>
  <div class="o-how">Deliveries ${s.days.map(d=>DOTS[d][0]).join(', ')}. On each delivery day, count what’s left and order everything for the next delivery. Suggested amounts top you back up to par.</div>
  ${(()=>{const nc=items.filter(k=>!k.code).length;return nc?`<div class="o-codes"><span><b>${nc} of ${items.length} items have no product code.</b> Load ${esc(poss(s.name))} product list (an order guide, a past invoice or an export from their website) and KC fills the codes in.</span><button class="btn sm" data-act="loadCodes">Load product codes</button></div>`:''})()}
  <div class="o-tools"><input class="inp search" type="search" placeholder="Search by name or product code" value="${esc(ui.orderQ||'')}" data-filter="order" aria-label="Search by name or product code" autocomplete="off">
    <div class="ocats"><button data-act="orderCat" data-v="all" class="${cat==='all'?'on':''}">All <span>${lines.length}</span></button>${cats.map(c=>{const n=items.filter(k=>k.cat===c&&qtyOf(k)>0).length;return `<button data-act="orderCat" data-v="${esc(c)}" class="${cat===c?'on':''}">${esc(c)}${n?` <span>${n}</span>`:''}</button>`}).join('')}</div></div>
  ${cats.filter(c=>cat==='all'||c===cat||ui.orderQ).map(c=>`<section class="ogroup" ${items.some(k=>k.cat===c&&stockMatch(k,ui.orderQ))?'':'hidden'}><h2>${esc(c)}</h2><div class="olist">${items.filter(k=>k.cat===c).map(row).join('')}</div></section>`).join('')}
  <p class="empty" id="noMatch" ${ui.orderQ&&!items.some(k=>stockMatch(k,ui.orderQ))?'':'hidden'}>Nothing matches “<span>${esc(ui.orderQ||'')}</span>”. Check the code, or add it as a new item.</p>
  <div class="row" style="margin:4px 0 18px;gap:8px"><button class="btn ghost" data-act="stockAdd">+ Add an item</button><button class="btn ghost" data-act="loadCodes">Load ${esc(poss(s.name))} product codes</button></div>
  <div class="orderbar"><div><b>${lines.length} item${lines.length===1?'':'s'} to order${(()=>{const t=orderTotal(lines.map(k=>({price:k.price??null,qty:qtyOf(k)})));return t?` · about ${money(t)}`:''})()}</b><small>${new Set(lines.map(k=>k.cat)).size} categories · for ${dayName(P.forTs)}</small></div>
    <div class="h-actions"><button class="btn" data-act="resetCounts">Reset to suggestions</button><button class="btn primary" data-act="buildOrder" ${lines.length?'':'disabled'}>Review & send</button></div></div>
  <section class="card" style="margin-top:18px"><div class="card-h"><h2>Recent orders</h2></div>${feed(lastOf(r=>r.kind==='order',6).reverse())}</section>`;
};
A.orderCat=d=>{ui.orderCat=d.v;render()};
A.ohStep=d=>{const k=state.stock.find(x=>x.id===d.id);if(!k)return;k.onHand=Math.max(0,k.onHand+(+d.d));save();render()};
A.oqStep=d=>{const k=state.stock.find(x=>x.id===d.id);if(!k)return;state.orderQty=state.orderQty||{};state.orderQty[k.id]=Math.max(0,qtyOf(k)+(+d.d));save();render()};
V.deliveries=(tab='in')=>{
  if(tab==='order')return V.order();
  const tabs='';
  const exp=expectedToday(),waiting=exp.filter(x=>!x.g);
  const g=ui.gi,sup=g.supplier||(waiting[0]&&waiting[0].o.supplier)||state.suppliers[0].name;
  const rb=(k,label,v)=>`<button class="readbtn ${v!=null?judge(k,v):''}" data-act="giTemp" data-k="${k}"><span>${label}<br><small>${rule(k)}</small></span><b>${v!=null?fmtT(v):'Tap to probe'}</b></button>`;
  return `<header class="page-h"><div><h1>Goods in</h1><p class="muted">Probe chilled and frozen items between packs, check the delivery, then sign for it.</p></div></header>${tabs}
  ${exp.length?`<section class="card"><div class="card-h"><h2>Expected today</h2><small>From orders you sent</small></div>${exp.map(({o,g:done})=>`<div class="exp"><div><b>${esc(o.supplier)}</b><small>${o.lines.map(l=>`${l.qty} × ${esc(l.name)}`).join(' · ')}</small></div>
    ${done?`<span class="chip ${done.outcome==='missed'?'warn':done.result}">${OUT[done.outcome]} · ${fmtTime(done.ts)}</span>`:`<div class="row" style="flex:0 0 auto;gap:8px"><button class="btn sm" data-act="giMissed" data-v="${esc(o.supplier)}">Didn't arrive</button><button class="btn sm primary" data-act="giPick" data-v="${esc(o.supplier)}">Check it in</button></div>`}</div>`).join('')}</section>`:''}
  <div class="grid2"><section class="card">
    <div class="row"><label class="fld"><span>Supplier</span><select class="inp" data-bind="gi.supplier">${state.suppliers.map(s=>`<option ${s.name===sup?'selected':''}>${esc(s.name)}</option>`).join('')}</select></label>
    <label class="fld"><span>Invoice / delivery note</span><input class="inp" data-bind="gi.ref" value="${esc(g.ref||'')}" placeholder="e.g. INV-48213"></label></div>
    ${giLinesView(sup)}
    ${rb('chilled-in','Chilled item temperature',g.chilled)}${rb('frozen-in','Frozen item temperature',g.frozen)}
    <div class="fld" style="margin-top:6px"><span>Delivery checks <button type="button" class="btn sm" data-act="giAllOk" style="margin-left:8px">All OK</button></span>
    ${[['pack','Packaging intact and clean'],['date','Dates OK with enough shelf life'],['van','Van clean and temperature-controlled'],['qty','Items and quantities match the order'],['sep','Raw and ready-to-eat food kept apart']].map(([k,t])=>`<label class="toggle"><input type="checkbox" data-gc="${k}" ${g.checks?.[k]===true?'checked':''}>${t}</label>`).join('')}</div>
    <label class="fld"><span>Notes</span><textarea class="inp" data-bind="gi.note" placeholder="Shortages, damaged items, credits requested…">${esc(g.note||'')}</textarea></label>
    <div class="row"><button class="btn danger" data-act="giSave" data-v="rejected">Reject delivery</button><button class="btn" data-act="giSave" data-v="issues">Accept with issues</button><button class="btn primary" data-act="giSave" data-v="accepted">Accept delivery</button></div>
  </section>
  <section class="card"><div class="card-h"><h2>Recent deliveries</h2></div>${feed(lastOf(r=>r.kind==='goodsin',8).reverse())}</section></div>`;
};

const checkTabs=cur=>`<div class="tabs">${Object.entries(CHECKLISTS).map(([k,v])=>`<a href="#checks/${k}" class="${k===cur?'on':''}">${v.name}</a>`).join('')}<a href="#labels" class="${cur==='labels'?'on':''}">Labels</a></div>`;
V.checks=(list)=>{
  if(!CHECKLISTS[list]){const doneL=new Set(todayRecs().filter(r=>r.kind==='checklist').map(r=>r.list));list=['opening','cleaning','closing'].find(l=>!doneL.has(l))||'opening'}
  const L=CHECKLISTS[list],a=ui.check[list]||(ui.check[list]={});
  const doneRec=(list==='weekly'?since(sod()-6*DAY).filter(r=>!r.void):todayRecs()).filter(r=>r.kind==='checklist'&&r.list===list).at(-1);
  const answered=L.items.every((it,i)=>a[i]&&(a[i].ok!=null)&&(!it.temp||a[i].val!=null));
  const missingNote=L.items.some((it,i)=>a[i]&&a[i].ok===false&&!(a[i].note||'').trim());
  return `<header class="page-h"><div><h1>Checks</h1><p class="muted">Tap ✓ or ✗ for each line, then sign off</p></div></header>
  ${checkTabs(list)}
  ${doneRec?`<div class="done-banner">✓ ${esc(L.name)} signed off by ${esc(doneRec.user)} at ${fmtTime(doneRec.ts)}${list==='weekly'?' on '+fmtDate(doneRec.ts):''}${doneRec.fails?` · ${doneRec.fails} issue(s) noted`:''}</div>`:''}
  <section class="card"><div class="card-h"><h2>${esc(L.name)}</h2><small>${L.due?'Due by '+state.settings.schedule[L.due]:'Once a week'}</small></div>
  <div class="cl">${L.items.map((it,i)=>{const s=a[i]||{};
    return `<div class="cli ${s.ok===true?'ok':s.ok===false?'no':''}"><div class="top"><div class="txt">${esc(it.t)}${it.temp?`<br><small>${rule(it.temp)}</small>`:''}</div>
      ${it.temp?`<button class="btn sm" data-act="clTemp" data-l="${list}" data-i="${i}">${s.val!=null?fmtT(s.val):'Probe'}</button>`:''}
      <div class="yn"><button class="y ${s.ok===true?'on':''}" data-act="clSet" data-l="${list}" data-i="${i}" data-v="1" aria-label="Yes">✓</button><button class="n ${s.ok===false?'on':''}" data-act="clSet" data-l="${list}" data-i="${i}" data-v="0" aria-label="No">✗</button></div></div>
      ${s.ok===false?`<textarea class="inp" rows="2" data-bind="check.${list}.${i}.note" placeholder="What was wrong and what did you do about it? (required)">${esc(s.note||'')}</textarea>`:''}</div>`}).join('')}</div>
  <div class="row" style="margin-top:14px"><button class="btn" data-act="clAll" data-l="${list}">Mark all OK</button><button class="btn primary" data-act="clSign" data-l="${list}" ${answered?'':'disabled'}>Sign off as ${esc(first(state.user)||'…')}</button></div>
  ${missingNote?'<p class="muted" style="font-size:13px;margin-bottom:0">Add a note to each ✗ item before signing off.</p>':''}</section>`;
};

V.labels=()=>{
  const L=ui.label,pr=LABEL_PRESETS[L.preset],now=Date.now();
  const ub=new Date(dayEnd(pr.d,now)),dot=DOTS[ub.getDay()];
  return `<header class="page-h"><div><h1>Checks</h1><p class="muted">Prep labels with use-by date, day dot and allergens</p></div></header>${checkTabs('labels')}
  <div class="grid2"><section class="card">
    <label class="fld"><span>Item</span><input class="inp" data-bind="label.item" data-live="1" value="${esc(L.item)}" placeholder="e.g. Coleslaw"></label>
    <label class="fld"><span>Type (sets shelf life)</span><select class="inp" data-act-change="labelPreset">${LABEL_PRESETS.map((p,i)=>`<option value="${i}" ${i===L.preset?'selected':''}>${esc(p.n)} · ${p.d} day${p.d>1?'s':''}</option>`).join('')}</select></label>
    <div class="fld"><span>Contains allergens</span><div class="picks">${ALLERGENS.map(x=>`<button data-act="labelAlg" data-v="${x}" class="${L.allergens.includes(x)?'on':''}">${x}</button>`).join('')}</div></div>
    <button class="btn primary" style="width:100%;min-height:54px" data-act="labelPrint">${EMBED?"Save label to log":"Print label"}</button>
  </section>
  <section class="card"><div class="card-h"><h2>Preview</h2></div>
    <div class="label-prev" id="labelPrev"><div class="lt"><h4 id="lpItem">${esc(L.item||'Item name')}</h4><div class="dot" style="background:${dot[1]}">${dot[0].toUpperCase()}</div></div>
    <dl><dt>Prepared</dt><dd>${fmtDate(now)} ${fmtTime(now)}</dd><dt>USE BY</dt><dd><b>${fmtDate(ub)} 23:59</b></dd><dt>By</dt><dd>${esc(state.user||'—')}</dd><dt>Type</dt><dd>${esc(pr.n)}</dd></dl>
    <div class="alg">${L.allergens.length?'Contains: '+L.allergens.join(', '):'No listed allergens selected'}</div></div>
    <p class="muted" style="font-size:13px">Day-dot colour matches the use-by day.</p></section></div>
  <section class="card"><div class="card-h"><h2>Labels printed today</h2></div>${feed(todayRecs().filter(r=>r.kind==='label').reverse())}</section>`;
};

