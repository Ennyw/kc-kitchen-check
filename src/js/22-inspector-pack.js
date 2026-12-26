// a self-contained report for an EHO visit or an audit: opens to print on the tablet, or downloads as a file
function packHtml(days){const off=l=>state.settings.lists?.[l]===false;
  const S=state.settings,to=Date.now(),from=sod()-(days-1)*DAY,recs=since(from).filter(r=>r.ts<=to),L=recs.filter(r=>!r.void),e=esc,c=verifyChain();
  const dts=[];for(let d=from;d<=sod();d+=DAY)dts.push(d);
  const issues=L.filter(r=>r.result==='fail'||r.result==='warn'),withAct=issues.filter(r=>noteOf(r)).length;
  const units=S.units.map(u=>{const rs=L.filter(r=>r.kind==='temp'&&r.unitId===u.id),ts=rs.map(r=>r.temp);return{u,n:rs.length,min:ts.length?Math.min(...ts):null,max:ts.length?Math.max(...ts):null,out:rs.filter(r=>r.result!=='pass').length}});
  const D=dts.map(d=>{const rs=L.filter(r=>r.ts>=d&&r.ts<d+DAY),cl=l=>rs.filter(r=>r.kind==='checklist'&&r.list===l).at(-1),sl=s=>new Set(rs.filter(r=>r.kind==='temp'&&r.slot===s).map(r=>r.unitId)).size;
    return{d,open:cl('opening'),clean:cl('cleaning'),close:cl('closing'),am:sl('AM'),pm:sl('PM'),probes:rs.filter(r=>r.kind==='probe').length,issues:rs.filter(r=>r.result==='fail'||r.result==='warn').length}});
  const gi=L.filter(r=>r.kind==='goodsin'),cal=L.filter(r=>r.kind==='calibration'),voids=recs.filter(r=>r.void),who=[...new Set(L.map(r=>r.user))];
  const yes=r=>r?`${fmtTime(r.ts)} · ${e(first(r.user))}`:'<span class="no">Not signed</span>';
  const when=r=>`${fmtDate(r.ts)} ${fmtTime(r.ts)}`;
  const tbl=(head,rows,empty)=>rows.length?`<table><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`:`<p>${empty}</p>`;
  return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>Inspector pack · ${e(S.site)}</title><style>
body{font:13px/1.45 system-ui,"Segoe UI",Roboto,sans-serif;color:#111;margin:32px auto;max-width:1000px;padding:0 24px}
h1{font-size:22px;margin:0;letter-spacing:-.01em}h2{font-size:12px;text-transform:uppercase;letter-spacing:.1em;margin:30px 0 8px;border-bottom:2px solid #111;padding-bottom:5px}
.meta{color:#555;margin:4px 0 0}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:6px;border-bottom:1px solid #ddd;vertical-align:top}
th{font-size:10.5px;text-transform:uppercase;letter-spacing:.07em;color:#555;font-weight:600}td{font-variant-numeric:tabular-nums}
.nums{display:grid;grid-template-columns:repeat(4,1fr);gap:0;margin-top:18px;border:1px solid #111}.nums div{padding:12px;border-left:1px solid #111}.nums div:first-child{border-left:0}.nums b{display:block;font-size:24px;letter-spacing:-.02em}
.no{color:#b00020;font-weight:600}.seal{border:1px solid #111;border-top:0;padding:10px 12px}.seal code{font-size:11px;word-break:break-all}
@media print{body{margin:0;padding:0}h2{break-after:avoid}tr{break-inside:avoid}}</style></head><body>
<h1>${e(S.site)} · food safety records</h1>
<p class="meta">${longDate(from)} to ${longDate(to)} · ${days} days · produced ${fmtTime(to)} ${fmtDate(to)} by ${e(state.user||'—')} with KC – Kitchen Check · temperature limits: ${e(LIM().name)} (${e(LIM().by)})</p>
<div class="nums"><div><b>${L.length.toLocaleString()}</b>records</div><div><b>${issues.length}</b>readings out of range</div><div><b>${issues.length?Math.round(withAct/issues.length*100):100}%</b>of those with a corrective action</div><div><b>${D.filter(x=>(off("opening")||x.open)&&(off("closing")||x.close)).length}/${D.length}</b>days opened and closed with a sign-off</div></div>
<div class="seal"><b>${c.ok?'Record seal intact.':`Record seal: ${c.bad.length} record(s) changed after saving.`}</b> Each record is fingerprinted (SHA-256) together with the one before it, so editing or deleting a record after it was saved shows up. Latest fingerprint: <code>${c.head||'—'}</code>${(()=>{const sl=signLine();return sl?`<br>${sl.bad?'<b class="no">':''}${e(sl.text)}${sl.bad?'</b>':''}`:''})()}</div>
<h2>Daily diary</h2>${tbl(['Day','Opening','AM temps','Cleaning','PM temps','Closing','Probes','Issues'],D.map(x=>`<tr><td>${fmtDate(x.d)}</td><td>${off("opening")?"Not used":yes(x.open)}</td><td>${x.am}/${S.units.length}</td><td>${off("cleaning")?"Not used":yes(x.clean)}</td><td>${x.pm}/${S.units.length}</td><td>${off("closing")?"Not used":x.d===sod()&&!x.close?'Today':yes(x.close)}</td><td>${x.probes}</td><td>${x.issues||''}</td></tr>`),'')}
<h2>Out-of-range readings and what was done</h2>${tbl(['When','Type','Detail','Reading','Result','Corrective action','By'],issues.map(r=>{const [k,dd,v]=describe(r);return `<tr><td>${when(r)}</td><td>${e(k)}</td><td>${e(dd)}</td><td>${e(v)}</td><td>${e(RES[r.result]||r.result)}</td><td>${noteOf(r)?e(noteOf(r)):'<span class="no">None recorded</span>'}</td><td>${e(first(r.user))}</td></tr>`}),'None in this period.')}
<h2>Fridges and freezers</h2>${tbl(['Unit','Type','Readings','Lowest','Highest','Out of range'],units.map(x=>`<tr><td>${e(x.u.name)}</td><td>${e(UTYPE[x.u.type]||x.u.type)}</td><td>${x.n}</td><td>${x.min==null?'—':fmtT(x.min)}</td><td>${x.max==null?'—':fmtT(x.max)}</td><td>${x.out||''}</td></tr>`),'No units set up.')}
<h2>Deliveries</h2>${tbl(['When','Supplier','Chilled','Frozen','Outcome','Notes','Checked by'],gi.map(r=>`<tr><td>${when(r)}</td><td>${e(r.supplier||'')}</td><td>${r.chilled!=null?fmtT(r.chilled):'—'}</td><td>${r.frozen!=null?fmtT(r.frozen):'—'}</td><td>${e(OUT[r.outcome]||r.outcome||'')}</td><td>${e(noteOf(r))}</td><td>${e(first(r.user))}</td></tr>`),'No deliveries checked in this period.')}
<h2>Probe calibration</h2>${tbl(['When','Probe','Iced water','Boiling water','Result','By'],cal.map(r=>`<tr><td>${when(r)}</td><td>${e(r.probe||'')}</td><td>${r.ice!=null?fmtT(r.ice):'—'}</td><td>${r.boil!=null?fmtT(r.boil):'—'}</td><td>${e(RES[r.result]||'')}</td><td>${e(first(r.user))}</td></tr>`),'No calibration recorded in this period.')}
<h2>Voided records</h2>${tbl(['Recorded','Detail','Voided by','Reason'],voids.map(r=>`<tr><td>${when(r)}</td><td>${e(describe(r)[1])} ${e(describe(r)[2])}</td><td>${e(r.void.by)} · ${fmtDate(r.void.ts)} ${fmtTime(r.void.ts)}</td><td>${e(r.void.reason)}</td></tr>`),'No records were voided.')}
<!--PHOTOS--><h2>Staff who signed records</h2><p>${who.map(e).join(', ')||'—'}</p>
</body></html>`;
}
// the pack with its photos: each one shown beside the record it belongs to, and checked against its seal
async function packWithPhotos(days){const html=packHtml(days),from=sod()-(days-1)*DAY;
  const P=since(from).filter(r=>r.kind==='photo'&&!r.void);if(!P.length)return html.replace('<!--PHOTOS-->','');
  const imgs=await phGetMany(P.map(p=>p.id));
  const fig=p=>{const u=imgs[p.id],o=state.records.find(x=>x.id===p.of),d=o?describe(o):['','A record no longer on this tablet',''];
    return `<figure style="display:inline-block;width:240px;margin:0 12px 12px 0;vertical-align:top">${u?`<img src="${u}" alt="" style="width:240px;height:auto;border:1px solid #ccc">`:'<div style="height:120px;border:1px dashed #999;display:grid;place-items:center">Not on this tablet</div>'}
      <figcaption style="font-size:11px;color:#444">${fmtDate(p.ts)} ${fmtTime(p.ts)} · ${esc(first(p.user))}<br>${esc(d[1])} ${esc(d[2])}<br>${!u?'':sha256(u)===p.ph?'Matches its seal':'<b class="no">Does not match its seal</b>'}</figcaption></figure>`};
  return html.replace('<!--PHOTOS-->',`<h2>Photos</h2><div>${P.map(fig).join('')}</div>`)}
A.inspectorPack=()=>{
  modal(`${mh('Inspector pack','A summary for an EHO visit or an audit: the daily diary, every out-of-range reading and what was done, fridge ranges, deliveries, calibration and voided records.')}
    <div class="opts">${[[7,'Last 7 days'],[30,'Last 30 days'],[90,'Last 90 days']].map(([d,l])=>`<button class="opt" data-days="${d}"><span class="box"></span>${l}</button>`).join('')}</div>
    <p class="muted" style="font-size:13.5px;margin:0">${EMBED?'It downloads as a web page you can open and print, or email.':'It opens ready to print. You can also save it as a PDF from the print window.'}</p>`,el=>{
    el.addEventListener('click',async e=>{const b=e.target.closest('[data-days]');if(b){closeModal();
        // open the window while the tap still counts (pop-up blockers), then fill it once the photos are read
        const w=!EMBED?window.open('','_blank'):null,html=await packWithPhotos(+b.dataset.days);
        if(w){w.document.write(html);w.document.close();setTimeout(()=>{try{w.print()}catch(_){}},400);return}
        download(`inspector-pack-${dayKey(Date.now())}.html`,html,'text/html').then(ok=>{if(ok!==false)toast('Inspector pack saved')});return}
      if(e.target.closest('[data-k=cancel]'))closeModal()});
  });
};
A.unitAdd=()=>{state.settings.units.push({id:'u'+uid(),name:'New fridge',type:'fridge'});save();render()};
function askConfirm(title,sub,ok='Confirm',danger=false){
  return new Promise(res=>{
    modal(`${mh(title,sub)}<div class="mf"><button class="btn" data-k="cancel">Cancel</button><button class="btn ${danger?'danger':'primary'}" data-k="ok">${esc(ok)}</button></div>`,el=>{
      el.addEventListener('click',e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;closeModal();res(k==='ok')});
      keyHandler=e=>{if(e.key==='Escape'){closeModal();res(false)}};
    });
  });
}
A.unitDel=async d=>{const u=state.settings.units.find(x=>x.id===d.id);if(u&&await askConfirm(`Remove "${u.name}"?`,'Past readings for this unit are kept in the records.','Remove',true)){state.settings.units=state.settings.units.filter(x=>x.id!==d.id);save();render()}};
A.resetDemo=async()=>{if(await askConfirm('Reset demo data?','Replaces everything on this device with a fresh 7 days of sample records.','Reset')){const u=state.user,st=defaults();Object.assign(st,{settings:state.settings,suppliers:state.suppliers,stock:state.stock});state=seed(st);state.user=u;save();render();toast('Demo data reset')}};
A.wipe=async()=>{if(await askConfirm('Start empty?','Deletes ALL records on this device. Your settings are kept. This cannot be undone.','Delete all records',true)){const d=defaults();d.user=state.user;d.settings=state.settings;d.suppliers=state.suppliers;d.stock=state.stock;d.chainV=1;state=d;save();render();toast('All records cleared')}};
A.accent=d=>{state.settings.accent=d.v;applyTheme();save();render()};
A.clReset=()=>{delete state.settings.checklists;applyChecklists();save();render();toast('Checklists back to the built-in lists')};
A.serviceAdd=()=>{state.settings.services.push({name:'New service',from:'12:00',to:'14:00'});save();render()};
A.serviceDel=async d=>{const sv=state.settings.services[+d.i];if(sv&&await askConfirm(`Remove the ${sv.name} service?`,'Past probe records are kept.','Remove',true)){state.settings.services.splice(+d.i,1);save();render()}};
A.applyTemplate=async()=>{
  const k=$('#tplSel')?.value,T=TEMPLATES[k];if(!T)return;
  if(!await askConfirm(`Load the ${T.name} set-up?`,'Fridges, probe items, services, wastage items, checklists and the stock list are replaced with a starting point for this kind of kitchen. Your records, staff and suppliers stay as they are.','Load set-up'))return;
  applyTemplate(k);applyChecklists();applyTheme();save();render();toast(`${T.name} set-up loaded. Adjust anything below.`);
};
A.setup=()=>setupWizard();
A.replan=async()=>{const s=state.settings.schedule,p=planDay(s.openAt||'07:00',s.closeAt||'23:00');
  if(!await askConfirm(`Plan the day from ${p.openAt}?`,`Fridge temps and opening checks by ${p.amBy}, deliveries by ${p.deliveryBy}, cleaning by ${p.cleanBy}, PM temps by ${p.pmBy}, closing checks by ${p.closeBy}.`,'Use these times'))return;
  state.settings.schedule={...s,...p};save();render();toast('Check times updated')};
A.exportSetup=async()=>{const n=(state.settings.site||'kitchen').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  if(await download(`${n||'kitchen'}-setup.json`,setupFile(),'application/json')!==false)toast('Set-up file saved. Open it on another tablet from Import a set-up file.')};
A.importSetup=async()=>{const j=await readSetup();if(!j)return;
  if(!await askConfirm(`Load the set-up from ${j.from||'this file'}?`,'Fridges, probe items, services, checklists, check times, suppliers, stock, dishes and training courses are replaced. Your records, staff and site name stay as they are.'+(j.settings.backup?.url?` Records will be backed up to ${new URL(j.settings.backup.url).host}.`:''),'Load set-up'))return;
  applySetup(j);migrate(state);applyChecklists();applyTheme();save();render();toast('Set-up loaded')};
