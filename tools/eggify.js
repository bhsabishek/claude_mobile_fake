// Builds the traditional WITH-EGG version of recipes whose stored version is eggless.
// eggify(recipe) -> {i:[[name,qty]...], s:[...], d} or null. Ingredient tuples are [name, qty] (units resolved later).
// Rules: generic swaps (curd binder -> eggs, aquafaba -> egg whites, pastry cream -> yolk custard, cookie milk -> egg)
// plus per-recipe overrides in OVR for dishes whose method changes (custards, curds, tiramisu, mousse...).
const SAVOURY=/Pappu|Pulusu|Charu|Sambar|Kooralu|Vankaya|Curd dishes|Pachadi|Brahmin|Dals|Curries|South Indian|Rice & breads|Chutneys|Telugu|Breakfast|Snacks|Indian sweets/;
// dishes that are traditionally egg-free even though they contain curd/aquafaba-like ingredients
const NOEGG=new Set(['basbousa','luqaimat','jalebi-with-rabri','jalebi-cheesecake','gulab-jamun-with-ice-cream','sizzling-gulab-jamun','gulab-jamun-trifle','gulab-jamun-cake-x',
 'korean-hotteok','edible-cookie-dough','malpua-with-rabri','hung-curd-dip','tea-cake','naan','bhatura','kulcha','pav','dahi-vada']);
const lcRef=s=>'{'+s.toLowerCase()+'}';
const sfxOf=n=>{const m=n.match(/ (\([^()]*\))$/);return m&&!/^\((yogurt|reduced|chickpea water)\)$/.test(m[1])?' '+m[1]:''};
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function swapRef(steps,from,to){const re=new RegExp(esc(lcRef(from)),'gi');return steps.map(t=>t.replace(re,lcRef(to)))}
function dropRef(t,ref){const r=esc(lcRef(ref));return t.replace(new RegExp(', (\\{[^}]+\\}) and '+r,'gi'),' and $1').replace(new RegExp(', '+r+'(?=,| and)','gi'),'').replace(new RegExp(',? and '+r,'gi'),'').replace(new RegExp(r+' and ','gi'),'').replace(new RegExp(r+', ','gi'),'').replace(new RegExp(' ?(with )?'+r,'gi'),'')}
const DESC={zabaglione:'Warm Italian custard: egg yolks whisked with sugar and orange juice into a light, foamy cream, spooned over berries.','dutch-baby-pancake':'A big, eggy pancake baked in a very hot skillet till it puffs up high, served with lemon and sugar.'};
const eggD=(d,id)=>{if(DESC[id])return DESC[id];d=d.replace(/\bEggless,? (and )?set with[^.]*\.\s*/g,'').replace(/Eggless and alcohol-free/,'Alcohol-free').replace(/, made eggless with [^:,.]*/gi,'').replace(/aquafaba meringue/gi,'meringue').replace(/whipped aquafaba/gi,'whipped egg whites').replace(/\beggless (?=[a-z])/gi,'').replace(/ in a creamy dressing/,' in a creamy Caesar dressing');
 const k=d.split(/(?<=\.)\s+/).filter(x=>!/eggless|aquafaba|egg-free|no eggs|instead of egg|replaces? (the )?egg|without egg|egg replacer/i.test(x)).join(' ')||d;return k.charAt(0).toUpperCase()+k.slice(1)};

