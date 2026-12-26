/* ================= any kitchen: modules, templates, theme ================= */
const MODULES=[['grill','Service probes','Probe every listed item in each service'],['rotis','Rotisserie','Spit loading, cook-to and hold timers'],['salad','Salad or deli counter','Probe each item on the counter twice a day'],['cooling','Cooling timers','A 90-minute check for anything batch-cooked and chilled'],['order','Stock and ordering','Par levels and a suggested order per delivery'],['bar','Bar wastage','Log drinks waste alongside food']];
const mod=k=>state.settings.modules?.[k]!==false;
const PN=()=>state.settings.probeName||'Grill probes';
const ACCENTS=['#c96442','#1b6a4d','#2f5d8a','#3d3a6b','#8a5a2b','#a16207','#b23a2a','#9a3412','#334155'];
// one entry per kind of kitchen: what to probe, what fridges it usually has, what gets wasted, a starter stock list
const TEMPLATES={
  pub:{name:'Pub & grill',desc:'Grill, rotisserie, salad bar and a bar',accent:'#c96442',probeName:'Grill probes',modules:{grill:1,rotis:1,salad:1,cooling:1,order:1,bar:1}},
  cafe:{name:'Café & coffee shop',desc:'Display chiller, toasties, cakes, coffee',accent:'#8a5a2b',probeName:'Hot food probes',modules:{grill:1,order:1,bar:1},
    units:[['Display chiller','display'],['Under-counter fridge','fridge'],['Milk fridge','fridge'],['Freezer','freezer']],
    items:[['Toastie',75],['Jacket potato',75],['Soup',75],['Bacon',75],['Sausage roll',75]],services:[['All day','08:00','16:00']],
    food:[['Sandwich','each',1.4],['Cake slice','slice',0.9],['Pastry','each',0.5],['Toastie','each',1.1],['Soup','portion',0.6],['Salad box','each',1.6]],
    bar:[['Milk','pint',0.3],['Coffee','cup',0.25],['Smoothie','cup',0.9],['Juice','glass',0.4],['Oat milk','litre',1.6]],
    stock:[['Whole milk','Chilled & dairy','4 pint',12,4],['Oat milk','Chilled & dairy','1L',12,5],['Cheddar','Chilled & dairy','2kg block',2,1],['Ham','Chilled & dairy','1kg pack',3,1],['Sliced bread','Bakery','loaf',10,3],['Croissants','Frozen','box of 50',2,1],['Jacket potatoes','Fresh fruit & veg','15kg sack',1,1],['Mixed leaves','Fresh fruit & veg','1kg box',3,1],['Coffee beans','Dry store & sauces','1kg bag',8,3],['Brownies','Desserts','tray of 12',3,1]]},
  pizza:{name:'Pizzeria & Italian',desc:'Pizza oven, pasta, dough fridge',accent:'#b23a2a',probeName:'Oven probes',modules:{grill:1,cooling:1,order:1,bar:1},
    units:[['Walk-in chiller','fridge'],['Pizza prep rail','display'],['Dough fridge','fridge'],['Dessert fridge','fridge'],['Freezer','freezer']],
    items:[['Chicken topping',75],['Meatballs',75],['Lasagne',75],['Arancini',75],['Calzone',75]],services:[['Lunch','12:00','15:00'],['Dinner','17:00','22:30']],
    food:[['Dough ball','each',0.3],['Pizza (wrong order)','each',2.2],['Mozzarella','kg',6.5],['Garlic bread','portion',0.4],['Lasagne','portion',1.8],['Tiramisu','portion',1.2]],
    bar:[['Lager','pint',1.45],['House wine','175ml',1.3],['Prosecco','glass',1.1],['Spirit','25ml',0.55],['Soft drink','glass',0.3]],
    stock:[['Pizza flour 00','Dry store & sauces','16kg sack',4,1],['Mozzarella','Chilled & dairy','2kg block',8,3],['Tomato passata','Dry store & sauces','2.5kg tin',6,2],['Pepperoni','Chilled & dairy','1kg stick',4,1],['Chicken breast','Raw meat & poultry','2kg bag',3,1],['Minced beef','Raw meat & poultry','2.5kg pack',3,1],['Rocket','Fresh fruit & veg','500g bag',4,1],['Basil','Fresh fruit & veg','bunch',6,2],['Parmesan','Chilled & dairy','1kg wedge',2,1],['Tiramisu','Desserts','tray of 12',2,1]]},
  fine:{name:'Restaurant & fine dining',desc:'Larder, pastry and fish sections',accent:'#3d3a6b',probeName:'Service probes',modules:{grill:1,cooling:1,order:1,bar:1},
    units:[['Walk-in chiller','fridge'],['Larder fridge','fridge'],['Fish fridge','fridge'],['Pastry fridge','fridge'],['Freezer','freezer']],
    items:[['Chicken supreme',75],['Braised short rib',75],['Pork belly',75],['Fish pie',75],['Sauce (hot hold)',75]],services:[['Lunch','12:00','14:30'],['Dinner','18:00','22:00']],
    food:[['Protein portion','portion',4.5],['Fish portion','portion',5.2],['Garnish','tray',2],['Dessert','portion',1.6],['Bread','loaf',1.2]],
    bar:[['House wine','175ml',1.6],['Wine by the glass','125ml',2.2],['Champagne','glass',3.5],['Spirit','25ml',0.7],['Coffee','cup',0.3]],
    stock:[['Chicken supremes','Raw meat & poultry','pack of 10',3,1],['Beef short rib','Raw meat & poultry','5kg',2,1],['Hake fillets','Fish','2kg',2,1],['Double cream','Chilled & dairy','1L',8,3],['Butter','Chilled & dairy','2.5kg',3,1],['Shallots','Fresh fruit & veg','5kg sack',1,1],['Seasonal veg','Fresh fruit & veg','box',4,1],['Chocolate 70%','Dry store & sauces','2.5kg',1,1]]},
  takeaway:{name:'Takeaway & fast food',desc:'Fryers, grill and a topping station',accent:'#c2410c',probeName:'Fryer & grill probes',modules:{grill:1,salad:1,order:1},
    units:[['Walk-in chiller','fridge'],['Prep fridge','fridge'],['Topping station','display'],['Drinks fridge','fridge'],['Freezer 1','freezer'],['Freezer 2','freezer']],
    items:[['Chicken burger',75],['Beef burger',75],['Chicken wings',75],['Fried chicken',75],['Kebab meat',75]],services:[['Lunch','11:30','14:30'],['Evening','16:30','23:00']],
    salad:['Lettuce','Tomato','Onion','Coleslaw','Jalapeños','Cheese'],
    food:[['Burger patty','each',0.8],['Chicken piece','each',0.6],['Chips','portion',0.3],['Wrap','each',0.25],['Wrong order','order',4]],
    stock:[['Burger patties','Frozen','case of 48',6,2],['Chicken wings','Frozen','2kg bag',8,3],['Chicken fillets','Raw meat & poultry','2kg bag',6,2],['Chips','Frozen','2.5kg bag',30,10],['Burger buns','Bakery','pack of 24',10,3],['Wraps','Bakery','pack of 12',8,2],['Lettuce','Fresh fruit & veg','each',12,4],['Cheese slices','Chilled & dairy','pack of 84',4,1],['Mayonnaise','Dry store & sauces','5L tub',2,1],['Fryer oil','Dry store & sauces','20L',3,1]]},
  asian:{name:'Curry house & Asian',desc:'Tandoor, curries and rice',accent:'#a16207',probeName:'Curry & tandoor probes',modules:{grill:1,cooling:1,order:1,bar:1},
    units:[['Walk-in chiller','fridge'],['Prep fridge','fridge'],['Rice & sauce fridge','fridge'],['Freezer','freezer']],
    items:[['Chicken tikka',75],['Lamb curry',75],['Reheated rice',75],['Dal',75],['Samosa',75]],services:[['Lunch','12:00','14:30'],['Dinner','17:30','23:00']],
    food:[['Cooked rice','portion',0.3],['Curry','portion',1.6],['Naan','each',0.25],['Poppadom','each',0.05],['Chicken tikka','portion',1.4]],
    bar:[['Lager','pint',1.45],['House wine','175ml',1.3],['Mango lassi','glass',0.6],['Spirit','25ml',0.55]],
    stock:[['Basmati rice','Dry store & sauces','10kg sack',3,1],['Chicken thigh','Raw meat & poultry','5kg',4,1],['Lamb shoulder','Raw meat & poultry','5kg',2,1],['Onions','Fresh fruit & veg','25kg sack',1,1],['Garlic & ginger paste','Dry store & sauces','1kg tub',4,1],['Yoghurt','Chilled & dairy','5kg tub',2,1],['Paneer','Chilled & dairy','1kg block',3,1],['Naan dough','Frozen','box of 40',3,1]]},
  bakery:{name:'Bakery & deli',desc:'Hot counter and a deli display',accent:'#9a3412',probeName:'Hot counter probes',modules:{grill:1,salad:1,cooling:1,order:1},
    units:[['Deli display','display'],['Walk-in chiller','fridge'],['Cake fridge','fridge'],['Freezer 1','freezer'],['Freezer 2','freezer']],
    items:[['Sausage roll',75],['Pasty',75],['Quiche',75],['Soup',75]],services:[['All day','07:00','15:00']],
    salad:['Coleslaw','Ham','Egg mayo','Tuna mayo','Cheese','Potato salad'],
    food:[['Bread loaf','loaf',0.8],['Roll','each',0.2],['Cake slice','slice',0.7],['Sausage roll','each',0.4],['Sandwich','each',1.3]],
    stock:[['Strong white flour','Dry store & sauces','16kg sack',6,2],['Butter','Chilled & dairy','2.5kg',6,2],['Free-range eggs','Chilled & dairy','tray of 30',8,3],['Sausage meat','Raw meat & poultry','5kg',2,1],['Puff pastry','Frozen','box of 20',3,1],['Ham','Chilled & dairy','1kg pack',4,1],['Cheddar','Chilled & dairy','2kg block',3,1],['Tuna','Dry store & sauces','1.7kg tin',3,1]]}
};
function applyTemplate(key,st=state){
  const T=TEMPLATES[key],S=st.settings,D=defaults();if(!T)return;
  S.type=key;S.accent=T.accent;S.probeName=T.probeName;S.modules=Object.fromEntries(MODULES.map(([k])=>[k,!!T.modules[k]]));
  if(key==='pub'){const d=D.settings;Object.assign(S,{units:d.units,grillItems:d.grillItems,services:d.services,saladItems:d.saladItems,waste:d.waste});st.stock=D.stock.map(k=>({...k,sup:st.suppliers[0]?.id||'s1'}))}
  else{
    S.units=T.units.map(([name,type],i)=>({id:'u'+(i+1),name,type}));S.grillItems=T.items.map(([name,target])=>({name,target}));
    S.services=T.services.map(([name,from,to])=>({name,from,to}));S.saladItems=T.salad||[];
    const w=a=>(a||[]).map(([name,unit,cost])=>({name,unit,cost}));S.waste={food:w(T.food),bar:w(T.bar)};
    st.stock=(T.stock||[]).map(([name,cat,unit,par,onHand],i)=>({id:'k'+i,name,code:'',cat,sup:st.suppliers[0]?.id||'s1',unit,par,onHand}));
  }
  delete S.checklists;st.orderQty={};if(!S.modules.rotis)st.batches=[];
}
// light or dark is a choice for this device, not the kitchen: kept in this browser only. 'auto' follows the device
const THEME_KEY='kc-theme';
const themePref=()=>{try{return localStorage.getItem(THEME_KEY)||'auto'}catch(e){return 'auto'}};
const darkMQ=matchMedia('(prefers-color-scheme: dark)');
function applyTheme(){
  const el=document.documentElement,p=themePref(),dark=p==='dark'||(p==='auto'&&darkMQ.matches);
  if(state)el.style.setProperty('--accent',state.settings.accent||'#c96442');
  el.dataset.theme=dark?'dark':'light';
  const m=$('meta[name=theme-color]');if(m)m.content=dark?'#1f1e1d':'#f6f5f1';
  const b=$('#themeBtn');if(b){b.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${dark?'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>':'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'}</svg>`;
    b.title=b.ariaLabel=dark?'Switch to light mode':'Switch to dark mode'}
}
function setTheme(p){try{p==='auto'?localStorage.removeItem(THEME_KEY):localStorage.setItem(THEME_KEY,p)}catch(e){}applyTheme()}
darkMQ.addEventListener?.('change',()=>{if(themePref()==='auto')applyTheme()});
// the rail shows icons only, or icons and names; also kept per device
const railKey='kc-rail';
function applyRail(){let o=false;try{o=localStorage.getItem(railKey)==='open'}catch(e){}document.body.classList.toggle('rail-open',o);
  const t=$('.rail-t');if(t)t.title=t.ariaLabel=o?'Hide page names':'Show page names'}
/* ---- the day's timeline, worked out from when the kitchen opens for work ---- */
const s2m=s=>{const[h,m]=String(s||'0:0').split(':').map(Number);return(h||0)*60+(m||0)},m2s=m=>{m=Math.max(0,Math.min(1439,m));return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const DAY_STEPS=[['amBy','Fridge & freezer temps'],['deliveryBy','Deliveries checked (delivery days)'],['openBy','Opening checks','opening'],['cleanBy','Daily cleaning','cleaning'],['pmBy','PM fridge & freezer temps'],['closeBy','Closing checks','closing']];
function planDay(open,close){const o=s2m(open),c=s2m(close)<o?1439:s2m(close);
  return{openAt:m2s(o),closeAt:m2s(c),amBy:m2s(o+60),openBy:m2s(o+60),deliveryBy:m2s(o+150),cleanBy:m2s(Math.max(o+420,s2m('14:30'))),pmBy:m2s(Math.max(o+600,s2m('17:00'))),closeBy:m2s(c+30)}}
/* ---- kitchen set-up files: the organisation of a kitchen, without records, staff or the site name ---- */
const SETUP_KEYS=['backup','orders','dishes','courses','type','accent','probeName','modules','lists','schedule','units','grillItems','services','saladItems','saladTimes','waste','rotis','checklists','limits'];
function setupFile(){const S=state.settings;
  return JSON.stringify({kc:'kitchen-setup',v:1,made:new Date().toISOString(),from:S.site,settings:Object.fromEntries(SETUP_KEYS.filter(k=>S[k]!==undefined).map(k=>[k,(k==='backup'||k==='orders')&&S[k]?{...S[k],key:''}:S[k]])),suppliers:state.suppliers.map(({account,codesAt,...s})=>s),stock:state.stock.map(k=>({...k,onHand:0}))},null,1)}
function readSetup(){return new Promise(res=>{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';
  i.onchange=async()=>{const f=i.files[0];if(!f)return res(null);
    try{res(checkSetup(JSON.parse(await f.text())))}
    catch(e){toast("That file isn't a KC kitchen set-up",'warn');res(null)}};i.click()})}
function checkSetup(j){const S=j&&j.settings;if(!j||j.kc!=='kitchen-setup'||!S||typeof S!=='object')throw 0;
  if(!Array.isArray(S.units||[])||!Array.isArray(j.suppliers||[])||!Array.isArray(j.stock||[]))throw 0;cleanSetup(j);return j}
// a set-up link carries the whole file after the #, packed small; the part after # never reaches any server
const APP_URL='https://ennyw.github.io/kc-kitchen-check/';
const b64u=b=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const zip=async(b,d)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(d?new DecompressionStream('deflate-raw'):new CompressionStream('deflate-raw'))).arrayBuffer());
async function packSetup(){const raw=new TextEncoder().encode(JSON.stringify(JSON.parse(setupFile())));
  return window.CompressionStream?'1'+b64u(await zip(raw)):'0'+b64u(raw)}
async function unpackSetup(t){const s=atob(t.slice(1).replace(/-/g,'+').replace(/_/g,'/'));let b=Uint8Array.from(s,c=>c.charCodeAt(0));
  if(t[0]==='1')b=await zip(b,true);return checkSetup(JSON.parse(new TextDecoder().decode(b)))}
async function setupLink(){const base=/^https?:$/.test(location.protocol)&&!EMBED&&!/^(localhost|127\.)/.test(location.hostname)?location.origin+location.pathname:APP_URL;
  return base+'#setup='+await packSetup()}
// a set-up file comes from outside the app: keep only values the app can show safely
function cleanSetup(j){const J=j.settings,tm=/^\d\d:\d\d$/;
  if(J.backup){const b=J.backup;J.backup={url:/^https:\/\/[^\s"'<>]+$/.test(b.url||'')?b.url:'',key:String(b.key||'').slice(0,80),every:b.every==='hour'?'hour':'day'}}
  if(J.orders){const o=J.orders;J.orders={url:/^https:\/\/[^\s"'<>]+$/.test(o.url||'')?o.url:'',key:String(o.key||'').slice(0,80)}}
  if(J.accent&&!/^#[0-9a-f]{6}$/i.test(J.accent))delete J.accent;if(J.limits!==undefined&&!Object.hasOwn(LIMIT_SETS,J.limits))delete J.limits;if(J.type&&!TEMPLATES[J.type])delete J.type;
  if(J.schedule)J.schedule=Object.fromEntries(Object.entries(J.schedule).filter(([k,v])=>DAY_STEPS.some(s=>s[0]===k)||k==="openAt"||k==="closeAt").filter(([k,v])=>tm.test(v)));
  if(J.saladTimes&&!Object.values(J.saladTimes).every(v=>tm.test(v)))delete J.saladTimes;
  (J.services||[]).forEach(s=>{if(!tm.test(s.from))s.from='12:00';if(!tm.test(s.to))s.to='14:00'});
  (j.suppliers||[]).forEach(s=>{if(!tm.test(s.cutoff))s.cutoff='20:00'});
  const txt=(x,n=80)=>typeof x==='string'?x.trim().slice(0,n):'';
  if(J.dishes!==undefined)J.dishes=Array.isArray(J.dishes)?J.dishes.filter(d=>d&&txt(d.name)).slice(0,400).map((d,i)=>({id:txt(d.id,40)||'d'+i,name:txt(d.name),allergens:Array.isArray(d.allergens)?ALLERGENS.filter(a=>d.allergens.includes(a)):[]})):[];
  if(J.courses!==undefined){J.courses=Array.isArray(J.courses)?J.courses.filter(c=>c&&txt(c.name)).slice(0,40).map((c,i)=>({id:txt(c.id,40)||'c'+i,name:txt(c.name),months:Math.max(0,Math.min(120,Math.round(+c.months||0))),required:!!c.required})):[];if(!J.courses.length)delete J.courses}}
function applySetup(j,st=state){const S=st.settings,D=defaults().settings;cleanSetup(j);
  // a set-up carries no keys: a site that already has a key for the same address keeps it
  ['backup','orders'].forEach(k=>{const n=j.settings[k];if(n&&!n.key&&S[k]?.key&&S[k].url===n.url)n.key=S[k].key});
  SETUP_KEYS.forEach(k=>{if(j.settings[k]!==undefined)S[k]=j.settings[k]});
  S.schedule={...D.schedule,...(S.schedule||{})};if(!S.lists)S.lists={...D.lists};
  if(Array.isArray(j.suppliers)&&j.suppliers.length)st.suppliers=j.suppliers.map(s=>({...s,days:Array.isArray(s.days)?s.days:[]}));
  if(Array.isArray(j.stock))st.stock=j.stock.map(k=>({...k,onHand:+k.onHand||0}));
  st.orderQty={};if(!S.modules?.rotis)st.batches=[]}
// checklists: the built-in lists (minus rotisserie lines if that module is off), or the site's own edited lists
const BASE_CL=Object.fromEntries(Object.entries(CHECKLISTS).map(([k,v])=>[k,v.items]));
function applyChecklists(){
  for(const [k,v] of Object.entries(CHECKLISTS)){const own=state.settings.checklists?.[k];
    v.items=own?own.map(t=>({t,temp:/rinse/i.test(t)&&/temp/i.test(t)?'rinse':undefined})):BASE_CL[k].filter(it=>!/rotisserie/i.test(it.t)||mod('rotis'))}
}

