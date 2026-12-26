/* ================= rotisserie logic ================= */
function batchInfo(b){
  const S=state.settings.rotis,now=Date.now();
  if(b.status==='cooking'){const ready=b.loadTs+S.cookMins*MIN;return {phase:now>=ready?'ready':'cooking',ready}}
  if(b.status==='holding'){const deadline=b.holdStart+S.holdMins*MIN,last=b.checks.length?b.checks.at(-1).ts:b.holdStart,next=Math.min(last+S.checkEvery*MIN,deadline);
    return {phase:now>=deadline?'expired':now>=next?'checkdue':'holding',deadline,next}}
  return {phase:'done'};
}
function batchCard(b,compact){
  const i=batchInfo(b);
  const title=`<div class="bh"><b>Spit ${b.spit} · ${b.qty} birds</b>${{cooking:'<span class="chip info">Cooking</span>',ready:'<span class="chip pass">Ready to probe</span>',holding:'<span class="chip pass">Hot holding</span>',checkdue:'<span class="chip warn">Hold check due</span>',expired:'<span class="chip fail">Discard now</span>'}[i.phase]}</div>`;
  if(b.status==='cooking'){
    return `<div class="batch ${i.phase}">${title}
      <div class="timers"><div class="timer"><small>Cooking for</small><b data-since="${b.loadTs}">${fmtDur(Date.now()-b.loadTs)}</b></div>
      <div class="timer"><small>${i.phase==='ready'?'Cook time reached':'Ready in'}</small><b data-until="${i.ready}">${fmtDur(i.ready-Date.now())}</b></div></div>
      <div class="bar"><i data-pf="${b.loadTs}" data-pt="${i.ready}" style="width:${Math.min(100,(Date.now()-b.loadTs)/(i.ready-b.loadTs)*100)}%"></i></div>
      ${compact?'':`<div class="bmeta">Loaded ${fmtTime(b.loadTs)} by ${esc(first(b.loadUser))}</div>`}
      <div class="bact"><button class="btn ${i.phase==='ready'?'primary':''}" data-act="rotisCook" data-id="${b.id}">Probe core temp</button>${compact?'':`<button class="btn" data-act="rotisDiscard" data-id="${b.id}">Discard</button>`}</div></div>`;
  }
  const lastT=b.checks.length?b.checks.at(-1).temp:b.cookTemp;
  return `<div class="batch ${i.phase}">${title}
    <div class="timers"><div class="timer ${i.phase==='checkdue'?'over':''}"><small>${i.phase==='checkdue'?'Check overdue by':'Next hold check'}</small><b data-until="${i.next}" data-over="1">${fmtDur(Math.abs(i.next-Date.now()))}</b></div>
    <div class="timer ${i.phase==='expired'?'over':''}"><small>${i.phase==='expired'?'Over hold time by':'Discard in'}</small><b data-until="${i.deadline}" data-over="1">${fmtDur(Math.abs(i.deadline-Date.now()))}</b></div></div>
    <div class="bar"><i data-pf="${b.holdStart}" data-pt="${i.deadline}" style="width:${Math.min(100,(Date.now()-b.holdStart)/(i.deadline-b.holdStart)*100)}%"></i></div>
    <div class="bmeta">Cooked to ${fmtT(b.cookTemp)} at ${fmtTime(b.cookTs)} · last reading ${fmtT(lastT)} · ${b.checks.length} hold check${b.checks.length===1?'':'s'}${b.reheated?' · reheated once':''}</div>
    <div class="bact">${i.phase==='expired'?`<button class="btn danger" data-act="rotisDiscard" data-id="${b.id}">Discard batch</button>`:`<button class="btn ${i.phase==='checkdue'?'primary':''}" data-act="rotisHold" data-id="${b.id}">Hold check</button><button class="btn" data-act="rotisSold" data-id="${b.id}">Sold out</button>${compact?'':`<button class="btn" data-act="rotisDiscard" data-id="${b.id}">Discard</button>`}`}</div></div>`;
}
function endBatch(b,reason,qty,note){
  b.status='done';b.endTs=Date.now();b.endReason=reason;
  addRec({kind:'rotis',batchId:b.id,spit:b.spit,event:reason,qty:reason==='discard'?qty:undefined,note,result:reason==='discard'?'warn':'info'});
  if(reason==='discard'&&qty){const w=wasteItems('food').find(x=>/rotis/i.test(x.name));addWaste({area:'food',item:w?w.name:'Rotisserie chicken',qty:w&&/half/i.test(w.unit)?qty*2:qty,reason:/below \d|temp/i.test(note||'')?'Failed temp check':'Over-produced',note:`Spit ${b.spit}: ${note||'discarded'}`,unit:w?w.unit:'bird'})}
  state.batches=state.batches.filter(x=>x.status!=='done');save();
}

