/* ================= state ================= */
function defaults(){
  return {
    v:3,schema:SCHEMA,user:null,
    settings:{
      site:'Your Restaurant · Kitchen',
      staff:['Alex (Head Chef)','Priya','Tom','Jade','Marcus'],
      units:[
        {id:'u1',name:'Walk-in chiller',type:'fridge'},{id:'u2',name:'Grill under-counter',type:'fridge'},
        {id:'u3',name:'Salad bar',type:'display'},{id:'u4',name:'Dessert fridge',type:'fridge'},
        {id:'u5',name:'Bar fridge',type:'fridge'},{id:'u6',name:'Walk-in freezer',type:'freezer'},
        {id:'u7',name:'Chest freezer',type:'freezer'}],
      rotis:{cookMins:80,holdMins:90,checkEvery:30,spits:4,defaultQty:10},
      schedule:planDay('07:00','23:00'),
      saladItems:['Coleslaw','Potato salad','Pasta salad','Tuna mayo','Grated cheese','Sweetcorn','Cooked beetroot','Cherry tomatoes','Cut melon'],
      saladTimes:{am:'12:00',pm:'18:00'},
      grillItems:[
        {name:'Beef burger',target:75},{name:'Chicken burger',target:75},{name:'Chicken breast',target:75},
        {name:'Gammon steak',target:75},{name:'Pork belly',target:75},{name:'Salmon fillet',target:75},{name:'Pork ribs',target:75}],
      services:[{name:'Lunch',from:'11:30',to:'15:00'},{name:'Dinner',from:'17:00',to:'21:30'}],
      sound:true,type:'pub',accent:'#c96442',look3:1,probeName:'Grill probes',
      modules:{grill:true,rotis:true,salad:true,cooling:true,order:true,bar:true},
      lists:{opening:true,cleaning:true,closing:true},
      backup:{url:'',key:'',every:'day'},orders:{url:'',key:''},
      haccp:{owner:''},
      // training courses: months = how long a course lasts (0 = never runs out)
      courses:[{id:'l2',name:'Level 2 Food Hygiene',months:36,required:true},{id:'alg',name:'Allergen awareness',months:12,required:true},
        {id:'ind',name:'Kitchen induction',months:0,required:true},{id:'coshh',name:'COSHH (cleaning chemicals)',months:12,required:false}],
      // allergen matrix: a starting menu for the demo kitchen; every change is recorded
      dishes:[['Beef burger & chips',['Gluten','Eggs','Milk','Mustard','Sesame','Sulphites']],['Chicken burger & chips',['Gluten','Eggs','Milk','Mustard','Sesame']],
        ['Half rotisserie chicken',['Celery','Sulphites']],['Gammon, egg & chips',['Eggs','Sulphites']],['Salmon fillet, new potatoes',['Fish','Milk']],
        ['BBQ pork ribs',['Celery','Mustard','Soya','Sulphites']],['Halloumi burger (v)',['Gluten','Eggs','Milk','Mustard','Sesame']],
        ['Caesar salad',['Gluten','Eggs','Fish','Milk','Mustard']],['Chips',[]],['Garlic bread',['Gluten','Milk']],['Chocolate brownie',['Eggs','Milk','Tree nuts','Soya']],
        ['Vanilla cheesecake',['Gluten','Eggs','Milk','Soya']]].map(([name,allergens],i)=>({id:'d'+i,name,allergens})),
      // quick-tap wastage items; cost is per unit (demo estimates, edit in Settings)
      waste:{
        food:[['Beef burger patty','each',0.85],['Chicken breast','each',1.2],['Rotisserie chicken (half)','half bird',2.1],['Chips','portion',0.35],['Salmon fillet','each',2.6],
          ['Pork belly','portion',1.9],['Pork ribs','half rack',2.4],['Brioche bun','each',0.25],['Garlic bread','portion',0.4],['Salad bar item','tray',3.5],['Coleslaw','kg',2.2],['Dessert','portion',1.1]].map(([name,unit,cost])=>({name,unit,cost})),
        bar:[['Lager','pint',1.45],['Cider','pint',1.6],['Bitter / ale','pint',1.3],['Soft drink (draught)','pint',0.35],['House wine','175ml',1.3],['House wine','bottle',5.5],
          ['Prosecco','glass',1.1],['Spirit','25ml',0.55],['Bottled beer','bottle',1.05],['Juice','glass',0.4],['Coffee','cup',0.25]].map(([name,unit,cost])=>({name:unit==='bottle'&&name==='House wine'?'House wine (bottle)':name,unit,cost}))
      }
    },
    // one supplier: delivers Mon/Wed/Fri; on each delivery day you order everything for the next delivery
    suppliers:[{id:'s1',name:'Brakes',cutoff:'20:00',days:[1,3,5]}],
    orderQty:{},
    stock:[
      ['Iceberg lettuce','Fresh fruit & veg','each',12,4],['Mixed salad leaves','Fresh fruit & veg','1kg box',6,2],['Tomatoes','Fresh fruit & veg','6kg box',2,1],
      ['Cucumbers','Fresh fruit & veg','each',12,12],['Red onions','Fresh fruit & veg','5kg sack',2,1],['Lemons','Fresh fruit & veg','net of 20',2,2],
      ['Corn on the cob','Fresh fruit & veg','pack of 12',4,2],['Jacket potatoes','Fresh fruit & veg','15kg sack',3,1],
      ['Semi-skimmed milk','Chilled & dairy','4 pint',8,3],['Double cream','Chilled & dairy','1L',6,6],['Grated cheddar','Chilled & dairy','2kg bag',4,1],
      ['Butter portions','Chilled & dairy','box of 100',2,2],['Coleslaw','Chilled & dairy','2.5kg tub',4,2],['Halloumi','Chilled & dairy','1kg block',3,1],
      ['Whole chickens (rotisserie)','Raw meat & poultry','case of 10',10,4],['Chicken breast fillets','Raw meat & poultry','2kg bag',6,3],
      ['Beef burgers 6oz','Raw meat & poultry','case of 48',4,1],['Pork belly','Raw meat & poultry','2kg pack',3,1],
      ['Gammon steaks','Raw meat & poultry','case of 20',3,3],['Pork rib racks','Raw meat & poultry','case of 12',4,2],
      ['Salmon fillets','Fish','case of 20',3,1],['Battered cod','Fish','case of 18',3,3],
      ['Chips','Frozen','2.5kg bag',24,9],['Onion rings','Frozen','1kg bag',8,8],['Garden peas','Frozen','2kg bag',4,2],['Vanilla ice cream','Frozen','4L tub',4,1],
      ['Brioche buns','Bakery','pack of 24',8,2],['Garlic baguettes','Bakery','pack of 10',6,6],
      ['Mayonnaise','Dry store & sauces','5L tub',2,2],['BBQ sauce','Dry store & sauces','2.27L bottle',3,1],['Gravy granules','Dry store & sauces','2kg tub',2,2],['Long grain rice','Dry store & sauces','5kg bag',2,2],
      ['Chocolate brownies','Desserts','tray of 12',3,1],['Vanilla cheesecake','Desserts','14 portions',2,1]
    ].map(([name,cat,unit,par,onHand],i)=>({id:'k'+i,name,code:String(110000+((i*7919+2741)%89000)),cat,sup:'s1',unit,par,onHand})), // demo codes, made up
    records:[],batches:[],cooling:[]
  };
}
let state,firstRun=false;
applyRail();applyTheme();
function migrate(s){
  const d=defaults().settings,S=s.settings;
  if(!S.waste)S.waste=d.waste;if(!S.modules)S.modules={...d.modules};if(!S.lists)S.lists={...d.lists};if(!S.backup)S.backup={...d.backup};if(!S.orders)S.orders={...d.orders};if(!S.dishes)S.dishes=d.dishes;if(!S.courses)S.courses=d.courses;if(!S.haccp)S.haccp={...d.haccp};if(!S.schedule.deliveryBy)S.schedule.deliveryBy='10:30';if(!S.accent)S.accent=d.accent;if(!S.probeName)S.probeName=d.probeName;if(!S.type)S.type='pub';
  const m=runMigrations(s);
  if(m.newer&&!migrate.warned){migrate.warned=true;logError('migrate',`data saved by a newer KC (schema ${s.schema}, this copy knows ${SCHEMA})`);
    setTimeout(()=>toast('This tablet\u2019s records were saved by a newer version of KC. Reload the page to update before making changes.','warn'),0)}
}
