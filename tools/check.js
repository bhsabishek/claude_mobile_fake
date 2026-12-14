// Validates recipe data: units, measures, step codes and {ingredient} references.
global.window={};for(const f of require('fs').readdirSync(__dirname+'/../data').filter(f=>f.endsWith('.js')).map(f=>f.slice(0,-3)))require('../data/'+f+'.js');
for(const [id,e] of Object.entries(window.EGGS||{})){const b=window.RECIPES.find(x=>x.id===id);window.RECIPES.push({...b,...e,id:id+'~egg'})} // also check the with-egg versions
const R=window.RECIPES,ids=new Set();let bad=0;const err=(r,m)=>{bad++;console.log(r.id,':',m)};
for(const r of R){if(ids.has(r.id))err(r,'dup id');ids.add(r.id);
 for(const k of ['n','c','cu','t','l','v','col','d','i','s'])if(r[k]==null)err(r,'missing '+k);
 for(const x of r.i){if(!['g','ml','pc'].includes(x[2]))err(r,'unit '+x);if(x[2]!=='pc'&&!(x[3]&&x[4]>0))err(r,'measure '+x);if(!(x[1]>0))err(r,'qty '+x)}
 for(const s of r.s){const [c,t]=s.split('|');if(!'cfpkmonbws'.includes(c)||c.length!==1||!t)err(r,'step '+s);
  for(const m of t.matchAll(/\{([^}]+)\}/g)){const k=m[1].toLowerCase();if(!r.i.some(x=>x[0].toLowerCase().includes(k)))err(r,'ref '+m[1])}}}
const by={};R.forEach(r=>by[r.c]=(by[r.c]||0)+1);console.log(R.length,'recipes',by,'problems',bad);
