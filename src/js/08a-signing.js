/* ================= signed checkpoints: the latest seal, signed with a key that never leaves this tablet =================
   The seals are an open SHA-256 chain: anyone who can edit the stored records can also recompute every seal.
   So, a moment after each save, KC signs the newest seal with an ECDSA P-256 key made on this tablet and kept by the
   browser as non-extractable: the page can ask for a signature but nobody can read the key out, so a copy of the
   records edited on another computer can't be re-signed. A signature covers that record and, through the chain,
   every record before it. The public half travels with backups, and its id goes to the company receiver.
   Nothing about how a record is fingerprinted changes: checkpoints live beside the records, not in them. */
const SIGN={key:null,timer:0,res:null,busy:false};
const ECDSA={name:'ECDSA',namedCurve:'P-256'},ES256={name:'ECDSA',hash:'SHA-256'};
const sigB64={to:b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),
  from:s=>Uint8Array.from(atob(String(s).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))};
const cpMsg=c=>new TextEncoder().encode(`KC-checkpoint-1|${c.id}|${c.h}|${c.ts}|${c.kid}`);
const kidOf=pub=>sha256(JSON.stringify([pub.crv,pub.x,pub.y])).slice(0,16);
const deviceKeys=()=>Array.isArray(state.deviceKeys)?state.deviceKeys:[];
const checkpoints=()=>Array.isArray(state.checkpoints)?state.checkpoints:[];
const canSign=()=>!!(DB.db&&window.crypto&&crypto.subtle&&!practice);
const idbDone=t=>new Promise((res,rej)=>{t.oncomplete=res;t.onerror=t.onabort=()=>rej(t.error)});
// this tablet's key, made the first time it is needed
async function deviceKey(){
  if(SIGN.key)return SIGN.key;if(!canSign())return null;
  let k=await idbReq(DB.db.transaction('kv').objectStore('kv').get('devkey'));
  if(!k||!k.privateKey){
    const p=await crypto.subtle.generateKey(ECDSA,false,['sign','verify']),jwk=await crypto.subtle.exportKey('jwk',p.publicKey),
      pub={kty:'EC',crv:jwk.crv,x:jwk.x,y:jwk.y};
    // another window may have made one at the same moment: keep whichever was stored first
    const t=DB.db.transaction('kv','readwrite'),kv=t.objectStore('kv'),other=await idbReq(kv.get('devkey'));
    if(other&&other.privateKey)k=other;else{k={privateKey:p.privateKey,pub,kid:kidOf(pub),made:Date.now()};kv.put(k,'devkey')}
    await idbDone(t)}
  return SIGN.key=k}
// sign the newest saved seal; called a moment after each save, and does nothing when it is already signed
function scheduleSign(){if(!canSign())return;clearTimeout(SIGN.timer);SIGN.timer=setTimeout(signHead,TEST?30:1500)}
async function signHead(){
  if(SIGN.busy){scheduleSign();return}SIGN.busy=true;
  try{const k=await deviceKey();if(!k)return;let changed=false;
    if(!deviceKeys().some(d=>d.kid===k.kid)){state.deviceKeys=[...deviceKeys(),{kid:k.kid,pub:k.pub,since:k.made}];changed=true}
    let last=null;for(let i=state.records.length-1;i>=0;i--)if(state.records[i].h){last=state.records[i];break}
    const cps=checkpoints(),top=cps.at(-1);
    if(last&&!(top&&top.id===last.id&&top.h===last.h)){
      const c={id:last.id,h:last.h,ts:Date.now(),kid:k.kid};c.sig=sigB64.to(await crypto.subtle.sign(ES256,k.privateKey,cpMsg(c)));
      // keep the newest, and the last one of each of the 14 days before it
      const keep=[...cps,c],days=new Set(),out=[];
      for(let i=keep.length-1;i>=0&&out.length<15;i--){const d=dayKey(keep[i].ts);if(i===keep.length-1||!days.has(d)){days.add(d);out.unshift(keep[i])}}
      state.checkpoints=out;changed=true;
      if(!SIGN.res||!SIGN.res.bad.length)SIGN.res={good:(SIGN.res?.good||0)+1,bad:[],gone:0,latest:c,at:Date.now()}}
    if(changed)save()}
  catch(e){logError('sign',e)}
  finally{SIGN.busy=false}}
