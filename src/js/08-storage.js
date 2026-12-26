/* ================= storage =================
   IndexedDB keeps the data: browsers allow hundreds of MB there, against about 5 MB for localStorage.
   Settings live in one small document; each record is its own row, so a save writes only what changed.
   Records only ever change in their unsealed fields (seal, corrective action, void), so those make the signature. */
const DB={db:null,sigs:new Map(),ns:new Map(),maxN:0,busy:null,again:false,est:null,estAt:0,warned:false};
const sigOf=r=>(r.h||'')+'|'+(r.actionTs||'')+'|'+(r.action||'')+'|'+(r.void?r.void.ts:'');
const idbReq=q=>new Promise((res,rej)=>{q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
function idbOpen(){return new Promise(res=>{try{const q=indexedDB.open(TEST?'kc-kitchen-test':'kc-kitchen',1);
  q.onupgradeneeded=()=>{const d=q.result;d.createObjectStore('kv');d.createObjectStore('records',{keyPath:'id'})};
  q.onsuccess=()=>{const d=q.result;d.onversionchange=()=>d.close();res(d)};q.onerror=q.onblocked=()=>res(null)}catch(e){res(null)}})}
async function idbLoad(){const t=DB.db.transaction(['kv','records']),meta=await idbReq(t.objectStore('kv').get('state'));if(!meta)return null;const head=await idbReq(t.objectStore('kv').get('head'));DB.metaStr=JSON.stringify({...meta,user:null});
  const rows=await idbReq(t.objectStore('records').getAll());rows.sort((a,b)=>a.n-b.n);
  DB.sigs.clear();DB.ns.clear();DB.maxN=0;meta.records=rows.map(w=>{DB.sigs.set(w.id,sigOf(w.r));DB.ns.set(w.id,w.n);if(w.n>DB.maxN)DB.maxN=w.n;return w.r});if(head&&head.n>DB.maxN)DB.maxN=head.n;return meta}
// write what changed since the last save; returns false if the browser refused
// Another window (a second tab, say) saved records this one hasn't loaded yet. Both windows sealed their new
// records onto the same last record, so writing ours as they are would fork the chain and make the Records page
// report a record as changed. Instead: take the other window's records as they were saved, then re-seal only
// this window's new records (never saved anywhere yet) on top of them. Runs inside the write transaction,
// which the browser gives to one window at a time.
async function mergeOther(rs,head){
  const rows=(await idbReq(rs.getAll())).filter(w=>!DB.ns.has(w.id)).sort((a,b)=>a.n-b.n);
  DB.maxN=Math.max(DB.maxN,head.n,...rows.map(w=>w.n));if(!rows.length)return;
  const known=r=>DB.ns.has(r.id),theirs=rows.map(w=>w.r),mine=state.records.filter(r=>!known(r)),kept=state.records.filter(known);
  rows.forEach(w=>{DB.sigs.set(w.id,sigOf(w.r));DB.ns.set(w.id,w.n)});
  let prev=state.chainAnchor||'';for(const r of kept)if(r.h)prev=r.h;for(const r of theirs)if(r.h)prev=r.h;
  for(const r of mine){r.h=sha256(prev+canon(r));prev=r.h}
  state.records=[...kept,...theirs,...mine];chainCache=null;recVer++;DB.merged=(DB.merged||0)+rows.length}
async function flush(){
  if(!DB.db)return false;if(DB.busy){DB.again=true;return DB.busy}
  DB.busy=(async()=>{let ok=true;
    try{const t=DB.db.transaction(['kv','records'],'readwrite'),kv=t.objectStore('kv'),rs=t.objectStore('records'),
        done=new Promise((res,rej)=>{t.oncomplete=res;t.onerror=t.onabort=()=>rej(t.error)});
      // 'head' is the highest row number any window has written: higher than ours means another window saved since we loaded
      const head=await idbReq(kv.get('head'));if(head&&head.n>DB.maxN){await mergeOther(rs,head);setTimeout(()=>{if(!modalOpen())render()},0)}
      const recs=state.records,{records:_records,...meta}=state,seen=new Set(),put=[];
      // n keeps the stored order the same as the list (the seals depend on it): a record out of step gets a new, later n
      let prevN=-Infinity;
      for(const r of recs){if(typeof r.id!=='string'||!r.id)continue; // a record without an id can't be stored; never let it block the rest
        seen.add(r.id);const s=sigOf(r);let n=DB.ns.get(r.id),moved=false;
        if(n==null||n<=prevN){n=++DB.maxN;DB.ns.set(r.id,n);moved=true}prevN=n;
        if(moved||DB.sigs.get(r.id)!==s)put.push([r,s,n])}
      const del=[];for(const id of DB.sigs.keys())if(!seen.has(id))del.push(id);
      // nothing new (who is signed in doesn't count: each window has its own): no write, and no message to other windows
      const ms=JSON.stringify({...meta,user:null});
      const changed=put.length||del.length||ms!==DB.metaStr;
      if(changed){kv.put(meta,'state');kv.put({n:DB.maxN},'head');put.forEach(([r,,n])=>rs.put({id:r.id,n,r}));del.forEach(id=>rs.delete(id))}
      await done;
      if(changed){put.forEach(([r,s])=>DB.sigs.set(r.id,s));del.forEach(id=>{DB.sigs.delete(id);DB.ns.delete(id)});DB.metaStr=ms;
        try{DB.bc?.postMessage('saved')}catch(e){}scheduleSign()}
      if(Date.now()-DB.estAt>30000){DB.estAt=Date.now();navigator.storage?.estimate?.().then(e=>DB.est=e).catch(()=>{})}
    }catch(e){ok=false;DB.lastErr=String(e&&e.message||e);logError('save',e);if(!DB.warned){DB.warned=true;toast('This tablet would not save the last change. Check the device has free space, then try again.','fail')}}
    DB.busy=null;if(DB.again){DB.again=false;return flush()}return ok})();
  return DB.busy}
async function load(){
  DB.db=await idbOpen();
  if(DB.db){
    // KC open in another window saved something: pick it up here, so neither window overwrites the other
    try{DB.bc=new BroadcastChannel(TEST?'kc-kitchen-test':'kc-kitchen');DB.bc.onmessage=()=>{DB.stale=true;pickUpOther()}}catch(e){}
    try{const s=await idbLoad();if(s&&s.v===3){state=s;migrate(s);applyChecklists();applyTheme();return}}catch(e){}
    // data from an older version of KC, kept in localStorage: move it across, then free the old copy
    try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v===3){state=s;migrate(s);applyChecklists();applyTheme();if(await flush())localStorage.removeItem(KEY);return}}catch(e){}
    firstRun=true;
  }else{
    try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v===3){state=s;migrate(s);applyChecklists();applyTheme();return}}catch(e){}
    try{localStorage.setItem(KEY+'-t','1');localStorage.removeItem(KEY+'-t');firstRun=true}catch(e){}
  }
  state=defaults();applyChecklists();state=seed(state);applyTheme();save();
}
// reload what another window saved, once nobody is mid-entry here (the clock tick retries every second)
async function pickUpOther(){
  if(!DB.stale||practice||DB.busy||saveQueued||modalOpen()||document.activeElement?.matches('input,textarea,select'))return;DB.stale=false;
  try{const s=await idbLoad();if(s&&s.v===3){const user=state.user;state=s;state.user=user;migrate(s);applyChecklists();applyTheme();recVer++;render()}}catch(e){}}
