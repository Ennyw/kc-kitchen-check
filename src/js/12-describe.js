/* ================= record description ================= */
const EV={load:'Loaded',cook:'Core temp (cooked)',hold:'Hold check',reheat:'Reheated',sold:'Sold out',discard:'Discarded'};
const OUT={accepted:'Accepted',issues:'Accepted with issues',rejected:'Rejected',missed:'Did not arrive'};
const KIND={temp:'Fridge/freezer',salad:'Salad bar',probe:'Food probe',rotis:'Rotisserie',checklist:'Checklist',goodsin:'Goods in',label:'Label',calibration:'Calibration',order:'Order',waste:'Wastage',training:'Training',allergen:'Allergens',review:'Plan review',fourweek:'4-weekly review',upkeep:'Visit or certificate',fault:'Equipment fault',photo:'Photo'};
function describe(r){const d=describeKind(r);if(r.via)d[1]+=' · Bluetooth probe';return d}
function describeKind(r){
  switch(r.kind){
    case 'temp':return [KIND.temp,`${r.unitName} · ${r.slot} check`,fmtT(r.temp)];
    case 'probe':return [KIND.probe,`${r.item} · ${CHECK[r.check]}${r.target&&r.target!==75?` (target ${r.target}°C)`:''}`,fmtT(r.temp)];
    case 'salad':return [KIND.salad,`${r.item} · ${r.slot} check`,fmtT(r.temp)];
    case 'rotis':return [KIND.rotis,`Spit ${r.spit} · ${EV[r.event]}${r.qty?` · ${r.qty} birds`:''}`,r.temp!=null?fmtT(r.temp):''];
    case 'checklist':return [KIND.checklist,CHECKLISTS[r.list].name+(r.fails?` · ${r.fails} issue${r.fails>1?'s':''}`:''),`${r.items.filter(i=>i.ok).length}/${r.items.length}`];
    case 'goodsin':return [KIND.goodsin,`${r.supplier} · ${OUT[r.outcome]}${r.lines?` · ${r.lines.length} lines${(n=>n?`, ${n} not right`:'')(r.lines.filter(l=>l.status!=='ok').length)}`:''}`,[r.chilled!=null?'C '+fmtT(r.chilled):'',r.frozen!=null?'F '+fmtT(r.frozen):''].filter(Boolean).join(' · ')];
    case 'label':return [KIND.label,`${r.item} · use by ${fmtDate(r.useBy)}`,''];
    case 'calibration':return [KIND.calibration,`${r.probe} · ice / boiling`,`${fmtT(r.ice)} / ${fmtT(r.boil)}`];
    case 'order':return [KIND.order,`${r.supplier} · ${r.lines.length} lines · delivery ${fmtDate(r.deliveryTs)}${r.sentVia==='receiver'?` · sent${r.orderRef?' as '+r.orderRef:''}${r.confirmed===false?' (not confirmed)':''}`:''}`,''];
    case 'training':return [KIND.training,`${r.person} · ${r.courseName}`,r.expires?'to '+fmtDate(r.expires):'done '+fmtDate(r.done)];
    case 'allergen':return [KIND.allergen,`${r.dish} · ${r.removed?'removed from the menu':r.allergens.length?r.allergens.join(', '):'no allergens'}`,''];
    case 'review':return [KIND.review,`Food safety plan reviewed · responsible: ${r.owner||'—'}`,''];
    case 'fourweek':return [KIND.fourweek,`4-weekly review signed off${r.notes?' · '+r.notes:''}`,r.flags?.length?`${r.flags.length} flagged`:''];
    case 'upkeep':return [KIND.upkeep,`${r.name}${r.contractor?' · '+r.contractor:''}${r.ref?' · '+r.ref:''} · next due ${fmtDateY(r.nextDue)}`,r.outcome==='issues'?'Issues found':'All fine'];
    case 'fault':return [KIND.fault,`${r.item}: ${r.problem}`,r.action?'Fixed':'Open'];
    case 'photo':{const o=state.records.find(x=>x.id===r.of);return [KIND.photo,`Photo of ${o?describe(o)[1]:'a record no longer on this tablet'}`,`${Math.round((r.bytes||0)/1024)} KB`]}
    case 'waste':return [`${r.area==='bar'?'Bar':'Food'} wastage`,`${r.qty} × ${r.item} · ${r.reason}`,'£'+(+r.cost||0).toFixed(2)];
  }
  return [r.kind,'',''];
}
const noteOf=r=>[r.action,r.note,r.kind==='checklist'?r.items.filter(i=>!i.ok).map(i=>i.t+(i.note?': '+i.note:'')).join('; '):''].filter(Boolean).join(' · ');
function feed(list){
  if(!list.length)return '<p class="empty">Nothing recorded yet.</p>';
  return `<div class="feed">${list.map(r=>{const [k,d,v]=describe(r);return `<div class="fi"><time>${fmtTime(r.ts)}</time><div class="fd"><b>${esc(d)}</b><small>${esc(k)} · ${esc(first(r.user))}${noteOf(r)?' · '+esc(noteOf(r)):''}</small></div><span class="fv">${esc(v)}</span>${photoBtns(r)}${chip(r.result)}</div>`}).join('')}</div>`;
}

