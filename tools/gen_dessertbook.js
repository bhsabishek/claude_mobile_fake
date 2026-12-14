// Builds data/dessertbook.js: the 500-item café dessert catalogue as full recipes.
// Every recipe is vegetarian and eggless. Quantities are for ONE serving.
// Run: node tools/gen_dessertbook.js
const fs=require('fs'),path=require('path');

// ---------- ingredient library: name -> [unit, household measure, grams or ml per measure] ----------
const LIB={
'All-purpose flour (maida)':['g','cup',125],'Whole wheat flour (atta)':['g','cup',120],'Cornflour':['g','tbsp',8],'Custard powder':['g','tbsp',8],
'Cocoa powder':['g','tbsp',6],'Baking powder':['g','tsp',4],'Baking soda':['g','tsp',5],'Salt':['g','tsp',6],'Sea salt flakes':['g','tsp',3],
'Sugar':['g','tbsp',12.5],'Powdered sugar':['g','tbsp',8],'Brown sugar':['g','tbsp',13],'Jaggery':['g','tbsp',12],'Honey':['g','tbsp',21],
'Maple syrup':['ml','tbsp',15],'Golden syrup':['ml','tbsp',15],'Semolina (rava)':['g','tbsp',11],'Rolled oats':['g','cup',90],'Almond flour':['g','cup',96],
'Desiccated coconut':['g','tbsp',5],'Rice flour':['g','tbsp',10],'Glutinous rice flour':['g','cup',130],'Sago (sabudana)':['g','tbsp',12],
'Small tapioca pearls':['g','tbsp',12],'Chia seeds':['g','tbsp',12],'Agar-agar powder':['g','tsp',2],'Instant coffee':['g','tsp',2],'Matcha powder':['g','tsp',2],
'Cinnamon powder':['g','tsp',2.6],'Cardamom powder':['g','tsp',2],'Nutmeg powder':['g','tsp',2.5],'Ginger powder':['g','tsp',2],'Mixed spice':['g','tsp',2.5],
'Saffron':['g','pinch',0.03],'Poppy seeds':['g','tsp',3],'Dry yeast':['g','tsp',3],'Milk powder':['g','tbsp',7],'Cream of tartar':['g','tsp',3],
'Milk':['ml','cup',240],'Water':['ml','cup',240],'Hot water':['ml','tbsp',15],'Cold water':['ml','tbsp',15],'Cold milk':['ml','tbsp',15],'Condensed milk':['g','tbsp',20],'Evaporated milk':['ml','tbsp',15],
'Fresh cream (25%)':['ml','tbsp',15],'Whipping cream (cold)':['ml','cup',240],'Cream cheese':['g','tbsp',15],'Mascarpone':['g','tbsp',15],
'Hung curd':['g','tbsp',15],'Curd (yogurt)':['g','cup',245],'Greek yogurt':['g','cup',245],'Butter':['g','tbsp',14],'Ghee':['g','tsp',4.5],'Oil':['ml','tbsp',15],
'Coconut milk':['ml','cup',240],'Coconut cream':['ml','tbsp',15],'Mozzarella (grated)':['g','cup',110],'Paneer':['g','cup',150],'Khoa (mawa)':['g','tbsp',15],
'Vanilla ice cream':['g','scoop',60],'Chocolate ice cream':['g','scoop',60],'Mango ice cream':['g','scoop',60],'Strawberry ice cream':['g','scoop',60],
'Dark chocolate':['g','tbsp chopped',10],'Milk chocolate':['g','tbsp chopped',10],'White chocolate':['g','tbsp chopped',10],'Chocolate chips':['g','tbsp',10],
'Nutella (hazelnut spread)':['g','tbsp',19],'Biscoff spread':['g','tbsp',16],'Peanut butter':['g','tbsp',16],'Pistachio paste':['g','tbsp',16],
'Caramel sauce':['g','tbsp',20],'Chocolate sauce':['g','tbsp',20],'Strawberry jam':['g','tbsp',20],'Raspberry jam':['g','tbsp',20],'Apricot jam':['g','tbsp',20],
'Mixed fruit jam':['g','tbsp',20],'Lemon curd (eggless)':['g','tbsp',20],'Dulce de leche':['g','tbsp',20],'Butterscotch praline':['g','tbsp',10],
'Vanilla essence':['ml','tsp',5],'Rose water':['ml','tsp',5],'Rose syrup':['ml','tbsp',15],'Orange blossom water':['ml','tsp',5],'Lemon juice':['ml','tbsp',15],
'Lime juice':['ml','tbsp',15],'Lemon zest':['g','tsp',2],'Lime zest':['g','tsp',2],'Orange zest':['g','tsp',2],'Orange juice':['ml','tbsp',15],
'Red gel food colour':['g','drop',0.05],'Green gel food colour':['g','drop',0.05],'Rainbow gel colours':['g','drop',0.05],'Sprinkles':['g','tsp',4],
'Digestive biscuits':['g','biscuit',15],'Lotus Biscoff biscuits':['g','biscuit',7.8],'Oreo biscuits':['g','biscuit',11],'Marie biscuits':['g','biscuit',7],
'Eggless sponge fingers':['g','finger',10],'Graham crackers':['g','cracker',15],'Cornflakes':['g','cup',30],
'Mango (ripe)':['g','cup chopped',165],'Mango pulp':['g','cup',250],'Strawberries':['g','cup',150],'Blueberries':['g','cup',150],'Raspberries':['g','cup',125],
'Mixed berries':['g','cup',140],'Banana':['g','banana',120],'Apple':['g','apple',180],'Pineapple':['g','cup chopped',165],'Tender coconut flesh':['g','cup',80],
'Passion fruit pulp':['g','tbsp',15],'Kiwi':['g','kiwi',75],'Cherries (pitted)':['g','cup',150],'Peach':['g','peach',150],'Dates (pitted)':['g','date',8],
'Raisins':['g','tbsp',9],'Dried apricots':['g','apricot',8],'Dried figs':['g','fig',10],'Pomegranate seeds':['g','tbsp',10],'Orange':['g','orange',130],
'Pumpkin puree':['g','cup',245],'Carrot (grated)':['g','cup',110],'Mixed fruits (chopped)':['g','cup',150],'Candied orange peel':['g','tbsp',10],'Tutti frutti':['g','tbsp',10],
'Mixed dried fruit':['g','cup',150],'Glacé cherries':['g','cherry',5],'Lemon':['g','lemon',60],'Grapes':['g','cup',150],
'Pistachios':['g','tbsp',8],'Almonds':['g','tbsp',8],'Walnuts':['g','tbsp',7.5],'Cashews':['g','tbsp',9],'Hazelnuts':['g','tbsp',8],'Pecans':['g','tbsp',7],
'Almond flakes':['g','tbsp',5],'Peanuts':['g','tbsp',9],'Sesame seeds':['g','tsp',3],'Coconut flakes':['g','tbsp',4],
'Kataifi (kunafa pastry)':['g','cup',60],'Phyllo sheets':['g','sheet',18],'Puff pastry (ready-made)':['g','10 cm square',30],'Marshmallows':['g','marshmallow',7],
'Mini marshmallows':['g','tbsp',4],'Mint leaves':['g','sprig',1],'Gulkand (rose petal jam)':['g','tbsp',20],'Fennel seeds (saunf)':['g','tsp',2],
'Thandai masala':['g','tsp',3],'Filter coffee decoction':['ml','tbsp',15],'Chai masala':['g','tsp',2.5],'Tea leaves':['g','tsp',2.5],'Earl Grey tea leaves':['g','tsp',2],
'Aquafaba (chickpea water)':['ml','tbsp',15],'Cooked rice':['g','cup',160],'Basmati rice':['g','tbsp',12],'Sticky rice (glutinous)':['g','cup',200],
'Falooda sev':['g','tbsp',6],'Sweet basil seeds (sabja)':['g','tsp',4],'Corn syrup (or liquid glucose)':['ml','tbsp',15],'Red bean paste':['g','tbsp',18],
'Roasted soybean powder (kinako)':['g','tbsp',6],'Mastic powder':['g','pinch',0.1],'Gum arabic powder':['g','tsp',3],'Dried rose petals':['g','tbsp',1],
'Rabri':['g','tbsp',15],'Gajar halwa':['g','tbsp',20],'Bread slices':['g','slice',30],'Milk bread slices':['g','slice',35],'Brioche bun':['g','bun',60],
'Pie pumpkin spice':['g','tsp',2.5],'Instant vanilla pudding mix':['g','tbsp',9],'Granola':['g','cup',110],'Cake crumbs':['g','cup',80],
'Chocolate sprinkles':['g','tsp',4],'Pistachio cream':['g','tbsp',16],'Muesli':['g','cup',100],'Sugar cubes':['g','cube',4],'Ice':['g','cup',140],
'Mango jelly crystals':['g','tbsp',12],'Strawberry jelly crystals':['g','tbsp',12],'Lime zest (to top)':['g','tsp',2],
};
const PC=new Set(['Gulab jamun','Rasmalai discs','Motichoor laddus','Jalebi','Paan leaves (betel)','Ice cubes','Kaju katli pieces','Mysore pak pieces','Ice cream cones','Waffle cones','Wooden skewers','Cherries for garnish','Paper cupcake cases','Sugar cone','Bamboo skewers','Mint sprigs','Strawberries (whole, large)','Medjool dates','Tortillas (small flour)']);
const look=n=>{if(LIB[n])return LIB[n];let b=n;while(/ \([^()]*\)$/.test(b)){b=b.replace(/ \([^()]*\)$/,'');if(LIB[b])return LIB[b]}const k=Object.keys(LIB).find(k=>k.replace(/ \([^()]*\)/g,'')===b);return k?LIB[k]:null};
const ING=(n,q)=>{if(PC.has(n.replace(/ \([^()]*\)$/,''))||PC.has(n))return [n,+q.toFixed(3),'pc'];const L=look(n);if(!L)throw Error('No LIB entry: '+n);return [n,+(+q).toFixed(3),L[0],L[1],L[2]]};

