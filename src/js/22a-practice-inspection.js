/* ================= practice inspection: KC plays the inspector and looks for the answers in this kitchen's records =================
   It never gives a rating and never says a kitchen would pass: it shows which questions the records answer, which
   they only half answer, and what to do about the rest. Nothing here writes to the records. */
const IN_DAYS=14,nth=(n,one,many)=>`${n} ${n===1?one:many||one+'s'}`;
const inAgo=ts=>{const d=Math.round((sod()-sod(ts))/DAY);return d<=0?'today':d===1?'yesterday':`${d} days ago`};
// one square for each of the last two weeks: every check done, some missed, or nothing recorded
function inDays(now=Date.now()){const out=[];
  for(let i=IN_DAYS;i>=1;i--){const d=sod(sod(now)-i*DAY+12*HOUR),any=since(d).some(r=>r.ts<d+DAY&&!r.void);
    const n=state.settings.units.length,got=any?daySummary(d):null,am=got?+got.amTemps.split('/')[0]:0,pm=got?+got.pmTemps.split('/')[0]:0;
    out.push({d,s:!any?'none':am>=n&&pm>=n?'full':am+pm?'part':'none'})}
  return out}
/* Each question: ask(), what the inspector says; look(), what the records say back:
   v 'strong' (answered) | 'thin' (half answered) | 'missing' (nothing to show), say, fix [link, label], days */
