import {locale,localize} from './language.js';
import {beds} from './dimensions.js';
import {desks} from './desks.js';
import {racks} from './racks.js';
import {televisions,mounts,incompatibility,supportsTV,motionLimits,televisionPlacement} from './television.js';
import folkgreen from './folk-green.jpg';
import naomi from './naomi.jpg';
import dali from './dali.jpg';
import brownie from './brownie.jpg';
import orlando from './orlando.jpg';
import rug0 from './kashqai-floral.jpg';
import rug1 from './kashqai-medallions.jpg';
import rug2 from './kashqai-mosaic.jpg';
import rug3 from './kashqai-panels.jpg';
import rug4 from './hunnu.jpg';
import rug5 from './osta-olive.jpg';
import rug6 from './modema.jpg';
import kashqai from './kashqai-rug.jpg';
import carpetGold from './carpet-gold-rug.jpg';
import roxy from './roxy-rug.jpg';
import mat from './rug-mat-sz4377a1.jpg';
import malta from './rug-malta-5840t6.jpg';
import brownieMedallions from './rug-brownie-6002a7-9.jpg';
import lilacHaze from './rug-sirenevaya-dymka-5722b6.jpg';
import espresso from './rug-espresso-4786a6.jpg';
import konsonansRed from './rug-konsonans-3343-11.jpg';
import konsonansGreen from './rug-konsonans-5177a3-20.jpg';
import aksamit from './rug-aksamit-8845a1.jpg';
import tempo from './rug-tempo-a785ag.jpg';
import everest from './rug-everest-2815.jpg';