// ---------- helpers ----------
const out=[];const ids=new Set();
const slug=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[–']/g,'').replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const L=a=>{a=a.map(x=>'{'+x[0]+'}');return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1]};
const lc=s=>s.charAt(0).toLowerCase()+s.slice(1);
let CUR=null,NO=0;
function make(n,o){
  NO++;const parts=o.i;const seen={};const ings=[];
  for(const [nm,q] of parts){if(!(q>0))throw Error(n+': qty '+nm);const k=nm.toLowerCase();if(seen[k])throw Error(n+': duplicate ingredient '+nm);seen[k]=1;ings.push([nm,q])}
  for(const st of o.s){for(const m of st.matchAll(/\{([^}]+)\}/g))if(!seen[m[1].toLowerCase()])throw Error(n+': bad ref {'+m[1]+'} in '+st)}
  let id=slug(n);if(ids.has(id))throw Error('dup '+id);ids.add(id);
  out.push({id,n,c:CUR,cu:o.cu||'Café',t:o.t||45,l:o.l||'Medium',v:o.v||'plate',col:o.col||['#f6e2c0','#8b5a2b','#e5402a'],d:o.d+' Eggless.',no:NO,i:ings,s:o.s});
}
const cat=c=>{CUR=c};

// ---------- reusable parts (per serving) ----------
// Eggless sponge: one slice of an 8-slice cake (20 cm tin)
const SP={
 vanilla:{i:[['All-purpose flour (maida)',24],['Sugar',18],['Milk',22],['Curd (yogurt)',14],['Oil',10],['Baking powder',0.8],['Baking soda',0.25],['Vanilla essence',0.6],['Salt',0.1]],
  s:['m|Whisk {curd (yogurt)}, {sugar}, {oil}, {milk} and {vanilla essence} till the sugar dissolves (2 min).','m|Sift in {all-purpose flour (maida)}, {baking powder}, {baking soda} and {salt}; fold gently till just smooth. Do not overmix.']},
 chocolate:{i:[['All-purpose flour (maida)',20],['Cocoa powder',5],['Sugar',20],['Milk',26],['Curd (yogurt)',14],['Oil',10],['Baking powder',0.8],['Baking soda',0.3],['Vanilla essence',0.5],['Salt',0.1]],
  s:['m|Whisk {curd (yogurt)}, {sugar}, {oil}, {milk} and {vanilla essence} till smooth (2 min).','m|Sift in {all-purpose flour (maida)}, {cocoa powder}, {baking powder}, {baking soda} and {salt}; fold till just combined.']},
 redvelvet:{i:[['All-purpose flour (maida)',23],['Cocoa powder',1.5],['Sugar',19],['Buttermilk (curd + milk)',30],['Oil',11],['Red gel food colour',0.05],['Vinegar',1],['Baking powder',0.7],['Baking soda',0.3],['Vanilla essence',0.5],['Salt',0.1]],
  s:['m|Whisk {buttermilk (curd + milk)}, {sugar}, {oil}, {vinegar}, {vanilla essence} and {red gel food colour} till evenly red.','m|Sift in {all-purpose flour (maida)}, {cocoa powder}, {baking powder}, {baking soda} and {salt}; fold till smooth.']},
};
LIB['Buttermilk (curd + milk)']=['ml','cup',240];LIB['Vinegar']=['ml','tsp',5];
const scaleP=(p,f,sfx)=>({i:p.i.map(([n,q])=>[sfx?n+' '+sfx:n,q*f]),s:sfx?p.s.map(t=>t.replace(/\{([^}]+)\}/g,(m,k)=>'{'+k+' '+sfx+'}')):p.s});
const BAKE=(temp,min,how='a lined 20 cm cake tin')=>'o|Pour into '+how+' and bake at '+temp+' °C till a toothpick comes out clean ('+min+' min).'+(/20 cm/.test(how)?' One 20 cm tin holds about 8 servings, so use more tins for more people.':'');
const COOL='w|Cool completely on a rack before cutting or frosting (60 min).';
const WHIP=(q=40,s=4,nm='Whipping cream (cold)')=>({i:[[nm,q],['Powdered sugar',s]],s:['m|Whip the cold {'+nm+'} with {powdered sugar} to stiff peaks (4 min). Keep the bowl cold.']});
const mergeI=(...ps)=>ps.flatMap(p=>p.i||p);