const INSPECT=[
  {id:'temps',when:()=>state.settings.units.length>0,ask:()=>'Can I see your fridge and freezer temperatures for the last two weeks?',
    look(){const D=inDays(),full=D.filter(x=>x.s==='full').length,part=D.filter(x=>x.s==='part').length,none=IN_DAYS-full-part,fix=['#temps','Go to Temps'];
      if(!full&&!part)return{v:'missing',say:'There are no fridge temperatures for the last two weeks.',fix,days:D};
      const gaps=[part&&`${nth(part,'day')} with readings missing`,none&&`${nth(none,'day')} with none at all`].filter(Boolean).join(' and ');
      return{v:gaps?'thin':'strong',say:gaps?`Every fridge was checked morning and evening on ${nth(full,'day')}. There ${part+none===1?'is':'are'} also ${gaps}. If you were closed, say so.`:'Every fridge and freezer was checked morning and evening, every day.',fix:gaps?fix:null,days:D}}},
  {id:'fails',ask:()=>{const r=inFail();return r?`This one was out of range: ${inSay(r)}. What did you do about it?`:'What do you do when a reading is out of range?'},
    look(){const from=sod()-28*DAY,F=since(from).filter(r=>!r.void&&(r.result==='fail'||r.result==='warn')),no=F.filter(r=>!noteOf(r)),r=inFail();
      if(!F.length)return since(from).length?{v:'strong',say:'Nothing has been out of range in the last four weeks. Explain what you would do: check again, move the food, throw it away if in doubt, and write it down.'}:{v:'missing',say:'There are no readings from the last four weeks to talk about.',fix:['#temps','Go to Temps']};
      if(no.length)return{v:no.length===F.length?'missing':'thin',say:`${no.length} of ${nth(F.length,'reading')} out of range in the last four weeks ${no.length===1?'has':'have'} nothing written about what was done. An inspector will ask about ${no.length===1?'that one':'those'}.`,fix:['#records','Go to Records']};
      return{v:'strong',say:`It’s written down: “${noteOf(r)}”, by ${first(r.actionBy||r.user)}. All ${nth(F.length,'reading')} out of range in the last four weeks ${F.length===1?'has':'have'} an action.`}}},
  {id:'cook',when:()=>mod('grill'),ask:()=>'How do you know your food is cooked all the way through?',
    look(){const P=since(sod()-7*DAY).filter(r=>!r.void&&r.kind==='probe'&&r.check==='cook'),fix=['#probe','Go to Probe'];
      if(!P.length)return{v:'missing',say:'No cooked food has been probed in the last seven days.',fix};
      const items=new Set(P.map(r=>r.item)).size,days=new Set(P.map(r=>sod(r.ts))).size,ok=P.filter(r=>r.result==='pass');
      return{v:days>=4?'strong':'thin',say:`${nth(P.length,'probe reading')} across ${nth(items,'item')} on ${nth(days,'day')} of the last seven.${ok.length?` The coolest one that passed was ${fmtT(Math.min(...ok.map(r=>r.temp)))}.`:''}`,fix:days>=4?null:fix}}},
  {id:'probe',ask:()=>'And how do you know that thermometer is right?',
    look(){const r=lastOf(x=>x.kind==='calibration'),fix=['#probe','Test it now'];if(!r)return{v:'missing',say:'The probe has never been tested in KC. It takes a cup of iced water and a boiling kettle.',fix};
      const age=(Date.now()-r.ts)/DAY,t=[r.ice!=null&&`${fmtT(r.ice)} in iced water`,r.boil!=null&&`${fmtT(r.boil)} in boiling water`].filter(Boolean).join(' and ');
      if(r.result==='fail')return{v:'missing',say:`It failed its last test, ${inAgo(r.ts)}: ${t}.`,fix};
      return{v:age<=8?'strong':'thin',say:`It was tested ${inAgo(r.ts)} and read ${t}.${age<=8?'':' Weekly is what KC expects.'}`,fix:age<=8?null:fix}}},
  {id:'allergen',ask:()=>'I’m a customer with a milk allergy. What can I eat?',
    look(){const D=state.settings.dishes||[],safe=D.filter(d=>!d.allergens.includes('Milk')),fix=['#safety/allergens','Open allergens'];
      if(!D.length)return{v:'missing',say:'There are no dishes on the allergen matrix, so the answer would be from memory.',fix};
      return{v:'strong',say:`${safe.length} of ${nth(D.length,'dish','dishes')} ${safe.length===1?'has':'have'} no milk on the matrix${safe.length?`: ${safe.slice(0,3).map(d=>d.name).join(', ')}${safe.length>3?' and more':''}`:''}. Say you’d still check with the kitchen, because shared fryers and boards aren’t on a matrix.`}}},
  {id:'training',when:()=>state.settings.staff.length>0,ask:()=>{const p=inUntrained();return p?`Is ${first(p)} trained to handle food?`:'Can I see your staff’s food safety training?'},
    look(){const C=(state.settings.courses||[]).filter(c=>c.required),S=state.settings.staff,bad=S.filter(p=>C.some(c=>['missing','expired'].includes(trainStatus(p,c).s))),fix=['#safety/training','Open training'];
      if(!C.length)return{v:'missing',say:'No courses are marked as needed, so there’s nothing to check people against.',fix};
      if(!bad.length)return{v:'strong',say:`All ${S.length} of your staff have every course they need, in date.`};
      const p=bad[0],m=C.filter(c=>trainStatus(p,c).s==='missing').map(c=>c.name),x=C.filter(c=>trainStatus(p,c).s==='expired').map(c=>c.name);
      return{v:bad.length===S.length?'missing':'thin',say:`${first(p)}: ${[m.length&&`no record of ${m.join(', ')}`,x.length&&`${x.join(', ')} has run out`].filter(Boolean).join('; ')}. ${bad.length} of ${S.length} staff have something missing or out of date.`,fix}}},
  {id:'plan',ask:()=>'Where is your food safety plan, and who is responsible for it?',
    look(){const o=(state.settings.haccp?.owner||'').trim(),r=lastOf(x=>x.kind==='review'),fix=['#safety/haccp','Open the plan'];
      if(!r)return{v:'missing',say:`The plan is written from your set-up, but ${o?`${first(o)} hasn’t signed it off`:'nobody is named on it and it isn’t signed off'}.`,fix};
      const old=Date.now()-r.ts>365*DAY,ch=r.planKey!==planKey();
      return{v:o&&!old&&!ch?'strong':'thin',say:`${o||'Nobody'} is responsible for it, and it was signed off ${inAgo(r.ts)}.${ch?' The kitchen’s set-up has changed since.':old?' It’s due its yearly review.':''}`,fix:o&&!old&&!ch?null:fix}}},
  {id:'goods',when:()=>state.suppliers.some(s=>s.days?.length),ask:()=>'What do you check when a delivery arrives?',
    look(){const G=since(sod()-IN_DAYS*DAY).filter(r=>!r.void&&r.kind==='goodsin'),fix=['#deliveries','Go to Goods in'];if(!G.length)return{v:'missing',say:'No deliveries have been checked in the last two weeks.',fix};
      const T=G.filter(r=>r.chilled!=null||r.frozen!=null).length;
      return{v:T===G.length?'strong':'thin',say:`${nth(G.length,'delivery','deliveries')} checked in the last two weeks, ${T===G.length?'all':T} with a temperature.`,fix:T===G.length?null:fix}}},
  {id:'pests',ask:()=>'Any problems with pests?',
    look(){const u=upkeepStatus().find(x=>x.t.id==='pest'),r=u&&u.r,fix=['#safety/upkeep','Open equipment'];
      if(!r)return{v:'thin',say:'There’s no pest control visit in KC. If you have a contract, log the last visit. If you don’t, say what you look for each morning.',fix};
      return{v:u.s==='overdue'?'thin':'strong',say:`The last pest control visit was ${inAgo(r.done||r.ts)}.${u.s==='overdue'?' The next one is overdue.':''}`,fix:u.s==='overdue'?fix:null}}},
  {id:'honest',ask:()=>'How do I know these weren’t all filled in this morning?',
    look(){const c=verifyChain();if(!state.records.length)return{v:'missing',say:'There are no records yet.',fix:['#today','Go to Today']};
      if(!c.ok)return{v:'missing',say:`${nth(c.bad.length,'record')} changed after being saved. Know why before anyone asks.`,fix:['#records','Go to Records']};
      return{v:'strong',say:`Each of the ${c.sealed.toLocaleString('en-GB')} records is stamped with its time and sealed to the one before it, so changing an old one would show. None has been changed.`}}},
  // the ones no app can answer: go and look
  {id:'hands',eyes:true,ask:()=>'Show me where you wash your hands.',tip:'Go and look. Hot water, soap and paper towels, and nothing in the basin.'},
  {id:'dates',eyes:true,ask:()=>'Open that fridge. Is everything covered, and does it all have a date on it?',tip:'Go and look at the worst fridge, not the best one.'},
  {id:'raw',eyes:true,ask:()=>'Where do you keep raw meat, and where do you prepare food that won’t be cooked?',tip:'Raw meat below ready-to-eat food, with separate boards and knives.'}
];
const inFail=()=>{const F=since(sod()-28*DAY).filter(r=>!r.void&&(r.result==='fail'||r.result==='warn'));return F.filter(r=>!noteOf(r)).at(-1)||F.at(-1)};
const inSay=r=>{const[,d,v]=describeKind(r);return`${[d,v].filter(Boolean).join(', ')} on ${fmtDate(r.ts)}`};
const inUntrained=()=>{const C=(state.settings.courses||[]).filter(c=>c.required);return state.settings.staff.find(p=>C.some(c=>['missing','expired'].includes(trainStatus(p,c).s)))};
const inQs=()=>INSPECT.filter(q=>!q.when||q.when());
const inLook=q=>q.eyes?{v:ui.inspect?.a[q.id]||null,say:q.tip}:q.look();
const IN_V={strong:'You can answer that',thin:'You’d be half way there',missing:'You’d be stuck'};

