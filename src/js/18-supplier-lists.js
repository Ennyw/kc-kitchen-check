/* ================= supplier lists: product codes and delivery notes =================
   read a table pasted from a spreadsheet or a supplier's website, or a CSV file saved from one */
function parseTable(text){text=String(text||'').replace(/^\uFEFF/,'');const first=text.split(/\r?\n/).find(l=>l.trim())||'';
  const d=first.includes('\t')?'\t':first.split(';').length>first.split(',').length?';':',',rows=[];let row=[],f='',q=false;
  const end=()=>{row.push(f);if(row.some(x=>x.trim()))rows.push(row.map(x=>x.trim()));row=[];f=''};
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"'&&!f.trim())q=true;else if(c===d){row.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;end()}else f+=c}
  end();return rows.slice(0,5000)}
const COLS={code:/^(product|item|stock|prod|article|catalogue|cat|supplier)?[\s._-]*(code|no\.?|number|num|ref|sku|id)$|^(code|sku|plu)$/i,name:/desc|name|^product$|^item$|^product details$/i,
  got:/deliver|despatch|dispatch|shipped|supplied|sent/i,qty:/qty|quant|ordered|^units$/i,price:/price|cost|£|value|amount|net/i,unit:/pack|size|uom|unit|case|weight/i,cat:/categ|dept|department|group|section|range/i};
function guessCols(head,want){const used=new Set(),m={};
  for(const k of want){const i=head.findIndex((h,j)=>!used.has(j)&&COLS[k].test(h.trim()));if(i>=0){m[k]=i;used.add(i)}}return m}