// ---------- flavour profiles ----------
// mix: goes into the cream / filling; top: garnish; pre: extra prep steps; col: colours; dsc: description words
const F={
 classic:{lab:'Classic',mix:[['Vanilla essence (for cream)',0.5]],top:[['Mixed berries (to top)',15]],col:['#fff3d6','#f2d08a','#e5402a'],dsc:'vanilla'},
 vanilla:{lab:'Vanilla',mix:[['Vanilla essence (for cream)',0.6]],top:[['Sprinkles',1]],col:['#fff3d6','#f2d08a','#e5402a'],dsc:'vanilla'},
 pistachio:{lab:'Pistachio',mix:[['Pistachio paste',10]],top:[['Pistachios (chopped)',4]],col:['#b7d68a','#7cb342','#fff3d6'],dsc:'pistachio'},
 biscoff:{lab:'Biscoff',mix:[['Biscoff spread',12]],top:[['Lotus Biscoff biscuits (crushed)',8],['Biscoff spread (warm, to drizzle)',6]],col:['#c98a4a','#8b5a2b','#fff3d6'],dsc:'caramelised Biscoff'},
 mango:{lab:'Mango',mix:[['Mango pulp',30]],top:[['Mango (ripe, diced)',25]],col:['#ffb627','#fff1c1','#7cb342'],dsc:'mango'},
 strawberry:{lab:'Strawberry',mix:[['Strawberries (blended)',30],['Sugar (for strawberries)',3]],top:[['Strawberries (sliced, to top)',20]],col:['#e5435a','#ffd1dc','#7cb342'],dsc:'fresh strawberry'},
 saffron:{lab:'Saffron',mix:[['Saffron',0.02],['Cardamom powder',0.1]],top:[['Pistachios (slivered)',3],['Almonds (slivered)',3]],pre:['m|Soak the {saffron} in a spoon of warm milk till golden (10 min).'],col:['#f2b632','#fff3d6','#7cb342'],dsc:'saffron and cardamom'},
 rose:{lab:'Rose',mix:[['Rose syrup',8],['Rose water',0.5]],top:[['Dried rose petals',0.3],['Pistachios (chopped)',3]],col:['#f28cb1','#fff0f5','#7cb342'],dsc:'rose'},
 chocolate:{lab:'Chocolate',mix:[['Dark chocolate (melted)',15]],top:[['Dark chocolate (grated, to top)',4]],col:['#5b3a29','#8b5a2b','#fff3d6'],dsc:'rich chocolate'},
 rasmalai:{lab:'Rasmalai',mix:[['Saffron',0.02],['Cardamom powder',0.1]],top:[['Rasmalai discs',1],['Pistachios (slivered)',3]],pre:['m|Soak the {saffron} in a spoon of warm milk (10 min).','c|Squeeze the syrup lightly from the {rasmalai discs} and cut each in half.'],col:['#f6e2a0','#f2b632','#7cb342'],dsc:'rasmalai, saffron and cardamom'},
 coconut:{lab:'Coconut',mix:[['Coconut milk',20]],top:[['Desiccated coconut (toasted)',3]],col:['#fbf7ee','#d8c8a8','#7cb342'],dsc:'coconut'},
 tendercoconut:{lab:'Tender coconut',mix:[['Tender coconut flesh (blended)',25]],top:[['Tender coconut flesh (sliced, to top)',15]],col:['#fbf7ee','#e8f0d8','#7cb342'],dsc:'soft tender coconut'},
 oreo:{lab:'Oreo',mix:[['Oreo biscuits (crushed)',12]],top:[['Oreo biscuits (halved, to top)',6]],col:['#2b2b2b','#fbf7ee','#8b5a2b'],dsc:'cookies-and-cream'},
 nutella:{lab:'Nutella',mix:[['Nutella (hazelnut spread)',14]],top:[['Hazelnuts (roasted, chopped)',4]],col:['#6b3e26','#c98a4a','#fff3d6'],dsc:'Nutella'},
 hazelnut:{lab:'Hazelnut',mix:[['Nutella (hazelnut spread)',12]],top:[['Hazelnuts (roasted, chopped)',5]],col:['#8b5a2b','#c98a4a','#fff3d6'],dsc:'roasted hazelnut'},
 saltedcaramel:{lab:'Salted caramel',mix:[['Caramel sauce',12],['Sea salt flakes',0.1]],top:[['Caramel sauce (to drizzle)',6],['Sea salt flakes (to top)',0.05]],col:['#c8782a','#f6d38a','#5b3a29'],dsc:'salted caramel'},
 caramel:{lab:'Caramel',mix:[['Caramel sauce',12]],top:[['Caramel sauce (to drizzle)',6]],col:['#c8782a','#f6d38a','#5b3a29'],dsc:'caramel'},
 lemon:{lab:'Lemon',mix:[['Lemon juice (for flavour)',6],['Lemon zest',0.5]],top:[['Lemon zest (to top)',0.2]],col:['#f6e05a','#fffbe0','#7cb342'],dsc:'zesty lemon'},
 coffee:{lab:'Coffee',mix:[['Instant coffee',1.2],['Hot water',5]],top:[['Cocoa powder (to dust)',0.5]],pre:['m|Dissolve the {instant coffee} in the {hot water}; cool.'],col:['#6b4226','#c8a27a','#fff3d6'],dsc:'coffee'},
 matcha:{lab:'Matcha',mix:[['Matcha powder',1.5]],top:[['Matcha powder (to dust)',0.3]],col:['#7fa04a','#d8e8b8','#fff3d6'],dsc:'Japanese matcha'},
 kunafa:{lab:'Kunafa',mix:[['Pistachio paste',8]],top:[['Kataifi (kunafa pastry)',10],['Ghee (for kataifi)',3],['Pistachios (chopped)',3]],pre:['f|Toast the {kataifi (kunafa pastry)} with the {ghee (for kataifi)} on low, stirring, till golden and crisp (6 min). Cool.'],col:['#e8a83a','#7cb342','#fff3d6'],dsc:'crisp kunafa and pistachio'},
 gulabjamun:{lab:'Gulab jamun',mix:[['Cardamom powder',0.15]],top:[['Gulab jamun',1],['Pistachios (slivered)',3]],pre:['c|Drain the {gulab jamun} from the syrup and halve them.'],col:['#8b3a1c','#f6e2a0','#7cb342'],dsc:'gulab jamun and cardamom'},
 baklava:{lab:'Baklava',mix:[['Honey',6],['Cinnamon powder',0.1]],top:[['Phyllo sheets (baked, crushed)',4],['Pistachios (chopped)',4],['Honey (to drizzle)',3]],pre:['o|Brush the {phyllo sheets (baked, crushed)} with a little butter and bake at 180 °C till golden (6 min); crumble.'],col:['#d8a03a','#7cb342','#fff3d6'],dsc:'honey, phyllo and pistachio'},
 peanutbutter:{lab:'Peanut butter',mix:[['Peanut butter',14]],top:[['Peanuts (roasted, chopped)',4]],col:['#c8903a','#f6d38a','#5b3a29'],dsc:'peanut butter'},
 whitechocolate:{lab:'White chocolate',mix:[['White chocolate (melted)',18]],top:[['White chocolate (grated, to top)',4]],col:['#fbf7ee','#f6e2c0','#e5435a'],dsc:'white chocolate'},
 passionfruit:{lab:'Passion fruit',mix:[['Passion fruit pulp',15],['Sugar (for fruit)',3]],top:[['Passion fruit pulp (to top)',8]],col:['#f2b632','#fff1c1','#5b3a29'],dsc:'tangy passion fruit'},
 mixedberry:{lab:'Mixed berry',mix:[['Mixed berries (blended)',25],['Sugar (for berries)',3]],top:[['Mixed berries (to top)',20]],col:['#8a2a5a','#e5435a','#fff3d6'],dsc:'mixed berry'},
 blueberry:{lab:'Blueberry',mix:[['Vanilla essence (for cream)',0.4]],top:[['Blueberries',25],['Sugar (for compote)',5],['Lemon juice (for compote)',2]],pre:['p|Compote: cook the {blueberries} with {sugar (for compote)} and {lemon juice (for compote)} till jammy (6 min). Cool.'],col:['#4a3a8a','#c8b8e8','#fff3d6'],dsc:'blueberry compote'},
 raspberry:{lab:'Raspberry',mix:[['Raspberry jam',8]],top:[['Raspberries',20]],col:['#d8204a','#ffd1dc','#fff3d6'],dsc:'raspberry'},
 redvelvet:{lab:'Red velvet',mix:[],top:[['Cake crumbs (red velvet)',10]],col:['#b3123a','#fbf7ee','#5b3a29'],dsc:'red velvet'},
 tiramisu:{lab:'Tiramisu',mix:[['Instant coffee',1],['Hot water',5]],top:[['Cocoa powder (to dust)',1]],pre:['m|Dissolve the {instant coffee} in the {hot water}; cool.'],col:['#6b4226','#f6e2c0','#5b3a29'],dsc:'coffee and cocoa'},
 motichoor:{lab:'Motichoor',mix:[['Cardamom powder',0.1]],top:[['Motichoor laddus',0.5],['Pistachios (slivered)',2]],col:['#f28c28','#fff1c1','#7cb342'],dsc:'motichoor laddu'},
 gajarhalwa:{lab:'Gajar halwa',mix:[['Cardamom powder',0.1]],top:[['Carrot (grated)',40],['Milk (for halwa)',40],['Sugar (for halwa)',8],['Ghee (for halwa)',3],['Cashews (chopped)',3]],pre:['p|Halwa: cook the {carrot (grated)} in {milk (for halwa)} till the milk dries (15 min). Add {sugar (for halwa)} and {ghee (for halwa)} and cook till glossy (6 min). Stir in {cashews (chopped)}; cool.'],col:['#e8602a','#fff1c1','#7cb342'],dsc:'gajar halwa'},
 jalebi:{lab:'Jalebi',mix:[['Saffron',0.02],['Cardamom powder',0.1]],top:[['Jalebi',1],['Pistachios (slivered)',2]],col:['#f2a020','#fff1c1','#7cb342'],dsc:'crisp jalebi and saffron'},
 paan:{lab:'Paan',mix:[['Paan leaves (betel)',0.5],['Gulkand (rose petal jam)',8],['Fennel seeds (saunf)',0.3]],top:[['Tutti frutti',3],['Gulkand (to top)',3]],pre:['b|Blend the {paan leaves (betel)} with {gulkand (rose petal jam)}, {fennel seeds (saunf)} and a spoon of milk into a smooth green paste.'],col:['#4f8f2f','#f28cb1','#fff3d6'],dsc:'paan, gulkand and fennel'},
 thandai:{lab:'Thandai',mix:[['Thandai masala',2.5],['Saffron',0.02]],top:[['Pistachios (chopped)',3],['Dried rose petals',0.3]],col:['#f6e2a0','#f28cb1','#7cb342'],dsc:'thandai spices, saffron and rose'},
 kesarpista:{lab:'Kesar pista',mix:[['Saffron',0.03],['Cardamom powder',0.1],['Pistachio paste',6]],top:[['Pistachios (slivered)',4]],pre:['m|Soak the {saffron} in a spoon of warm milk (10 min).'],col:['#f2b632','#7cb342','#fff3d6'],dsc:'saffron and pistachio'},
 kajukatli:{lab:'Kaju katli',mix:[['Cashews (ground)',8],['Cardamom powder',0.1]],top:[['Kaju katli pieces',1]],col:['#f6eedc','#c8c8c8','#7cb342'],dsc:'kaju katli'},
 mysorepak:{lab:'Mysore pak',mix:[['Cardamom powder',0.1]],top:[['Mysore pak pieces',0.5]],col:['#e8b04a','#fff1c1','#8b5a2b'],dsc:'ghee-rich Mysore pak'},
 rabri:{lab:'Rabri',mix:[['Rabri',25],['Saffron',0.02]],top:[['Almonds (slivered)',3],['Pistachios (slivered)',3]],col:['#f6e2a0','#fff3d6','#7cb342'],dsc:'thick rabri'},
 filtercoffee:{lab:'Filter coffee',mix:[['Filter coffee decoction',12]],top:[['Cocoa powder (to dust)',0.5]],col:['#6b4226','#c8a27a','#fff3d6'],dsc:'South Indian filter coffee'},
 masalachai:{lab:'Masala chai',mix:[['Chai masala',0.5],['Tea leaves',1.5],['Milk (for chai)',25]],top:[['Cinnamon powder (to dust)',0.1]],pre:['p|Simmer the {tea leaves} and {chai masala} in the {milk (for chai)} till strong (4 min); strain and cool.'],col:['#a8743a','#f6e2c0','#5b3a29'],dsc:'masala chai spices'},
 banana:{lab:'Banana',mix:[['Banana (mashed)',30]],top:[['Banana (sliced, to top)',25]],col:['#f6e05a','#fff3d6','#8b5a2b'],dsc:'banana'},
 butterscotch:{lab:'Butterscotch',mix:[['Caramel sauce',10]],top:[['Butterscotch praline',6]],col:['#e8a03a','#fff1c1','#8b5a2b'],dsc:'butterscotch'},
 orange:{lab:'Orange',mix:[['Orange juice',8],['Orange zest',0.5]],top:[['Orange zest (to top)',0.2]],col:['#f28c28','#fff1c1','#5b3a29'],dsc:'orange'},
 cinnamon:{lab:'Cinnamon',mix:[['Cinnamon powder',0.4]],top:[['Cinnamon powder (to dust)',0.1]],col:['#a8642a','#f6e2c0','#5b3a29'],dsc:'cinnamon'},
 honey:{lab:'Honey',mix:[['Honey',8]],top:[['Honey (to drizzle)',5]],col:['#e8a83a','#fff1c1','#8b5a2b'],dsc:'honey'},
 cheesecake:{lab:'Cheesecake',mix:[['Cream cheese (for swirl)',20]],top:[['Graham crackers (crushed)',5]],col:['#fbf7ee','#f6e2c0','#e5435a'],dsc:'cream cheese'},
 apple:{lab:'Apple',mix:[['Cinnamon powder',0.3]],top:[['Apple (diced)',40],['Butter (for apples)',3],['Brown sugar (for apples)',5]],pre:['f|Cook the {apple (diced)} with {butter (for apples)} and {brown sugar (for apples)} till soft and glossy (6 min).'],col:['#c8402a','#f6e2c0','#8b5a2b'],dsc:'cinnamon apple'},
 tripleChoc:{lab:'Triple chocolate',mix:[['Dark chocolate (melted)',10],['Milk chocolate (melted)',8]],top:[['White chocolate (grated, to top)',4]],col:['#3b2218','#8b5a2b','#fbf7ee'],dsc:'dark, milk and white chocolate'},
 darkchoc:{lab:'Dark chocolate',mix:[['Dark chocolate (melted)',18]],top:[['Dark chocolate (grated, to top)',4]],col:['#2b1a12','#5b3a29','#fff3d6'],dsc:'70% dark chocolate'},
 pineapple:{lab:'Pineapple',mix:[['Pineapple (crushed)',25]],top:[['Pineapple (diced, to top)',20],['Glacé cherries',1]],col:['#f6d04a','#fff3d6','#e5402a'],dsc:'pineapple'},
 fruit:{lab:'Fruit',mix:[['Vanilla essence (for cream)',0.4]],top:[['Mixed fruits (chopped)',50]],col:['#e5435a','#ffb627','#7cb342'],dsc:'fresh fruit'},
 apricot:{lab:'Apricot',mix:[['Apricot jam',6]],top:[['Dried apricots',3],['Sugar (for apricots)',4],['Almonds (slivered)',3]],pre:['p|Soak the {dried apricots} overnight, then cook with {sugar (for apricots)} and a little water till soft and syrupy (15 min). Chop and cool.'],col:['#e8902a','#fff1c1','#7cb342'],dsc:'apricot (qubani)'},
};
const addPre=f=>f.pre||[];
const topStep=(f,lead='Top with')=>'s|'+lead+' '+L(f.top)+' and serve.';
const mixText=f=>L(f.mix);
const withMix=(f,a,b='',alt='')=>f.mix.length?a+mixText(f)+b:alt;