const pubCache=new Map();
async function importPub(pub){const k=pub.x+'.'+pub.y;if(!pubCache.has(k))pubCache.set(k,await crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x:pub.x,y:pub.y},ECDSA,false,['verify']));return pubCache.get(k)}
// does each checkpoint still match its record, and was it signed by a key this kitchen knows?
async function verifyCheckpoints(st=state){
  const keys=new Map((Array.isArray(st.deviceKeys)?st.deviceKeys:[]).map(d=>[d.kid,d.pub])),byId=new Map(st.records.map(r=>[r.id,r]));
  let good=0,gone=0,latest=null;const bad=[];
  if(!(window.crypto&&crypto.subtle))return{good,bad,gone,latest,at:Date.now(),na:true};
  for(const c of Array.isArray(st.checkpoints)?st.checkpoints:[]){
    const r=byId.get(c.id);if(!r){gone++;continue} // archived since
    let ok=false;const pub=keys.get(c.kid);
    if(pub&&kidOf(pub)===c.kid&&r.h===c.h)try{ok=await crypto.subtle.verify(ES256,await importPub(pub),sigB64.from(c.sig),cpMsg(c))}catch(e){ok=false}
    if(ok){good++;if(!latest||c.ts>latest.ts)latest=c}else bad.push(c)}
  return{good,bad,gone,latest,at:Date.now()}}
async function checkSignatures(){try{const before=JSON.stringify(SIGN.res&&[SIGN.res.good,SIGN.res.bad.length]);SIGN.res=await verifyCheckpoints();
  if(SIGN.res.bad.length)logError('signature',`${SIGN.res.bad.length} signed checkpoint(s) no longer match`);
  if(JSON.stringify([SIGN.res.good,SIGN.res.bad.length])!==before&&!modalOpen())render()}catch(e){logError('signature',e)}}
// what the Records page and the inspector pack say about the signatures
function signLine(){const s=SIGN.res;if(!s||s.na)return null;
  if(s.bad.length)return{bad:true,text:`${s.bad.length} signed checkpoint${s.bad.length>1?'s':''} no longer match${s.bad.length>1?'':'es'}. Records were changed or re-sealed outside KC.`};
  if(!s.latest)return null;
  return{bad:false,text:`Signed by this kitchen's device key ${s.latest.kid.slice(0,8)} at ${fmtTime(s.latest.ts)} on ${fmtDate(s.latest.ts)}, covering every record up to then.`}}
// clean checkpoints and keys that came from a backup file
function cleanSigning(s){
  s.deviceKeys=(Array.isArray(s.deviceKeys)?s.deviceKeys:[]).filter(d=>d&&typeof d.kid==='string'&&d.pub&&typeof d.pub.x==='string'&&typeof d.pub.y==='string')
    .map(d=>({kid:d.kid,pub:{kty:'EC',crv:'P-256',x:d.pub.x,y:d.pub.y},since:Number(d.since)||0}));
  s.checkpoints=(Array.isArray(s.checkpoints)?s.checkpoints:[]).filter(c=>c&&['id','h','kid','sig'].every(k=>typeof c[k]==='string')&&Number.isFinite(c.ts))
    .map(c=>({id:c.id,h:c.h,ts:c.ts,kid:c.kid,sig:c.sig})).slice(-15)}
// the newest checkpoint and its public key, sent with each company backup: once it has left the tablet,
// head office holds a signed copy of the chain's head that nobody on the tablet can take back
function anchorOut(){const c=checkpoints().at(-1);if(!c)return null;const d=deviceKeys().find(k=>k.kid===c.kid);return d?{...c,pub:d.pub}:null}
