/* ================= Bluetooth probe =================
   Works with thermometers that use the standard Bluetooth services: Health Thermometer
   (0x1809, reading 0x2A1C as an IEEE-11073 float) or Environmental Sensing (0x181A,
   temperature 0x2A6E in 0.01 °C). Chrome and Edge on Android, Windows, Mac and ChromeOS.
   Not Safari or iPad. Many branded probes use their own private protocol instead. */
const BT={ok:!!navigator.bluetooth,dev:null,ch:null,name:'',last:null,lastAt:0,subs:new Set(),src:null,
  live:()=>!!BT.ch&&!!BT.dev?.gatt?.connected,
  tell(t){BT.subs.forEach(f=>{try{f(t)}catch(e){}})},
  async connect(){
    const dev=await navigator.bluetooth.requestDevice({filters:[{services:[0x1809]},{services:[0x181a]}],optionalServices:[0x1809,0x181a]});
    if(BT.dev&&BT.dev!==dev)BT.disconnect();
    BT.dev=dev;BT.name=dev.name||'Bluetooth probe';dev.addEventListener('gattserverdisconnected',BT.lost);
    await BT.attach();
  },
  async attach(){
    const g=await BT.dev.gatt.connect();let ch,parse;
    try{ch=await (await g.getPrimaryService(0x1809)).getCharacteristic(0x2a1c);parse=BT.hts}
    catch(e){ch=await (await g.getPrimaryService(0x181a)).getCharacteristic(0x2a6e);parse=dv=>{const x=dv.getInt16(0,true);return x===-32768?null:x/100}}
    ch.addEventListener('characteristicvaluechanged',e=>{const t=parse(e.target.value);if(t==null||!isFinite(t)||t<-60||t>400)return;
      BT.last=Math.round(t*10)/10;BT.lastAt=Date.now();BT.tell(BT.last)});
    await ch.startNotifications();BT.ch=ch;BT.tell(null);
  },
  // Health Thermometer measurement: flags byte (bit 0 = Fahrenheit), then a 32-bit IEEE-11073 FLOAT
  hts(dv){const f=dv.getUint8(0);let m=dv.getUint8(1)|dv.getUint8(2)<<8|dv.getUint8(3)<<16;const ex=dv.getInt8(4);
    if(m>=0x7ffffe&&m<=0x800002)return null; // NaN, NRes, +/- infinity
    if(m&0x800000)m-=0x1000000;const t=m*Math.pow(10,ex);return f&1?(t-32)*5/9:t},
  lost(){BT.ch=null;BT.tell(null);const d=BT.dev;if(d)setTimeout(()=>{if(BT.dev===d&&!BT.live())BT.attach().catch(()=>{})},1500)},
  disconnect(){const d=BT.dev;BT.dev=null;BT.ch=null;if(d){d.removeEventListener('gattserverdisconnected',BT.lost);try{d.gatt.disconnect()}catch(e){}}BT.tell(null)}
};