// =====================================================================
// 01 Milk-based desserts
cat('Milk-based desserts');
const tresLeches=(n,f,o={})=>{const sp=o.sponge||'vanilla';const soak=[['Condensed milk',25],['Milk (for soaking)',35],['Fresh cream (25%)',20]];const W=WHIP(35,4);
 make(n,{d:o.d||`Light sponge soaked in three milks${f.dsc==='vanilla'?'':' with '+f.dsc}, under a cloud of whipped cream.`,t:60,l:'Medium',v:'plate',col:f.col,cu:o.cu||'Latin American',
 i:[...SP[sp].i,...soak,...f.mix,...W.i,...f.top,...(o.extraI||[])],
 s:[...addPre(f),...SP[sp].s,BAKE(180,28,'a lined 20 cm square tin'),'w|Cool for 10 minutes, then poke holes all over the cake with a fork.',
  'm|Whisk {condensed milk}, {milk (for soaking)} and {fresh cream (25%)}'+withMix(f,' with ')+'.','w|Pour the milk slowly over the warm cake till it soaks in. Cover and chill (4 hours = 240 min).',...W.s,
  ...(o.extraS||[]),'s|Spread the whipped cream on top, finish with '+L(f.top)+' and serve cold.']})};
make('Apricot Delight',{d:'Layers of vanilla custard, whipped cream, biscuit crumbs and stewed apricots (qubani) in a cup. A Middle Eastern café favourite.',t:40,l:'Easy',v:'cup',col:F.apricot.col,cu:'Middle Eastern',
 i:[['Dried apricots',40],['Sugar (for apricots)',12],['Water (for apricots)',100],['Milk',90],['Custard powder',7],['Sugar',8],['Marie biscuits',14],['Butter (melted)',4],...WHIP(35,3).i,['Apricot jam',8],['Almonds (slivered)',3]],
 s:['w|Soak the {dried apricots} in the {water (for apricots)} overnight (8 hours = 480 min).','p|Cook the apricots in their water with {sugar (for apricots)} till soft and syrupy (15 min). Chop and cool.','m|Mix {custard powder} with 3 tbsp of the {milk} till smooth.','p|Boil the rest of the milk with {sugar}; stir in the custard mix and cook, stirring, till thick (3 min). Cool, covering the surface.','c|Crush the {marie biscuits} and mix with {butter (melted)}.',...WHIP(35,3).s,'m|Layer in cups: biscuit crumbs, custard, whipped cream, chopped apricots, then a thin layer of warmed {apricot jam}.','w|Chill (2 hours = 120 min).','s|Top with {almonds (slivered)} and serve cold.']});
