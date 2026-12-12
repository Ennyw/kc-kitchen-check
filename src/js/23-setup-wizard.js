// first run (or "Run set-up again"): name, kind of kitchen, supplier, staff; demo data optional
function setupWizard(pre){
  const S=state.settings,sup=state.suppliers[0]||{name:'',days:[1,3,5]};
  let type=S.type||'pub',days=new Set(sup.days),imported=null;
  const sc=S.schedule;let plan=firstRun?planDay('07:00','23:00'):{...sc,openAt:sc.openAt||m2s(s2m(sc.amBy)-60),closeAt:sc.closeAt||m2s(s2m(sc.closeBy)-30)};
  modal(`${mh('Set up KC for your kitchen','Takes a minute. You can change all of it later in Settings.')}
    <div class="wz-import"><span id="wzImp">Got a set-up file from another site or head office?</span><button type="button" class="btn sm" data-k="import">Import a set-up file</button></div>${firstRun?'<div class="wz-import"><span>Replacing a lost or reset tablet?</span><button type="button" class="btn sm" data-k="restore">Restore from a backup</button></div>':''}
    <label class="fld"><span>Restaurant or site name</span><input class="inp" id="wzName" value="${esc(firstRun?'':S.site)}" placeholder="e.g. Riverside Kitchen"></label>
    <div class="fld"><span>What kind of kitchen is it?</span><div class="tpls">${Object.entries(TEMPLATES).map(([k,t])=>`<button type="button" class="tpl ${k===type?'on':''}" data-tp="${k}"><i style="background:${t.accent}"></i><b>${esc(t.name)}</b><small>${esc(t.desc)}</small></button>`).join('')}</div></div>
    <div class="row"><label class="fld"><span>Main supplier</span><input class="inp" id="wzSup" value="${esc(sup.name)}" placeholder="e.g. your wholesaler"></label>
      <div class="fld"><span>Delivery days</span><div class="picks" style="margin-top:0">${[1,2,3,4,5,6,0].map(d=>`<button type="button" data-day="${d}" class="${days.has(d)?'on':''}">${DOTS[d][0]}</button>`).join('')}</div></div></div>
    <div class="fld"><span>Daily checklists you sign off</span><div class="picks" style="margin-top:0">${['opening','cleaning','closing'].map(l=>`<button type="button" data-ls="${l}" class="${S.lists?.[l]!==false?'on':''}">${esc(CHECKLISTS[l].name)}</button>`).join('')}</div></div>
    <div class="fld"><span>Your day</span><div class="row"><label class="fld"><span>Kitchen opens for work</span><input class="inp" type="time" id="wzOpen" value="${plan.openAt}"></label><label class="fld"><span>Kitchen closes</span><input class="inp" type="time" id="wzClose" value="${plan.closeAt}"></label></div>
      <p class="muted" style="margin:-4px 0 8px;font-size:13.5px">KC lays out the day's checks from these times, in the order they come up on the Today screen. Change any time that doesn't suit you.</p><div class="wzday" id="wzDay"></div></div>
    <label class="fld"><span>Staff names (one per line, or leave as is)</span><textarea class="inp" id="wzStaff" rows="3">${esc(S.staff.join('\n'))}</textarea></label>
    <label class="toggle"><input type="checkbox" id="wzDemo" ${firstRun?'checked':''}><span>Fill it with a week of example records so you can see how it works</span></label>
    <div class="mf"><button class="btn" data-k="cancel">${firstRun?'Just explore the demo':'Cancel'}</button><button class="btn primary" data-k="ok">Set up my kitchen</button></div>`,el=>{
    const drawDay=()=>{$('#wzDay',el).innerHTML=DAY_STEPS.slice().sort((a,b)=>s2m(plan[a[0]])-s2m(plan[b[0]])).map(([k,n,l])=>`<label class="${l&&!$(`[data-ls="${l}"]`,el).classList.contains('on')?'off':''}"><input class="inp" type="time" data-plan="${k}" value="${plan[k]}"><span>${esc(n)}</span></label>`).join('')};
    drawDay();
    const useFile=j=>{if(!j)return;imported=j;const js=j.settings;
      if(js.type){type=js.type;$$('.tpl',el).forEach(x=>x.classList.toggle('on',x.dataset.tp===type))}
      const s0=j.suppliers?.[0];if(s0){$('#wzSup',el).value=s0.name||'';days=new Set(s0.days||[]);$$('[data-day]',el).forEach(b=>b.classList.toggle('on',days.has(+b.dataset.day)))}
      if(js.lists)$$('[data-ls]',el).forEach(b=>b.classList.toggle('on',js.lists[b.dataset.ls]!==false));
      if(js.schedule){const q=js.schedule;plan={...plan,...q,openAt:q.openAt||m2s(s2m(q.amBy)-60),closeAt:q.closeAt||m2s(s2m(q.closeBy)-30)};$('#wzOpen',el).value=plan.openAt;$('#wzClose',el).value=plan.closeAt}
      drawDay();$('#wzDemo',el).checked=false;$('.wz-import',el).classList.add('on');
      $('#wzImp',el).textContent=`Using the set-up from ${j.from||'head office'}: fridges, probe items, checklists, check times, suppliers, stock${js.dishes?.length?', dishes and allergens':''}${js.courses?', training courses':''}. Add your site name and staff below.${js.backup?.url?` Records will be backed up to ${new URL(js.backup.url).host}.`:''}`};
    if(pre)useFile(pre);
    el.addEventListener('change',e=>{const t=e.target;
      if(t.id==='wzOpen'||t.id==='wzClose'){plan={...plan,...planDay($('#wzOpen',el).value||'07:00',$('#wzClose',el).value||'23:00')};drawDay()}
      else if(t.dataset.plan&&t.value)plan[t.dataset.plan]=t.value});
    el.addEventListener('click',e=>{
      const tp=e.target.closest('[data-tp]');if(tp){type=tp.dataset.tp;$$('.tpl',el).forEach(x=>x.classList.toggle('on',x===tp));return}
      const ls=e.target.closest('[data-ls]');if(ls){ls.classList.toggle('on');drawDay();return}
      const dy=e.target.closest('[data-day]');if(dy){const d=+dy.dataset.day;days.has(d)?days.delete(d):days.add(d);dy.classList.toggle('on',days.has(d));return}
      const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;
      if(k==='import'){readSetup().then(useFile);return}
      if(k==='restore'){closeModal();A.restoreBackup({fresh:1});return}
      const wasFirst=firstRun,thenTour=()=>{if(!state.user)chooseUser(false,startTour);else startTour()};
      if(k==='cancel'){closeModal();if(wasFirst){firstRun=false;thenTour()}return}
      const st=defaults(),staff=$('#wzStaff',el).value.split('\n').map(x=>x.trim()).filter(Boolean);
      st.settings.site=$('#wzName',el).value.trim()||'Our Kitchen';if(staff.length)st.settings.staff=staff;
      st.suppliers=[{id:'s1',name:$('#wzSup',el).value.trim()||'Main supplier',cutoff:sup.cutoff||'20:00',days:[...days].sort()}];
      applyTemplate(type,st);
      if(type!=='pub'&&!imported)st.settings.dishes=[];
      if(imported){applySetup(imported,st);st.suppliers[0]={...st.suppliers[0],name:$('#wzSup',el).value.trim()||st.suppliers[0].name,days:[...days].sort()}}
      st.settings.schedule={...st.settings.schedule,...plan};
      st.settings.lists=Object.fromEntries($$('[data-ls]',el).map(b=>[b.dataset.ls,b.classList.contains('on')]));
      const demo=$('#wzDemo',el).checked,old=state,keep=!firstRun&&!demo;
      state=st;applyChecklists();
      // keep existing records exactly as sealed; only a fresh start gets a fresh chain
      if(demo)state=seed(st);else if(keep){Object.assign(state,{records:old.records,chainAnchor:old.chainAnchor,chainV:1,sealedFrom:old.sealedFrom})}else{state.records=[];state.chainV=1}
      state.user=state.settings.staff.includes(old.user)?old.user:null;
      firstRun=false;applyTheme();save();closeModal();render();toast(`${state.settings.site} is set up as ${TEMPLATES[type].name.toLowerCase()}`);
      if(wasFirst)thenTour();else if(!state.user)chooseUser();
    });
  },'wide');
}
A.grillAdd=()=>{state.settings.grillItems.push({name:'New grill item',target:75});save();render()};
A.grillDel=async d=>{const g=state.settings.grillItems[+d.i];if(g&&await askConfirm(`Stop tracking "${g.name}"?`,'Past probe readings are kept.','Remove',true)){state.settings.grillItems.splice(+d.i,1);save();render()}};
A.supAdd=()=>{state.suppliers.push({id:'s'+uid(),name:'New supplier',cutoff:'14:00',days:[1,3,5]});save();render()};
A.supDay=d=>{const s=state.suppliers.find(x=>x.id===d.id);if(!s)return;const n=+d.v,i=s.days.indexOf(n);if(i<0)s.days.push(n);else if(s.days.length>1)s.days.splice(i,1);save();render()};
A.supDel=async d=>{const s=state.suppliers.find(x=>x.id===d.id),n=state.stock.filter(k=>k.sup===d.id).length;
  if(s&&await askConfirm(`Remove ${s.name}?`,n?`Its ${n} stock item(s) will be removed from ordering too.`:'It has no stock items.','Remove',true)){state.suppliers=state.suppliers.filter(x=>x.id!==d.id);state.stock=state.stock.filter(k=>k.sup!==d.id);save();render()}};
