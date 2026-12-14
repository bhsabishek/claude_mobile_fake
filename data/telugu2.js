/* More Telugu home cooking with onion and garlic: sambar, charu (rasam), pulusu, vankaya and other vegetable kooralu, and perugu (curd) dishes.
   Quantities are for ONE person. Uses the shared builders from telugu.js (window.TEL). */
{
const {T,POPU,POPU_STEP,col,pappu,pulusu,vepudu}=window.TEL;
const X={
 gg:(g=4)=>['Ginger-garlic paste',g,'g','tsp',5],
 coconut:(g)=>['Grated coconut',g,'g','cup',80],
 dryco:(g)=>['Dry coconut (grated)',g,'g','tbsp',5],
 ginger:(g=3)=>['Ginger',g,'g','inch piece',10],
 curd:(g)=>['Curd (perugu)',g,'g','cup',245],
 corpw:(g=1)=>['Coriander powder (dhaniyalu)',g,'g','tsp',2.5],
 garam:(g=0.4)=>['Garam masala',g,'g','tsp',2.5],
 pepper:(g=0.4)=>['Black pepper',g,'g','tsp',2.5],
 peanut:(g)=>['Peanuts (palli)',g,'g','tbsp',9],
 sesame:(g)=>['Sesame seeds (nuvvulu)',g,'g','tsp',3],
 corseed:(g=1.5)=>['Coriander seeds',g,'g','tsp',2],
 sambarpw:(g=5)=>['Sambar powder',g,'g','tbsp',6],
 rasampw:(g=1.5)=>['Rasam powder (charu podi)',g,'g','tsp',2.5],
 smallon:(g)=>['Small onions (chinna ullipayalu)',g,'g','small onion',10],
 mpaste:['Mustard paste (ava)',2,'g','tsp',5],
};
const V=(name,g,m,per)=>[name,g,'g',m,per];

/* Sambar: toor dal, tamarind, vegetables and sambar powder */
const sambar=(id,n,d,veg,o={})=>{const g=o.garlic??2;return {id,n,c:'Sambar',cu:o.cu||'Andhra',t:o.t||45,l:'Easy',v:'bowl',col:col(o.col||'#d2691e','#f4a460','#2f9e44'),d,
 i:[T.toor(o.dal||30),T.water(260),...veg,...(o.son?[X.smallon(o.son)]:[T.onion(o.on??35)]),T.tomato(o.tom??40),T.gch(1),T.tam(o.tam??6),X.sambarpw(o.sp||5),T.turmeric(),T.jag(o.jag??2),T.salt(2.5),...POPU(6,g),T.methi,T.cori],
 s:['k|Rinse {toor dal} and pressure cook with half the {water} and {turmeric} for 4 whistles (15 min). Mash smooth.','w|Soak {tamarind} in warm water and squeeze out the juice (10 min).',
  'c|'+(o.prep?o.prep+' ':'')+(o.son?'Peel the {small onions} and keep them whole.':'Cut the {onion} into big chunks.')+' Chop the {tomato} and slit the {green chilli}.',
  ...(o.extraStep?[o.extraStep]:[]),
  'p|Boil '+(veg.length?'the vegetables, ':'')+'onion, tomato and chilli in the rest of the water with {salt} till just tender ('+(o.cook||10)+' min).',
  'm|Add the tamarind juice, {sambar powder} and {jaggery}; boil till the raw smell goes (5 min). Stir in the mashed dal and simmer (5 min).',
  'f|Popu: heat {oil}, add {mustard}, {fenugreek}, {cumin}, {urad dal} and {dry red chilli}'+(g?', then crushed {garlic}':'')+', {curry leaves} and {asafoetida}.',
  's|Pour the popu over the sambar and add {coriander leaves}. Serve with rice, idli, dosa or vada.']}};

/* Charu (rasam): thin, peppery soup */
const charu=(id,n,d,main,o={})=>{const tam=o.tam??4,tom=o.tom??40;return {id,n,c:'Charu & rasam',cu:o.cu||'Andhra',t:o.t||25,l:'Easy',v:'cup',col:col(o.col||'#d64a2a','#e88b5a','#2f9e44'),d,
 i:[...main,...(tam?[T.tam(tam)]:[]),T.water(o.water||220),...(tom?[T.tomato(tom)]:[]),X.pepper(o.pep??0.4),['Cumin seeds (for paste)',o.jeera??0.6,'g','tsp',3],T.garlic(o.garlic??3),T.turmeric(0.2),X.rasampw(o.rp??1.5),T.salt(2),T.jag(o.jag??1),T.ghee(4),T.mustard,T.redch,T.curry,T.hing,T.cori],
 s:[...(o.pre||[]),...(tam?['w|Soak {tamarind} in a little warm water and squeeze out the juice (10 min).']:[]),
  'b|Coarsely crush {black pepper}, {cumin seeds (for paste)} and {garlic}'+(o.crush||'')+'.',
  'p|'+(o.boil||'Boil')+' '+(tom?'chopped {tomato}, ':'')+(tam?'the tamarind juice, ':'')+'{water}, {turmeric}, {salt}, {rasam powder} and {jaggery} ('+(o.bt||8)+' min).',
  'm|Add the crushed pepper mix'+(o.mix||'')+'. Simmer only till it froths up, then turn off. Rasam should not boil hard after this (2 min).',
  'f|Popu: heat {ghee}, add {mustard}, {dry red chilli}, {curry leaves} and {asafoetida}; pour over the rasam.',
  's|Add {coriander leaves}, cover for 5 minutes, then serve with hot rice or sip it warm from a cup.']}};

/* Onion-tomato masala curry */
const masala=(id,n,d,veg,o={})=>({id,n,c:o.c||'Kooralu & vepudu',cu:o.cu||'Andhra',t:o.t||35,l:'Easy',v:'bowl',col:col(o.col||'#c8401c','#f2b632','#2f9e44'),d,
 i:[...veg,T.onion(o.on??45),T.tomato(o.tom??60),T.gch(1),X.gg(),T.oil(o.oil||12),T.mustard,T.cumin,T.curry,T.turmeric(),T.chillipw(o.ch??1),X.corpw(),X.garam(),T.salt(2.5),T.water(o.water??60),T.cori,...(o.extra||[])],
 s:['c|'+o.prep+' Chop the {onion}, {tomato} and {green chilli}.',
  'f|Heat {oil}; crackle {mustard} and {cumin}, add {curry leaves}, onion and chilli; fry till golden (5 min).',
  'f|Add {ginger-garlic paste} (1 min), then tomato, {turmeric} and {salt}; cook till mushy and the oil shows (5 min).',
  'm|Stir in {red chilli powder} and {coriander powder} (1 min).',
  'p|Add the vegetables'+(o.addText||'')+' and {water}; cover and cook on medium till soft ('+(o.cook||12)+' min).',
  's|Sprinkle {garam masala} and {coriander leaves}. Serve with rice or chapati.']});

/* Ullikaram: vegetable fried with a coarse onion-chilli-garlic paste */
const ullikaram=(id,n,d,veg,o={})=>({id,n,c:o.c||'Kooralu & vepudu',cu:'Andhra',t:o.t||35,l:'Easy',v:'plate',col:col(o.col||'#8a3a1c','#c0392b','#f2b632'),d,
 i:[...veg,['Onion (for paste)',60,'g','medium onion',110],T.garlic(4),T.chillipw(1.2),X.corseed(1),T.cumin,T.salt(2.5),T.oil(o.oil||14),T.mustard,T.urad,T.curry,T.turmeric()],
 s:['c|'+o.prep,'b|Grind {onion (for paste)}, {garlic}, {red chilli powder}, {coriander seeds}, {cumin} and {salt} into a coarse paste with no water.',
  'f|Heat {oil}; add {mustard} and {urad dal}, then {curry leaves}.',
  'f|Add the vegetable and {turmeric}; fry uncovered till half cooked ('+(o.fry||8)+' min).',
  'f|Add the onion paste and fry on low, stirring often, till the paste turns brown and the vegetable is soft (10 min).','s|Serve with hot rice and ghee, or with chapati.']});

/* Karam koora: fried vegetable tossed in a roasted spice powder */
const karam=(id,n,d,veg,pw,o={})=>({id,n,c:o.c||'Kooralu & vepudu',cu:'Andhra',t:o.t||30,l:'Easy',v:'plate',col:col(o.col||'#6b3a2a','#c0392b','#f2b632'),d,
 i:[...veg,T.oil(o.oil||12),T.mustard,T.urad,T.curry,T.turmeric(),T.salt(2.2),...pw],
 s:['c|'+o.prep,'f|'+o.pwStep,'f|Heat {oil}; add {mustard}, {urad dal} and {curry leaves}.',
  'f|Add the vegetable, {turmeric} and {salt}; fry uncovered on medium till soft and lightly crisp ('+(o.fry||12)+' min).',
  'm|Sprinkle the karam powder and toss on low (2 min).','s|Serve with hot rice, pappu and a spoon of ghee.']});

/* Kobbari koora: dry stir-fry finished with fresh coconut */
const kobbari=(id,n,d,veg,o={})=>({id,n,c:o.c||'Kooralu & vepudu',cu:'Andhra',t:o.t||25,l:'Easy',v:'plate',col:col(o.col||'#4f8f2f','#fff3d6','#c0392b'),d,
 i:[...veg,X.coconut(o.co||15),T.onion(o.on??25),T.gch(1),T.garlic(2),T.oil(o.oil||8),T.mustard,T.urad,T.chana,T.redch,T.curry,T.turmeric(0.2),T.salt(2)],
 s:['c|'+o.prep+' Finely chop the {onion} and {green chilli}; crush the {garlic}.',
  'f|Heat {oil}; add {mustard}, {urad dal}, {chana dal}, {dry red chilli} and {curry leaves}, then onion, chilli and garlic (3 min).',
  'p|Add the vegetables, {turmeric} and {salt}; sprinkle a little water, cover and cook on low till tender ('+(o.cook||10)+' min).',
  'm|Add {grated coconut} and toss uncovered (2 min).','s|Serve with rice and charu, or with chapati.']});

/* Gutti koora: stuffed vegetable in peanut-sesame-coconut masala */
const gutti=(id,n,d,veg,o={})=>({id,n,c:o.c||'Kooralu & vepudu',cu:'Andhra',t:o.t||45,l:'Medium',v:'bowl',col:col(o.col||'#4f8f2f','#a0522d','#c0392b'),d,
 i:[...veg,X.peanut(10),X.sesame(4),X.dryco(5),X.corseed(1.5),T.cumin,T.chillipw(1.2),T.onion(35),T.garlic(3),T.tam(o.tam??3),T.jag(o.jag??3),T.salt(2.5),T.turmeric(),T.oil(o.oil||15),T.curry,T.water(o.water??60),T.cori],
 s:['f|Dry roast {peanuts}, {sesame seeds}, {dry coconut}, {coriander seeds} and {cumin} till golden (5 min). Cool.',
  'b|Grind with {onion}, {garlic}, {red chilli powder}, {tamarind}, {jaggery}, {salt} and {turmeric} into a thick paste (no water).',
  'c|'+o.prep,'m|Stuff the masala into each slit. Keep the leftover masala.',
  'f|Heat {oil}, add {curry leaves} and the stuffed vegetables; cover and cook on low, turning gently ('+(o.cook||12)+' min).',
  'p|Add the leftover masala and {water}; cover and cook till soft and the oil separates (8 min).','s|Garnish with {coriander leaves}. Serve with rice or chapati.']});

/* Kurma: coconut-cashew gravy, hotel style */
const kurma=(id,n,d,veg,o={})=>({id,n,c:'Kooralu & vepudu',cu:'Andhra hotel style',t:o.t||40,l:'Medium',v:'bowl',col:col(o.col||'#e8c27a','#f2b632','#2f9e44'),d,
 i:[...veg,T.onion(40),T.tomato(40),T.gch(1),X.gg(4),X.coconut(15),['Cashews (for paste)',5,'g','tbsp',9],['Poppy seeds (gasagasalu)',2,'g','tsp',3],['Whole spices (cinnamon, clove, cardamom, bay leaf)',0.6,'g','tsp',2],T.oil(12),T.turmeric(0.2),T.chillipw(0.8),X.corpw(),X.garam(0.5),T.salt(2.5),T.water(120),['Mint leaves',2,'g','tbsp',2],T.cori],
 s:['b|Grind {grated coconut}, {cashews (for paste)}, {poppy seeds} and {green chilli} with a little water into a smooth paste.','c|'+o.prep+' Slice the {onion} and chop the {tomato}.',
  'f|Heat {oil}; add {whole spices}, then onion; fry till golden (5 min). Add {ginger-garlic paste} (1 min).',
  'f|Add tomato, {turmeric}, {salt}, {red chilli powder} and {coriander powder}; cook till soft (4 min).',
  'p|Add the vegetables and {water}; cover and cook till tender ('+(o.cook||10)+' min).','m|Stir in the coconut paste and simmer on low (5 min).',
  's|Finish with {garam masala}, {mint leaves} and {coriander leaves}. Serve with chapati, puri, dosa or rice.']});

/* Perugu pachadi: vegetable in tempered curd */
const perugu=(id,n,d,veg,o={})=>({id,n,c:'Curd dishes',cu:o.cu||'Andhra',t:o.t||15,l:'Easy',v:'bowl',col:col(o.col||'#fbf7ee','#2f9e44','#c0392b'),d,
 i:[X.curd(o.curd||100),...veg,T.gch(1),X.ginger(2),T.salt(1.2),T.cori,T.oil(3),T.mustard,T.urad,T.chana,T.redch,T.curry,T.hing],
 s:['c|'+o.prep+' Finely chop the {green chilli}, {ginger} and {coriander leaves}.',...(o.cook?['f|'+o.cook]:[]),
  'm|Whisk the {curd} smooth with {salt} (add 2 to 3 tbsp water if thick). Mix in the vegetable, chilli and ginger.',
  'f|Popu: heat {oil}; add {mustard}, {urad dal}, {chana dal}, {dry red chilli}, {curry leaves} and {asafoetida}.',
  's|Pour the popu over, add the coriander and serve cool with rice, pulao or biryani.']});

/* Raita, North Indian style */
const raita=(id,n,d,veg,o={})=>({id,n,c:'Curd dishes',cu:'North Indian',t:o.t||10,l:'Easy',v:'bowl',col:col(o.col||'#f6f6ee','#7cb342','#8b5a2b'),d,
 i:[X.curd(100),...veg,['Roasted cumin powder',0.5,'g','tsp',2],['Chaat masala',0.3,'g','tsp',2.5],T.salt(1),['Mint leaves',2,'g','tbsp',2],...(o.extra||[])],
 s:['c|'+o.prep,'m|Whisk {curd} smooth with {salt}'+(o.mix||'')+', {roasted cumin powder} and {chaat masala}.','m|Fold in the vegetable and chopped {mint leaves}.','s|Chill (10 min) and serve with pulao, biryani or parathas.']});

/* Majjiga pulusu: vegetables in a warm, spiced buttermilk gravy */
const mpulusu=(id,n,d,veg,o={})=>({id,n,c:'Curd dishes',cu:'Andhra',t:o.t||30,l:'Easy',v:'bowl',col:col(o.col||'#f6e08a','#f2c14e','#2f9e44'),d,
 i:[['Sour curd (pullani perugu)',120,'g','cup',245],T.water(80),...veg,['Senagapappu (soaked, for paste)',6,'g','tbsp',12],X.coconut(10),X.ginger(2),T.gch(1),['Cumin seeds (for paste)',0.5,'g','tsp',3],T.turmeric(0.3),T.salt(2),T.oil(5),T.mustard,T.methi,T.redch,T.garlic(2),T.curry,T.hing,T.cori],
 s:['w|Soak the {senagapappu} (30 min).','b|Grind it with {grated coconut}, {ginger}, {green chilli} and {cumin seeds (for paste)} into a smooth paste.',
  'm|Whisk {sour curd} with {water}, the paste, {turmeric} and {salt}.','p|'+o.cookStep,
  'p|Add the curd mix'+(o.into||' to the vegetable')+' and heat on LOW, stirring all the time, only till it froths. Do not boil or it splits (5 min).',
  ...(o.end?[o.end]:[]),
  'f|Popu: heat {oil}; add {mustard}, {fenugreek}, {dry red chilli}, crushed {garlic}, {curry leaves} and {asafoetida}.','s|Pour the popu over, add {coriander leaves} and serve with hot rice.']});

const pw={
 podi:[['Chana dal (for powder)',4,'g','tbsp',12],['Urad dal (for powder)',3,'g','tbsp',12],['Dry red chilli (for powder)',1,'pc'],['Coriander seeds (for powder)',1,'g','tsp',2],T.garlic(3)],
 palli:[['Roasted peanuts (for powder)',12,'g','tbsp',9],['Dry red chilli (for powder)',1,'pc'],['Cumin (for powder)',0.4,'g','tsp',3],T.garlic(3)],
 kobbari:[['Dry coconut (for powder)',10,'g','tbsp',5],['Dry red chilli (for powder)',1,'pc'],['Cumin (for powder)',0.4,'g','tsp',3],T.garlic(3)],
};
const PODI_STEP='Dry roast {chana dal (for powder)}, {urad dal (for powder)}, {dry red chilli (for powder)} and {coriander seeds (for powder)} till golden (4 min). Cool and grind coarse with {garlic}.';
const PALLI_STEP='Grind {roasted peanuts (for powder)}, {dry red chilli (for powder)}, {cumin (for powder)} and {garlic} into a coarse powder.';
const KOBBARI_STEP='Lightly roast {dry coconut (for powder)} and {dry red chilli (for powder)} (2 min); grind coarse with {cumin (for powder)} and {garlic}.';

(window.RECIPES=window.RECIPES||[]).push(
// ===== More pappu =====
pappu('vankaya-pappu','Vankaya pappu (brinjal dal)','Toor dal cooked with soft brinjal, tomato and garlic. Rustic and comforting.',[V('Brinjal (vankaya)',70,'medium brinjal',150),T.tomato(30),T.onion(20)],{prep:'Cube the {brinjal} into water; chop the {tomato} and {onion}.',cookWith:'brinjal, tomato, onion',sour:T.tam(2),sourText:'{tamarind} juice',col:'#8a5a6a'}),
pappu('mulakkada-pappu','Mulakkada pappu (drumstick dal)','Toor dal with drumstick pieces. Suck the soft pulp from each piece.',[V('Drumsticks (mulakkada)',60,'drumstick',100),T.onion(20),T.tomato(30)],{prep:'Cut the {drumsticks} into 3-inch pieces; chop {onion} and {tomato}.',cookWith:'drumsticks, onion, tomato',sour:T.tam(2),sourText:'{tamarind} juice',col:'#b8a43a'}),
pappu('chukkakura-pappu','Chukkakura pappu (green sorrel dal)','Toor dal with tangy chukkakura leaves. No tamarind needed: the leaves are sour.',[V('Green sorrel (chukkakura)',40,'cup packed',30),T.onion(20)],{prep:'Pick, wash and chop the {green sorrel}; slice the {onion}.',cookWith:'chukkakura, onion',gch:2,col:'#5a8f2f'}),

// ===== Sambar =====
sambar('tiffin-sambar','Hotel tiffin sambar (idli sambar)','Thin, smooth and slightly sweet sambar served in tiffin centres with idli, dosa and vada.',[V('Mixed vegetables (carrot, pumpkin, drumstick)',50,'cup',120)],{dal:25,son:25,jag:4,tam:4,garlic:0,prep:'Cut the {mixed vegetables} into small pieces.',col:'#e07a2a'}),
sambar('mullangi-sambar','Mullangi sambar (radish sambar)','White radish rounds in sambar. The radish turns sweet and juicy.',[V('Radish (mullangi)',70,'medium radish',200)],{prep:'Peel the {radish} and cut into thick rounds.',col:'#d2691e'}),
sambar('mulakkada-sambar','Mulakkada sambar (drumstick sambar)','The most loved sambar of all: drumsticks in tangy, spicy dal.',[V('Drumsticks (mulakkada)',70,'drumstick',100)],{prep:'Cut the {drumsticks} into 3-inch pieces.',cook:12,col:'#c8601c'}),
sambar('ulli-sambar','Chinna ullipaya sambar (small onion sambar)','Whole small onions sauteed in oil, then simmered in sambar. Sweet and aromatic.',[],{son:60,prep:'',extraStep:'f|Fry the peeled onions in a spoon of the {oil} till lightly browned (4 min).',col:'#b8542a'}),
sambar('vankaya-sambar','Vankaya sambar (brinjal sambar)','Small brinjals simmered in sambar till soft and silky.',[V('Small brinjals (vankaya)',70,'small brinjal',40)],{prep:'Quarter the {small brinjals} and keep in water.',col:'#8a3a4a'}),
sambar('bendakaya-sambar','Bendakaya sambar (okra sambar)','Okra fried first so it stays firm, then added to sambar.',[V('Okra (bendakaya)',60,'cup sliced',100)],{prep:'Wash, dry and cut the {okra} into 1-inch pieces.',extraStep:'f|Fry the okra in a spoon of the {oil} till it is no longer slimy (5 min).',col:'#6b8f2f'}),
sambar('sorakaya-sambar','Sorakaya sambar (bottle gourd sambar)','Mild, soft bottle gourd sambar. Good for kids and the elderly.',[V('Bottle gourd (sorakaya)',80,'cup cubed',140)],{prep:'Peel and cube the {bottle gourd}.',col:'#c8a03a'}),
sambar('gummadikaya-sambar','Gummadikaya sambar (pumpkin sambar)','Yellow pumpkin makes this sambar sweet and thick.',[V('Yellow pumpkin (gummadikaya)',80,'cup cubed',140)],{prep:'Peel and cube the {yellow pumpkin}.',jag:5,col:'#e8902a'}),
sambar('tomato-sambar','Tomato sambar','Extra tomatoes, no other vegetable. Quick, tangy and red.',[],{tom:100,tam:3,cook:8,prep:'',col:'#d6402a'}),
sambar('mamidikaya-sambar','Mamidikaya sambar (raw mango sambar)','Summer sambar with raw mango pieces. Use only a little tamarind.',[V('Raw mango (mamidikaya)',40,'medium raw mango',200)],{tam:2,jag:4,prep:'Cut the {raw mango} into pieces with the skin.',col:'#d7b24a'}),
sambar('dosakaya-sambar','Dosakaya sambar (yellow cucumber sambar)','Andhra yellow cucumber cubes in sambar. Light and slightly tangy.',[V('Yellow cucumber (dosakaya)',80,'medium dosakaya',300)],{prep:'Peel, deseed and cube the {yellow cucumber}.',col:'#e3b24f'}),
sambar('palakura-sambar','Palakura sambar (spinach sambar)','Green spinach sambar with garlic. A healthy weekday favourite.',[V('Spinach (palakura)',50,'cup chopped',30)],{prep:'Wash and roughly chop the {spinach}.',cook:6,col:'#5a8f2f'}),
sambar('mixed-veg-sambar','Mixed vegetable sambar','Drumstick, carrot, beans, potato, brinjal and pumpkin: a full pot of sambar for a feast.',[V('Mixed vegetables (drumstick, carrot, beans, potato, brinjal, pumpkin)',90,'cup',120)],{prep:'Cut the {mixed vegetables} into big pieces.',cook:12,col:'#d2691e'}),
sambar('capsicum-sambar','Capsicum sambar','Green capsicum gives this sambar a fresh, smoky flavour.',[V('Capsicum',60,'medium capsicum',120)],{prep:'Cut the {capsicum} into big squares.',cook:6,col:'#4f8f2f'}),
{id:'arachuvitta-sambar',n:'Arachuvitta sambar (fresh ground sambar)',c:'Sambar',cu:'South Indian',t:50,l:'Medium',v:'bowl',col:['#b8542a','#f4a460','#2f9e44'],d:'Sambar made with freshly roasted and ground coconut and spices instead of sambar powder. Deep and fragrant.',
i:[T.toor(30),T.water(260),V('Drumsticks or brinjal',70,'cup',120),X.smallon(30),T.tomato(40),T.tam(6),X.coconut(15),X.corseed(2.5),['Chana dal (for masala)',2,'g','tsp',4],['Dry red chilli (for masala)',2,'pc'],['Fenugreek (for masala)',0.2,'g','tsp',4],T.turmeric(),T.jag(2),T.salt(2.5),...POPU(6,2),T.cori],
s:['k|Pressure cook {toor dal} with half the {water} and {turmeric} for 4 whistles (15 min). Mash.','w|Soak {tamarind} and squeeze out the juice (10 min).','f|In a few drops of oil roast {coriander seeds}, {chana dal (for masala)}, {dry red chilli (for masala)} and {fenugreek (for masala)} till golden (3 min); add {grated coconut} and roast (1 min).','b|Grind the roasted mix with a little water into a smooth paste.','p|Boil the {drumsticks or brinjal}, peeled {small onions}, chopped {tomato} and {salt} in the rest of the water (10 min).','m|Add the tamarind juice and {jaggery} (5 min), then the ground paste and the dal; simmer (6 min).',POPU_STEP,'s|Pour the popu over and add {coriander leaves}. Serve with rice and ghee.']},

// ===== Charu & rasam =====
charu('vellulli-charu','Vellulli charu (garlic rasam)','Lots of crushed garlic in a peppery tamarind rasam. Warming and great for digestion.',[],{garlic:10,crush:' (do not make it a fine paste)',col:'#c8602a'}),
charu('jeera-charu','Jeelakarra charu (cumin rasam)','Cumin-forward rasam with a little pepper. Soothing after a heavy meal.',[],{jeera:1.5,pep:0.3,col:'#b5651d'}),
charu('kandi-charu','Pappu rasam (dal rasam)','Tomato rasam thickened with cooked toor dal. Full-bodied and perfect with rice.',[T.toor(15)],{pre:['k|Pressure cook {toor dal} with water to cover till very soft (12 min); mash well.'],mix:' and the mashed dal',col:'#d8742a'}),
charu('allam-charu','Allam charu (ginger rasam)','Fresh ginger rasam with lemon. Good for colds and an upset stomach.',[X.ginger(6),['Lemon juice',5,'ml','tbsp',15]],{tam:2,crush:' and the {ginger}',mix:' (stir in the {lemon juice} only after turning off the heat)',col:'#d8a43a'}),
charu('kothimeera-charu','Kothimeera charu (coriander rasam)','Rasam full of fresh coriander leaves and stems. Fragrant and green-flecked.',[V('Fresh coriander bunch (for paste)',8,'cup',40)],{crush:' and the {fresh coriander bunch}',col:'#6b8f2f'}),
charu('karivepaku-charu','Karivepaku charu (curry leaf rasam)','A handful of curry leaves ground into the rasam. Earthy and healthy.',[V('Karivepaku (curry leaves for paste)',3,'cup',15)],{crush:' and the {karivepaku}',col:'#4f6f2a'}),
charu('mamidikaya-charu','Mamidikaya charu (raw mango rasam)','Tangy summer rasam made with boiled raw mango pulp instead of tamarind.',[V('Raw mango (mamidikaya)',40,'medium raw mango',200)],{tam:0,tom:20,jag:3,pre:['p|Boil the {raw mango} in water to cover till soft (10 min). Cool, peel and squeeze out the pulp.'],boil:'Boil the mango pulp with',col:'#d7c24a'}),
charu('pineapple-rasam','Pineapple rasam','Sweet-sour rasam with pineapple and a little dal. Loved at weddings.',[V('Pineapple',50,'cup chopped',165),T.toor(10)],{tam:2,pre:['k|Pressure cook {toor dal} till soft (12 min); mash.','c|Chop the {pineapple} finely and blend half of it into a pulp.'],boil:'Boil the pineapple with',mix:' and the mashed dal',col:'#f2c14e'}),
charu('usirikaya-charu','Usirikaya charu (amla rasam)','Indian gooseberry rasam packed with vitamin C. Sour with no tamarind.',[V('Amla (usirikaya)',15,'amla',30)],{tam:0,pre:['c|Deseed and chop the {amla}; crush half of it with the spices and add the rest whole.'],col:'#9ab84a'}),
charu('chintapandu-charu','Chintapandu charu (plain tamarind rasam)','The everyday Andhra charu: just tamarind, garlic and pepper. No tomato.',[],{tam:6,tom:0,jag:2,col:'#8a4a1c'}),
charu('mulakkada-charu','Mulakkada charu (drumstick rasam)','Drumstick pieces in a thin, garlicky rasam.',[V('Drumsticks (mulakkada)',40,'drumstick',100)],{pre:['p|Cut the {drumsticks} into 2-inch pieces and boil in a little water till soft (8 min).'],mix:' and the drumsticks with their water',col:'#b8742a'}),
charu('ulli-charu','Ulli charu (small onion rasam)','Small onions fried in ghee and simmered in tamarind rasam. Sweet and spicy.',[X.smallon(30)],{pre:['f|Halve the {small onions} and fry them in a spoon of the {ghee} till soft (4 min).'],boil:'Boil the onions with',col:'#a84a2a'}),
charu('beetroot-rasam','Beetroot rasam','Ruby-red rasam with beetroot and dal. Kids love the colour.',[V('Beetroot',40,'medium beetroot',120),T.toor(10)],{tam:3,pre:['k|Pressure cook the chopped {beetroot} with the {toor dal} till soft (12 min). Blend half the beetroot smooth.'],mix:' and the beetroot-dal',col:'#a8204a'}),
charu('pesara-charu','Pesara pappu charu (moong dal rasam)','Light yellow moong dal rasam with garlic and pepper. Easy to digest.',[V('Moong dal (pesarapappu)',15,'tbsp',12)],{tam:3,pre:['k|Pressure cook {moong dal} with water to cover till mushy (10 min); whisk smooth.'],mix:' and the moong dal',col:'#e8c24a'}),

// ===== More pulusu =====
pulusu('mulakkada-pulusu','Mulakkada pulusu (drumstick pulusu)','Drumsticks in thick, sweet-sour tamarind gravy. A Sunday lunch classic.',[V('Drumsticks (mulakkada)',110,'drumstick',100)],{prep:'Cut the {drumsticks} into 3-inch pieces.',col:'#9a5a1f'}),
pulusu('dosakaya-pulusu','Dosakaya pulusu (yellow cucumber pulusu)','Yellow cucumber cubes in tangy tamarind gravy.',[V('Yellow cucumber (dosakaya)',130,'medium dosakaya',300)],{prep:'Peel, deseed and cube the {yellow cucumber}.',col:'#b8842f'}),
pulusu('aratikaya-pulusu','Aratikaya pulusu (raw banana pulusu)','Raw banana pieces soaked in a jaggery-tamarind gravy.',[V('Raw banana (aratikaya)',120,'raw banana',180)],{prep:'Peel and cut the {raw banana} into thick pieces; keep in water.',col:'#9a6a2f'}),
pulusu('chikkudukaya-pulusu','Chikkudukaya pulusu (flat beans pulusu)','Broad flat beans in tamarind gravy. Earthy and delicious.',[V('Flat beans (chikkudukaya)',110,'cup chopped',110)],{prep:'String the {flat beans} and break into 2-inch pieces.',col:'#7a6a2f'}),
pulusu('kanda-pulusu','Kanda pulusu (yam pulusu)','Boiled yam cubes in thick pulusu. Rich and filling.',[V('Yam (kanda gadda)',120,'cup cubed',140)],{prep:'Peel the {yam}, cut into cubes and boil with a pinch of turmeric till just tender (10 min); drain.',col:'#8a5a2f'}),
pulusu('beerakaya-pulusu','Beerakaya pulusu (ridge gourd pulusu)','Soft ridge gourd in a light tamarind gravy.',[V('Ridge gourd (beerakaya)',140,'medium ridge gourd',250)],{prep:'Peel the ridges off the {ridge gourd} and cut into big pieces.',tam:8,col:'#8a7a2f'}),
pulusu('potlakaya-pulusu','Potlakaya pulusu (snake gourd pulusu)','Snake gourd rings in tangy pulusu.',[V('Snake gourd (potlakaya)',130,'cup chopped',120)],{prep:'Scrape, deseed and cut the {snake gourd} into rings.',col:'#7a8a3f'}),
pulusu('chilakada-dumpa-pulusu','Chilakada dumpa pulusu (sweet potato pulusu)','Sweet potato in spicy tamarind gravy. Sweet, sour and hot all at once.',[V('Sweet potato (chilakada dumpa)',120,'medium sweet potato',150)],{prep:'Peel and cube the {sweet potato}.',jag:3,col:'#b8542f'}),
pulusu('mirapakaya-pulusu','Pachi mirapakaya pulusu (green chilli pulusu)','Big, mild bajji chillies in tamarind and jaggery. Spicy, tangy and addictive.',[V('Bajji chillies (big mild)',70,'bajji chilli',30)],{prep:'Slit the {bajji chillies}, remove the seeds and cut into 2-inch pieces.',ch:0.3,jag:10,col:'#5a7a2f'}),
pulusu('mulakkada-vankaya-pulusu','Mulakkada vankaya pulusu','Drumsticks and small brinjals together in one pulusu. A wedding favourite.',[V('Drumsticks (mulakkada)',60,'drumstick',100),V('Small brinjals (vankaya)',70,'small brinjal',40)],{prep:'Cut the {drumsticks} into 3-inch pieces and quarter the {small brinjals}.',col:'#8a3a3a'}),
pulusu('menthikura-pulusu','Menthikura pulusu (fenugreek leaf pulusu)','Fenugreek leaves and tomato in tamarind gravy. Slightly bitter, very tasty.',[V('Fenugreek leaves (menthikura)',40,'cup chopped',40),T.tomato(50)],{prep:'Pick, wash and chop the {fenugreek leaves}; chop the {tomato}.',jag:8,col:'#5a7a2a'}),
pulusu('dappalam','Dappalam (Godavari mixed vegetable pulusu)','Godavari festival pulusu with pumpkin, sweet potato, brinjal, drumstick and beans, sweetened with jaggery.',[V('Yellow pumpkin (gummadikaya)',50,'cup cubed',140),V('Sweet potato (chilakada dumpa)',30,'medium sweet potato',150),V('Brinjal (vankaya)',30,'medium brinjal',150),V('Drumsticks (mulakkada)',30,'drumstick',100),V('Flat beans (chikkudukaya)',20,'cup chopped',110)],{prep:'Cut all the vegetables into big pieces.',onion:0,jag:12,col:'#c8702f'}),
pulusu('vadiyala-pulusu','Vadiyala pulusu (sun-dried dumpling pulusu)','Crisp-fried minapa vadiyalu soaked in tamarind gravy. A rainy-day pantry dish.',[V('Minapa vadiyalu (sun-dried urad dumplings)',15,'tbsp',8)],{prep:'Fry the {minapa vadiyalu} in a spoon of oil till golden and keep aside. Add them to the pulusu only in the last 5 minutes.',col:'#7a4a2a'}),
{id:'pesara-punukula-pulusu',n:'Pesara punukula pulusu (moong dumplings in pulusu)',c:'Pulusu',cu:'Andhra',t:50,l:'Medium',v:'bowl',col:['#8a5a1f','#9ab84a','#f2b632'],d:'Crisp moong dal dumplings dropped into hot tamarind gravy so they soak up all the flavour.',
i:[V('Moong dal (pesarapappu, soaked)',30,'tbsp',12),T.gch(1),X.ginger(2),T.tam(8),T.water(200),T.onion(35),T.turmeric(),T.chillipw(1),T.jag(5),T.salt(2.5),...POPU(8,3),T.cori,['Oil for frying',30,'ml','cup',240]],
s:['w|Soak {moong dal} (3 hours = 180 min). Drain.','b|Grind with {green chilli}, {ginger} and a pinch of the {salt} into a thick, coarse batter with no water.','f|Drop small balls into hot {oil for frying}; fry till golden (6 min). These are punukulu.','w|Soak {tamarind} in warm {water} and squeeze out the juice (10 min).',POPU_STEP,'f|Add sliced {onion}; fry till soft (4 min).','p|Add the tamarind juice, {turmeric}, {red chilli powder}, {jaggery} and the rest of the salt; boil (8 min).','p|Drop in the punukulu and simmer till they soak up the pulusu (5 min).','s|Add {coriander leaves}. Serve with hot rice.']},
{id:'vankaya-pachi-pulusu',n:'Kalchina vankaya pachi pulusu (Telangana roasted brinjal pulusu)',c:'Pulusu',cu:'Telangana',t:25,l:'Easy',v:'bowl',col:['#5a3a2a','#a86a2f','#2f9e44'],d:'No-cook tamarind water with smoky flame-roasted brinjal, raw onion and green chilli. A Telangana summer favourite.',
i:[V('Large brinjal (for roasting)',60,'large brinjal',400),T.tam(8),T.water(220),T.onion(30),T.gch(1),T.jag(4),T.salt(2),T.cori,T.oil(4),T.mustard,T.cumin,T.redch,T.garlic(2),T.curry],
s:['f|Roast the {large brinjal} directly on the flame till charred and soft (10 min). Cool, peel and mash.','w|Soak {tamarind} in {water} and squeeze out the juice (10 min).','c|Very finely chop the {onion}, {green chilli} and {coriander leaves}.','m|Mix the tamarind water, mashed brinjal, onion, chilli, {jaggery} and {salt}. Do not cook.','f|Popu: heat {oil}; add {mustard}, {cumin}, {dry red chilli}, crushed {garlic} and {curry leaves}; pour in.','s|Serve at room temperature with hot rice and pappu.']},

// ===== Vankaya (brinjal) kooralu =====
{id:'bagara-baingan',n:'Bagara baingan (Hyderabadi stuffed brinjal)',c:'Vankaya kooralu',cu:'Hyderabadi',t:50,l:'Medium',v:'bowl',col:['#5a2a3a','#8a4a1c','#2f9e44'],d:'Baby brinjals in a rich peanut, sesame and coconut gravy with tamarind. Served with biryani at every Hyderabadi wedding.',
i:[V('Small brinjals (vankaya)',140,'small brinjal',40),X.peanut(10),X.sesame(5),X.dryco(6),X.corseed(1.5),T.cumin,T.onion(40),X.gg(4),T.tam(4),T.jag(2),T.chillipw(1),T.turmeric(),T.salt(2.5),T.oil(15),['Nigella seeds (kalonji)',0.2,'g','tsp',2.5],T.curry,T.water(80),T.cori],
s:['c|Slit the {small brinjals} into 4 keeping the stem; slice the {onion}.','f|Dry roast {peanuts}, {sesame seeds}, {dry coconut}, {coriander seeds} and half the {cumin} (5 min). Fry the onion in a spoon of the oil till brown (6 min).','b|Grind the roasted mix and onion with {tamarind}, {jaggery} and a little water into a smooth paste.','f|Heat {oil}; fry the brinjals till the skin wrinkles (6 min); remove.','f|In the same oil add {nigella seeds}, the rest of the cumin and {curry leaves}, then {ginger-garlic paste} (1 min).','p|Add the paste, {turmeric}, {red chilli powder} and {salt}; fry till the oil separates (6 min). Add {water} and the brinjals; cover and simmer till soft (12 min).','s|Garnish with {coriander leaves}. Serve with biryani, bagara rice or chapati.']},
ullikaram('vankaya-ullikaram','Vankaya ullikaram (brinjal in onion-chilli paste)','Brinjal fried with a coarse red paste of onion, garlic and chilli. Bold Andhra flavour.',[V('Small brinjals (vankaya)',140,'small brinjal',40)],{c:'Vankaya kooralu',prep:'Quarter the {small brinjals} lengthwise and keep in water.',col:'#6a2a3a'}),
karam('vankaya-palli-karam','Vankaya palli karam (brinjal with peanut powder)','Fried brinjal coated in a peanut, chilli and garlic powder. Nutty and crunchy.',[V('Brinjal (vankaya)',150,'medium brinjal',150)],pw.palli,{c:'Vankaya kooralu',prep:'Cut the {brinjal} into long pieces and keep in water.',pwStep:PALLI_STEP,col:'#7a4a3a'}),
karam('vankaya-kobbari-karam','Vankaya kobbari karam (brinjal with coconut chilli powder)','Brinjal tossed in roasted dry coconut, chilli and garlic powder.',[V('Small brinjals (vankaya)',140,'small brinjal',40)],pw.kobbari,{c:'Vankaya kooralu',prep:'Quarter the {small brinjals} and keep in water.',pwStep:KOBBARI_STEP,col:'#6a3a3a'}),
karam('vankaya-podi-koora','Vankaya podi koora (brinjal with dal-spice powder)','Brinjal finished with a freshly roasted chana dal, urad dal and chilli powder.',[V('Brinjal (vankaya)',150,'medium brinjal',150)],pw.podi,{c:'Vankaya kooralu',prep:'Cube the {brinjal} and keep in water.',pwStep:PODI_STEP,col:'#5a3a3a'}),
{id:'vankaya-senagapappu',n:'Vankaya senagapappu koora',c:'Vankaya kooralu',cu:'Andhra',t:40,l:'Easy',v:'bowl',col:['#5a2a3a','#f2c14e','#2f9e44'],d:'Brinjal cooked with soaked chana dal, onion and tomato. Protein-rich and filling.',
i:[V('Brinjal (vankaya)',130,'medium brinjal',150),V('Senagapappu (chana dal, soaked)',15,'tbsp',12),T.onion(35),T.tomato(30),T.gch(1),...POPU(10,3),T.turmeric(),T.chillipw(1),T.salt(2.5),T.cori],
s:['w|Soak the {senagapappu} (30 min).','c|Cube the {brinjal} into water; chop the {onion}, {tomato} and {green chilli}.',POPU_STEP,'f|Add onion, chilli and the drained senagapappu (4 min).','p|Add brinjal, tomato, {turmeric} and {salt}; sprinkle water, cover and cook on low till the dal is soft but whole (15 min).','s|Add {red chilli powder} and {coriander leaves}; toss (1 min). Serve with rice or chapati.']},
masala('vankaya-batani','Vankaya batani koora (brinjal and peas curry)','Brinjal and green peas in onion-tomato masala.',[V('Brinjal (vankaya)',110,'medium brinjal',150),V('Green peas',30,'cup',145)],{c:'Vankaya kooralu',prep:'Cube the {brinjal} into water.',col:'#6a2a3a'}),
masala('vankaya-aloo','Vankaya bangaladumpa koora (brinjal potato curry)','Brinjal and potato cooked soft in a spicy masala. Perfect with chapati.',[V('Brinjal (vankaya)',90,'medium brinjal',150),V('Potato',70,'medium potato',150)],{c:'Vankaya kooralu',prep:'Cube the {brinjal} into water and the {potato} into small pieces.',cook:15,col:'#8a4a3a'}),
masala('vankaya-mulakkada','Vankaya mulakkada koora (brinjal drumstick curry)','Brinjal and drumstick in thick onion-tomato gravy.',[V('Brinjal (vankaya)',90,'medium brinjal',150),V('Drumsticks (mulakkada)',50,'drumstick',100)],{c:'Vankaya kooralu',prep:'Cube the {brinjal}; cut the {drumsticks} into 3-inch pieces.',water:100,cook:15,col:'#7a3a2a'}),
{id:'vankaya-bajji',n:'Vankaya bajji (brinjal fritters)',c:'Vankaya kooralu',cu:'Andhra',t:25,l:'Easy',v:'plate',col:['#d8952a','#5a2a3a','#c0392b'],d:'Thin brinjal slices in a spicy gram flour batter, fried crisp. Tea-time and rainy-day favourite.',
i:[V('Long brinjal (vankaya)',80,'medium brinjal',150),V('Gram flour (besan)',30,'cup',90),V('Rice flour',5,'tbsp',10),V('Carom seeds (vamu)',0.3,'tsp',2.5),T.chillipw(0.6),T.salt(1.2),T.water(35),['Oil for frying',40,'ml','cup',240],V('Onion (for topping)',20,'medium onion',110)],
s:['c|Slice the {long brinjal} into thin rounds and keep in salted water.','m|Whisk {gram flour}, {rice flour}, {carom seeds}, {red chilli powder}, {salt} and {water} into a thick, smooth batter.','f|Pat the slices dry, dip in batter and fry in hot {oil for frying} till golden and crisp (6 min).','s|Serve hot with chopped {onion (for topping)} and a squeeze of lemon.']},

// ===== More kooralu & vepudu =====
gutti('gutti-dondakaya','Gutti dondakaya (stuffed ivy gourd)','Ivy gourd slit and stuffed with peanut-sesame masala, slow cooked till tender.',[V('Ivy gourd (dondakaya)',140,'cup sliced',110)],{prep:'Slit each {ivy gourd} into 4 lengthwise, keeping the base joined.',cook:15,col:'#4f8f2f'}),
gutti('gutti-bendakaya','Gutti bendakaya (stuffed okra)','Okra stuffed with roasted peanut and spice masala. No sliminess, lots of flavour.',[V('Okra (bendakaya)',140,'cup sliced',100)],{prep:'Wash and dry the {okra} completely; trim the ends and slit one side of each.',water:20,cook:10,col:'#5a8f2f'}),
gutti('gutti-kakarakaya','Gutti kakarakaya (stuffed bitter gourd)','Bitter gourd stuffed with sweet-spicy peanut masala. The jaggery tames the bitterness.',[V('Bitter gourd (kakarakaya)',120,'medium bitter gourd',100)],{prep:'Scrape the {bitter gourd}, slit and deseed. Rub with salt and keep 15 minutes, then squeeze and rinse.',jag:6,cook:15,col:'#3f6f2a'}),
gutti('gutti-mirapakaya','Gutti mirapakaya (stuffed chilli curry)','Big mild chillies stuffed with peanut-sesame masala and simmered in a tangy gravy.',[V('Bajji chillies (big mild)',80,'bajji chilli',30)],{prep:'Slit the {bajji chillies} on one side and remove the seeds.',tam:5,cook:8,col:'#6b8f2f'}),
ullikaram('dondakaya-ullikaram','Dondakaya ullikaram','Ivy gourd fried with a red onion-garlic-chilli paste. Sticky, spicy and delicious.',[V('Ivy gourd (dondakaya)',140,'cup sliced',110)],{prep:'Cut the {ivy gourd} into long thin strips.',fry:12,col:'#5a7a2a'}),
ullikaram('kakarakaya-ullikaram','Kakarakaya ullikaram','Bitter gourd rings fried with onion paste. The onion sweetness balances the bitterness.',[V('Bitter gourd (kakarakaya)',120,'medium bitter gourd',100)],{prep:'Slice the {bitter gourd} into thin rings; rub with salt, keep 15 minutes, then squeeze.',fry:12,col:'#3f5f2a'}),
ullikaram('aloo-ullikaram','Bangaladumpa ullikaram (potato in onion paste)','Potato cubes fried with spicy onion-garlic paste. A lunch box favourite.',[V('Potato (bangaladumpa)',160,'medium potato',150)],{prep:'Peel and cube the {potato}; rinse and drain.',fry:12,col:'#c8702a'}),
karam('aratikaya-podi-koora','Aratikaya podi koora (raw banana with spice powder)','Raw banana cubes fried and coated in roasted dal and chilli powder.',[V('Raw banana (aratikaya)',140,'raw banana',180)],pw.podi,{prep:'Peel and cube the {raw banana}; boil in salted water for 5 minutes and drain.',pwStep:PODI_STEP,col:'#8a7a3a'}),
karam('capsicum-palli-karam','Capsicum palli karam','Capsicum stir-fry finished with a peanut, chilli and garlic powder.',[V('Capsicum',140,'medium capsicum',120),T.onion(25)],pw.palli,{prep:'Cut the {capsicum} into strips; slice the {onion} and fry it with the capsicum.',pwStep:PALLI_STEP,fry:6,col:'#4f8f2f'}),
karam('dondakaya-palli-karam','Dondakaya palli karam','Ivy gourd fried crisp and tossed in peanut-garlic powder.',[V('Ivy gourd (dondakaya)',140,'cup sliced',110)],pw.palli,{prep:'Slice the {ivy gourd} into thin rounds.',pwStep:PALLI_STEP,fry:16,col:'#4f7f2f'}),
vepudu('kanda-vepudu','Kanda vepudu (yam fry)','Boiled yam cubes fried crisp with chilli and garlic.',[V('Yam (kanda gadda)',150,'cup cubed',140)],{prep:'Peel and cube the {yam}; boil with turmeric till just tender (8 min) and drain well.',fry:12,col:'#a86a2a'}),
vepudu('chilakada-dumpa-vepudu','Chilakada dumpa vepudu (sweet potato fry)','Sweet potato cubes fried with chilli. Sweet and spicy.',[V('Sweet potato (chilakada dumpa)',150,'medium sweet potato',150)],{prep:'Peel and cube the {sweet potato}.',fry:12,ch:1,col:'#c8542a'}),
vepudu('cauliflower-vepudu','Cauliflower vepudu (cauliflower fry)','Cauliflower florets fried till golden with chilli and garlic.',[V('Cauliflower',150,'cup florets',100)],{prep:'Cut the {cauliflower} into small florets, dip in hot salted water (5 min) and drain.',fry:14,col:'#e8c24a'}),
vepudu('goruchikkudu-vepudu','Goruchikkudu vepudu (cluster beans fry)','Cluster beans fried with garlic and a pinch of peanut powder.',[V('Cluster beans (goruchikkudu)',130,'cup chopped',100)],{prep:'String the {cluster beans}, chop into small pieces and boil in salted water (6 min); drain.',fry:10,extra:[V('Roasted peanut powder',6,'tbsp',8)],extraStep:' and {roasted peanut powder}',col:'#4f7f2f'}),
kobbari('beetroot-kobbari','Beetroot kobbari koora','Grated beetroot with coconut. Sweet, bright and quick.',[V('Beetroot',130,'medium beetroot',120)],{prep:'Peel and grate the {beetroot}.',cook:8,col:'#a8204a'}),
kobbari('cabbage-batani','Cabbage batani koora (cabbage and peas)','Shredded cabbage and peas with coconut and green chilli.',[V('Cabbage',140,'cup shredded',70),V('Green peas',20,'cup',145)],{prep:'Finely shred the {cabbage}.',col:'#9ab84a'}),
kobbari('carrot-batani','Carrot batani koora (carrot and peas)','Carrot and green peas stir-fry with coconut.',[V('Carrot',110,'medium carrot',60),V('Green peas',30,'cup',145)],{prep:'Chop the {carrot} into small cubes.',col:'#e8702a'}),
kobbari('mullangi-koora','Mullangi koora (radish stir-fry)','Grated radish cooked dry with onion, chilli and coconut.',[V('Radish (mullangi)',140,'medium radish',200)],{prep:'Peel and grate the {radish}; squeeze out a little water.',cook:8,col:'#e8e0c8'}),
kobbari('goruchikkudu-kobbari','Goruchikkudu kobbari koora (cluster beans with coconut)','Cluster beans with coconut and garlic. Simple everyday curry.',[V('Cluster beans (goruchikkudu)',130,'cup chopped',100)],{prep:'String the {cluster beans} and chop finely.',cook:12,col:'#4f7f2f'}),
masala('bendakaya-masala','Bendakaya masala koora (okra curry)','Okra in onion-tomato masala. Fry the okra first so it stays firm.',[V('Okra (bendakaya)',130,'cup sliced',100)],{prep:'Wash and dry the {okra}, cut into 1-inch pieces and fry in a spoon of oil till no longer slimy (6 min).',water:20,cook:6,col:'#5a8f2f'}),
masala('senagala-koora','Senagala koora (chickpea curry)','Andhra-style chickpea curry for chapati, puri or rice.',[V('Chickpeas (senagalu, soaked overnight)',40,'cup',200)],{prep:'Pressure cook the soaked {chickpeas} with salt for 5 whistles till soft (20 min).',water:120,cook:8,col:'#c8902a'}),
masala('bobbarlu-koora','Bobbarlu koora (black-eyed pea curry)','Black-eyed peas in a spicy onion-tomato gravy.',[V('Black-eyed peas (bobbarlu, soaked)',35,'cup',190)],{prep:'Soak the {black-eyed peas} 4 hours, then pressure cook for 3 whistles (12 min).',water:120,cook:8,col:'#a8702a'}),
masala('mushroom-koora','Mushroom koora (Telangana style)','Mushrooms in a spicy onion-tomato masala with garam masala.',[V('Button mushrooms',130,'cup sliced',70)],{prep:'Wipe and slice the {button mushrooms}.',water:30,cook:8,col:'#8a6a4a'}),
masala('menthikura-aloo','Menthikura bangaladumpa koora (methi potato)','Potato with fresh fenugreek leaves. Slightly bitter and very tasty.',[V('Potato',110,'medium potato',150),V('Fenugreek leaves (menthikura)',25,'cup chopped',40)],{prep:'Cube the {potato}; pick, wash and chop the {fenugreek leaves}.',water:40,cook:12,col:'#6b8f2f'}),
masala('dosakaya-koora','Dosakaya tomato koora (yellow cucumber curry)','Yellow cucumber cooked soft with onion and tomato.',[V('Yellow cucumber (dosakaya)',130,'medium dosakaya',300)],{prep:'Peel, deseed and cube the {yellow cucumber}.',water:20,cook:10,col:'#d8b24a'}),
masala('gummadikaya-koora','Gummadikaya koora (sweet pumpkin curry)','Yellow pumpkin cooked with onion, tomato and a little jaggery.',[V('Yellow pumpkin (gummadikaya)',140,'cup cubed',140)],{prep:'Peel and cube the {yellow pumpkin}.',addText:', {jaggery}',extra:[T.jag(4)],water:30,cook:10,col:'#e8902a'}),
kurma('hotel-veg-kurma','Hotel style veg kurma','Mixed vegetables in a creamy coconut, cashew and poppy seed gravy. Classic with chapati and parotta.',[V('Mixed vegetables (carrot, beans, peas, potato, cauliflower)',140,'cup',120)],{prep:'Cut the {mixed vegetables} into small even pieces.',col:'#e8c27a'}),
kurma('aloo-kurma','Aloo kurma (potato kurma)','Potatoes in coconut-cashew kurma. The puri and dosa partner.',[V('Potato',140,'medium potato',150)],{prep:'Peel and cube the {potato}.',cook:12,col:'#e8b25a'}),
kurma('cauliflower-kurma','Cauliflower batani kurma','Cauliflower and peas in a fragrant white kurma.',[V('Cauliflower',110,'cup florets',100),V('Green peas',30,'cup',145)],{prep:'Cut the {cauliflower} into florets and dip in hot salted water (5 min).',cook:8,col:'#f0d89a'}),
{id:'sorakaya-senagapappu',n:'Sorakaya senagapappu koora',c:'Kooralu & vepudu',cu:'Andhra',t:35,l:'Easy',v:'bowl',col:['#c8c45a','#f2c14e','#2f9e44'],d:'Bottle gourd and chana dal cooked soft. Light and comforting.',
i:[V('Bottle gourd (sorakaya)',150,'cup cubed',140),V('Senagapappu (chana dal, soaked)',15,'tbsp',12),T.onion(30),T.gch(1),...POPU(8,3),T.turmeric(),T.chillipw(0.8),T.salt(2.2),T.cori],
s:['w|Soak the {senagapappu} (30 min).','c|Peel and cube the {bottle gourd}; chop the {onion} and {green chilli}.',POPU_STEP,'f|Add onion, chilli and the drained senagapappu (4 min).','p|Add the gourd, {turmeric} and {salt}; cover and cook in its own juices till soft (12 min).','s|Add {red chilli powder} and {coriander leaves}. Serve with rice or chapati.']},
{id:'tomato-koora',n:'Tomato ullipaya koora (tomato onion curry)',c:'Kooralu & vepudu',cu:'Andhra',t:25,l:'Easy',v:'bowl',col:['#d6402a','#e8a04a','#2f9e44'],d:'Tomatoes and onions cooked down into a thick, tangy curry. Ready in minutes.',
i:[T.tomato(150),T.onion(60),T.gch(1),...POPU(10,3),T.turmeric(),T.chillipw(1),X.corpw(),T.salt(2),T.jag(2),T.cori],
s:['c|Chop the {tomato}, {onion} and {green chilli}.',POPU_STEP,'f|Fry onion and chilli till golden (5 min).','p|Add tomato, {turmeric} and {salt}; cover and cook till completely mushy (10 min).','m|Add {red chilli powder}, {coriander powder} and {jaggery}; cook till thick and the oil shows (4 min).','s|Add {coriander leaves}. Great with chapati, dosa or rice.']},
{id:'kanda-bachali',n:'Kanda bachali koora (yam with Malabar spinach)',c:'Kooralu & vepudu',cu:'Godavari',t:40,l:'Medium',v:'bowl',col:['#5a7f2a','#a86a2a','#f2b632'],d:'Godavari wedding special: yam and bachali leaves mashed with tamarind and finished with raw mustard paste.',
i:[V('Yam (kanda gadda)',90,'cup cubed',140),V('Malabar spinach (bachali kura)',70,'cup chopped',30),T.tam(3),T.gch(2),...POPU(10,3),T.turmeric(),T.chillipw(0.6),T.salt(2.5),T.jag(2),X.mpaste],
s:['p|Pressure cook the cubed {yam} with {turmeric} and water for 2 whistles (10 min); drain.','c|Wash and chop the {malabar spinach}; slit the {green chilli}.',POPU_STEP,'p|Add the chillies and spinach; cook till wilted (4 min). Add the yam, {salt}, {tamarind} juice and {jaggery}; mash lightly and cook (5 min).','m|Turn off the heat and stir in {mustard paste} and {red chilli powder}. The raw mustard gives the classic sharp kick.','s|Serve with hot rice and ghee.']},
{id:'aratikaya-ava',n:'Aratikaya ava pettina koora (raw banana with mustard)',c:'Kooralu & vepudu',cu:'Godavari',t:30,l:'Easy',v:'plate',col:['#9a8a3a','#f2d04a','#c0392b'],d:'Boiled raw banana tossed with tempering and a sharp raw mustard paste. A Godavari speciality.',
i:[V('Raw banana (aratikaya)',140,'raw banana',180),T.gch(1),...POPU(10,3),T.turmeric(),T.chillipw(0.6),T.salt(2.2),T.tam(2),X.mpaste],
s:['c|Peel and cube the {raw banana}; keep in turmeric water.','p|Boil the banana in salted water till just tender (6 min); drain.',POPU_STEP,'f|Add slit {green chilli} and the banana; toss with {turmeric}, {salt} and {red chilli powder} (4 min).','m|Turn off the heat and mix in {mustard paste} with the {tamarind} juice.','s|Serve with rice and pappu.']},
{id:'arati-puvvu',n:'Arati puvvu koora (banana flower curry)',c:'Kooralu & vepudu',cu:'Andhra',t:50,l:'Medium',v:'plate',col:['#7a3a4a','#f2c14e','#2f9e44'],d:'Finely chopped banana flower cooked with moong dal and coconut. Rich in iron and fibre.',
i:[V('Banana flower (arati puvvu)',100,'cup chopped',100),['Buttermilk (for soaking)',100,'ml','cup',240],V('Moong dal (soaked)',15,'tbsp',12),X.coconut(12),T.onion(25),T.gch(1),...POPU(8,2),T.turmeric(),T.salt(2),T.tam(2)],
s:['c|Remove the hard stamen and the clear petal from each floret of the {banana flower}; chop finely straight into the {buttermilk} so it does not turn black.','p|Squeeze and boil in water with {turmeric} and a little {salt} (8 min); drain and squeeze dry.',POPU_STEP,'f|Add chopped {onion}, {green chilli} and the drained {moong dal} (4 min).','p|Add the flower, the rest of the salt and the {tamarind} juice; cover and cook (6 min).','s|Toss in {grated coconut}. Serve with rice.']},
{id:'panasa-pottu',n:'Panasa pottu koora (raw jackfruit curry)',c:'Kooralu & vepudu',cu:'Godavari',t:45,l:'Medium',v:'plate',col:['#b8a44a','#f2d04a','#c0392b'],d:'Raw jackfruit crumbled fine and cooked with mustard paste. A rare Godavari delicacy.',
i:[V('Raw jackfruit (panasa)',130,'cup chopped',140),T.gch(1),...POPU(10,3),T.turmeric(),T.chillipw(0.6),T.salt(2.2),T.tam(2),X.mpaste],
s:['c|Oil your hands and knife. Peel the {raw jackfruit} and cut into pieces.','p|Boil with {turmeric} and a little {salt} till soft (12 min); drain, cool and pulse into a coarse crumble (pottu).',POPU_STEP,'f|Add slit {green chilli} and the jackfruit crumble; fry on medium (6 min).','m|Turn off the heat and mix in {red chilli powder}, {mustard paste} and the {tamarind} juice.','s|Serve with hot rice and ghee.']},

// ===== Curd (perugu) dishes =====
perugu('dosakaya-perugu-pachadi','Dosakaya perugu pachadi','Grated yellow cucumber in tempered curd. Cooling and crunchy.',[V('Yellow cucumber (dosakaya)',50,'medium dosakaya',300)],{prep:'Peel, deseed and grate the {yellow cucumber}.',col:'#f6eeb8'}),
perugu('tomato-perugu-pachadi','Tomato perugu pachadi','Soft-cooked tomato folded into spiced curd.',[T.tomato(50)],{prep:'Chop the {tomato}.',cook:'Cook the tomato in a spoon of the oil till just soft (4 min); cool.',col:'#f6d8c8'}),
perugu('ullipaya-perugu-pachadi','Ullipaya perugu pachadi (onion raita)','Raw onion in tempered curd. The classic side for biryani.',[T.onion(40)],{prep:'Finely chop the {onion} and rinse it in cold water to soften its bite.',col:'#f6eef0'}),
perugu('sorakaya-perugu-pachadi','Sorakaya perugu pachadi','Boiled bottle gourd in tempered curd. Very light and cooling.',[V('Bottle gourd (sorakaya)',60,'cup cubed',140)],{prep:'Peel and grate the {bottle gourd}.',cook:'Boil the grated gourd in a little water till soft (5 min); cool and squeeze.',col:'#eef2d8'}),
perugu('beerakaya-perugu-pachadi','Beerakaya perugu pachadi','Ridge gourd cooked soft and mixed into spiced curd.',[V('Ridge gourd (beerakaya)',60,'medium ridge gourd',250)],{prep:'Peel and chop the {ridge gourd}.',cook:'Cook the gourd in a spoon of the oil till soft (6 min); cool and mash.',col:'#eef2d0'}),
perugu('mamidikaya-perugu-pachadi','Mamidikaya perugu pachadi','Grated raw mango in curd. Tangy and refreshing in summer.',[V('Raw mango (mamidikaya)',25,'medium raw mango',200)],{prep:'Peel and grate the {raw mango}.',col:'#f6f0c0'}),
perugu('carrot-perugu-pachadi','Carrot perugu pachadi','Grated carrot in tempered curd. Sweet and colourful.',[V('Carrot',50,'medium carrot',60)],{prep:'Peel and grate the {carrot}.',col:'#f8d8b0'}),
perugu('kobbari-perugu-pachadi','Kobbari perugu pachadi (coconut curd chutney)','Fresh coconut ground and mixed into curd. Kerala and Andhra style.',[V('Fresh coconut (for paste)',25,'cup',80)],{prep:'Grind the {fresh coconut} with a little water into a smooth paste.',col:'#fbf7ee'}),
perugu('vankaya-perugu-pachadi','Vankaya perugu pachadi (roasted brinjal raita)','Smoky flame-roasted brinjal in tempered curd.',[V('Large brinjal (for roasting)',60,'large brinjal',400),T.onion(20)],{prep:'Roast the {large brinjal} on the flame till charred (10 min); peel and mash. Finely chop the {onion}.',col:'#e8dcd8'}),
perugu('palakura-perugu-pachadi','Palakura perugu pachadi (spinach raita)','Wilted spinach and garlic in tempered curd.',[V('Spinach (palakura)',40,'cup chopped',30),T.garlic(2)],{prep:'Wash and finely chop the {spinach}; crush the {garlic}.',cook:'Wilt the spinach and garlic in a spoon of the oil (2 min); cool.',col:'#dceec8'}),
raita('aloo-raita','Aloo raita (potato raita)','Boiled potato cubes in spiced curd.',[V('Boiled potato',50,'medium potato',150)],{prep:'Peel and cube the {boiled potato}.',extra:[T.chillipw(0.2)],mix:' and {red chilli powder}',col:'#f6f0d8'}),
raita('pineapple-raita','Pineapple raita','Sweet-tangy pineapple in curd with a pinch of chilli.',[V('Pineapple',40,'cup chopped',165),V('Sugar',3,'tsp',4)],{prep:'Chop the {pineapple} into small pieces.',mix:', {sugar}',col:'#f8ecb0'}),
raita('pudina-raita','Pudina raita (mint raita)','Mint and coriander paste whisked into curd. Cool and fresh.',[V('Mint & coriander paste',8,'tbsp',15),T.gch(0.5)],{prep:'Grind mint and coriander leaves with the {green chilli} into a paste ({mint & coriander paste}).',mix:', the {mint & coriander paste}',col:'#d8eec8'}),
raita('beetroot-raita','Beetroot raita','Pink raita with grated boiled beetroot.',[V('Beetroot (boiled)',40,'medium beetroot',120)],{prep:'Peel and grate the {beetroot}.',col:'#f0b8c8'}),
raita('mixed-raita','Mixed vegetable raita','Onion, tomato and cucumber in spiced curd.',[V('Onion, tomato and cucumber (chopped)',60,'cup',150)],{prep:'Finely chop the {onion, tomato and cucumber}.',col:'#f0f0e0'}),
mpulusu('sorakaya-majjiga-pulusu','Sorakaya majjiga pulusu','Bottle gourd in warm spiced buttermilk gravy.',[V('Bottle gourd (sorakaya)',80,'cup cubed',140)],{cookStep:'Boil the {bottle gourd} pieces in just enough water to cover with a pinch of salt till just soft (8 min).',col:'#f2e08a'}),
mpulusu('bendakaya-majjiga-pulusu','Bendakaya majjiga pulusu','Okra in tangy buttermilk gravy. Fry the okra first so it is not slimy.',[V('Okra (bendakaya)',70,'cup sliced',100)],{cookStep:'Fry the {okra} pieces in a spoon of the oil till no longer slimy (6 min), then add a little water to cover.',col:'#e8e07a'}),
mpulusu('budida-gummadi-majjiga-pulusu','Budida gummadikaya majjiga pulusu (ash gourd)','The classic version with ash gourd: cooling and light.',[V('Ash gourd (budida gummadikaya)',80,'cup cubed',140)],{cookStep:'Boil the {ash gourd} pieces in just enough water to cover till translucent (8 min).',col:'#f2e8a0'}),
mpulusu('pakodi-majjiga-pulusu','Pakodi majjiga pulusu','Crisp onion pakodis dropped into spiced buttermilk gravy. A party favourite.',[V('Gram flour (for pakodi)',20,'tbsp',8),V('Onion (for pakodi)',20,'medium onion',110),['Frying oil (for pakodi)',25,'ml','cup',240]],{cookStep:'Mix {gram flour (for pakodi)} with chopped {onion (for pakodi)}, a pinch of salt and a little water; fry small pakodis in hot {frying oil} till golden (6 min). Boil a little water (2 to 3 tbsp per person) in a pot.',into:' to the pot',end:'m|Drop in the pakodis just before serving so they soak but stay soft (2 min).',col:'#f2d87a'}),
mpulusu('dosakaya-majjiga-pulusu','Dosakaya majjiga pulusu','Yellow cucumber in tangy buttermilk gravy.',[V('Yellow cucumber (dosakaya)',80,'medium dosakaya',300)],{cookStep:'Boil the {yellow cucumber} cubes in just enough water to cover till just soft (6 min).',col:'#f2e48a'}),
{id:'masala-majjiga',n:'Masala majjiga (spiced buttermilk)',c:'Curd dishes',cu:'Andhra',t:5,l:'Easy',v:'glass',col:['#f6f6ee','#2f9e44','#c0392b'],d:'Curd blended with water, ginger, green chilli, coriander and curry leaves. The best drink after a spicy meal.',
i:[X.curd(100),T.water(150),X.ginger(2),T.gch(0.5),T.cori,T.curry,V('Roasted cumin powder',0.4,'tsp',2),T.salt(1),V('Black salt (optional)',0.2,'tsp',5)],
s:['b|Blend {curd}, {water}, {ginger}, {green chilli}, {coriander leaves}, {curry leaves}, {roasted cumin powder}, {salt} and {black salt} till frothy.','s|Serve chilled, with a few torn curry leaves on top.']},
{id:'sweet-lassi',n:'Sweet lassi',c:'Curd dishes',cu:'Punjabi',t:5,l:'Easy',v:'glass',col:['#fbf7ee','#f2d08a','#8b5a2b'],d:'Thick, chilled sweet curd drink topped with malai.',
i:[X.curd(150),['Cold milk',40,'ml','cup',240],V('Sugar',20,'tbsp',12.5),V('Cardamom powder',0.1,'tsp',2),['Ice cubes',2,'pc'],V('Malai (cream, optional)',10,'tbsp',15)],
s:['b|Blend {curd}, {cold milk}, {sugar}, {cardamom powder} and {ice cubes} till frothy (1 min).','s|Pour into a tall glass and top with {malai}.']},
{id:'salted-lassi',n:'Namkeen lassi (salted lassi)',c:'Curd dishes',cu:'Punjabi',t:5,l:'Easy',v:'glass',col:['#f6f6ee','#2f9e44','#8b5a2b'],d:'Salty, cumin-scented curd drink. Cooling on a hot day.',
i:[X.curd(150),['Cold water',60,'ml','cup',240],V('Roasted cumin powder',0.4,'tsp',2),T.salt(1),V('Mint leaves',1,'tbsp',2),['Ice cubes',2,'pc']],
s:['b|Blend {curd}, {cold water}, {roasted cumin powder}, {salt}, {mint leaves} and {ice cubes} till frothy (1 min).','s|Serve chilled with a pinch of cumin on top.']},
{id:'amrakhand',n:'Amrakhand (mango shrikhand)',c:'Curd dishes',cu:'Maharashtrian',t:20,l:'Easy',v:'cup',col:['#ffb627','#f6e2a0','#7cb342'],d:'Hung curd whipped with ripe mango pulp. Summer in a bowl.',
i:[V('Thick curd (for hanging)',180,'cup',245),V('Mango pulp',50,'cup',250),V('Powdered sugar',20,'tbsp',8),V('Cardamom powder',0.1,'tsp',2),V('Pistachios',4,'tbsp',8)],
s:['w|Hang the {thick curd} in a muslin cloth in the fridge (4 hours = 240 min).','m|Whisk the hung curd with {mango pulp}, {powdered sugar} and {cardamom powder} till smooth.','w|Chill (60 min).','s|Top with chopped {pistachios}.']},
{id:'dahi-aloo',n:'Dahi aloo (potatoes in curd gravy)',c:'Curd dishes',cu:'North Indian',t:30,l:'Easy',v:'bowl',col:['#f2d08a','#c0392b','#2f9e44'],d:'Boiled potatoes in a tangy curd gravy. Great with puri during fasts or any day.',
i:[V('Boiled potato',130,'medium potato',150),X.curd(80),V('Gram flour (besan)',2,'tsp',2.5),T.oil(10),T.cumin,T.hing,X.ginger(2),T.gch(1),T.turmeric(0.2),T.chillipw(0.8),X.corpw(),T.salt(2),T.water(60),V('Kasuri methi',0.3,'tsp',1),T.cori],
s:['m|Whisk {curd} with {gram flour}, {turmeric}, {red chilli powder}, {coriander powder} and {salt} till smooth.','f|Heat {oil}; add {cumin}, {asafoetida}, grated {ginger} and slit {green chilli} (1 min).','m|Turn the heat to LOW and pour in the curd mix, stirring all the time so it does not split (3 min).','p|Add cubed {boiled potato} and {water}; simmer (8 min).','s|Crush in the {kasuri methi}, add {coriander leaves}. Serve with puri or rice.']},
{id:'dahi-bhindi',n:'Dahi bhindi (okra in curd gravy)',c:'Curd dishes',cu:'North Indian',t:30,l:'Easy',v:'bowl',col:['#5a8f2f','#f6e8c0','#c0392b'],d:'Crisp-fried okra in a spiced onion and curd gravy.',
i:[V('Okra (bendakaya)',130,'cup sliced',100),X.curd(70),T.onion(30),X.gg(3),T.oil(12),T.cumin,T.turmeric(0.2),T.chillipw(0.8),X.corpw(),T.salt(2),X.garam(0.3),T.cori],
s:['c|Wash, dry and cut the {okra} into 1-inch pieces; slice the {onion}.','f|Fry the okra in half the {oil} till crisp and not slimy (8 min); remove.','f|In the rest of the oil crackle {cumin}, fry onion till golden (5 min), then {ginger-garlic paste} (1 min).','m|Turn the heat to LOW. Whisk {curd} with {turmeric}, {red chilli powder}, {coriander powder} and {salt}; stir in slowly (3 min).','p|Add the okra and simmer (3 min).','s|Finish with {garam masala} and {coriander leaves}. Serve with chapati.']},
{id:'dahi-papdi-chaat',n:'Dahi papdi chaat',c:'Curd dishes',cu:'Delhi street',t:15,l:'Easy',v:'plate',col:['#fbf7ee','#8b4a1c','#2f9e44'],d:'Crisp papdis topped with potato, chickpeas, sweet curd, chutneys and sev.',
i:[['Papdi (flat crisp puris)',8,'pc'],V('Boiled potato',40,'medium potato',150),V('Boiled chickpeas',30,'cup',165),X.curd(80),V('Sugar',4,'tsp',4),V('Green chutney',10,'tbsp',15),V('Tamarind chutney (sweet)',15,'tbsp',20),V('Chaat masala',0.5,'tsp',2.5),V('Roasted cumin powder',0.4,'tsp',2),T.chillipw(0.3),V('Sev',8,'tbsp',5),V('Pomegranate seeds',8,'tbsp',10),T.cori],
s:['m|Whisk {curd} with {sugar} till smooth and chill.','c|Cube the {boiled potato}.','m|Arrange the {papdi} on a plate; top with potato and {boiled chickpeas}.','m|Pour over the sweet curd, then {green chutney} and {tamarind chutney}.','s|Sprinkle {chaat masala}, {roasted cumin powder}, {red chilli powder}, {sev}, {pomegranate seeds} and {coriander leaves}. Serve at once.']},
{id:'gujarati-kadhi',n:'Gujarati kadhi',c:'Curd dishes',cu:'Gujarati',t:25,l:'Easy',v:'bowl',col:['#fbf2d0','#f2c14e','#2f9e44'],d:'Thin, sweet and sour white kadhi with ginger and green chilli. No turmeric.',
i:[X.curd(120),V('Gram flour (besan)',10,'tbsp',8),T.water(150),X.ginger(2),T.gch(1),V('Sugar',6,'tsp',4),T.salt(1.5),T.ghee(5),T.mustard,T.cumin,T.methi,['Cloves',1,'pc'],T.curry,T.hing,T.cori],
s:['m|Whisk {curd}, {gram flour} and {water} till completely smooth.','p|Add crushed {ginger}, slit {green chilli}, {sugar} and {salt}; bring to a boil on medium, stirring all the time (6 min). Simmer (8 min).','f|Heat {ghee}; add {mustard}, {cumin}, {fenugreek}, {cloves}, {curry leaves} and {asafoetida}; pour into the kadhi.','s|Add {coriander leaves}. Serve with rice or khichdi.']},
{id:'mamidikaya-perugu-annam',n:'Mamidikaya perugu annam (raw mango curd rice)',c:'Curd dishes',cu:'Andhra',t:15,l:'Easy',v:'bowl',col:['#fbf7ee','#d7c24a','#2f9e44'],d:'Soft curd rice with grated raw mango, ginger and chilli. Summer comfort food.',
i:[V('Cooked rice (soft)',140,'cup',160),X.curd(120),['Milk',30,'ml','cup',240],V('Raw mango (mamidikaya)',25,'medium raw mango',200),T.gch(1),X.ginger(2),T.salt(1.5),T.oil(4),T.mustard,T.urad,T.chana,T.curry,T.hing,T.cori],
s:['m|Mash the warm {cooked rice} lightly; cool, then mix in {curd}, {milk} and {salt}.','c|Grate the {raw mango}; finely chop the {green chilli}, {ginger} and {coriander leaves}.','f|Popu: heat {oil}; add {mustard}, {urad dal}, {chana dal}, {curry leaves} and {asafoetida}; add chilli and ginger (30 sec).','m|Pour the popu over the rice and fold in the mango and coriander.','s|Serve cool, with pickle on the side.']}
);
}