tresLeches('Classic Tres Leches',F.vanilla,{extraI:[['Cinnamon powder (to dust)',0.1]],extraS:['m|Dust with {cinnamon powder (to dust)} just before serving.']});
tresLeches('Pistachio Tres Leches',F.pistachio);tresLeches('Biscoff Tres Leches',F.biscoff);tresLeches('Mango Tres Leches',F.mango);
tresLeches('Saffron Tres Leches',F.saffron);tresLeches('Rose Tres Leches',F.rose);tresLeches('Chocolate Tres Leches',F.chocolate,{sponge:'chocolate'});
tresLeches('Strawberry Tres Leches',F.strawberry);tresLeches('Rasmalai Tres Leches',F.rasmalai,{cu:'Indian fusion'});tresLeches('Coconut Tres Leches',F.coconut);
tresLeches('Turkish Trileçe',{...F.caramel,top:[['Caramel sauce (to pour)',14]]},{cu:'Turkish',d:'The Turkish take on tres leches: milk-soaked sponge with whipped cream and a glossy caramel layer on top.'});
tresLeches('Oreo Milk Cake',F.oreo,{sponge:'chocolate',d:'Chocolate sponge soaked in sweet milk with crushed Oreos, topped with whipped cream and more Oreos.'});
tresLeches('Four Milk Cake',{...F.vanilla,mix:[['Milk powder',6],['Vanilla essence (for cream)',0.4]],top:[['Caramel sauce (to drizzle)',8]]},{d:'Like tres leches with a fourth milk: milk powder whisked into the soak for an extra creamy, caramel-topped cake.'});
const delight=(n,f,fruit,o={})=>{const W=WHIP(35,3);make(n,{d:`Café cup with layers of soft custard, whipped cream, biscuit crumbs and ${o.word||lc(f.lab)}.`,t:35,l:'Easy',v:'cup',col:f.col,cu:'Middle Eastern',
 i:[['Milk',90],['Custard powder',7],['Sugar',8],['Marie biscuits',14],['Butter (melted)',4],...W.i,...fruit,...(o.jelly?[[o.jelly,6],['Hot water (for jelly)',30]]:[])],
 s:['m|Mix {custard powder} with 3 tbsp of the {milk} till smooth.','p|Boil the rest of the milk with {sugar}; stir in the custard mix and cook, stirring, till thick (3 min). Cool.',
  ...(o.jelly?['m|Dissolve the {'+o.jelly.toLowerCase()+'} in the {hot water (for jelly)} and let it cool till syrupy (15 min).']:[]),
  'c|Crush the {marie biscuits} and mix with {butter (melted)}.',...W.s,'m|Fold half of the '+(o.word||lc(f.lab))+' into the cooled custard.',
  'm|Layer in cups: biscuit crumbs, custard, whipped cream'+(o.jelly?', then pour over the cool jelly':'')+'.','w|Chill till set (2 hours = 120 min).','s|Top with the rest of the '+(o.word||'fruit')+' and serve cold.']})};
