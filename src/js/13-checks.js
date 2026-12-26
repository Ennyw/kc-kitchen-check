/* ================= check cycle ================= */
function todayTasks(){
  const now=Date.now(),s0=sod(),recs=todayRecs(),S=state.settings.schedule,units=state.settings.units,T=[];
  const list=l=>{if(state.settings.lists?.[l]===false)return;const r=recs.filter(x=>x.kind==='checklist'&&x.list===l).at(-1);
    T.push({rank:l==='opening'?1:5,title:CHECKLISTS[l].name,due:hm(S[CHECKLISTS[l].due]),done:r,sub:r?`Signed off by ${first(r.user)}${r.fails?` · ${r.fails} issue(s) noted`:''}`:`${CHECKLISTS[l].items.length} items`,go:'#checks/'+l})};
  const slot=sl=>{const rs=recs.filter(r=>r.kind==='temp'&&r.slot===sl),ids=new Set(rs.map(r=>r.unitId)),n=units.filter(u=>ids.has(u.id)).length,complete=units.length&&n>=units.length;
    T.push({rank:sl==='AM'?0:5,title:`${sl} fridge & freezer temps`,due:hm(sl==='AM'?S.amBy:S.pmBy),done:complete?rs.at(-1):null,progress:[n,units.length],sub:complete?'All units logged':`${units.length-n} unit(s) still to log`,go:'#temps',act:'roundFridge',v:sl})};
  const salad=sl=>{const items=state.settings.saladItems,rs=recs.filter(r=>r.kind==='salad'&&r.slot===sl),got=new Set(rs.map(r=>r.item)),n=items.filter(i=>got.has(i)).length,complete=items.length&&n>=items.length;
    T.push({title:`${sl} salad bar item temps`,due:hm(sl==='AM'?state.settings.saladTimes.am:state.settings.saladTimes.pm),done:complete?rs.at(-1):null,progress:[n,items.length],sub:complete?'All items probed':`${items.length-n} item(s) still to probe`,go:'#temps',act:'roundSalad',v:sl})};
  const grill=sv=>{const c=coverage(sv),n=c.filter(x=>x.rec).length,complete=c.length&&n>=c.length;
    T.push({title:`${sv.name} ${PN().toLowerCase()}`,due:hm(sv.to),done:complete?c.map(x=>x.rec).sort((a,b)=>b.ts-a.ts)[0]:null,progress:[n,c.length],sub:complete?'Every grill item probed this service':`${c.length-n} grill item(s) not yet probed`,go:'#probe',act:'roundGrill',v:state.settings.services.indexOf(sv)})};
  const [lunch,dinner]=state.settings.services;
  const G=mod('grill'),SB=mod('salad')&&state.settings.saladItems.length;
  list('opening');slot('AM');if(SB)salad('AM');if(lunch&&G)grill(lunch);list('cleaning');slot('PM');if(SB)salad('PM');if(dinner&&G)grill(dinner);list('closing');
  if(G)state.settings.services.slice(2).forEach(grill);
  if(mod('cooling'))(state.cooling||[]).forEach(c=>T.push({timed:1,title:`Cooling check · ${c.item}`,due:coolInfo(c).due,done:null,sub:`Started ${fmtTime(c.startTs)} at ${fmtT(c.startTemp)} · must be ${deg(coolInfo(c).target)} or below`,go:'#probe',act:'coolCheck',id:c.id}));
  const cal=lastOf(r=>r.kind==='calibration');
  if(!cal||now-cal.ts>7*DAY||cal.ts>=s0)T.push({title:'Probe calibration (weekly)',due:hm('12:00'),done:cal&&cal.ts>=s0?cal:null,sub:cal?`Last done ${fmtDate(cal.ts)}`:'Never recorded',go:'#probe',act:'calibrate'});
  // every supplier due today gets a delivery check, whether or not its order was logged in KC
  const exp=expectedToday(),onOrder=new Set(exp.map(x=>x.o.supplier)),gins=recs.filter(r=>r.kind==='goodsin'),delBy=hm(S.deliveryBy||'10:30');
  state.suppliers.filter(s=>s.days.includes(new Date().getDay())&&!onOrder.has(s.name)).forEach(s=>{const g=gins.find(r=>r.supplier===s.name);
    T.push({rank:0,title:`Delivery check · ${s.name}`,due:delBy,done:g||null,sub:g?(g.outcome==='missed'?'Marked as not arrived':`${OUT[g.outcome]} by ${first(g.user)}`):'Delivery day · probe it and sign it in',go:'#deliveries/in'})});
  exp.forEach(({o,g})=>T.push({rank:0,title:`Delivery check · ${o.supplier}`,due:delBy,done:g||null,sub:g?(g.outcome==='missed'?'Marked as not arrived':`${OUT[g.outcome]} by ${first(g.user)}`):`${o.lines.length} lines on order`,go:'#deliveries/in'}));
  // training running out, and a food safety plan that needs checking, sit at the bottom of the day
  // the 4-weekly review, equipment faults not yet fixed, and contractor visits or certificates that have run out
  {const fw=fwLast();if(fw&&fw.ts>=s0)T.push({rank:7,title:'4-weekly review',due:hm(S.closeBy),done:fw,sub:`Signed off by ${first(fw.user)}`,go:'#safety/review'});
    else if(state.records.length&&now>=fwDue(now))T.push({rank:7,title:'4-weekly review',due:hm(S.closeBy),done:null,sub:fw?`Last done ${fmtDate(fw.ts)} · KC has filled in the figures`:'KC has filled in the figures · answer four questions and sign',go:'#safety/review'})}
  {const F=openFaults();if(F.length)T.push({rank:6,title:F.length===1?`Equipment fault · ${F[0].item}`:`${F.length} equipment faults to fix`,due:hm(S.closeBy),done:null,sub:F.slice(0,3).map(r=>`${r.item}: ${r.problem}`).join(' · '),go:'#safety/upkeep'})}
  {const U=upkeepStatus(now).filter(u=>u.s==='overdue');if(U.length)T.push({rank:7,title:'Contractor visits or certificates overdue',due:hm(S.closeBy),done:null,sub:U.slice(0,3).map(u=>u.t.name).join(' · ')+(U.length>3?` · and ${U.length-3} more`:''),go:'#safety/upkeep'})}
  {const due=trainDue();if(due.length)T.push({rank:7,title:'Staff training running out',due:hm(S.closeBy),done:null,sub:due.slice(0,3).map(x=>`${first(x.p)}: ${x.c.name}`).join(' · ')+(due.length>3?` · and ${due.length-3} more`:''),go:'#safety/training'})}
  {const rev=lastOf(r=>r.kind==='review');if(!rev||now-rev.ts>365*DAY||rev.planKey!==planKey())T.push({rank:7,title:rev?'Review the food safety plan':'Check and sign off the food safety plan',due:hm(S.closeBy),done:null,sub:!rev?'KC has written it from your set-up · read it through once':rev.planKey!==planKey()?'The kitchen set-up has changed since it was last reviewed':'Last reviewed over a year ago',go:'#safety/haccp'})}
  // the records live only on this tablet: a weekly reminder to take a copy off it
  if(state.records.length&&state.records[0].ts<now-7*DAY&&(!state.lastBackup||state.lastBackup<now-7*DAY))T.push({rank:6,title:'Back up the records',due:hm(S.closeBy),done:null,sub:state.lastBackup?`Last backup ${fmtDate(state.lastBackup)} · save a full backup`:'Never backed up · save a full backup',act:'downloadBackup'});
  if(mod('order')){const P=state.suppliers[0]&&orderPlan();if(P&&P.isOrderDay)T.push({title:`${P.s.name} order for ${dayName(P.forTs)}`,due:P.cutoff,done:P.sent,sub:P.sent?`${P.sent.lines.length} items sent by ${first(P.sent.user)}`:'Count stock, then send one order for everything',go:'#order'})}
  if(mod('rotis'))state.batches.filter(b=>b.status==='holding').forEach(b=>{const i=batchInfo(b);
    T.push({timed:1,title:`Rotisserie hold check · Spit ${b.spit}`,due:Math.min(i.next,i.deadline),done:null,sub:`${b.qty} birds · hold ends ${fmtTime(i.deadline)}`,go:'#rotis',act:'rotisHold',id:b.id})});
  if(mod('rotis'))state.batches.filter(b=>b.status==='cooking').forEach(b=>{const i=batchInfo(b);if(Date.now()<i.ready-10*MIN)return;
    T.push({rank:3,title:`Rotisserie core temp · Spit ${b.spit}`,due:i.ready,done:null,sub:`${b.qty} birds · loaded ${fmtTime(b.loadTs)}`,go:'#rotis',act:'rotisCook',id:b.id})});
  // a borderline or failed fridge / salad reading needs a re-check 30 minutes later, until one passes
  recs.filter(r=>(r.kind==='temp'||r.kind==='salad')&&r.result!=='pass').forEach(r=>{
    const same=x=>x.kind===r.kind&&(r.kind==='temp'?x.unitId===r.unitId:x.item===r.item);
    if(recs.some(x=>same(x)&&x.ts>r.ts))return;
    if(r.kind==='temp'&&!units.some(u=>u.id===r.unitId))return;
    T.push({timed:1,title:`Re-check ${r.unitName||r.item}`,due:r.ts+30*MIN,done:null,sub:`Was ${fmtT(r.temp)} at ${fmtTime(r.ts)} · log a new reading`,go:'#temps',act:r.kind==='temp'?'logTemp':'logSalad',id:r.unitId,v:r.item,recheck:true});
  });
  T.forEach(t=>{t.state=t.done?'done':now>t.due?'overdue':t.due-now<HOUR?'soon':'later'});
  return T.sort((a,b)=>a.due-b.due);
}
// the one job shown at the top of Today:
// 1. a timer job (rotisserie, cooling, re-check) that is due within 15 minutes or late, because food is waiting on it
// 2. anything overdue, start-of-day jobs first
// 3. otherwise start-of-day jobs (AM fridge temps and deliveries, then opening checks), then the rest by time
function pickNext(open){
  const now=Date.now(),rank=t=>t.rank??5,byRank=(a,b)=>rank(a)-rank(b)||a.due-b.due;
  const timed=open.filter(t=>t.timed&&t.due-now<15*MIN).sort((a,b)=>a.due-b.due);if(timed.length)return timed[0];
  const over=open.filter(t=>t.state==='overdue').sort(byRank);if(over.length)return over[0];
  return open.slice().sort(byRank)[0]||null;
}
// for one service window: each grill item and its last passing cook probe in that window (if any)
function coverage(sv,base=Date.now()){
  const from=hm(sv.from,base),to=hm(sv.to,base);
  return state.settings.grillItems.map(g=>{
    const rs=since(from).filter(r=>!r.void&&r.kind==='probe'&&r.check==='cook'&&r.ts<=to&&r.item.toLowerCase()===g.name.toLowerCase());
    return {g,rec:rs.filter(r=>r.result==='pass').at(-1)||null,failed:rs.some(r=>r.result==='fail')};
  });
}
function taskRow(t){
  const now=Date.now();
  const lbl={done:`Done ${t.done?fmtTime(t.done.ts):''}`,overdue:`${fmtLeft(now-t.due)} late`,soon:`In ${fmtLeft(t.due-now)}`,later:''}[t.state];
  const inner=`<time class="tt">${t.state==='done'&&t.done?fmtTime(t.done.ts):fmtTime(t.due)}</time><span class="tdot"></span><div class="tmain"><b>${esc(t.title)}</b><small>${esc(t.sub)}</small></div>${t.progress&&t.state!=='done'?`<span class="tprog">${t.progress[0]}/${t.progress[1]}</span>`:''}<span class="tstate">${lbl}</span>`;
  return t.act&&t.state!=='done'?`<button class="task ${t.state}${t.recheck?' recheck':''}" ${taskAttrs(t)}>${inner}</button>`:`<a class="task ${t.state}" href="${t.go}">${inner}</a>`;
}
const taskAttrs=t=>`data-act="${t.act}" data-v="${esc(t.v??'')}" data-id="${esc(t.id??'')}"`;
// deliveries ordered for today, with the goods-in record (or "didn't arrive") if there is one
function expectedToday(){
  const s0=sod(),recs=todayRecs();
  return since(s0-21*DAY).filter(r=>!r.void&&r.kind==='order'&&sod(r.deliveryTs)===s0).map(o=>({o,g:recs.find(r=>r.kind==='goodsin'&&r.supplier===o.supplier&&r.ts>=o.ts)||null}));
}