const numOf=v=>{const x=parseFloat(String(v??'').replace(/[£,\s]/g,''));return isFinite(x)?x:null};
const normName=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
// asks for a table, lets the user check which column is which, and returns the rows as {code,name,…}
function askTable({title,sub,fields,hint,ok='Use these'}){
  return new Promise(res=>{let rows=[],head=null,map={};const want=fields.map(f=>f[0]);
    const done=x=>{closeModal();res(x)};
    modal(`${mh(title,sub)}
      <div class="tb-in"><textarea class="inp" id="tbPaste" rows="4" placeholder="${esc(hint||'Paste the list here: copy it from the spreadsheet or the supplier’s website, columns and all')}"></textarea>
        <div class="row" style="align-items:center;margin-top:8px"><span class="muted" style="font-size:13px;flex:1">Or a CSV file saved from Excel or the supplier’s website.</span><button class="btn sm" data-k="file" style="flex:0 0 auto">Choose a file</button></div></div>
      <div id="tbMap"></div>
      <div class="mf"><button class="btn" data-k="cancel">Cancel</button><button class="btn primary" data-k="ok" disabled>${esc(ok)}</button></div>`,el=>{
      const take=t=>{const all=parseTable(t);if(!all.length){rows=[];draw();return}
        const g=guessCols(all[0],want),isHead=('code' in g)||('name' in g);head=isHead?all[0]:all[0].map((_,i)=>'Column '+(i+1));rows=isHead?all.slice(1):all;
        map=isHead?g:{code:0,name:1};if(!isHead&&fields.some(f=>f[0]==='qty'||f[0]==='got'))map[fields.find(f=>f[0]==='got'||f[0]==='qty')[0]]=2;draw()};
      const out=()=>rows.map(r=>Object.fromEntries(want.filter(k=>map[k]!=null).map(k=>[k,(r[map[k]]||'').trim()]))).filter(r=>(r.code||r.name));
      const draw=()=>{const m=$('#tbMap',el),okB=$('[data-k=ok]',el),o=out(),need=fields.filter(f=>f[2]).every(f=>map[f[0]]!=null);
        okB.disabled=!(o.length&&need);okB.textContent=o.length?`${ok} (${o.length})`:ok;
        if(!rows.length){m.innerHTML='';return}
        m.innerHTML=`<div class="tb-map">${fields.map(([k,label,req])=>`<label class="fld"><span>${esc(label)}${req?'':' (optional)'}</span><select class="inp" data-col="${k}"><option value="">—</option>${head.map((h,i)=>`<option value="${i}" ${map[k]===i?'selected':''}>${esc(h||'Column '+(i+1))}</option>`).join('')}</select></label>`).join('')}</div>
          <div class="tblwrap"><table class="tbl tb-prev"><thead><tr>${fields.filter(f=>map[f[0]]!=null).map(f=>`<th>${esc(f[1])}</th>`).join('')}</tr></thead><tbody>${o.slice(0,5).map(r=>`<tr>${fields.filter(f=>map[f[0]]!=null).map(f=>`<td>${esc(r[f[0]]||'')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
          <p class="muted" style="font-size:12.5px;margin:6px 0 0">${o.length} line${o.length===1?'':'s'}${o.length>5?', first 5 shown':''}. If a column is wrong, pick the right one above.</p>`};
      el.addEventListener('input',e=>{if(e.target.id==='tbPaste')take(e.target.value)});
      el.addEventListener('change',e=>{const c=e.target.dataset.col;if(c){if(e.target.value==='')delete map[c];else map[c]=+e.target.value;draw()}});
      el.addEventListener('click',e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;
        if(k==='cancel')return done(null);
        if(k==='ok')return done(out());
        if(k==='file'){const i=document.createElement('input');i.type='file';i.accept='.csv,.tsv,.txt,text/csv,text/plain';
          i.onchange=async()=>{const f=i.files[0];if(!f)return;if(f.size>5e6){toast('That file is too big for a product list','warn');return}
            if(/\.xlsx?$/i.test(f.name)){toast('Save it from Excel as CSV first (File › Save As › CSV)','warn');return}
            const t=await f.text();$('#tbPaste',el).value=t.length>20000?t.slice(0,20000)+'\n…':t;take(t)};i.click()}});
    },'wide')})}
A.loadCodes=async()=>{const s=state.suppliers[0];if(!s)return;
  const rows=await askTable({title:`Load ${poss(s.name)} product list`,sub:'Product codes, and prices if the list has them',ok:'Check the list',
    fields:[['code','Product code',true],['name','Description',true],['unit','Pack size'],['price','Price per pack'],['cat','Category']]});
  if(!rows||!rows.length)return;
  const items=state.stock.filter(k=>k.sup===s.id),byCode=new Map(items.filter(k=>k.code).map(k=>[normCode(k.code),k])),byName=new Map(items.map(k=>[normName(k.name),k]));
  const seen=new Set(),hits=[],fresh=[];
  for(const r of rows){const c=String(r.code||'').trim().slice(0,30),n=String(r.name||'').trim().slice(0,80);if(!c||!n||seen.has(normCode(c)))continue;seen.add(normCode(c));
    const k=byCode.get(normCode(c))||byName.get(normName(n));if(k&&!hits.some(h=>h.k===k))hits.push({k,c,r});else if(!k)fresh.push({c,n,r})}
  const left=items.filter(k=>!k.code&&!hits.some(h=>h.k===k));
  modal(`${mh(`${poss(s.name)} product list`,`${seen.size} products read`)}
    <div class="ld-sum"><div><b>${hits.length}</b><small>on your order sheet: codes${rows.some(r=>r.price)?' and prices':''} filled in</small></div><div><b>${fresh.length}</b><small>not on your order sheet yet</small></div></div>
    ${fresh.length?`<label class="toggle"><input type="checkbox" id="ldAdd" ${fresh.length<=150?'checked':''}><span>Add the ${fresh.length} others to the order sheet. Their par is 0, so they're only ordered when you add them.</span></label>`:''}
    ${left.length?`<p class="muted" style="font-size:13px">${left.length} of your items weren't found on the list, so they still have no code: ${left.slice(0,8).map(k=>esc(k.name)).join(', ')}${left.length>8?'…':''}. Tap an item on the Order page to type its code.</p>`:''}
    <div class="mf"><button class="btn" data-k="cancel">Cancel</button><button class="btn primary" data-k="ok">Save</button></div>`,el=>{
    el.addEventListener('click',e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;if(k==='cancel')return closeModal();
      for(const h of hits){h.k.code=h.c;const p=numOf(h.r.price);if(p!=null&&p>=0&&p<100000)h.k.price=p;if(h.r.unit&&(!h.k.unit||h.k.unit==='each'))h.k.unit=h.r.unit.slice(0,30)}
      let added=0;if($('#ldAdd',el)?.checked)for(const f of fresh){const p=numOf(f.r.price);
        state.stock.push({id:'k'+uid(),sup:s.id,name:f.n,code:f.c,cat:String(f.r.cat||'').trim().slice(0,40)||'Other',unit:String(f.r.unit||'each').slice(0,30),par:0,onHand:0,...(p!=null&&p>=0&&p<100000?{price:p}:{})});added++}
      s.codesAt=Date.now();save();closeModal();render();toast(`Codes saved for ${hits.length} item${hits.length===1?'':'s'}${added?`, ${added} added`:''}`)})})};
A.clSet=d=>{const a=ui.check[d.l]||(ui.check[d.l]={});const s=a[d.i]||(a[d.i]={});s.ok=d.v==='1';render()};
A.clAll=d=>{const a=ui.check[d.l]||(ui.check[d.l]={});CHECKLISTS[d.l].items.forEach((_,i)=>{const s=a[i]||(a[i]={});if(s.ok==null)s.ok=true});render()};
A.clTemp=async d=>{const it=CHECKLISTS[d.l].items[d.i];const t=await askTemp({title:it.t,kind:it.temp});if(t==null)return;const a=ui.check[d.l]||(ui.check[d.l]={});const s=a[d.i]||(a[d.i]={});s.val=t;s.ok=judge(it.temp,t)==='pass';render()};
A.clSign=d=>{
  const L=CHECKLISTS[d.l],a=ui.check[d.l]||{};
  if(L.items.some((it,i)=>a[i]?.ok===false&&!(a[i].note||'').trim()))return toast('Add a note to each ✗ item first','warn');
  const items=L.items.map((it,i)=>({t:it.t,ok:!!a[i]?.ok,note:(a[i]?.note||'').trim(),val:a[i]?.val}));
  const fails=items.filter(x=>!x.ok).length;
  addRec({kind:'checklist',list:d.l,items,fails,result:fails?'warn':'pass'});ui.check[d.l]={};
  toast(`${L.name} signed off${fails?` with ${fails} issue(s)`:''}`,fails?'warn':'');render();
};
A.labelAlg=d=>{const a=ui.label.allergens;const i=a.indexOf(d.v);i<0?a.push(d.v):a.splice(i,1);render()};
A.labelPrint=()=>{
  const L=ui.label,item=L.item.trim();if(!item)return toast('Enter the item name first','warn');
  const pr=LABEL_PRESETS[L.preset],useBy=sod()+pr.d*DAY+23*HOUR+59*MIN;
  addRec({kind:'label',item,type:pr.n,useBy,allergens:[...L.allergens],result:'info'});
  const el=$('#labelPrev');if(EMBED)toast(`Label logged: ${item}`);else printEl(el);setTimeout(()=>{ui.label={item:'',preset:L.preset,allergens:[]};render()},400);
};
A.recDay=d=>{ui.recDate=d.v;render()};
A.recKind=d=>{ui.recKind=d.v;render()};