delight('Mango Delight',F.mango,[['Mango (ripe, diced)',60]],{jelly:'Mango jelly crystals',word:'mango'});
delight('Strawberry Delight',F.strawberry,[['Strawberries (diced)',50]],{jelly:'Strawberry jelly crystals',word:'strawberries'});
delight('Tender Coconut Delight',F.tendercoconut,[['Tender coconut flesh (chopped)',50],['Coconut milk',20]],{word:'tender coconut'});
delight('Pineapple Delight',F.pineapple,[['Pineapple (diced)',55]],{word:'pineapple'});
make('Fruit Cream',{d:'Chilled whipped cream sweetened with condensed milk and loaded with fresh fruits and nuts.',t:20,l:'Easy',v:'bowl',col:F.fruit.col,cu:'Indian',
 i:[['Whipping cream (cold)',50],['Condensed milk',15],['Vanilla essence',0.3],['Apple',30],['Banana',30],['Pomegranate seeds',15],['Grapes (halved)',20],['Mango (ripe, diced)',25],['Cashews (chopped)',3]],
 s:['c|Dice the {apple} and {banana}; halve the {grapes (halved)}; dice the {mango (ripe, diced)}.','m|Whip the {whipping cream (cold)} to soft peaks (3 min); beat in {condensed milk} and {vanilla essence}.','m|Fold in the fruits, {pomegranate seeds} and {cashews (chopped)}.','w|Chill (1 hour = 60 min).','s|Serve cold in bowls.']});

