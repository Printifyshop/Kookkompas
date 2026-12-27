const $=id=>document.getElementById(id);
const defaults=()=>({adults:2,kids:0,budget:150,cuisines:[],veg:false,porkfree:false,minutes:60,allergies:[],dislikes:[],tools:['Mes','Snijplank','Kookplaat','Pan','Koekenpan','Oven','Ovenplaat'],pantry:{}});
let draft=defaults(),plan=null,prep={},bought={},activePage='settings',detailIndex=-1;
try{
 let state=JSON.parse(localStorage.getItem('piattoPlannerV5')||localStorage.getItem('piattoPlannerV4')||'null');
 if(state){
  draft={...defaults(),...state.draft};
  if(!Array.isArray(draft.cuisines))draft.cuisines=[];
  plan=state.plan;
  if(plan&&(!plan.settings||!Array.isArray(plan.entries)||plan.entries.length!==7||plan.entries.some(e=>!recipes[e.id]||e.slot!=='dinner')||!Array.isArray(plan.settings.cuisines)))plan=null;
  prep=state.prep||{};bought=state.bought||{};
 }
}catch{draft=defaults();plan=null}
function persist(){try{localStorage.setItem('piattoPlannerV5',JSON.stringify({draft,plan,prep,bought}))}catch{}}
const eur=n=>new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'}).format(n);
const fmt=n=>new Intl.NumberFormat('nl-NL',{maximumFractionDigits:1}).format(n);
const pages=[['settings','Instellen'],['week','Weekplanning'],['shop','Boodschappen'],['book','Recepten'],['sources','Prijsbronnen']];
$('nav').innerHTML=pages.map(([id,n])=>'<button id="nav-'+id+'" type="button">'+n+'</button>').join('');
pages.forEach(([id])=>$('nav-'+id).addEventListener('click',()=>show(id)));
function show(id){
 if((id==='week'||id==='shop')&&(!plan||plan.version!==6||JSON.stringify(plan.settings)!==JSON.stringify(draft))){generate(id);return}
 pages.forEach(([p])=>{$(p).hidden=p!==id;$('nav-'+p).classList.toggle('active',p===id)});
 activePage=id;if(id==='week')drawWeek();if(id==='shop')drawShopping();if(id==='book')drawBook();if(id==='sources')drawSources();window.scrollTo(0,0)
}
$('makePlan').addEventListener('click',()=>generate('week'));
$('newPlan').addEventListener('click',()=>generate('week'));
$('goShop').addEventListener('click',()=>show('shop'));
$('goSettings').addEventListener('click',()=>show('settings'));
$('quickWeek').addEventListener('click',()=>show('week'));
$('quickShop').addEventListener('click',()=>show('shop'));
function set(k,v){draft[k]=v;persist()}
function step(k,d){set(k,Math.max(0,Math.min(5,draft[k]+d)));drawNumbers()}
function drawNumbers(){$('adultsN').textContent=draft.adults;$('kidsN').textContent=draft.kids;$('budgetN').textContent=eur(draft.budget)}
function toggle(list,id,on){let a=draft[list];draft[list]=on?[...new Set([...a,id])]:a.filter(x=>x!==id);persist();if(list==='dislikes')$('disCount').textContent=draft.dislikes.length+' ingrediënten uitgesloten'}
function filterChecks(container,values,key){$(container).innerHTML=values.map(v=>'<label><input type="checkbox" '+(draft[key].includes(v)?'checked':'')+' onchange="toggle(\''+key+'\',\''+v+'\',this.checked)"> '+v+'</label>').join('')}
function drawDislikes(){let q=$('disSearch').value.toLowerCase();$('dislikes').innerHTML=Object.entries(raw).filter(([id,r])=>r[0].toLowerCase().includes(q)).sort((a,b)=>a[1][0].localeCompare(b[1][0],'nl')).map(([id,r])=>'<label><input type="checkbox" '+(draft.dislikes.includes(id)?'checked':'')+' onchange="toggle(\'dislikes\',\''+id+'\',this.checked)"> '+r[0]+'</label>').join('');$('disCount').textContent=draft.dislikes.length+' ingrediënten uitgesloten'}
function drawPantry(){let q=$('panSearch').value.toLowerCase();$('pantry').innerHTML=Object.entries(raw).filter(([id,r])=>r[0].toLowerCase().includes(q)).sort((a,b)=>a[1][0].localeCompare(b[1][0],'nl')).map(([id,r])=>'<div class="pantryrow"><label for="pan-'+id+'">'+r[0]+'</label><span><input id="pan-'+id+'" type="number" min="0" step="'+(r[1]==='st'?1:10)+'" value="'+(draft.pantry[id]||0)+'" oninput="pantrySet(\''+id+'\',this.value)"> '+r[1]+'</span></div>').join('')}
function pantrySet(id,v){let n=Math.max(0,Number(v)||0);draft.pantry[id]=raw[id][1]==='st'?Math.floor(n):n;persist()}
function initSettings(){['budget','minutes'].forEach(k=>$(k).value=draft[k]);['veg','porkfree'].forEach(k=>$(k).checked=draft[k]);drawNumbers();filterChecks('cuisines',cuisines,'cuisines');filterChecks('allergens',allergens,'allergies');filterChecks('equipment',equipment,'tools');drawDislikes();drawPantry()}
function eligible(r,p,slot){return r.slots.includes(slot)&&r.minutes<=p.minutes&&(!p.veg||!r.meat)&&(!p.porkfree||!r.pork)&&(!p.cuisines.length||p.cuisines.includes(r.cuisine))&&r.tools.every(t=>p.tools.includes(t))&&r.items.every(([id])=>!p.dislikes.includes(id)&&!raw[id][4].some(a=>p.allergies.includes(a)))}
// raw[id][3] is the price array; allergens are at index 4 in the source rows.
const dayNames=['Maandag','Dinsdag','Woensdag','Donderdag','Vrijdag','Zaterdag','Zondag'];
const slotNames={dinner:'Avondeten'};

