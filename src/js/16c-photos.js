/* ================= photo evidence =================
   A photo of a warm fridge, a damaged delivery or a broken door seal, taken on the tablet and kept on it.
   Each photo is its own sealed record (kind 'photo', of: the record it shows) carrying a SHA-256 of the image, so
   a photo swapped later no longer matches its seal. The image itself, a JPEG shrunk to about 350 KB at most, lives in
   a separate browser database (kc-photos), so the records database and its two-window merge are untouched.
   Full backups carry the photos; the company receiver gets only the photo records (with their fingerprints). */
const PHOTO_PX=1280,PHOTO_BYTES=350*1024,PHOTO_MAX_PER=4;
const PH={db:null,opening:null};
function phOpen(){
  if(PH.opening)return PH.opening;
  return PH.opening=new Promise(res=>{try{const q=indexedDB.open(TEST?'kc-photos-test':'kc-photos',1);
    q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains('p'))q.result.createObjectStore('p')};
    q.onsuccess=()=>{const d=q.result;d.onversionchange=()=>{d.close();PH.db=null;PH.opening=null};res(PH.db=d)};
    q.onerror=q.onblocked=()=>{PH.opening=null;res(null)}}catch(e){PH.opening=null;res(null)}})}
async function phTx(mode,fn){const d=await phOpen();if(!d)throw new Error('This browser has no room for photos');
  const t=d.transaction('p',mode),s=t.objectStore('p'),out=fn(s),done=new Promise((r,j)=>{t.oncomplete=r;t.onerror=t.onabort=()=>j(t.error)});
  const v=out instanceof IDBRequest?await idbReq(out):out;await done;return v}
const phPut=(id,data)=>phTx('readwrite',s=>s.put(data,id));
const phGet=id=>phTx('readonly',s=>s.get(id));
async function phGetMany(ids){const out={};for(const id of ids){try{const v=await phGet(id);if(v)out[id]=v}catch(e){}}return out}
const phDel=ids=>phTx('readwrite',s=>{ids.forEach(id=>s.delete(id))});
const phClear=()=>phTx('readwrite',s=>s.clear());
const photosOf=id=>state.records.filter(r=>r.kind==='photo'&&r.of===id&&!r.void);
// which records can carry a photo: anything that went wrong, and the things an inspector likes to see
const photoable=r=>!!r&&!r.void&&r.kind!=='photo'&&(r.result==='fail'||r.result==='warn'||r.kind==='fault'||
  (r.kind==='goodsin'&&r.outcome&&r.outcome!=='accepted')||(r.kind==='upkeep'&&r.outcome==='issues')||(r.kind==='checklist'&&r.fails>0));
const CAM='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>';
// the buttons that sit on a record in a list: add a photo, and see the ones it has
function photoBtns(r){if(!photoable(r))return'';const n=photosOf(r.id).length;
  return `${n?`<button type="button" class="btn sm ghost" data-act="photoView" data-id="${esc(r.id)}" aria-label="See ${n} photo${n>1?'s':''}">${CAM}<span>${n}</span></button>`:''}${n<PHOTO_MAX_PER?`<button type="button" class="btn sm ghost" data-act="photoAdd" data-id="${esc(r.id)}" aria-label="Add a photo">${n?'+':CAM}</button>`:''}`}
// shrink to at most PHOTO_PX on the long side, then lower the quality until it fits PHOTO_BYTES
async function shrinkPhoto(file){
  let src;try{src=await createImageBitmap(file,{imageOrientation:'from-image'})}catch(e){
    src=await new Promise((res,rej)=>{const i=new Image(),u=URL.createObjectURL(file);i.onload=()=>{URL.revokeObjectURL(u);res(i)};i.onerror=()=>{URL.revokeObjectURL(u);rej(new Error("That file isn't a photo KC can read"))};i.src=u})}
  const W=src.width,H=src.height;if(!W||!H)throw new Error("That file isn't a photo KC can read");
  let scale=Math.min(1,PHOTO_PX/Math.max(W,H)),q=.8,url='';
  for(let i=0;i<8;i++){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(W*scale));c.height=Math.max(1,Math.round(H*scale));
    c.getContext('2d').drawImage(src,0,0,c.width,c.height);url=c.toDataURL('image/jpeg',q);
    if(url.length*.75<=PHOTO_BYTES)return{url,w:c.width,h:c.height};if(q>.5)q-=.1;else scale*=.8}
  throw new Error('That photo is too large to keep')}
const pickPhoto=()=>new Promise(res=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.setAttribute('capture','environment');
  i.onchange=()=>res(i.files[0]||null);i.click()});
async function addPhoto(of,file){
  const {url,w,h}=await shrinkPhoto(file),id=uid();
  await phPut(id,url);
  // the size is kept as size:[w,h]: 'h' on a record is its seal
  return addRec({id,kind:'photo',of,ph:sha256(url),size:[w,h],bytes:Math.round(url.length*.75),result:'info'})}
A.photoAdd=async d=>{const r=state.records.find(x=>x.id===d.id);if(!photoable(r))return;if(!state.user){chooseUser();return}
  if(photosOf(r.id).length>=PHOTO_MAX_PER){toast(`Up to ${PHOTO_MAX_PER} photos for each record`,'warn');return}
  const f=await pickPhoto();if(!f)return;
  try{await addPhoto(r.id,f);render();toast('Photo added')}catch(e){logError('photo',e);toast(e.message||'Could not keep that photo','warn')}};
A.photoView=async d=>{const r=state.records.find(x=>x.id===d.id),P=photosOf(d.id);if(!r||!P.length)return;
  const imgs=await phGetMany(P.map(p=>p.id)),[,desc]=describe(r);
  modal(`${mh('Photos',desc)}<div class="photos">${P.map(p=>{const u=imgs[p.id],okSeal=u&&sha256(u)===p.ph;
      return `<figure>${u?`<img src="${u}" alt="Photo of ${esc(desc)}" width="${p.size?.[0]||''}" height="${p.size?.[1]||''}">`:'<div class="ph-missing">Photo not on this tablet</div>'}
        <figcaption>${fmtDate(p.ts)} ${fmtTime(p.ts)} · ${esc(first(p.user))} · ${!u?'kept in a backup':okSeal?'matches its seal':'<b class="bad">does not match its seal</b>'}</figcaption></figure>`}).join('')}</div>
    <div class="mf"><button class="btn" data-k="cancel">Close</button></div>`,el=>{
    el.addEventListener('click',e=>{if(e.target.closest('[data-k=cancel]'))closeModal()});keyHandler=e=>{if(e.key==='Escape')closeModal()}},'wide')};
// for backups: every photo whose record is still on the tablet
async function photosForBackup(){const ids=state.records.filter(r=>r.kind==='photo').map(r=>r.id);if(!ids.length)return{};try{return await phGetMany(ids)}catch(e){return{}}}
// a backup's photos: only JPEG data, only for photo records in that backup, and no bigger than a photo KC makes
function cleanPhotos(p,records){const ok={},want=new Set(records.filter(r=>r.kind==='photo').map(r=>r.id));
  if(p&&typeof p==='object')for(const [id,v] of Object.entries(p))if(want.has(id)&&typeof v==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v)&&v.length<=PHOTO_BYTES*1.5)ok[id]=v;
  return ok}
async function restorePhotos(p){try{await phClear()}catch(e){}for(const [id,v] of Object.entries(p||{}))try{await phPut(id,v)}catch(e){logError('photo restore',e)}}