make('Fruit Custard',{d:'Creamy vanilla custard chilled with chopped seasonal fruits.',t:25,l:'Easy',v:'bowl',col:['#fff1c1','#e5435a','#7cb342'],cu:'Indian',
 i:[['Milk',150],['Custard powder',9],['Sugar',14],['Apple',30],['Banana',30],['Grapes (halved)',20],['Pomegranate seeds',10],['Mango (ripe, diced)',20]],
 s:['m|Mix {custard powder} with 4 tbsp of the cold {milk} till smooth.','p|Boil the rest of the milk with {sugar}; pour in the custard mix, stirring, and cook till it coats a spoon (3 min).','w|Cool, covering the surface so no skin forms, then chill (2 hours = 120 min).','c|Chop the {apple}, {banana}, {grapes (halved)} and {mango (ripe, diced)} just before serving.','s|Fold the fruits and {pomegranate seeds} into the cold custard and serve.']});

// =====================================================================
// 02 Cheesecakes
cat('Cheesecakes');
const base=(b='digestive')=>{const B={digestive:['Digestive biscuits',16],oreo:['Oreo biscuits',16],biscoff:['Lotus Biscoff biscuits',16],choc:['Oreo biscuits',16],graham:['Graham crackers',16],marie:['Marie biscuits',16]}[b];
 return {i:[B,['Butter (melted)',7]],s:['b|Crush the {'+B[0].toLowerCase()+'} to fine crumbs and mix with {butter (melted)}.','m|Press firmly into a lined 20 cm springform tin and chill (15 min).']}};
const noBakeCC=(n,f,o={})=>{const B=o.base?o.base:base(o.b);const W=['Whipping cream (cold)',35];
 make(n,{d:o.d||`No-bake cheesecake with a crunchy biscuit base and a silky ${f.dsc} cream cheese filling.`,t:40,l:'Medium',v:'cake',col:f.col,cu:o.cu||'Café',
 i:[...B.i,['Cream cheese',50],['Powdered sugar',10],W,['Vanilla essence',0.3],['Lemon juice',1.5],...f.mix,...f.top],
 s:[...addPre(f),...B.s,'m|Beat the soft {cream cheese} with {powdered sugar}, {vanilla essence} and {lemon juice} till smooth (2 min).',...(f.mix.length?['m|Beat in '+mixText(f)+'.']:[]),'m|Whip the {whipping cream (cold)} to soft peaks and fold it in gently.',
  'm|Spread over the base and smooth the top.','w|Chill till firm (6 hours = 360 min), or overnight.','s|Unmould, '+lc(topStep(f).slice(2))]})};
const bakedCC=(n,f,o={})=>{const B=base(o.b);
 make(n,{d:o.d||`Baked eggless cheesecake: dense, creamy and ${f.dsc}, on a buttery biscuit base.`,t:90,l:'Advanced',v:'cake',col:f.col,cu:o.cu||'American',
 i:[...B.i,['Cream cheese',55],['Condensed milk',15],['Hung curd',20],['Cornflour',2.5],['Vanilla essence',0.4],['Lemon juice',1.5],...f.mix,...f.top],
 s:[...addPre(f),...B.s,'m|Beat the soft {cream cheese}, {condensed milk} and {hung curd} on low till smooth. Do not whip in air.','m|Mix in {cornflour}, {vanilla essence}'+withMix(f,', {lemon juice} and ','',' and {lemon juice}')+'.',
  'o|Pour over the base. Wrap the tin in foil, set it in a tray of hot water and bake at 160 °C till set at the edges with a slight wobble in the centre (50 min).','w|Turn off the oven and leave the cheesecake inside with the door slightly open (60 min).','w|Chill (6 hours = 360 min).','s|'+topStep(f).slice(2)]})};