function askTemp({title,sub,kind,target,progress,skip,prev,hint}){
  const judgeIt=x=>target!=null?judgeCook(x,target):judge(kind,x);
  return new Promise(res=>{
    let v=(kind==='freezer'||kind==='frozen-in')?'-':'',fromBt=false,sub=null;
    const done=x=>{if(sub)BT.subs.delete(sub);BT.src=(typeof x==='number'&&fromBt)?BT.name:null;closeModal();res(x)};
    modal(`${progress?`<div class="kp-prog"><span>${esc(progress.label)}</span><span>${progress.i} of ${progress.n}</span></div><div class="bar" style="margin-bottom:12px"><i style="width:${(progress.i-1)/progress.n*100}%"></i></div>`:''}
      ${prev?`<div class="kp-prev"><span>✓ ${esc(prev)}</span><button data-k="undo">Undo</button></div>`:''}
      <div class="mh"><div><h3>${esc(title)}</h3><p class="muted">${esc(sub||RULE[kind]||'')}</p></div><div style="display:flex;gap:6px">${skip?'<button class="btn sm" data-k="skip">Skip</button>':''}<button class="x" data-k="cancel" aria-label="Close">×</button></div></div>
      <div class="kp-display"><span id="kpv">–</span><small>°C</small><i style="flex-basis:100%;height:0"></i><span id="kpj" class="chip lg"></span></div>
      <div class="kp">${['1','2','3','4','5','6','7','8','9','±','0','.'].map(k=>`<button data-k="${k}">${k==='±'?'+/−':k}</button>`).join('')}
      <button data-k="del" aria-label="Delete">⌫</button><button data-k="ok" class="primary span2">Save</button></div>
      ${BT.ok?'<div class="kp-bt"><i class="dot"></i><span id="kpbt"></span><button class="btn sm" data-k="bt"></button></div>':''}
      <div class="kp-foot"><span>${esc(hint||'')}</span><span>Signing as <b>${esc(first(state.user)||'—')}</b></span></div>`,el=>{
      const vEl=$('#kpv',el),jEl=$('#kpj',el),ok=$('[data-k=ok]',el),disp=$('.kp-display',el);
      if(BT.ok){const bEl=$('#kpbt',el),bBtn=$('[data-k=bt]',el),box=$('.kp-bt',el),seen=[];
        const show=()=>{const on=BT.live();box.classList.toggle('on',on);bBtn.textContent=on?'Disconnect':'Connect Bluetooth probe';
          bEl.textContent=on?(seen.length?`${BT.name}: ${seen.length>=3&&Math.max(...seen.slice(-3))-Math.min(...seen.slice(-3))<=.3?'steady':'settling…'}`:`${BT.name}: put the probe in the food`):(BT.dev?'Reconnecting…':'')};
        sub=t=>{if(!el.isConnected){BT.subs.delete(sub);return}
          if(t!=null){seen.push(t);if(seen.length>6)seen.shift();v=t.toFixed(1);fromBt=true;upd()}show()};
        BT.subs.add(sub);setTimeout(show)}
      const valid=()=>/^-?\d{1,3}(\.\d)?$/.test(v);
      const upd=()=>{vEl.textContent=v||'–';ok.disabled=!valid();
        if(valid()){const r=judgeIt(parseFloat(v));jEl.className='chip lg '+r;jEl.textContent=RES[r];disp.className='kp-display '+r}
        else{jEl.className='chip lg';jEl.textContent='Enter the probe reading';disp.className='kp-display'}};
      const press=k=>{
        if(k==='cancel')return done(null);
        if(k==='skip')return done('skip');
        if(k==='undo')return done('undo');
        if(k==='ok'){if(valid())done(Math.round(parseFloat(v)*10)/10);return}
        if(k==='bt'){if(BT.live()||BT.dev)BT.disconnect();else BT.connect().catch(e=>{if(e.name!=='NotFoundError')toast('Could not connect the probe: '+e.message,'fail')});return}
        if(fromBt&&/^[\d.]$/.test(k))v=v.startsWith('-')?'-':''; // typing over a probe reading starts a new number
        fromBt=false;
        if(k==='del')v=v.slice(0,-1);
        else if(k==='±')v=v.startsWith('-')?v.slice(1):'-'+v;
        else if(k==='.'){if(!v.includes('.'))v+=(v===''||v==='-')?'0.':'.'}
        else{if(/\.\d$/.test(v)||v.replace(/[-.]/g,'').length>=3)return;v+=k}
        upd();
      };
      el.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)press(b.dataset.k)});
      keyHandler=e=>{const k=e.key;if(/^\d$/.test(k))press(k);else if(k==='.'||k===',')press('.');else if(k==='-')press('±');else if(k==='Backspace')press('del');else if(k==='Enter')press('ok');else if(k==='Escape')press('cancel')};
      upd();
    });
  });
}
function askChoice({title,sub,options,multi=true,confirm='Save corrective action',noteLabel='Notes (optional)',cancel='Skip'}){
  return new Promise(res=>{
    const sel=new Set();
    modal(`${mh(title,sub)}<div class="opts">${options.map((o,i)=>`<button class="opt" data-i="${i}"><span class="box"></span>${esc(o)}</button>`).join('')}</div>
      <label class="fld"><span>${esc(noteLabel)}</span><textarea class="inp" id="chnote" rows="2"></textarea></label>
      <div class="mf"><button class="btn" data-k="cancel">${esc(cancel)}</button><button class="btn primary" data-k="ok" disabled>${esc(confirm)}</button></div>`,el=>{
      const ok=$('[data-k=ok]',el);
      el.addEventListener('click',e=>{
        const o=e.target.closest('.opt');
        if(o){const i=+o.dataset.i;if(!multi&&!sel.has(i)){sel.clear();$$('.opt',el).forEach(x=>x.classList.remove('on'))}
          sel.has(i)?sel.delete(i):sel.add(i);o.classList.toggle('on',sel.has(i));ok.disabled=!sel.size;return}
        const b=e.target.closest('[data-k]');if(!b)return;
        if(b.dataset.k==='cancel'){closeModal();res(null)}
        else{const note=$('#chnote',el).value.trim();closeModal();res({choices:[...sel].map(i=>options[i]),note})}
      });
      keyHandler=e=>{if(e.key==='Escape'){closeModal();res(null)}};
    });
  });
}
function askQty({title,sub,value,min=0,max=99,confirm='Confirm',extra=''}){
  return new Promise(res=>{
    let n=value;
    modal(`${mh(title,sub)}<div class="stepper" style="justify-content:center;margin:10px 0 16px"><button data-k="minus">−</button><output id="qn">${n}</output><button data-k="plus">+</button></div>${extra}
      <div class="mf"><button class="btn" data-k="cancel">Cancel</button><button class="btn primary" data-k="ok">${esc(confirm)}</button></div>`,el=>{
      el.addEventListener('click',e=>{
        const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;
        if(k==='minus'||k==='plus'){n=Math.min(max,Math.max(min,n+(k==='plus'?1:-1)));$('#qn',el).textContent=n;return}
        if(k==='cancel'){closeModal();res(null);return}
        const extraVals={};$$('[data-extra]',el).forEach(x=>{extraVals[x.dataset.extra]=x.classList.contains('seg')?($('.on',x)?.dataset.v||''):x.value});
        closeModal();res({n,...extraVals});
      });
      $$('.seg',el).forEach(s=>s.addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(!b)return;e.stopPropagation();$$('button',s).forEach(x=>x.classList.toggle('on',x===b))}));
      keyHandler=e=>{if(e.key==='Escape'){closeModal();res(null)}};
    });
  });
}
// shared tablet: anyone can switch in one tap; after a quiet spell the next tap asks who is there
function chooseUser(idle=false,then=null){
  const st=state.settings.staff,cur=state.user;
  modal(`<div class="mh"><div><h3>${idle?'Who’s using the tablet?':'Who’s on shift?'}</h3><p class="muted">${idle?'It’s been quiet for a while. Checks are signed in your name.':'Every check is signed with your name and the time.'}</p></div>${cur?'<button class="x" data-k="cancel" aria-label="Close">×</button>':''}</div>
    ${idle&&cur?`<button class="still" data-k="cancel"><span class="avatar">${esc(initials(cur))}</span><span><b>Still ${esc(first(cur))}</b><small>Carry on</small></span></button>`:''}
    <div class="staff">${st.filter(s=>!(idle&&s===cur)).map(s=>`<button data-u="${esc(s)}" class="${s===cur?'cur':''}"><span class="avatar">${esc(initials(s))}</span>${esc(s)}</button>`).join('')}</div>
    <p class="muted" style="font-size:13px;margin:14px 0 0">Add or remove staff in Settings.</p>`,el=>{
    el.addEventListener('click',e=>{
      const b=e.target.closest('[data-u]');
      if(b){const u=b.dataset.u;(async()=>{if(!await verifySignIn(u)){chooseUser(idle,then);return}
        state.user=u;save();closeModal();render();toast(`Signed in as ${first(state.user)}`);if(then)setTimeout(then,300)})();return}
      // with PINs on, carrying on after a quiet spell needs the PIN too: the tablet may have changed hands
      if(e.target.closest('[data-k=cancel]')){if(idle&&cur&&pinsOn()){(async()=>{if(await verifySignIn(cur)){closeModal();render()}else chooseUser(idle,then)})();return}closeModal()}
    });
  });
}
function printEl(el){if(EMBED){toast("Printing works when the app runs on the kitchen tablet or PC","warn");return}el.classList.add('printable');setTimeout(()=>{window.print();el.classList.remove('printable')},50)}
async function download(name,text,type='text/csv'){
  if(EMBED){
    const dl=await window.claude.use('downloads').catch(()=>null);
    if(!dl){toast('Downloads are not available in this view','warn');return false}
    try{await dl.save({filename:name,data:text});return true}catch(e){if(e&&e.code!=='declined')toast('Could not save the file here','warn');return false}
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}