V.inspect=()=>{const I=ui.inspect,Q=inQs();
  if(!I)return `<section class="insp insp-start"><div><h1>The inspector’s at the door.</h1>
      <p>KC asks ${Q.length} questions an inspector might ask, and looks for the answers in this kitchen’s own records. It takes about five minutes, and nobody else sees it.</p>
      <button class="btn primary" data-act="inspGo">Let them in</button></div></section>`;
  if(I.i>=Q.length)return inspEnd(Q);
  const q=Q[I.i],a=I.shown?inLook(q):null,pips=Q.map((x,i)=>`<i class="${i<I.i||i===I.i&&I.shown?inLook(x).v||'':''}${i===I.i?' now':''}"></i>`).join('');
  return `<section class="insp"><div class="insp-pips" role="img" aria-label="Question ${I.i+1} of ${Q.length}">${pips}</div>
    <h1 class="insp-q" tabindex="-1">“${esc(q.ask())}”</h1>
    ${q.eyes?`<div class="insp-a"><p>${esc(q.tip)}</p></div><div class="h-actions"><button class="btn primary" data-act="inspEyes" data-v="strong">Looks good</button><button class="btn" data-act="inspEyes" data-v="missing">Needs sorting</button></div>`
    :!a?`<div class="h-actions"><button class="btn primary" data-act="inspShow">See what KC can show them</button></div><p class="insp-tip">Say your answer out loud first.</p>`
    :`<div class="insp-a ${a.v}"><b>${IN_V[a.v]}</b><p>${esc(a.say)}</p>${a.days?`<div class="insp-days" role="img" aria-label="The last two weeks, one square a day">${a.days.map(d=>`<span class="${d.s}" title="${fmtDate(d.d)}"><i></i>${new Date(d.d).getDate()}</span>`).join('')}</div>`:''}</div>
      <div class="h-actions"><button class="btn primary" data-act="inspNext">${I.i===Q.length-1?'Finish':'Next question'}</button></div>`}
    <button class="insp-stop" data-act="inspStop">Stop the practice</button></section>`};