export const rugs=[
 {name:'OSTA Kashqai',width:160,length:240,price:319937,image:kashqai,edge:'#762f31',
  description:localize('Wool with a burgundy field and three diamond medallions.','Шерсть, бордовое поле и три ромбовидных медальона.'),
  url:'https://ozon.by/product/sherstyanoy-kover-160-na-240-sm-kashqai-belgiya-osta-bordovyy-vors-8-5mm-v-spalnyu-v-gostinoy-981516555/?from_sku=1366533739&oos_search=false'},
 {name:localize('Carpet-Gold Garden of Eden','Carpet-Gold «Райский сад»'),width:150,length:230,price:20654,image:carpetGold,edge:'#78312f',
  description:localize('Burgundy with a floral pattern and a pale border.','Бордовое поле с цветочным орнаментом и светлой каймой.'),
  url:'https://ozon.by/product/carpet-gold-kover-150x230-sm-7-mm-tsvety-krasnyy-3870839666/?at=1l6r1ZSRHjTcVb54K94zSB76s-thzYVF'},
 {name:localize('Shatu Roxy','ШАТУ Roxy'),width:160,length:230,price:26890,image:roxy,edge:'#77675a',
  description:localize('Flatweave rug with a muted vintage pattern.','Безворсовый ковёр с приглушённым винтажным рисунком.'),
  url:'https://ozon.by/product/kover-na-pol-160-na-230-vintazhnyy-bez-vorsa-3219806414/?at=1h2s1-qOiDIxdoyEWqEGv5uMOE6xo4Yv'},
 {name:localize('OSTA Kashqai · floral','OSTA Kashqai · цветы'),width:160,length:240,price:319937,image:rug0,edge:'#673d36',url:'https://ozon.by/product/sherstyanoy-kover-na-pol-160-240-sm-kashqai-belgiya-osta-krasnyy-v-spalnyu-v-gostinuyu-982147658/'},
 {name:localize('OSTA Kashqai · medallions','OSTA Kashqai · медальоны'),width:160,length:240,price:242823,image:rug1,edge:'#673d36',url:'https://ozon.by/product/kover-belgiyskiy-sherstyanoy160-240-sm-kashqai-na-pol-v-gostinuyu-v-spalnyu-belgiya-osta-krasnyy-981516297/'},
 {name:localize('OSTA Kashqai · mosaic','OSTA Kashqai · мозаика'),width:160,length:240,price:242823,image:rug2,edge:'#673d36',url:'https://ozon.by/product/kover-belgiya-160-240-sm-kashqai-na-pol-dlya-komnaty-fabrika-osta-krasnyy-bordovyy-i-vintazhnyy-981516539/'},
 {name:localize('OSTA Kashqai · panels','OSTA Kashqai · кассеты'),width:160,length:240,price:242823,image:rug3,edge:'#673d36',url:'https://ozon.by/product/sherstyanoy-kover-na-pol-160-240-belgiya-100-sherst-osta-kashqai-krasnyy-vostochnyy-978159136/'},
 {name:'Erdenet Hunnu',width:160,length:230,price:220329,image:rug4,edge:'#673d36',url:'https://ozon.by/product/sherstyanoy-napolnyy-kover-160-na-230-na-pol-v-spalnyu-plotnyy-myagkiy-s-vorsom-10-mm-krasnyy-1783658698/'},
 {name:localize('OSTA · olive pattern','OSTA · оливковый орнамент'),width:160,length:240,price:233385,image:rug5,edge:'#673d36',url:'https://ozon.by/product/kover-sherstyanoy-kashqai-160-na-240-sm-na-pol-dlya-komnaty-4535877682/'},
 {name:localize('Modema · red','Modema · красный'),width:150,length:225,price:106087,image:rug6,edge:'#673d36',url:'https://ozon.by/product/882758485/'},
 {name:'Folk 6298a6-20',width:160,length:230,price:15630,image:folkgreen,edge:'#304528',
  description:localize('Green rug with a floral medallion.','Зелёный ковёр с цветочным медальоном.'),url:'https://kovertut.by/katalog-kovrov/kover-folk-6298a6-20-razmer-160x230'},
 {name:localize('Naomi 8935a3','Наоми 8935a3'),width:160,length:230,price:17630,image:naomi,edge:'#9d8e85',
  description:localize('Light rug with a vintage pattern.','Светлый ковёр с винтажным орнаментом.'),url:'https://kovertut.by/katalog-kovrov/kover-naomi-8935a3-razmer-160x230'},
 {name:'Dali 8754a6',width:160,length:230,price:16310,image:dali,edge:'#9a9287',
  description:localize('Gray-beige botanical pattern with a border.','Серо-бежевый растительный орнамент с каймой.'),url:'https://kovertut.by/katalog-kovrov/kover-dali-8754a6-razmer-160x230'},
 {name:'Brownie 5876a2-74',width:160,length:230,price:15630,image:brownie,edge:'#b6a48e',
  description:localize('Cream with large brown scrolls.','Кремовое поле с крупными коричневыми завитками.'),url:'https://kovertut.by/katalog-kovrov/kover-brownie-5876a2-74-razmer-160x230'},
 {name:'Orlando 4687a4',width:150,length:230,price:12630,image:orlando,edge:'#a8a39b',
  description:localize('Muted geometric pattern.','Приглушённый геометрический рисунок.'),url:'https://kovertut.by/katalog-kovrov/kover-orlando-4687a4-razmer-150x230'},
 {name:localize('Flatweave mat sz4377a1','Циновка sz4377a1'),width:160,length:230,price:12360,image:mat,edge:'#5c6e73',
  description:localize('Flatweave mat with a blue-gray grid.','Безворсовая циновка с серо-синей сеткой линий.'),
  url:'https://kovertut.by/katalog-kovrov/polipropilenovye-kovry/kover-cinovka-sz4377a1-razmer-160-230'},
 {name:'Malta 5840t6',width:160,length:230,price:13210,image:malta,edge:'#8e969c',
  description:localize('Mosaic of pale and blue-gray triangles.','Мозаика из светлых и серо-синих треугольников.'),
  url:'https://kovertut.by/katalog-kovrov/polipropilenovye-kovry/kover-malta-5840t6-razmer-160-230'},
 {name:'Brownie 6002a7-9',width:160,length:230,price:15630,image:brownieMedallions,edge:'#c5c6ba',
  description:localize('Light field with beige medallions and a wide floral border.','Светлое поле с бежевыми медальонами и широкой цветочной каймой.'),
  url:'https://kovertut.by/katalog-kovrov/kover-brownie-6002a7-9-razmer-160x230'},
 {name:localize('Lilac Haze 5722b6','Сиреневая дымка 5722b6'),width:160,length:230,price:15640,image:lilacHaze,edge:'#aab3bb',
  description:localize('Wide diagonal stripes in plum, gray, and cream.','Широкие диагональные полосы сливового, серого и кремового цветов.'),
  url:'https://kovertut.by/katalog-kovrov/kover-sirenevaya-dymka-5722b6-razmer-160-230'},
 {name:localize('Espresso 4786a6','Эспрессо 4786a6'),width:160,length:230,price:16820,image:espresso,edge:'#bbbaaf',
  description:localize('Pale marble pattern with warm brown veins.','Светлый мраморный рисунок с тёплыми коричневыми прожилками.'),
  url:'https://kovertut.by/katalog-kovrov/polipropilenovye-kovry/kover-espresso-4786a6-razmer-160-230'},
 {name:localize('Konsonans 3343-11','Консонанс 3343-11'),width:160,length:230,price:24630,image:konsonansRed,edge:'#60362e',
  description:localize('Burgundy with a large floral medallion and a pale blue border.','Бордовое поле с крупным цветочным медальоном и светло-голубой каймой.'),
  url:'https://kovertut.by/katalog-kovrov/kover-konsonans-3343-11-razmer-160-230'},
 {name:localize('Konsonans 5177a3-20','Консонанс 5177a3-20'),width:160,length:230,price:24660,image:konsonansGreen,edge:'#396649',
  description:localize('Green with an intricate medallion and a patterned beige border.','Зелёное поле с ажурным медальоном и бежевой орнаментальной каймой.'),
  url:'https://kovertut.by/katalog-kovrov/polipropilenovye-kovry/kover-konsonans-5177a3-20-razmer-160-230'},
 {name:localize('Aksamit 8845a1','Аксамит 8845a1'),width:160,length:230,price:32630,image:aksamit,edge:'#e0ded3',
  description:localize('Light rug with a turquoise border and a small floral pattern.','Светлый ковёр с бирюзовой каймой и мелким цветочным орнаментом.'),
  url:'https://kovertut.by/katalog-kovrov/kover-aksamit-8845a1-razmer-160x230'},
 {name:localize('Tempo A785AG','Темпо A785AG'),width:160,length:230,price:34630,image:tempo,edge:'#d3d5ce',
  description:localize('Pale border and distressed graphite strokes.','Светлая кайма и графитовые штрихи с эффектом потёртости.'),
  url:'https://kovertut.by/katalog-kovrov/tureckie-kovry/kover-tempo-a785ag-razmer-160-230'},
 {name:localize('Everest 2815','Эверест 2815'),width:160,length:230,price:48630,image:everest,edge:'#7e7b75',
  description:localize('High-contrast distressed pattern in black and gray.','Контрастный чёрно-серый орнамент с эффектом потёртости.'),
  url:'https://kovertut.by/katalog-kovrov/kovry-iz-akrila/kover-everest-2815-razmer-160-230'}
];