// ---------- generic rules ----------
function generic(r,I,S){let ch=false;
 for(const [a,b] of RENAME){if(find(I,a)>=0){S=sub(I,S,a,b);ch=true}}
 for(const x of I.slice())if(/\(egg replacer\)$/.test(x[0])){const q=/^Milk/.test(x[0])?x[1]*1.2:x[1]*1.25;S=sub(I,S,x[0],'Eggs',q);S=S.map(t=>t.replace(/\{egg replacer\}/gi,'{eggs}'));ch=true}
const names=I.map(x=>x[0]);const has=re=>names.some(n=>re.test(n));
 const baked=S.some(t=>/^[of]\|/.test(t))&&has(/flour|maida|semolina|oats|bread/i);
 // R1: curd used as the egg replacer in a batter or dough
 if(baked&&!NOEGG.has(r.id)&&!SAVOURY.test(r.c)){
  for(const x of I)if(/^Curd \((yogurt|for [^)]*)\)$/.test(x[0])&&!/choux/.test(x[0])){const nn='Eggs'+(/for /.test(x[0])?' '+x[0].match(/\(for [^)]*\)/)[0]:'');S=swapRef(S,x[0],nn);x[0]=nn;x[1]=+(x[1]*1.25).toFixed(2);ch=true}}
 // choux: classic paste is bound with whole eggs only
 if(find(I,'Curd (for choux)')>=0){const fl=I.filter(x=>/\(for choux\)$/.test(x[0])&&/flour|Cornflour/i.test(x[0])).reduce((a,x)=>a+x[1],0);S=sub(I,S,'Curd (for choux)','Eggs (for choux)',+(fl*1.6).toFixed(1));if(find(I,'Baking powder (for choux)')>=0){S=S.map(t=>t.replace(', then {baking powder (for choux)},',','));S=del(I,S,'Baking powder (for choux)')};ch=true}
 // R2: aquafaba -> egg whites
 for(const x of I)if(/^Aquafaba/.test(x[0])&&!NOEGG.has(r.id)){const nn='Egg whites'+sfxOf(x[0]);const f=/reduced/.test(x[0])?1.2:1;S=swapRef(S,x[0],nn);x[0]=nn;x[1]=+(x[1]*f).toFixed(2);ch=true;
  S=S.filter(t=>!/^p\|(Reduce|Simmer) (the )?(aquafaba|chickpea water)/i.test(t)).map(t=>t.replace(/whipped aquafaba/gi,'whipped egg whites').replace(/aquafaba/gi,'egg white'))}
 // R3: pastry cream made with custard powder -> classic yolk pastry cream
 S=S.map(t=>{const m=t.match(/^p\|Pastry cream: whisk \{custard powder( \([^)]*\))?\}/i);if(!m)return t;const sx=m[1]||'';const k=I.findIndex(x=>x[0].toLowerCase()==='custard powder'+sx.toLowerCase());if(k<0)return t;
  const cp=I[k][1],nm=n=>I.find(x=>x[0].toLowerCase()===(n+sx).toLowerCase());const base=I[k][0].replace(/^Custard powder/,'');
  I.splice(k,1,['Egg yolks'+base,+(cp*1.8).toFixed(2)],['Cornflour'+base,+(cp*0.7).toFixed(2)]);ch=true;
  const milk=nm('milk'),sug=nm('sugar'),but=nm('butter'),van=nm('vanilla essence');
  return 'p|Pastry cream: whisk {egg yolks'+sx.toLowerCase()+'}'+(sug?', '+lcRef(sug[0]):'')+' and {cornflour'+sx.toLowerCase()+'} till pale. Bring '+(milk?lcRef(milk[0]):'the milk')+' to a boil and pour it slowly into the yolks, whisking all the time. Return to the pan and cook, whisking, till thick and it bubbles for 1 minute (3 min).'+(but||van?' Beat in '+[but,van].filter(Boolean).map(x=>lcRef(x[0])).join(' and ')+'.':'')+' Press cling film on the surface and chill (60 min).'});
 // R4: cookie dough bound with milk -> egg
 if(/Cookies and biscuits|Cookies & pastries/.test(r.c)||/cookie/i.test(r.n)){const k=I.findIndex(x=>x[0]==='Milk'&&x[1]<=8);if(k>=0&&S.some(t=>/beat in \{milk\}/i.test(t))){I[k]=['Eggs',+(I[k][1]*1.2).toFixed(2)];S=swapRef(S,'Milk','Eggs');ch=true}}
 // crêpes: classic batter has eggs
 if(/cr[eê]pe/i.test(r.n)&&find(I,'Eggs')<0&&find(I,'Cornflour')>=0&&!/Custard/i.test(I.map(x=>x[0]).join())){const fl=I.find(x=>/^All-purpose flour/.test(x[0]));if(fl){const k=S.findIndex(t=>t.includes(lcRef(fl[0]))&&t.includes('{milk}'));if(k>=0){S=del(I,S,'Cornflour');I.push(['Eggs',+(fl[1]*0.9).toFixed(1)]);S[k]=S[k].replace('{milk}','{eggs}, {milk}');ch=true}}}
 // baked cheesecake: beat eggs in
 {const k=S.findIndex(t=>/on low till smooth\. Do not whip in air\./.test(t));if(k>=0&&find(I,'Eggs')<0){I.push(['Eggs',+(get(I,'Cream cheese')*0.25).toFixed(1)]);S.splice(k+1,0,'m|Beat in {eggs} a little at a time on low speed, just till mixed in.');ch=true}}
 // lemon curd made with cornflour -> classic egg curd
 {const k=S.findIndex(t=>/^p\|Lemon curd: whisk \{cornflour \(for curd\)\}/.test(t));if(k>=0){const w=get(I,'Water (for curd)');S=del(I,S,'Cornflour (for curd)');S=del(I,S,'Turmeric (for colour)');I.splice(find(I,'Water (for curd)'),1,['Eggs (for curd)',+(get(I,'Lemon juice (for curd)')*1.6).toFixed(1)]);
  const j=S.findIndex(t=>/^p\|Lemon curd/.test(t));S.splice(j,2,'p|Lemon curd: whisk {eggs (for curd)}, {sugar (for curd)}, {lemon juice (for curd)} and {lemon zest (for curd)} in a pan on low heat, whisking all the time, till thick enough to coat a spoon (8 min). Do not boil.','m|Off the heat whisk in {butter (for curd)} and strain.');ch=true}}
 // red velvet: eggs alongside the buttermilk
 {const k=find(I,'Buttermilk (curd + milk)');if(k>=0&&baked&&find(I,'Eggs')<0){I.push(['Eggs',+(I[k][1]*0.4).toFixed(1)]);S=S.map(t=>t.replace('{buttermilk (curd + milk)}','{buttermilk (curd + milk)}, {eggs}'));ch=true}}
 return ch?{I,S}:null}

