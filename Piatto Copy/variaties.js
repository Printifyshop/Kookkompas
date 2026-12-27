// Aanvullende combinatierecepten. Alle hoeveelheden zijn voor twee volwassen porties.
const templates=[
 {c:'Nederlands',bases:['aardappel'],veg:['broccoli','sperzieboon','wortel'],protein:['kip','gehakt','zalm','ei'],season:[[],['peper:1']]},
 {c:'Italiaans',bases:['pasta'],veg:['blikTomaat','champignon','spinazie','paprika'],protein:['linzen','kip','gehakt','ei'],season:[['knoflook:6'],['ui:100']]},
 {c:'Mexicaans',bases:['rijst','wrap'],veg:['paprika','tomaat','blikTomaat'],protein:['bonen','zwart','kip','gehakt'],season:[['komijn:4'],['komijn:4','ui:100']]},
 {c:'Indiaas',bases:['rijst','aardappel'],veg:['spinazie','paprika','wortel'],protein:['kikker','linzen','kip'],season:[['curry:6'],['curry:6','kokos:200']]},
 {c:'Oost-Aziatisch',bases:['rijst'],veg:['broccoli','paprika','wortel','champignon'],protein:['tofu','kip','zalm','ei'],season:[['soja:20'],['soja:20','sesam:10']]},
 {c:'Mediterraan',bases:['couscous','pasta','aardappel'],veg:['tomaat','paprika','broccoli','spinazie'],protein:['kikker','linzen','zalm'],season:[['citroen:30'],['knoflook:6']]},
 {c:'Midden-Oosters',bases:['couscous','rijst'],veg:['wortel','paprika','tomaat'],protein:['kikker','linzen','kip'],season:[['komijn:4'],['komijn:4','citroen:30']]},
 {c:'Frans',bases:['aardappel','pasta'],veg:['champignon','sperzieboon','wortel','selderij'],protein:['linzen','kip','zalm'],season:[['ui:100'],['knoflook:6','peper:1']]},
 {c:'Amerikaans',bases:['aardappel','rijst'],veg:['paprika','tomaat','broccoli'],protein:['bonen','gehakt','kip'],season:[['ui:100'],['komijn:4']]}
];
const animal=new Set(['kip','gehakt','zalm','spek']);
const cookedNames={aardappel:'aardappels',pasta:'pasta',rijst:'rijst',couscous:'couscous',wrap:'wraps'};
const amounts={aardappel:450,pasta:180,rijst:160,couscous:160,wrap:240};
const vegNames={blikTomaat:'tomaat',sperzieboon:'sperziebonen',spinazie:'spinazie'};
const lowerName=id=>vegNames[id]||raw[id][0].toLowerCase().replace(', uitgelekt','');
function addVariation(c,base,vegetable,protein,season,cold=false){
 let entries=[[base,amounts[base]],[vegetable,vegetable==='blikTomaat'?300:250],[protein,protein==='ei'?4:animal.has(protein)?250:240],...season.map(x=>{let [id,n]=x.split(':');return [id,+n]})];
 let name=cookedNames[base]+' met '+lowerName(protein)+' en '+lowerName(vegetable);
 name=name[0].toUpperCase()+name.slice(1);
 if(season.length)name+=' · '+season.map(x=>lowerName(x.split(':')[0])).join(' en ');
 let steps=[];
 if(cold){
  steps=['Was en snijd de groenten.','Spoel de uitgelekte peulvruchten af.','Meng de groenten en peulvruchten met de vermelde smaakmakers en serveer.'];
 }else{
  steps.push(base==='wrap'?'Leg de wraps klaar volgens de verpakking.':base==='couscous'?'Bereid de couscous volgens de verpakking.':'Kook '+cookedNames[base]+' volgens de verpakking en giet zo nodig af.');
  steps.push('Was en snijd de groenten. Bereid '+lowerName(protein)+' apart waar nodig. Gaar vlees, vis en eieren volledig. Houd rauw vlees apart van groenten.');
  steps.push('Gaar de groenten in de pan met een beetje water. Voeg de bereide '+lowerName(protein)+' en smaakmakers toe.');
  steps.push(base==='wrap'?'Vul de wraps met het warme mengsel.':'Meng met '+cookedNames[base]+' en serveer.');
 }
 recipes.push({id:recipes.length,name,slots:['dinner'],cuisine:c,minutes:cold?15:30,tools:cold?['Mes','Snijplank']:['Mes','Snijplank','Kookplaat','Pan'],items:entries,steps,meat:animal.has(protein),pork:false,generated:true});
}
for(let t of templates)for(let b of t.bases)for(let v of t.veg)for(let p of t.protein)for(let f of t.season)addVariation(t.c,b,v,p,f);
// Koude alternatieven gebruiken uitsluitend eetklare groenten en peulvruchten uit blik.
for(let c of ['Mexicaans','Mediterraan','Midden-Oosters'])for(let p of ['bonen','kikker','linzen'])for(let v of ['tomaat','paprika']){
 const seasoning=c==='Mexicaans'?['komijn:2']:c==='Midden-Oosters'?['citroen:30']:['citroen:30'];
 let items=[[p,265],[v,250],...seasoning.map(x=>{let [id,n]=x.split(':');return [id,+n]})];
 recipes.push({id:recipes.length,name:'Koude salade van '+lowerName(p)+' en '+lowerName(v),slots:['dinner'],cuisine:c,minutes:15,tools:['Mes','Snijplank'],items,steps:['Was en snijd de groenten.','Spoel de peulvruchten uit blik af.','Meng met de smaakmaker en serveer.'],meat:false,pork:false,generated:true});
}
const coldByCuisine=[
 ['Nederlands',['bonen','linzen'],['tomaat','paprika'],['ui:50','olie:15']],
 ['Italiaans',['bonen','linzen','kikker'],['tomaat','paprika'],['knoflook:6','olie:15']],
 ['Mexicaans',['bonen','zwart'],['tomaat','paprika'],['komijn:4','ui:50']],
 ['Indiaas',['kikker','linzen'],['tomaat','paprika'],['curry:4','citroen:30']],
 ['Oost-Aziatisch',['bonen','kikker'],['paprika','wortel'],['soja:20','sesam:10']],
 ['Mediterraan',['kikker','linzen','bonen'],['tomaat','paprika'],['citroen:30','olie:15']],
 ['Midden-Oosters',['kikker','linzen'],['tomaat','paprika'],['komijn:4','citroen:30']],
 ['Frans',['linzen','bonen'],['tomaat','paprika'],['ui:50','citroen:30']],
 ['Amerikaans',['bonen','zwart'],['tomaat','paprika'],['ui:50','olie:15']]
];
for(let [c,ps,vs,season] of coldByCuisine)for(let p of ps)for(let v of vs){
 let items=[[p,265],[v,250],...season.map(x=>{let [id,n]=x.split(':');return [id,+n]})];
 recipes.push({id:recipes.length,name:'Salade van '+lowerName(p)+' en '+lowerName(v),slots:['dinner'],cuisine:c,minutes:15,tools:['Mes','Snijplank'],items,steps:['Gebruik peulvruchten uit blik die direct eetbaar zijn. Giet af en spoel.','Was en snijd de groenten en eventuele smaakmakers.','Meng alle ingrediënten en serveer.'],meat:false,pork:false,generated:true});
}
