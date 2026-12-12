/* ================= wastage (food + bar) ================= */
const WASTE_REASONS={
  food:['Out of date','Dropped / spoiled','Over-produced','Returned by guest','Failed temp check','Wrong order','Other'],
  bar:['Spillage','Wrong pour / order','Line clean','Out of date','Breakage','Returned by guest','Other']};
const poss=n=>n+(/s$/i.test(n)?"'":"'s");
const money=n=>'£'+(Math.round((+n||0)*100)/100).toFixed(2);
const wasteItems=area=>{const w=state.settings.waste||(state.settings.waste={food:[],bar:[]});return w[area]||(w[area]=[])};
const wasteItem=(area,name)=>{const n=String(name||'').trim().toLowerCase();return wasteItems(area).find(w=>w.name.toLowerCase()===n)};
const wasteRecs=(from,area)=>since(from).filter(r=>!r.void&&r.kind==='waste'&&(!area||r.area===area));
const weekStart=()=>{const back=(new Date().getDay()+6)%7;return sod(sod()-back*DAY+2*HOUR)}; // Monday
const svgI=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]||''}</svg>`;
function addWaste({area,item,qty,reason,note,unit,cost}){
  const w=wasteItem(area,item),each=cost!=null&&cost!==''?+cost||0:(w?+w.cost||0:0);
  return addRec({kind:'waste',area,item:w?w.name:String(item).trim(),qty:+qty||1,unit:unit||(w?w.unit:'each'),reason:reason||'Other',note:note||'',each,cost:Math.round(each*(+qty||1)*100)/100,result:'info'});
}
// how many, why, optional note; w = a preset item, or null for "something else"
function askWaste(area,w){
  return new Promise(res=>{
    let qty=1,reason='';const other=!w,R=WASTE_REASONS[area];
    modal(`${mh(other?'Log something else':w.name,other?(area==='bar'?'Bar wastage':'Food wastage'):`${w.unit} · ${money(w.cost)} each`)}
      ${other?`<label class="fld"><span>What was wasted?</span><input class="inp" id="wName" placeholder="${area==='bar'?'e.g. Gin and tonic':'e.g. Mac and cheese'}"></label>
        <div class="row"><label class="fld"><span>Unit</span><input class="inp" id="wUnit" value="${area==='bar'?'glass':'portion'}"></label><label class="fld"><span>Cost each (£)</span><input class="inp" id="wCost" type="number" min="0" step="0.05" inputmode="decimal" placeholder="0.00"></label></div>`:''}
      <div class="fld"><span>How many?</span><div class="stepper"><button data-k="minus" aria-label="Fewer">−</button><output id="wq">1</output><button data-k="plus" aria-label="More">+</button><b id="wTot" class="wtot"></b></div></div>
      <div class="fld"><span>Why?</span><div class="seg" id="wR">${R.map(r=>`<button data-v="${esc(r)}">${esc(r)}</button>`).join('')}</div></div>
      <label class="fld"><span>Note (optional)</span><input class="inp" id="wNote" placeholder="Anything worth knowing"></label>
      <div class="mf"><button class="btn" data-k="cancel">Cancel</button><button class="btn primary" data-k="ok" disabled>Log wastage</button></div>`,el=>{
      const ok=$('[data-k=ok]',el),each=()=>other?(+$('#wCost',el).value||0):(+w.cost||0);
      const upd=()=>{$('#wq',el).textContent=qty;$('#wTot',el).textContent=money(each()*qty);ok.disabled=!reason||(other&&!$('#wName',el).value.trim())};
      el.addEventListener('input',upd);
      el.addEventListener('click',e=>{
        const rb=e.target.closest('#wR button');if(rb){reason=rb.dataset.v;$$('#wR button',el).forEach(x=>x.classList.toggle('on',x===rb));upd();return}
        const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;
        if(k==='minus'||k==='plus'){qty=Math.max(1,Math.min(999,qty+(k==='plus'?1:-1)));upd();return}
        if(k==='cancel'){closeModal();res(null);return}
        if(k==='ok'&&!ok.disabled){const out={qty,reason,note:$('#wNote',el).value.trim()};if(other){out.item=$('#wName',el).value.trim();out.unit=$('#wUnit',el).value.trim()||'each';out.cost=each()}closeModal();res(out)}
      });
      keyHandler=e=>{if(e.key==='Escape'){closeModal();res(null)}};
      upd();if(other)setTimeout(()=>$('#wName',el)?.focus(),60);
    });
  });
}
A.wasteLog=async d=>{
  const area=d.area==='bar'?'bar':'food',w=d.i!==''&&d.i!=null?wasteItems(area)[+d.i]:null;
  const r=await askWaste(area,w);if(!r)return;
  const rec=addWaste({area,item:w?w.name:r.item,qty:r.qty,reason:r.reason,note:r.note,unit:r.unit,cost:r.cost});
  render();toast(`Logged ${rec.qty} × ${rec.item} · ${money(rec.cost)}`,'',{undo:()=>undoRec(rec)});
};
A.wasteAdd=d=>{wasteItems(d.area).push({name:'New item',unit:d.area==='bar'?'glass':'portion',cost:0});save();render()};
A.wasteDel=async d=>{const w=wasteItems(d.area)[+d.i];if(w&&await askConfirm(`Remove "${w.name}"?`,'Past wastage records are kept.','Remove',true)){wasteItems(d.area).splice(+d.i,1);save();render()}};
V.waste=arg=>{
  const area=arg==='bar'&&mod('bar')?'bar':'food',items=wasteItems(area),s0=sod(),wk=weekStart(),name=area==='bar'?'Bar':'Food';
  const today=wasteRecs(s0,area),week=wasteRecs(wk,area),allWeek=wasteRecs(wk),tot=a=>sum(a.map(r=>r.cost));
  const by=(a,f)=>{const m={};a.forEach(r=>{m[r[f]]=(m[r[f]]||0)+(+r.cost||0)});return Object.entries(m).sort((x,y)=>y[1]-x[1])};
  const bars=rows=>rows.length?rows.slice(0,5).map(([k,v])=>`<div class="wbar"><div><span>${esc(k)}</span><b>${money(v)}</b></div><div class="bar"><i style="width:${rows[0][1]?v/rows[0][1]*100:0}%"></i></div></div>`).join(''):'<p class="empty">Nothing logged this week.</p>';
  const reasons=by(week,'reason'),costly=by(week,'item');
  const tile=(w,i)=>{const n=sum(today.filter(r=>r.item===w.name).map(r=>r.qty));return `<button class="pt wt" data-act="wasteLog" data-area="${area}" data-i="${i}"><b>${esc(w.name)}</b><small>${esc(w.unit)} · ${money(w.cost)}</small>${n?`<span class="wn">${n} today</span>`:''}</button>`};
  return `<header class="page-h"><div><h1>Wastage</h1><p class="muted">Tap what was thrown away, then how many and why. Costs come from Settings.</p></div>
      <div class="h-actions"><button class="btn" data-act="tell">${svgI('mic')} Say it instead</button></div></header>
    ${mod('bar')?`<div class="tabs"><a href="#waste/food" class="${area==='food'?'on':''}">Food</a><a href="#waste/bar" class="${area==='bar'?'on':''}">Bar</a></div>`:''}
    <div class="kpis">
      <div class="kpi"><small>${name} today</small><b>${money(tot(today))}</b><em>${today.length} entr${today.length===1?'y':'ies'}</em></div>
      <div class="kpi"><small>${name} this week</small><b>${money(tot(week))}</b><em>since Monday</em></div>
      <div class="kpi"><small>All wastage this week</small><b>${money(tot(allWeek))}</b><em>food and bar</em></div>
      <div class="kpi"><small>Top reason this week</small><b class="kpi-t">${reasons[0]?esc(reasons[0][0]):'—'}</b><em>${reasons[0]?money(reasons[0][1]):'nothing yet'}</em></div>
    </div>
    <div class="ptiles">${items.map(tile).join('')}<button class="pt other" data-act="wasteLog" data-area="${area}" data-i=""><b>+ Something else</b><small>Name it and price it</small></button></div>
    <div class="grid2">
      <section class="card"><div class="card-h"><h2>${name} logged today</h2><a class="link" href="#records">All records</a></div>${feed(today.slice().reverse())}</section>
      <section class="card"><div class="card-h"><h2>This week by reason</h2></div>${bars(reasons)}<div class="card-h" style="margin-top:20px"><h2>Costliest items this week</h2></div>${bars(costly)}</section>
    </div>`;
};