let saveWarned=false,recVer=0,saveQueued=false;
function save(){recVer++;if(practice)return;
  if(DB.db){if(!saveQueued){saveQueued=true;setTimeout(()=>{saveQueued=false;flush()},0)}return}
  try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){const full=e&&(e.name==='QuotaExceededError'||e.code===22);if(full||!saveWarned){saveWarned=true;toast(full?'Storage is full, so new records are not being kept. Go to Settings › Storage and records to download and archive old records.':'This browser is blocking storage, so changes will not be kept after you close the page.',full?'fail':'warn')}}}
// finish any write before the tablet sleeps or the page closes
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&DB.db&&!practice)flush()});
addEventListener('pagehide',()=>{if(DB.db&&!practice)flush()});
let persistAsked=false;
function addRec(o){const r={id:uid(),ts:Date.now(),user:state.user||'Unknown',...o};
  if(pinsOn()&&userAuth==='pin'&&r.user===state.user)r.pin=1; // signed in with their own PIN: part of the sealed record
  if(r.temp!=null&&limId()!=='uk')r.lim=limId(); // judged against another country's limits: say which, in the sealed record
  if(BT.src&&r.temp!=null&&!r.via)r.via=BT.src;BT.src=null; // the reading came from a Bluetooth probe
  state.records.push(r);seal(r);save();
  // ask once that the browser never clears KC's data to free space
  if(!persistAsked&&!practice){persistAsked=true;navigator.storage?.persist?.().catch(()=>{})}return r}
// records are kept oldest first; find where a time starts without scanning a year of them
function since(ts){const a=state.records;let lo=0,hi=a.length;while(lo<hi){const m=(lo+hi)>>1;if(a[m].ts<ts)lo=m+1;else hi=m}return a.slice(lo)}
// the newest records that match, searching back from today
function lastOf(fn,n=1){const a=state.records,out=[];for(let i=a.length-1;i>=0&&out.length<n;i--){const r=a[i];if(!r.void&&fn(r))out.push(r)}return n===1?out[0]:out.reverse()}
// these run many times a render, so they are worked out once per change
const memo=f=>{let k,v,arr;return()=>{const key=recVer+":"+state.records.length+":"+sod();if(key!==k||arr!==state.records||v===undefined){k=key;arr=state.records;v=f()}return v}};
const todayRecs=memo(()=>since(sod()).filter(r=>!r.void));
const ui={gi:{},check:{},orderQty:{},recDate:dayKey(Date.now()),recKind:'all',label:{item:'',preset:0,allergens:[]},probe:{item:'',check:'cook'}};