// add a new stock item, or edit one (d.id) — name, product code, pack, par, category
A.stockAdd=d=>{
  const it=d&&d.id?state.stock.find(x=>x.id===d.id):null,cat=it?it.cat:(ui.orderCat&&ui.orderCat!=='all'?ui.orderCat:CATS[0]);
  modal(`${mh(it?'Edit item':'Add stock item',it?'Changes apply to future orders.':'It will appear on the order sheet under its category.')}
    <label class="fld"><span>Item</span><input class="inp" id="nsName" placeholder="e.g. Halloumi" value="${esc(it?it.name:'')}"></label>
    <div class="row"><label class="fld"><span>Product code</span><input class="inp" id="nsCode" placeholder="From the supplier's catalogue" value="${esc(it?it.code||'':'')}" autocomplete="off"></label><label class="fld"><span>Pack size</span><input class="inp" id="nsUnit" placeholder="e.g. 1kg block" value="${esc(it?it.unit:'')}"></label></div>
    <div class="row"><label class="fld"><span>Par level</span><input class="inp" id="nsPar" type="number" min="0" value="${it?it.par:4}"></label><label class="fld"><span>Category</span><select class="inp" id="nsCat">${[...new Set([...CATS,cat])].map(c=>`<option${c===cat?' selected':''}>${esc(c)}</option>`).join('')}</select></label></div>
    <div class="mf">${it?'<button class="btn" data-k="del" style="color:var(--fail)">Remove</button>':''}<button class="btn" data-k="cancel">Cancel</button><button class="btn primary" data-k="ok">${it?'Save':'Add item'}</button></div>`,el=>{
    el.addEventListener('click',async e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;
      if(k==='cancel')return closeModal();
      if(k==='del'){closeModal();if(await askConfirm(`Remove ${it.name}?`,'It will no longer appear on the order sheet. Past orders are kept.','Remove',true)){state.stock=state.stock.filter(x=>x!==it);save();render();toast(`${it.name} removed`)}return}
      const name=$('#nsName',el).value.trim();if(!name){$('#nsName',el).focus();return}
      const code=$('#nsCode',el).value.trim(),dup=code&&state.stock.find(x=>x!==it&&(x.code||'').toLowerCase()===code.toLowerCase());
      if(dup){toast(`Code ${code} is already used by ${dup.name}`,'warn');$('#nsCode',el).focus();return}
      const v={name,code,cat:$('#nsCat',el).value,unit:$('#nsUnit',el).value.trim()||'each',par:Math.max(0,+$('#nsPar',el).value||0)};
      if(it)Object.assign(it,v);else state.stock.push({id:'k'+uid(),sup:state.suppliers[0].id,onHand:0,...v});
      save();closeModal();render();toast(it?`${name} updated`:`${name} added`)});
  });
};

