// Sanity-check per-person quantities: node tools/audit.js
const fs=require('fs'),path=require('path');global.window={RECIPES:[]};
const dir=path.join(__dirname,'..','data');
fs.readdirSync(dir).filter(f=>f.endsWith('.js')).sort().forEach(f=>eval(fs.readFileSync(path.join(dir,f),'utf8')));
for(const [id,e] of Object.entries(window.EGGS||{})){const b=window.RECIPES.find(x=>x.id===id);window.RECIPES.push({...b,...e,id:id+'~egg'})} // also check the with-egg versions
const out=[];
for(const r of window.RECIPES){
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