const shelves=[
 {name:localize('DUBOVIK · caramel oak','DUBOVIK · карамельный дуб'),width:120,depth:20,height:2,color:'#ffffff',wood:true,price:12746,url:'https://ozon.by/product/2970617067/'},
 {name:localize('DUBOVIK · chocolate oak','DUBOVIK · шоколадный дуб'),width:120,depth:20,height:2,color:'#795244',wood:true,price:22903,url:'https://ozon.by/product/1431925763/'},
 {name:localize('IKEA LACK · white','IKEA LACK · белая'),width:110,depth:26,height:5,color:'#f5f4ef',price:6700,note:localize('Fixed price including delivery to the Minsk warehouse.','Фиксированная цена до склада в Минске.'),url:'https://www.ikeamania.by/catalog/product/80379494'},
 {name:localize('IKEA LACK · whitewashed oak','IKEA LACK · белёный дуб'),width:110,depth:26,height:5,color:'#e4d7be',price:4995,note:localize('Delivery to the warehouse is charged separately.','Комиссия за доставку до склада считается отдельно.'),url:'https://www.ikeamania.by/catalog/product/40329024'},
 {name:localize('IKEA LACK · black-brown','IKEA LACK · чёрно-коричневая'),width:110,depth:26,height:5,color:'#322923',price:6500,note:localize('Fixed price including delivery to the Minsk warehouse.','Фиксированная цена до склада в Минске.'),url:'https://ikeamania.by/catalog/product/90379498'},
 {name:'IKEA BERGSHULT / KROKSHULT',width:120,depth:20,height:2.5,color:'#47392f',brackets:true,price:9495,note:localize('Shelf with anthracite brackets. Delivery to the warehouse is charged separately.','Полотно с антрацитовыми консолями. Комиссия за доставку до склада считается отдельно.'),url:'https://ikeamania.by/catalog/product/19326051'},
 {name:localize('DUBOVIK · caramel oak, 100 cm','DUBOVIK · карамельный дуб, 100 см'),width:100,depth:20,height:2,color:'#ffffff',wood:true,price:12515,url:'https://ozon.by/product/polka-100h20h2sm-tsvet-karamelnyy-derevyannaya-nastennaya-pryamaya-dubovik-1754362270/'},
 {name:localize('WoodHunter · oak-finished pine','WoodHunter · сосна под дуб'),width:100,depth:20,height:4,color:'#f9ce93',wood:true,price:20584,url:'https://ozon.by/product/polka-nastennaya-derevyannaya-paryashchaya-100h20h4-sm-tsvet-dub-massiv-sosny-skrytoe-kreplenie-708737077/'}
];
const currency=new Intl.NumberFormat(locale,{style:'currency',currency:'BYN',currencyDisplay:'code'});
const money=cents=>currency.format(cents/100);
const rugSize=rug=>rug.width+' × '+rug.length+localize(' cm',' см');
const bedSize=bed=>Math.round(bed.mattressWidth*100)+' × '+Math.round(bed.mattressDepth*100)+localize(' cm',' см');
const furnitureSize=({width,depth,height})=>[width,depth,height].map(m=>(m*100).toLocaleString(locale,{maximumFractionDigits:1})).join(' × ')+localize(' cm',' см');
const rackDetails=rack=>[rack.finish,furnitureSize(rack),money(rack.price),rack.note].filter(Boolean).join(' · ');
const deskQuantity=2;
const kassiopeyaUrl='https://bestmebelshop.by/catalog/krovati/krovat-s-3-yashchikami-kassiopeya-19-bms/';