const clone=x=>JSON.parse(JSON.stringify(x));
function slots(p){return Array.from({length:7},(_,day)=>({day,slot:'dinner'}))}
function quantities(r,p){let factor=(p.adults+p.kids*.65)/2;return r.items.map(([id,n])=>[id,raw[id][1]==='st'?Math.ceil(n*factor-1e-8):Math.ceil(n*factor*10)/10])}
function packCount(id,need,p){return Math.max(0,Math.ceil((need-(+p.pantry[id]||0)-1e-8)/raw[id][2]))}
function unitCost(id,p){return Math.round(raw[id][3][0]*100)}
function basket(entries,p){let need={};entries.forEach(e=>quantities(recipes[e.id],p).forEach(([id,n])=>need[id]=(need[id]||0)+n));let rows=Object.entries(need).map(([id,n])=>({id,need:n,packs:packCount(id,n,p)}));let cents=rows.reduce((s,r)=>s+r.packs*unitCost(r.id,p),0);return {rows,cents}}
function marginal(r,p,used){return quantities(r,p).reduce((s,[id,n])=>{let old=used[id]||0;return s+(packCount(id,old+n,p)-packCount(id,old,p))*unitCost(id,p)},0)}
function addUsed(r,p,used){quantities(r,p).forEach(([id,n])=>used[id]=(used[id]||0)+n)}
function candidates(p,slot){
 let matches=recipes.filter(r=>eligible(r,p,slot));
 let curated=matches.filter(r=>!r.generated),extra=matches.filter(r=>r.generated);
 // Neem ook goedkope variaties mee, zodat de budgetberekening ze kan kiezen.
 if(extra.length<=48)return curated.concat(extra);
 let cheap=extra.map(r=>[r,marginal(r,p,{})]).sort((a,b)=>a[1]-b[1]).slice(0,12).map(x=>x[0]);
 let rest=extra.filter(r=>!cheap.includes(r)),spread=Array.from({length:36},(_,i)=>rest[Math.floor(i*rest.length/36)]);
 return curated.concat(cheap,spread);
}
// De planner vergelijkt hele weken. Dezelfde bonen tellen ook bij andere
// receptnamen als herhaling van dezelfde eiwitbron.
const proteinIds=['kip','gehakt','zalm','tofu','ei','spek','bonen','zwart','kikker','linzen','kaas'];
const pulses=['bonen','zwart','kikker','linzen'];
const vegIds=['broccoli','sperzieboon','wortel','tomaat','blikTomaat','paprika','spinazie','champignon','selderij','ui'];
const starchIds=['aardappel','pasta','rijst','couscous','wrap'];
function features(r){
 let ids=r.items.map(x=>x[0]),protein=proteinIds.find(id=>ids.includes(id))||null;
 return {protein,group:pulses.includes(protein)?'peulvruchten':protein,
  vegetables:ids.filter(id=>vegIds.includes(id)),starch:starchIds.find(id=>ids.includes(id))||null,cuisine:r.cuisine};
}
function planDinners(pool,p){
 let f=new Map(pool.map(r=>[r.id,features(r)])),costCache=new Map();
 function cost(ids){
  let key=ids.slice().sort((a,b)=>a-b).join(',');
  if(!costCache.has(key))costCache.set(key,basket(ids.map(id=>({id})),p).cents);
  return costCache.get(key);
 }
 function score(ids){
  let total=cost(ids),over=Math.max(0,total-p.budget*100),penalty=0;
  let dishes={},groups={},proteins={},vegetables={},starches={},regions={},previous=null;
  function repeat(map,key,weight){if(!key)return;let n=map[key]||0;penalty+=weight*n*n;map[key]=n+1}
  for(let id of ids){
   let x=f.get(id);
   repeat(dishes,id,900);repeat(groups,x.group,130);repeat(proteins,x.protein,55);
   x.vegetables.forEach(v=>repeat(vegetables,v,16));
   repeat(starches,x.starch,22);repeat(regions,x.cuisine,22);
   if(!x.protein)penalty+=350;
   if(previous){
    if(previous.group&&previous.group===x.group)penalty+=210;
    if(previous.starch&&previous.starch===x.starch)penalty+=45;
    if(previous.vegetables.some(v=>x.vegetables.includes(v)))penalty+=35;
   }
   previous=x;
  }
  return (over?1000000+over*100:0)+penalty+total*.015;
 }
 let best=null,bestScore=Infinity,seeds=[];
 // Meerdere starts met willekeurige volgorde bij vrijwel gelijke scores.
 for(let trial=0;trial<24;trial++){
  let ids=[];
  for(let day=0;day<7;day++){
   let choice=pool[0].id,low=Infinity;
   for(let r of pool){
    let value=score(ids.concat(r.id))+Math.random()*(trial?130:0);
    if(value<low){low=value;choice=r.id}
   }
   ids.push(choice);
  }
  seeds.push([score(ids),ids]);
 }
 seeds.sort((a,b)=>a[0]-b[0]);
 // Verbeter de beste weekvoorstellen door dagen en gerechten te wisselen.
 for(let [,initial] of seeds.slice(0,6)){
  let ids=initial.slice(),current=score(ids);
  for(let pass=0;pass<2;pass++){
   for(let day=0;day<7;day++){
    let chosen=ids[day],low=current;
    for(let r of pool){
     let next=ids.slice();next[day]=r.id;let value=score(next);
     if(value<low-1e-6){low=value;chosen=r.id}
    }
    ids[day]=chosen;current=low;
   }
   for(let a=0;a<7;a++)for(let b=a+1;b<7;b++){
    let next=ids.slice();[next[a],next[b]]=[next[b],next[a]];let value=score(next);
    if(value<current-1e-6){ids=next;current=value}
   }
  }
  if(current<bestScore){bestScore=current;best=ids}
 }
 return best;
}
function generate(target='week'){
 let p=clone(draft),err=$('error');err.textContent='';
 if(p.adults+p.kids===0){err.className='warn';err.textContent='Kies minstens één volwassene of kind.';show('settings');return}
 let pool=candidates(p,'dinner');
 if(!pool.length){
  err.className='warn';err.textContent='Met deze combinatie is geen passend recept beschikbaar. Controleer vooral de aangevinkte keukenspullen en keukenvoorkeur. Allergieën en niet-geluste ingrediënten worden nooit automatisch genegeerd.';
  show('settings');err.scrollIntoView({block:'center'});return
 }
 let ids=planDinners(pool,p),entries=ids.map((id,day)=>({day,slot:'dinner',id}));
 if(plan){try{localStorage.setItem('piattoVorigeWeek',JSON.stringify({plan,prep,bought}))}catch{}}
 plan={version:6,settings:p,entries,created:new Date().toISOString()};prep={};bought={};err.className='';persist();show(target);
}
function budgetMessage(cents,p){let diff=cents-p.budget*100;return diff>0?'<div class="warn">De gevonden planning ligt '+eur(diff/100)+' boven je budget. Probeer meer voorraad in te vullen of pas je voorkeuren aan.</div>':'<div class="ok">Binnen het ingestelde budget · '+eur(-diff/100)+' over volgens de voorbeeldprijzen.</div>'}
function drawWeek(){
 if(!plan)return;let p=plan.settings,b=basket(plan.entries,p);
 let diversity=new Set(plan.entries.map(e=>features(recipes[e.id]).protein).filter(Boolean)).size;
 $('weekSummary').innerHTML='<div class="card"><div class="eyebrow">GESCHATTE WINKELKOSTEN</div><div class="metric">'+eur(b.cents/100)+'</div><div class="row"><span class="chip">Prijsreferentie AH</span><span class="chip">'+diversity+' verschillende eiwitbronnen</span><span class="chip">'+p.adults+' volwassenen · '+p.kids+' kinderen</span><span class="chip">Budget '+eur(p.budget)+'</span></div>'+budgetMessage(b.cents,p)+'</div>';
 $('days').innerHTML=dayNames.map((day,d)=>'<article class="card"><h3>'+day+'</h3>'+plan.entries.map((e,i)=>e.day===d?mealButton(e,i):'').join('')+'</article>').join('');
}
function mealButton(e,i){let r=recipes[e.id];return '<button class="meal" onclick="openMeal('+i+')"><span class="plate" aria-hidden="true">'+foodArt(r)+'</span><span><small>'+slotNames[e.slot]+'</small><b>'+r.name+'</b><small>'+r.minutes+' min · '+eur(recipeCents(r,plan.settings)/100)+' gebruikt · Bekijk recept</small></span></button>'}
function emoji(r){let n=r.name.toLowerCase();return n.includes('pasta')?'🍝':n.includes('rijst')?'🍚':n.includes('brood')?'🥪':n.includes('wrap')?'🌯':n.includes('soep')?'🥣':n.includes('aardappel')?'🥔':n.includes('havermout')?'🥣':n.includes('yoghurt')?'🍎':n.includes('salade')?'🥗':'🍲'}
function foodArt(r){
 let ids=r.items.map(x=>x[0]),base=ids.includes('pasta')?'#c86b3e':ids.includes('rijst')?'#d9aa50':ids.includes('brood')||ids.includes('wrap')?'#c59b62':ids.includes('aardappel')?'#d6b458':ids.includes('yoghurt')||ids.includes('havermout')?'#ddc69a':'#93a464';
 let dots=Array.from({length:28},(_,j)=>{let a=j*2.39996,rad=Math.sqrt(j/28)*28,x=40+Math.cos(a)*rad,y=40+Math.sin(a)*rad;return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+(3+j%3)+'" ry="'+(2+j%2)+'" transform="rotate('+j*29+' '+x+' '+y+')" fill="'+(j%7===0?'#668347':j%5===0?'#b84d35':base)+'"/>'}).join('');
 return '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="39" fill="#fff8e9"/><circle cx="40" cy="40" r="32" fill="#ebd5af" stroke="#d4b88e"/>'+dots+'</svg>'
}
function openMeal(i){detailIndex=i;renderDetail();if(!$('detail').open)$('detail').showModal()}
function renderDetail(){
 let e=plan.entries[detailIndex],r=recipes[e.id],p=plan.settings;
 $('detailBody').innerHTML='<div class="eyebrow">'+dayNames[e.day]+' · '+slotNames[e.slot]+'</div><h2>'+r.name+'</h2><p>'+r.cuisine+' · '+r.minutes+' min · '+p.adults+' volwassenen en '+p.kids+' kinderen</p><p><small>Benodigd keukenmateriaal · '+r.tools.join(', ')+'</small></p><p>Geschatte waarde gebruikt · '+eur(recipeCents(r,p)/100)+'</p><h3>Ingrediënten</h3>'+quantities(r,p).map(([id,n])=>'<label class="line checkline"><input type="checkbox" '+(prep[detailIndex+'-'+id]?'checked':'')+' onchange="checkPrep('+detailIndex+',\''+id+'\',this.checked)"> '+raw[id][0]+' · '+fmt(n)+' '+raw[id][1]+' · '+eur(n/raw[id][2]*raw[id][3][0])+'</label>').join('')+'<h3>Bereiding</h3><ol>'+r.steps.map(t=>'<li>'+t+'</li>').join('')+'</ol><h3>Wissel dit gerecht</h3><label>Alternatief <select id="alternative">'+candidates(p,e.slot).filter(a=>a.id!==r.id).map(a=>'<option value="'+a.id+'">'+a.name+'</option>').join('')+'</select></label><button '+(candidates(p,e.slot).length<2?'disabled':'')+' onclick="swapMeal()">Vervang maaltijd</button><p id="swapStatus" role="status"></p>';
}
function checkPrep(i,id,v){prep[i+'-'+id]=v;persist()}
function swapMeal(){
 let id=+$('alternative').value,i=detailIndex,p=plan.settings,e=plan.entries[i];if(!candidates(p,e.slot).some(r=>r.id===id)||id===e.id)return;
 let next=plan.entries.map((x,j)=>j===i?{...x,id}:x),oldCost=basket(plan.entries,p).cents,newCost=basket(next,p).cents;
 if(newCost>p.budget*100&&newCost>oldCost&&!confirm('Deze wissel brengt het totaal op '+eur(newCost/100)+'. Toch wisselen?'))return;
 plan.entries=next;Object.keys(prep).filter(k=>k.startsWith(i+'-')).forEach(k=>delete prep[k]);bought={};persist();renderDetail();drawWeek();$('swapStatus').textContent='Gewisseld. Nieuw totaal '+eur(newCost/100)+'.';
}
function drawShopping(){
 if(!plan)return;let p=plan.settings,b=basket(plan.entries,p);
 $('shopSummary').innerHTML='<div class="card"><div class="metric">'+eur(b.cents/100)+'</div><p>Geschatte kosten · '+b.rows.reduce((s,r)=>s+r.packs,0)+' verpakkingen</p>'+budgetMessage(b.cents,p)+'</div>';
 let buy=b.rows.filter(r=>r.packs>0).sort((a,b)=>raw[a.id][0].localeCompare(raw[b.id][0],'nl')),have=b.rows.filter(r=>r.packs===0);
 $('shopping').innerHTML='<div class="card"><h3>In de winkel</h3>'+(buy.map(r=>'<label class="line checkline"><input type="checkbox" '+(bought[r.id]?'checked':'')+' onchange="checkBuy(\''+r.id+'\',this.checked)"> <b>'+raw[r.id][0]+'</b> · '+r.packs+' × '+fmt(raw[r.id][2])+' '+raw[r.id][1]+' · '+eur(r.packs*unitCost(r.id,p)/100)+'<br><small>Recepten vragen '+fmt(r.need)+' '+raw[r.id][1]+' · voorraad '+fmt(p.pantry[r.id]||0)+' '+raw[r.id][1]+'</small></label>').join('')||'<p>Alles is volgens je voorraad aanwezig.</p>')+'</div><div class="card"><h3>Uit eigen voorraad</h3>'+have.map(r=>'<div class="line">'+raw[r.id][0]+' · '+fmt(r.need)+' '+raw[r.id][1]+'</div>').join('')+'</div>';
}
function checkBuy(id,v){bought[id]=v;persist()}
function clearShopping(){bought={};persist();drawShopping()}
function drawBook(){let q=$('bookSearch').value.toLowerCase();$('bookList').innerHTML=recipes.filter(r=>r.name.toLowerCase().includes(q)).map(r=>'<article class="card"><div class="plate">'+foodArt(r)+'</div><h3>'+r.name+'</h3><p>'+r.minutes+' min · '+r.cuisine+'</p><details><summary>Ingrediënten en recept</summary><p>Voor 2 volwassen porties</p><ul>'+r.items.map(([id,n])=>'<li>'+raw[id][0]+' · '+n+' '+raw[id][1]+'</li>').join('')+'</ul><ol>'+r.steps.map(s=>'<li>'+s+'</li>').join('')+'</ol><small>Bekende allergenen: '+([...new Set(r.items.flatMap(([id])=>raw[id][4]))].join(', ')||'Geen in de database vermeld')+'. Controleer productetiketten.</small></details></article>').join('')}
function recipeCents(r,p){return quantities(r,p).reduce((s,[id,n])=>s+n/raw[id][2]*unitCost(id,p),0)}
function drawSources(){
 $('sourceList').innerHTML=Object.entries(raw).sort((a,b)=>a[1][0].localeCompare(b[1][0],'nl')).map(([id,r])=>'<details class="card"><summary><b>'+r[0]+'</b> · '+eur(r[3][0])+' per rekenverpakking van '+r[2]+' '+r[1]+'</summary><p>Bronprijzen per '+(r[1]==='ml'?'liter':r[1]==='st'?'stuk':'kg')+'</p><ul>'+priceRefs[id].map(([rate,url])=>'<li><a href="'+url+'" target="_blank" rel="noopener">'+eur(rate)+' · productpagina</a></li>').join('')+'</ul></details>').join('')
}
initSettings();show(plan?'week':'settings');

// Het omslag is een gewone introductiepagina.
$('openPlanner').addEventListener('click',()=>{
 document.body.classList.remove('cover-open');
 window.scrollTo(0,0);
 $('backCover').focus();
});
$('backCover').addEventListener('click',()=>{
 document.body.classList.add('cover-open');
 window.scrollTo(0,0);
 $('openPlanner').focus();
});