bakedCC('New York Cheesecake',{...F.classic,mix:[]},{d:'Tall, dense and creamy baked cheesecake on a graham-style base, served with berries.',b:'graham'});
noBakeCC('Blueberry Cheesecake',F.blueberry);
const basque=(n,o={})=>make(n,{d:o.d,t:60,l:'Medium',v:'cake',col:['#5b3a1c','#f6e2c0','#c8782a'],cu:'Spanish',
 i:[['Cream cheese',60],['Sugar',15],['Fresh cream (25%)',30],['Hung curd',15],['Cornflour',3],['Vanilla essence',0.4],['Salt',0.1]],
 s:['m|Line a 15 cm tin with two crumpled sheets of baking paper, letting it stand 5 cm above the rim.','m|Beat {cream cheese} and {sugar} till smooth (2 min); beat in {hung curd}, {vanilla essence} and {salt}.','m|Stir in {fresh cream (25%)}, then sift in {cornflour} and mix till silky.','o|Pour into the tin and bake at 230 °C till the top is deeply browned, almost burnt, and the centre still jiggles (30 min).','w|Cool in the tin (60 min), then chill (4 hours = 240 min).','s|Serve in wedges at room temperature for the creamiest centre.']});
basque('Burnt Basque Cheesecake',{d:'Crustless cheesecake baked very hot so the top caramelises dark while the middle stays creamy.'});
basque('San Sebastián Cheesecake',{d:'The original from San Sebastián, Spain: a rustic burnt top and a molten, custardy centre.'});
noBakeCC('Lotus Biscoff Cheesecake',F.biscoff,{b:'biscoff'});noBakeCC('Strawberry Cheesecake',F.strawberry);noBakeCC('Raspberry Cheesecake',F.raspberry);noBakeCC('Mango Cheesecake',F.mango);
make('Japanese Cotton Cheesecake',{d:'Jiggly, cloud-light cheesecake. Whipped aquafaba replaces egg whites.',t:100,l:'Advanced',v:'cake',col:['#fbf2d8','#e8c890','#fff'],cu:'Japanese',
 i:[['Cream cheese',30],['Milk',18],['Butter',6],['All-purpose flour (maida)',6],['Cornflour',4],['Lemon juice',2],['Aquafaba (chickpea water)',30],['Cream of tartar',0.15],['Sugar',12],['Powdered sugar (to dust)',1]],
 s:['p|Melt {cream cheese}, {milk} and {butter} over a pan of hot water, whisking till smooth. Cool slightly.','m|Sift in {all-purpose flour (maida)} and {cornflour}; add {lemon juice} and whisk smooth.','m|Whip {aquafaba (chickpea water)} with {cream of tartar} to soft peaks (5 min), then add {sugar} slowly and whip to glossy medium peaks (5 min).','m|Fold the meringue into the cheese batter in three parts, very gently.','o|Pour into a lined 15 cm tin set in a tray of hot water; bake at 150 °C (70 min).','w|Leave in the switched-off oven with the door ajar (15 min), then cool.','s|Dust with {powdered sugar (to dust)} and serve slightly chilled.']});
noBakeCC('Chocolate Cheesecake',F.chocolate,{b:'oreo'});noBakeCC('Belgian Chocolate Cheesecake',F.darkchoc,{b:'oreo',d:'No-bake cheesecake on a chocolate biscuit base with a deep Belgian dark chocolate filling.'});
noBakeCC('Oreo Cheesecake',F.oreo,{b:'oreo'});noBakeCC('Nutella Cheesecake',F.nutella,{b:'oreo'});
noBakeCC('Red Velvet Cheesecake',F.redvelvet,{base:scaleP(SP.redvelvet,0.5,'(cake layer)'),d:'A layer of red velvet sponge topped with a tangy vanilla cream cheese filling.'});
// red velvet base needs baking step
out[out.length-1].s.splice(2,0,'o|Bake the red batter in the lined springform tin at 180 °C (20 min); cool completely (40 min).');
noBakeCC('Salted Caramel Cheesecake',F.saltedcaramel);noBakeCC('Lemon Cheesecake',F.lemon);noBakeCC('Pistachio Cheesecake',F.pistachio);noBakeCC('Coffee Cheesecake',F.coffee,{b:'oreo'});
noBakeCC('Tiramisu Cheesecake',{...F.tiramisu,mix:[['Mascarpone',20],['Instant coffee',1],['Hot water',5]]},{d:'Coffee-soaked biscuit base with a mascarpone cream cheese filling and a thick cocoa dusting.'});
noBakeCC('Matcha Cheesecake',F.matcha);noBakeCC('Kunafa Cheesecake',F.kunafa,{cu:'Middle Eastern fusion'});noBakeCC('Rasmalai Cheesecake',F.rasmalai,{cu:'Indian fusion'});
noBakeCC('Gulab Jamun Cheesecake',F.gulabjamun,{cu:'Indian fusion'});noBakeCC('Tender Coconut Cheesecake',F.tendercoconut);noBakeCC('Baklava Cheesecake',F.baklava);
noBakeCC('Peanut Butter Cheesecake',F.peanutbutter,{b:'oreo'});noBakeCC('White Chocolate Cheesecake',F.whitechocolate);noBakeCC('Passion Fruit Cheesecake',F.passionfruit);
noBakeCC('Mixed Berry Cheesecake',F.mixedberry);noBakeCC('Chocolate Hazelnut Cheesecake',F.hazelnut,{b:'oreo'});

const finalize=()=>{const miss=new Set();for(const r of out)r.i=r.i.map(([n,q])=>{try{return ING(n,q)}catch(e){miss.add(n);return null}});if(miss.size)throw Error('Missing LIB: '+[...miss].join(' | '))};
module.exports={finalize,withMix,make,cat,F,SP,WHIP,BAKE,COOL,L,lc,LIB,PC,out,scaleP,addPre,topStep,mixText,base,noBakeCC,bakedCC,tresLeches};