// ---------- per-recipe overrides ----------
const find=(I,n)=>I.findIndex(x=>x[0].toLowerCase()===n.toLowerCase());
const get=(I,n)=>{const k=find(I,n);if(k<0)throw Error('eggify: no '+n);return I[k][1]};
const sub=(I,S,from,to,q)=>{const k=find(I,from);if(k<0)throw Error('eggify: no '+from);if(from!==to){ALIAS[to]=ALIAS[to]||I[k][0];S=swapRef(S,from,to)}I[k]=[to,q==null?I[k][1]:+(+q).toFixed(2)];return S};
const del=(I,S,n)=>{const k=find(I,n);if(k<0)throw Error('eggify: no '+n);I.splice(k,1);return S.map(t=>dropRef(t,n))};
const setQ=(I,n,q)=>{const k=find(I,n);if(k<0)throw Error('eggify: no '+n);I[k][1]=+(+q).toFixed(2)};
const at=(S,re)=>{const k=S.findIndex(t=>re.test(t));if(k<0)throw Error('eggify: no step '+re);return k};
const setS=(S,re,t)=>{S[at(S,re)]=t;return S};
const insA=(S,re,...t)=>{S.splice(at(S,re)+1,0,...t);return S};
const insB=(S,re,...t)=>{S.splice(at(S,re),0,...t);return S};
const rmS=(S,re)=>S.filter(t=>!re.test(t));
const ALIAS={};const OVR={};
const ov=(ids,fn)=>ids.split(' ').forEach(id=>OVR[id]=fn);
// baked cheesecakes: eggs give the classic dense, creamy set
ov('burnt-basque-cheesecake san-sebastian-cheesecake',(I,S)=>{S=sub(I,S,'Hung curd','Eggs',get(I,'Cream cheese')*0.28);S=setS(S,/beat in \{eggs\}/i,S[at(S,/beat in \{eggs\}/i)].replace('beat in {eggs},','beat in {eggs} one at a time, then'));return {I,S}});
ov('flourless-chocolate-cake',(I,S)=>{S=sub(I,S,'Hung curd','Eggs',28);S=del(I,S,'Baking powder');S=setS(S,/Whisk in \{brown sugar\}/,'m|Whisk {eggs} with {brown sugar} till pale and thick (4 min); fold in the chocolate and {vanilla essence}.');return {I,S}});
ov('chocolate-lava-cake chocolate-fondant lava-cake',(I,S)=>{S=sub(I,S,'Condensed milk','Eggs',30);S=del(I,S,'Milk');S=del(I,S,'Baking powder');I.push(['Sugar',10]);
 const k=at(S,/\{eggs\}/);S[k]=S[k].replace(/[Ww]hisk in \{eggs\}/,'whisk {eggs} with {sugar} till frothy and fold in');return {I,S}});
