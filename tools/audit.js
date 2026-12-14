// Sanity-check per-person quantities: node tools/audit.js
const fs=require('fs'),path=require('path');global.window={RECIPES:[]};
const dir=path.join(__dirname,'..','data');
fs.readdirSync(dir).filter(f=>f.endsWith('.js')).sort().forEach(f=>eval(fs.readFileSync(path.join(dir,f),'utf8')));
for(const [id,e] of Object.entries(window.EGGS||{})){const b=window.RECIPES.find(x=>x.id===id);window.RECIPES.push({...b,...e,id:id+'~egg'})} // also check the with-egg versions
const out=[];
for(const r of window.RECIPES){
  // the fruit a dessert is named after must be a real amount, not a garnish
  for(const [w,re] of [['apricot','apricot'],['mango','mango'],['strawberr','strawberr'],['blueberr','blueberr'],['raspberr','raspberr'],['banana','banana'],['apple','apple'],['pineapple','pineapple'],['cherr','cherr'],['guava','guava'],['peach','peach'],['kiwi','kiwi'],['fig','fig'],['litchi','litchi|lychee'],['sitaphal','sitaphal|custard apple'],['chikoo','chikoo|sapota'],['jackfruit','jackfruit']]){
    if(!new RegExp('\\b'+w,'i').test(r.n)||/jelly|candy|crystals/i.test(r.n))continue;const R=new RegExp(re,'i');
    const h=r.i.filter(x=>R.test(x[0].replace(/\(for [^)]*\)/i,""))&&!/essence|extract|jelly|colour|jam|syrup|sauce/i.test(x[0])).reduce((a,x)=>a+(x[2]==='pc'?(x[4]||20)*x[1]:x[1]),0);
    if(h<12)out.push(`${r.id}: only ${h} g of ${w} per serving`)}
  const tot=r.i.reduce((a,x)=>a+(/for boiling/i.test(x[0])?0:x[2]==='pc'?(x[4]||0)*x[1]:x[1]),0);
  const drink=/Coffee|Tea|Shake|Drinks/.test(r.c);
  const sweet=/sweet|dessert|Cakes|Cookies|Coffee|Tea|Shake/i.test(r.c)||/sugar|jaggery/i.test(r.i.map(x=>x[0]).join());
  if(tot<(/Pachadi/.test(r.c)?10:40)||tot>(drink?700:900))out.push(`${r.id}: total ${tot.toFixed(0)} g per person`);
  for(const [n,q,u,m,g] of r.i){
    if(!(q>0))out.push(`${r.id}: ${n} qty ${q}`);
    if(/^salt/i.test(n)&&((q<0.3&&!sweet)||q>4))out.push(`${r.id}: salt ${q} g`);
    if(/chilli powder|turmeric|garam masala|cumin|mustard seed|pepper/i.test(n)&&u==='g'&&q>4)out.push(`${r.id}: ${n} ${q} g`);
    if(u==='pc'&&q>0&&q<0.05)out.push(`${r.id}: ${n} ${q} pc (tiny)`);
    if(m&&g&&u!=='pc'&&/tsp/.test(m)&&q/g>6)out.push(`${r.id}: ${n} = ${(q/g).toFixed(1)} tsp per person`);
  }
}
console.log(out.join('\n')||'all good',`\n${out.length} flags / ${window.RECIPES.length} recipes`);
