/* ================= sealed records: each record carries a SHA-256 of itself and the record before ================= */
const sha256=(()=>{const K=new Uint32Array(64),H0=new Uint32Array(8),fr=x=>((x-Math.floor(x))*4294967296)>>>0;
  for(let n=2,c=0;c<64;n++){let p=true;for(let d=2;d*d<=n;d++)if(n%d===0){p=false;break}if(p){if(c<8)H0[c]=fr(Math.sqrt(n));K[c++]=fr(Math.cbrt(n))}}
  const enc=new TextEncoder(),rot=(x,n)=>(x>>>n)|(x<<(32-n));
  return s=>{const b=enc.encode(s),l=b.length,nb=((l+9+63)>>6)<<6,m=new Uint8Array(nb);m.set(b);m[l]=0x80;const dv=new DataView(m.buffer);
    dv.setUint32(nb-4,(l*8)>>>0);dv.setUint32(nb-8,Math.floor(l/536870912));const H=H0.slice(),W=new Uint32Array(64);
    for(let o=0;o<nb;o+=64){for(let i=0;i<16;i++)W[i]=dv.getUint32(o+i*4);
      for(let i=16;i<64;i++){const a=W[i-15],c=W[i-2];W[i]=W[i-16]+(rot(a,7)^rot(a,18)^(a>>>3))+W[i-7]+(rot(c,17)^rot(c,19)^(c>>>10))}
      let [a,b2,c,d,e,f,g,h]=H;
      for(let i=0;i<64;i++){const t1=(h+(rot(e,6)^rot(e,11)^rot(e,25))+((e&f)^(~e&g))+K[i]+W[i])|0,t2=((rot(a,2)^rot(a,13)^rot(a,22))+((a&b2)^(a&c)^(b2&c)))|0;h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b2;b2=a;a=(t1+t2)|0}
      H[0]+=a;H[1]+=b2;H[2]+=c;H[3]+=d;H[4]+=e;H[5]+=f;H[6]+=g;H[7]+=h}
    return [...H].map(x=>x.toString(16).padStart(8,'0')).join('')}})();
// fields added after the fact (a corrective action, a void) are logged with their own name and time, so they are left out of the seal
const UNSEALED=new Set(['h','void','action','actionBy','actionTs']);
const canon=r=>JSON.stringify(Object.keys(r).filter(k=>!UNSEALED.has(k)&&r[k]!==undefined).sort().map(k=>[k,r[k]]));
function seal(r,st=state){let prev=st.chainAnchor||'';for(let i=st.records.length-1;i>=0;i--){if(st.records[i]!==r&&st.records[i].h){prev=st.records[i].h;break}}r.h=sha256(prev+canon(r))}
function sealAll(st=state){let prev=st.chainAnchor||'';for(const r of st.records){r.h=sha256(prev+canon(r));prev=r.h}st.chainV=1;st.sealedFrom=Date.now()}
let chainCache=null;
function verifyChain(){
  const recs=state.records,head=recs.at(-1)?.h||'',key=recs.length+':'+head,c=chainCache;
  if(c&&c.key===key&&c.arr===recs)return c;
  let start=0,prev=state.chainAnchor||'',bad=[],sealed=0;
  // records were only added since the last full check (the usual case): check just the new ones.
  // A full check still runs whenever KC opens, which is when anything changed outside KC would show.
  if(c&&c.arr===recs&&c.anchor===state.chainAnchor&&c.len>0&&c.len<recs.length&&recs[c.len-1].h===c.last){start=c.len;prev=c.prev;bad=c.bad.slice();sealed=c.sealed}
  for(let i=start;i<recs.length;i++){const r=recs[i];if(!r.h)continue;if(sha256(prev+canon(r))!==r.h)bad.push(r);else sealed++;prev=r.h}
  return chainCache={key,arr:recs,len:recs.length,last:recs.at(-1)?.h,prev,anchor:state.chainAnchor,bad,sealed,head,ok:!bad.length};
}