// tiramisu: classic zabaglione-style yolk cream
const tiraEgg=(I,S)=>{const k=find(I,'Mascarpone');if(k<0)return {I,S};I.push(['Egg yolks',+(get(I,'Mascarpone')*0.3).toFixed(1)]);
 const j=S.findIndex(t=>/\{mascarpone\} with \{powdered sugar\}/i.test(t));if(j>=0){S.splice(j,0,'p|Whisk {egg yolks} with {powdered sugar} in a bowl over barely simmering water till thick, pale and hot to the touch (6 min). Cool.');S[j+1]=S[j+1].replace(/\{mascarpone\} with \{powdered sugar\}/i,'{mascarpone} into the cooled yolk cream')}
 else{const j2=at(S,/\{mascarpone\}/);S.splice(j2,0,'p|Whisk {egg yolks} in a bowl over barely simmering water till thick, pale and hot to the touch (6 min). Cool, then beat into the {mascarpone}.')}return {I,S}};
// set custards
const caramelEgg=(eggs,sugar)=>(I,S)=>{for(const n of ['Custard powder','Agar-agar powder','Milk powder'])if(find(I,n)>=0)S=del(I,S,n);I.push(['Eggs',eggs]);if(sugar)I.push(['Sugar',sugar]);return {I,S}};
ov('creme-caramel',(I,S)=>{({I,S}=caramelEgg(45,8)(I,S));S=S.filter(t=>!/agar|^m\|Soak in a little|^p\|Boil the rest|^w\|Pour over the caramel/i.test(t));
 S.splice(1,0,'p|Heat {milk}, {condensed milk} and {vanilla essence} till steaming.','m|Whisk {eggs} with {sugar} without making froth; slowly whisk in the hot milk. Strain into the caramel-lined moulds.','o|Set the moulds in a deep tray, pour hot water round them to half way and bake at 150 °C till just set with a slight wobble (40 min).','w|Cool, then chill (4 hours = 240 min).');return {I,S}});
ov('caramel-custard',(I,S)=>{({I,S}=caramelEgg(45)(I,S));S=setS(S,/^b\|Blend/,'b|Blend {milk}, {condensed milk}, {eggs} and {vanilla essence} for just 10 seconds; strain and pour over the set caramel.');S=rmS(S,/^p\|Cook on low, stirring, till it just starts/);return {I,S}});
ov('steamed-caramel-pudding',(I,S)=>{S=sub(I,S,'Custard powder','Eggs',40);return {I,S}});
const brulee=(I,S)=>{for(const n of ['Custard powder','Cornflour'])if(find(I,n)>=0){S=S.filter(t=>!new RegExp('\\{'+n.toLowerCase()+'\\}','i').test(t));I.splice(find(I,n),1)}
 S=S.filter(t=>!/^w\|Pour into .*ramekins|cook on low, stirring, till it coats/i.test(t));I.push(['Egg yolks',+(get(I,'Fresh cream (25%)')*0.28).toFixed(1)]);
 const cream=S.some(t=>/strain/i.test(t))?'the hot spiced cream':'{fresh cream (25%)} and {milk} heated till steaming';
 const k=at(S,/^[mf]\|Sprinkle/);S.splice(k,0,...(S.some(t=>/strain/i.test(t))?[]:['p|Heat {fresh cream (25%)} and {milk} till steaming'+(find(I,'Vanilla essence')>=0?'; add {vanilla essence}':'')+'.']),'m|Whisk {egg yolks} with {sugar} till pale; slowly whisk in '+(S.some(t=>/strain/i.test(t))?'the hot spiced cream':'the hot cream')+' (no froth). Strain.','o|Pour into shallow ramekins in a deep tray, add hot water to half way and bake at 150 °C till set at the edges with a slight wobble in the centre (35 min).','w|Cool, then chill (4 hours = 240 min).');return {I,S}};