function inspEnd(Q){const R=Q.map(q=>({q,...inLook(q)})),good=R.filter(r=>r.v==='strong').length,todo=R.filter(r=>r.v!=='strong').sort((a,b)=>(a.v==='thin')-(b.v==='thin'));
  return `<section class="insp insp-end"><h1>${good===Q.length?`You had an answer for all ${Q.length}.`:`You had an answer for ${good} of ${Q.length}.`}</h1>
    <p class="insp-lede">${todo.length?`Sort ${todo.length===1?'this':'these'} first.`:'Keep it up, and do this again next month.'}</p>
    ${todo.length?`<div class="insp-todo">${todo.map(r=>`<div class="${r.v}"><div><b>${esc(r.q.ask())}</b><small>${esc(r.say)}</small></div>${r.fix?`<a class="btn sm" href="${r.fix[0]}">${esc(r.fix[1])}</a>`:''}</div>`).join('')}</div>`:''}
    <div class="h-actions"><button class="btn primary" data-act="inspGo">Go again</button><button class="btn" data-act="inspectorPack">Make the inspector pack</button></div>
    <p class="insp-tip">This is practice, not a food hygiene rating. A real inspector also looks at the building, how clean it is and how you work, and decides for themselves.</p></section>`}

const inspFocus=()=>{render();$('.insp-q')?.focus({preventScroll:true})};
A.inspGo=()=>{ui.inspect={i:0,shown:false,a:{}};window.scrollTo(0,0);inspFocus()};
A.inspShow=()=>{ui.inspect.shown=true;render();$('[data-act="inspNext"]')?.focus({preventScroll:true})};
const inspOn=()=>{const I=ui.inspect;I.i++;I.shown=false;inspFocus();
  if(I.i>=inQs().length&&!practice){state.lastInspection={ts:Date.now(),good:inQs().filter(q=>inLook(q).v==='strong').length,of:inQs().length};save()}};
A.inspNext=inspOn;
A.inspEyes=d=>{ui.inspect.a[inQs()[ui.inspect.i].id]=d.v;inspOn()};
A.inspStop=()=>{ui.inspect=null;go('safety')};