function link(text,url){
 const anchor=document.createElement('a');
 anchor.textContent=text;
 anchor.href=url;
 return anchor;
}

export function setupBudget(){
 const list=document.getElementById('budget-items');
 const deskRow=document.getElementById('budget-desk');
 const deskSelect=document.getElementById('desk-choice');
 const rackRow=document.getElementById('budget-rack');
 const rackSelect=document.getElementById('rack-choice');
 const rugRow=document.getElementById('budget-rug');
 const shelfRow=document.getElementById('budget-shelf');
 const rugSelect=document.getElementById('rug-choice');
 const shelfSelect=document.getElementById('shelf-choice');
 const bedRow=document.getElementById('budget-bed');
 const bedSelect=document.getElementById('bed-choice');
 const tvRow=document.getElementById('budget-tv');
 const tvSelect=document.getElementById('tv-choice');
 const tvFit=document.getElementById('tv-fit');
 const tvTurn=document.getElementById('tv-turn');
 const mountRow=document.getElementById('budget-mount');
 const totalLabel=document.getElementById('budget-total-label');
 const total=document.getElementById('budget-total');
 const storageKey='mebel-lina.shopping';
 let saved;
 try{
  let stored=localStorage.getItem(storageKey);
  if(stored===null){
   const legacyKeys=Object.keys(localStorage).filter(key=>/^kvartira\d{2}-shopping$/.test(key));
   if(legacyKeys.length===1)stored=localStorage.getItem(legacyKeys[0]);
  }
  saved=JSON.parse(stored);
 }catch{}
 let onSelect,onHighlight;
 const checks={};
 for(const [select,options] of [[rugSelect,rugs],[shelfSelect,shelves]]){
  for(const item of options)select.add(new Option(item.name+' · '+money(item.price),item.url));
 }
 for(const [id,bed] of Object.entries(beds))bedSelect.add(new Option(bed.name+' · '+bedSize(bed),id));
 for(const [id,desk] of Object.entries(desks))deskSelect.add(new Option(desk.name+' · '+money(desk.price),id));
 for(const [id,rack] of Object.entries(racks))rackSelect.add(new Option(rack.name+' · '+money(rack.price),id));
 for(const tv of televisions)tvSelect.add(new Option(tv.diagonal+'″ '+tv.name+' · '+money(tv.price),tv.id));
 const mountSelect=document.getElementById('mount-choice');
 for(const m of mounts)mountSelect.add(new Option(m.name+' · '+money(m.price),m.id));
 const selectedMount=()=>mounts[mountSelect.selectedIndex];
 const selects=[deskSelect,rackSelect,rugSelect,shelfSelect,bedSelect,tvSelect,mountSelect];
 for(const select of selects){
  const value=saved?.choices?.[select.id];
  if([...select.options].some(option=>option.value===value))select.value=value;
  select.addEventListener('change',()=>{
   hovered=null;
   focused=null;
   if(!keyboard)select.blur();
   update();
   save();
  });
  select.disabled=false;
 }
 function setTurned(turned){
  tvTurn.setAttribute('aria-pressed',String(turned));
  tvTurn.textContent=turned?localize('Fold mount','Сложить кронштейн'):localize('Turn toward the bed','Повернуть к кровати');
 }
 setTurned(saved?.turned===true);
 tvTurn.addEventListener('click',()=>{
  setTurned(tvTurn.getAttribute('aria-pressed')!=='true');
  update();
  save();
 });
 let hovered=null,focused=null,keyboard=false;
 document.addEventListener('keydown',()=>{keyboard=true},true);
 document.addEventListener('pointerdown',()=>{keyboard=false},true);
 function highlight(){
  const active=hovered??focused;
  for(const row of list.children)row.classList.toggle('is-highlighted',row===active);
  onHighlight?.(active?.dataset.kind);
 }
 for(const row of list.children){
  const {kind}=row.dataset;
  const check=document.createElement('input');
  check.type='checkbox';
  check.id='buy-'+kind;
  check.setAttribute('aria-label',localize('Include in shopping list: ','Включить в покупки: ')+row.querySelector('.budget-kind').textContent);
  check.checked=saved?.checks?.[kind]??!['bed','tv','mount'].includes(kind);
  check.addEventListener('change',()=>{updateTotal();save()});
  total.htmlFor.add(check.id);
  row.prepend(check);
  checks[kind]=check;
  row.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch'){hovered=row;highlight()}});
  row.addEventListener('pointerdown',event=>{
   if(event.target.tagName==='SELECT'){hovered=null;focused=null;highlight()}
  });
  row.addEventListener('keydown',event=>{
   if(['Escape','Enter'].includes(event.key)){hovered=null;focused=null;highlight()}
  });
  row.addEventListener('pointerleave',()=>{hovered=null;highlight()});
  row.addEventListener('focusin',event=>{focused=keyboard&&event.target.matches(':focus-visible')?row:null;highlight()});
  row.addEventListener('focusout',event=>{if(!row.contains(event.relatedTarget)){focused=null;highlight()}});
 }
 function save(){
  const choices=Object.fromEntries(selects.map(select=>[select.id,select.value]));
  const included=Object.fromEntries(Object.entries(checks).map(([kind,check])=>[kind,check.checked]));
  const turned=tvTurn.getAttribute('aria-pressed')==='true';
  try{localStorage.setItem(storageKey,JSON.stringify({choices,checks:included,turned}))}catch{}
 }
 function updateTotal(){
  const priceRows=[['desk',deskQuantity*desks[deskSelect.value].price],['rack',racks[rackSelect.value].price],
   ['rug',rugs[rugSelect.selectedIndex].price],['shelf',4*shelves[shelfSelect.selectedIndex].price],
   ['tv',televisions[tvSelect.selectedIndex].price],['mount',selectedMount().price]];
  const cents=priceRows.reduce((sum,[kind,price])=>sum+(checks[kind].checked?price:0),0);
  const pendingBed=bedSelect.value!=='original'&&checks.bed.checked;
  totalLabel.textContent=pendingBed?localize('Total excluding bed','Итого без цены кровати'):localize('Total','Итого');
  total.value=money(cents);
 }
 function update(){
  const index=rugSelect.selectedIndex,rug=rugs[index],shelf=shelves[shelfSelect.selectedIndex];
  const deskId=deskSelect.value,desk=desks[deskId];
  const rackId=rackSelect.value,rack=racks[rackId];
  const tv=televisions[tvSelect.selectedIndex];
  for(const [i,option] of [...mountSelect.options].entries()){
   const m=mounts[i],reason=incompatibility(m,tv);
   option.disabled=Boolean(reason);
   option.textContent=m.name+' · '+money(m.price)+(reason?' · '+reason:'');
  }
  if(!supportsTV(selectedMount(),tv))mountSelect.selectedIndex=mounts.findIndex(m=>supportsTV(m,tv));
  const mount=selectedMount();
  const compatibleCount=mountSelect.querySelectorAll('option:enabled').length;

  mountRow.querySelector('a').replaceWith(link(mount.name,mount.url));
  const load=mount.load.toLocaleString(locale);
  const reachRange=Math.round(mount.foldedReach*1000)+'–'+Math.round(mount.maxReach*1000);
  mountRow.querySelector('small').replaceChildren(localize(
   `${compatibleCount} of ${mounts.length} compatible · ${money(mount.price)} · up to ${load} kg · tilts down ${mount.down}° · ${reachRange} mm from wall. `,
   `Подходят ${compatibleCount} из ${mounts.length} · ${money(mount.price)} · до ${load} кг · наклон вниз до ${mount.down}° · от стены ${reachRange} мм. `
  ),link(localize('Specifications','Характеристики'),mount.specs));
  if(mount.reachNote)mountRow.querySelector('small').append(' '+mount.reachNote);
  const placement=televisionPlacement(tv,shelf.width,shelf.depth);
  const turned=tvTurn.getAttribute('aria-pressed')==='true';
  for(const [row,item] of [[deskRow,desk],[rackRow,rack],[rugRow,rug],[shelfRow,shelf],[tvRow,tv]]){
   const anchor=row.querySelector('a');
   anchor.textContent=item.name;
   anchor.href=item.url;
  }
  const deskDetails=deskRow.querySelector('small');
  deskDetails.textContent=[desk.finish,furnitureSize(desk),deskQuantity+' × '+money(desk.price)+' = '+money(deskQuantity*desk.price)].filter(Boolean).join(' · ');
  if(desk.priceSource)deskDetails.append(' · ',link(localize('Mebio price','цена Mebio'),desk.priceSource));
  rackRow.querySelector('small').textContent=rackDetails(rack);
  rugRow.querySelector('small').textContent=[rugSize(rug),rug.description].filter(Boolean).join(' · ');
  shelfRow.querySelector('small').textContent=[shelf.width,shelf.depth,shelf.height].map(n=>n.toLocaleString(locale)).join(' × ')+localize(' cm · 4 × ',' см · 4 × ')+money(shelf.price)+' = '+money(4*shelf.price)+(shelf.note?' · '+shelf.note:'');
  const bedId=bedSelect.value,bed=beds[bedId];
  const bedLink=bedRow.querySelector('a');
  const bedDetails=bedRow.querySelector('small');
  bedLink.textContent=bed.name;
  if(bedId==='kassiopeya')bedLink.href=kassiopeyaUrl;
  else bedLink.removeAttribute('href');
  const bedFrame=[bed.width,bed.depth,bed.height].map(m=>Math.round(m*100)).join(' × ');
  bedDetails.textContent=localize('Mattress ','Спальное место ')+bedSize(bed)+localize(' · frame ',' · корпус ')+bedFrame+localize(' cm',' см')
   +(bedId==='kassiopeya'?localize(' · price for 180 × 200 pending',' · цена для 180 × 200 уточняется'):'');
  checks.bed.disabled=bedId==='original';
  const tvDetails=tvRow.querySelector('small');
  tvDetails.textContent=[money(tv.price),tv.diagonal+'″',tv.description,
   (tv.width*100).toLocaleString(locale,{maximumFractionDigits:1})+localize(' cm wide',' см шириной'),
   tv.weight.toLocaleString(locale)+localize(' kg',' кг'),'VESA '+tv.vesa].join(' · ')+'. ';
  if(tv.specs)tvDetails.append(link(localize('Datasheet','Паспорт'),tv.specs));
  const {angle,reach,tilt,parked}=motionLimits(tv,mount,placement,bed);
  const gap=Math.round(placement.closetGap*100),extension=Math.round(reach*100);
  const initial=Math.round(parked*100);
  tvFit.textContent=localize(
   `Wardrobe clearance is about ${gap} cm. `+
   (placement.shelfOffset?`The screen sits in front of the shelves with an initial reach of ${initial} cm. `:'')+
   `Facing the bed: ${angle}° swivel, ${tilt}° downward tilt, ${extension} cm reach.`,
   `До шкафа около ${gap} см. `+
   (placement.shelfOffset?`Экран перед краем полок, исходный вылет ${initial} см. `:'')+
   `К кровати — поворот ${angle}°, наклон вниз ${tilt}°, вылет ${extension} см.`
  );
  tvTurn.disabled=!onSelect;
  updateTotal();
  onSelect?.({rug,rugIndex:index,shelf,deskId,rackId,bedId,tv,mount,placement,turned});
  highlight();
 }
 update();
 const selectors={desk:deskSelect,rack:rackSelect,rug:rugSelect,shelf:shelfSelect,bed:bedSelect,tv:tvSelect,mount:mountSelect};
 const picker={
  describe(kind){
   const select=selectors[kind];
   if(kind==='rug'){
    const rug=rugs[select.selectedIndex];
    return {kind:localize('Rug','Ковёр'),name:rug.name,details:rugSize(rug)+' · '+money(rug.price),note:rug.description};
   }
   if(kind==='shelf'){
    const shelf=shelves[select.selectedIndex];
    return {kind:localize('Wall shelf','Настенная полка'),name:shelf.name,details:[shelf.width,shelf.depth,shelf.height].map(n=>n.toLocaleString(locale)).join(' × ')+localize(' cm · ',' см · ')+money(shelf.price),note:localize('Applies to all four shelves.','Выбор применяется ко всем четырём полкам.')};
   }
   if(kind==='bed')return {kind:localize('Bed','Кровать'),name:beds[select.value].name,details:bedRow.querySelector('small').textContent};
   if(kind==='desk'){
    const desk=desks[select.value];
    return {kind:localize('Desk','Стол'),name:desk.name,details:[desk.finish,furnitureSize(desk),money(desk.price)].filter(Boolean).join(' · '),
     note:localize('Applies to both desks.','Выбор применяется к обоим столам.')};
   }
   if(kind==='tv')return {kind:localize('TV','Телевизор'),name:televisions[select.selectedIndex].name,details:tvRow.querySelector('small').textContent};
   if(kind==='mount')return {kind:localize('Mount','Кронштейн'),name:selectedMount().name,details:mountRow.querySelector('small').textContent};
   const rack=racks[rackSelect.value];
   return {kind:localize('Shelving unit','Стеллаж'),name:rack.name,details:rackDetails(rack)};
  },
  selector:kind=>selectors[kind],
  preview(kind,value){
   const select=selectors[kind];
   const index=Array.from(select.options).findIndex(option=>option.value===value);
   const rugIndex=kind==='rug'?index:rugSelect.selectedIndex;
   const shelf=shelves[kind==='shelf'?index:shelfSelect.selectedIndex];
   const tv=televisions[kind==='tv'?index:tvSelect.selectedIndex];
   const deskId=kind==='desk'?value:deskSelect.value;
   const rackId=kind==='rack'?value:rackSelect.value;
   const bedId=kind==='bed'?value:bedSelect.value;
   const candidate=kind==='mount'?mounts[index]:selectedMount();
   const mount=supportsTV(candidate,tv)?candidate:mounts.find(m=>supportsTV(m,tv));
   onSelect({mount,rug:rugs[rugIndex],rugIndex,shelf,deskId,rackId,bedId,tv,preview:true,
    placement:televisionPlacement(tv,shelf.width,shelf.depth),turned:tvTurn.getAttribute('aria-pressed')==='true'});
  },
  choose(kind,value){
   selectors[kind].value=value;
   update();
   save();
  }
 };
 return (select,highlight)=>{
  onSelect=select;
  onHighlight=highlight;
  update();
  return picker;
 };
}