ov('creme-brulee coffee-creme-brulee masala-chai-creme-brulee',brulee);
ov('portuguese-custard-tart',(I,S)=>{S=sub(I,S,'Custard powder','Egg yolks',16);S=setS(S,/^m\|Whisk \{egg yolks\}/,'m|Whisk {all-purpose flour (maida)} into the cold {milk}.');
 const k=at(S,/Cool till warm/);S[k]=S[k].replace('Cool till warm.','Cool till warm, then whisk in {egg yolks} and strain.');return {I,S}});
ov('classic-bread-pudding',(I,S)=>{S=sub(I,S,'Custard powder','Eggs',35);S=setS(S,/^m\|Whisk \{eggs\}/,'m|Whisk {eggs}, {sugar}, {vanilla essence} and {cinnamon powder} into the {milk}.');return {I,S}});
ov('bread-and-butter-pudding',(I,S)=>{S=sub(I,S,'Custard powder','Eggs',35);S=setS(S,/^m\|Whisk \{eggs\}/,'m|Whisk {eggs}, {sugar}, {vanilla essence}, {cinnamon powder} and {nutmeg powder} into the {milk}.');return {I,S}});
ov('japanese-milk-bread-pudding',(I,S)=>{S=sub(I,S,'Custard powder','Eggs',40);S=setS(S,/^m\|Whisk \{eggs\}/,'m|Whisk {eggs} and {sugar}, then whisk in the {milk}, {fresh cream (25%)} and {vanilla essence}.');return {I,S}});
ov('french-toast',(I,S)=>{S=sub(I,S,'Custard powder','Eggs',50);setQ(I,'Milk',40);return {I,S}});
// sponges and small cakes
ov('madeleine',(I,S)=>{S=sub(I,S,'Condensed milk','Eggs',20);setQ(I,'Milk',3);return {I,S}});
ov('victoria-sponge-cake',(I,S)=>{S=sub(I,S,'Condensed milk','Eggs',22);setQ(I,'Milk',4);S=setS(S,/Beat in \{eggs\}/,'m|Beat in {eggs} a little at a time, then {milk} and {vanilla essence}.');return {I,S}});
ov('sweet-brioche',(I,S)=>{S=sub(I,S,'Condensed milk','Eggs',18);setQ(I,'Milk (warm)',12);S=sub(I,S,'Milk (for brushing)','Egg wash (beaten egg)',4);return {I,S}});
ov('dutch-mini-pancakes',(I,S)=>{I.push(['Eggs',18]);setQ(I,'Milk (warm)',45);S=setS(S,/^m\|Whisk in \{all-purpose/,S[at(S,/^m\|Whisk in \{all-purpose/)].replace('{salt} and','{salt}, {eggs} and'));return {I,S}});
ov('hong-kong-egg-waffle bubble-waffle',(I,S)=>{const cp=find(I,'Custard powder (for batter)')>=0?'Custard powder (for batter)':'Custard powder';S=del(I,S,cp);I.push(['Eggs',30]);
 const k=at(S,/^m\|Whisk in \{evaporated milk\}|^m\|Whisk in \{milk\}/);S[k]=S[k].replace('Whisk in {','Whisk in {eggs}, {');return {I,S}});
ov('hong-kong-mango-pancake',(I,S)=>{S=sub(I,S,'Custard powder','Eggs',22);return {I,S}});
ov('zabaglione',(I,S)=>{for(const n of ['Custard powder','Milk','Whipping cream (cold)'])S=del(I,S,n);I.push(['Egg yolks',36]);setQ(I,'Sugar',15);setQ(I,'Orange juice',20);
 S=['p|Whisk {egg yolks}, {sugar}, {orange juice} and {orange zest} in a heatproof bowl set over barely simmering water till tripled, thick and foamy, and it leaves a trail (8 min).',S[S.length-1].replace('straight away','straight away, still warm')];return {I,S}});
ov('key-lime-pie',(I,S)=>{S=sub(I,S,'Hung curd','Egg yolks',14);S=setS(S,/^w\|Chill till set/,'o|Bake at 170 °C till just set at the edges (15 min). Cool, then chill (4 hours = 240 min).');return {I,S}});
ov('pecan-pie walnut-pie',(I,S)=>{S=sub(I,S,'Cornflour','Eggs',20);S=del(I,S,'Fresh cream (25%)');S=setS(S,/^o\|Bake at 170/,'o|Bake at 170 °C till set at the edges with a slight wobble in the centre (45 min).');return {I,S}});
ov('pumpkin-pie',(I,S)=>{S=sub(I,S,'Cornflour','Eggs',14);S=del(I,S,'Custard powder');return {I,S}});
ov('chocolate-crinkle-cookie',(I,S)=>{S=sub(I,S,'Milk','Eggs',14);return {I,S}});
ov('peanut-butter-cookie almond-biscotti chocolate-biscotti',(I,S)=>{S=sub(I,S,'Milk','Eggs',+(get(I,'Milk')*1.3).toFixed(1));return {I,S}});
ov('chiffon-cake',(I,S)=>{I.push(['Egg yolks',14]);setQ(I,'Milk',14);S=setS(S,/add \{oil\}/,S[at(S,/add \{oil\}/)].replace('add {oil}','add {egg yolks}, {oil}'));return {I,S}});
ov('japanese-castella-cake',(I,S)=>{I.push(['Egg yolks',12]);S=setS(S,/^m\|Sift \{bread flour\}/,S[at(S,/^m\|Sift \{bread flour\}/)].replace('^','').replace('m|Sift','m|Whisk in {egg yolks} one at a time. Sift'));return {I,S}});
ov('japanese-cotton-cheesecake',(I,S)=>{I.push(['Egg yolks',12]);S=setS(S,/add \{lemon juice\}/,S[at(S,/add \{lemon juice\}/)].replace('add {lemon juice}','add {egg yolks} and {lemon juice}'));return {I,S}});
ov('japanese-souffle-pancakes',(I,S)=>{S=sub(I,S,'Condensed milk','Egg yolks',12);return {I,S}});
ov('chocolate-souffle',(I,S)=>{I.push(['Egg yolks',10]);S=setS(S,/stir in \{dark chocolate\} till melted/,S[at(S,/stir in \{dark chocolate\} till melted/)].replace('till melted. Cool slightly.','till melted. Cool slightly, then beat in {egg yolks}.'));return {I,S}});
ov('floating-island',(I,S)=>{S=sub(I,S,'Custard powder','Egg yolks',20);S=setS(S,/^m\|Whisk \{egg yolks\}/,'p|Crème anglaise: whisk {egg yolks} with {sugar}. Bring the {milk} to a boil and pour it in slowly, whisking. Return to the pan and stir on low till it coats the back of a spoon (5 min); do not boil. Add {vanilla essence} and chill (60 min).');return {I,S}});
ov('dutch-baby-pancake',(I,S)=>{const fl=get(I,'All-purpose flour (maida)');S=sub(I,S,'Curd (yogurt)','Eggs',+(fl*2).toFixed(1));for(const n of ['Custard powder','Baking powder'])if(find(I,n)>=0)S=del(I,S,n);return {I,S}});
// generic renames of eggless products
const RENAME=[['Eggless mayonnaise','Mayonnaise'],['Eggless sponge fingers','Savoiardi (sponge fingers)'],['Meringue nests (eggless, aquafaba)','Meringue nests'],['Eggless sponge cake','Sponge cake']];
// ---------------------------------------------------------------
function eggify(r){
 const I=r.i.map(x=>[x[0],x[1]]);let S=r.s.slice();let res=null;
 if(OVR[r.id]){res=OVR[r.id](I,S,r)}
 if(!res&&r.i.some(x=>x[0]==="Mascarpone")&&/tiramisu/i.test(r.n)&&!/cheesecake/i.test(r.n))res=tiraEgg(I,S);
 const g=generic(r,res?res.I:I,res?res.S:S);if(g)res=g;
 if(!res)return null;
 return {i:res.I,s:res.S.map(t=>t.replace(/^(\w)\|(\w)/,(m,a,b)=>a+'|'+b.toUpperCase())),d:eggD(r.d,r.id)};
}
module.exports={eggify,OVR,ALIAS,eggD,NOEGG};
