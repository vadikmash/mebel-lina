import kashqai from './kashqai-rug.jpg';
import carpetGold from './carpet-gold-rug.jpg';
import roxy from './roxy-rug.jpg';

export const rugs=[
 {name:'OSTA Kashqai',width:160,length:240,price:319937,image:kashqai,edge:'#762f31',
  description:'Шерсть, бордовое поле и три ромбовидных медальона.',
  url:'https://ozon.by/product/sherstyanoy-kover-160-na-240-sm-kashqai-belgiya-osta-bordovyy-vors-8-5mm-v-spalnyu-v-gostinoy-981516555/?from_sku=1366533739&oos_search=false'},
 {name:'Carpet-Gold «Райский сад»',width:150,length:230,price:20654,image:carpetGold,edge:'#78312f',
  description:'Бордовое поле с цветочным орнаментом и светлой каймой.',
  url:'https://ozon.by/product/carpet-gold-kover-150x230-sm-7-mm-tsvety-krasnyy-3870839666/?at=1l6r1ZSRHjTcVb54K94zSB76s-thzYVF'},
 {name:'ШАТУ Roxy',width:160,length:230,price:26890,image:roxy,edge:'#77675a',
  description:'Безворсовый ковёр с приглушённым винтажным рисунком.',
  url:'https://ozon.by/product/kover-na-pol-160-na-230-vintazhnyy-bez-vorsa-3219806414/?at=1h2s1-qOiDIxdoyEWqEGv5uMOE6xo4Yv'}
];

const furniture=[
 {kind:'Стол',name:'СТИЛЬ Ивис СП-001',quantity:2,price:24600,
  url:'https://www.21vek.by/office_desks/001_styl_10566912.html',
  priceSource:'https://mebio.by/katalog/detskaya/pismennyie-stolyi/stol-pismennyij-ivis-sp-001-dub-kraft-zolotoj-belyij-gladkij-mk-stil.html'},
 {kind:'Настенная полка',name:'DUBOVIK · карамельный дуб',quantity:4,price:12746,
  url:'https://ozon.by/product/polka-120h20h2-sm-tsvet-karamelnyy-dub-derevyannaya-nastennaya-pryamaya-dubovik-2970617067/?at=1i6s1XXNM1zHvg-lQprtBXaP3YZ28K04'},
 {kind:'Стеллаж',name:'Кортекс-мебель Дельта-10',quantity:1,price:16000,
  url:'https://www.21vek.by/storage_systems/1071x175_korteks_mebel.html'}
];
const currency=new Intl.NumberFormat('ru-BY',{style:'currency',currency:'BYN',currencyDisplay:'code'});
const money=cents=>currency.format(cents/100);
const furnitureTotal=furniture.reduce((sum,{price,quantity})=>sum+price*quantity,0);
const rugSize=rug=>rug.width+' × '+rug.length+' см';

function link(text,url){
 const anchor=document.createElement('a');
 anchor.textContent=text;
 anchor.href=url;
 return anchor;
}

export function setupBudget(onSelect){
 const select=document.getElementById('rug-choice');
 const list=document.getElementById('budget-items');
 const rugItem=document.getElementById('budget-rug');
 const rugLink=document.getElementById('rug-link');
 const rugDetails=document.getElementById('rug-details');
 const total=document.getElementById('budget-total');
 for(const item of furniture){
  const row=document.createElement('li');
  const kind=document.createElement('strong');
  kind.className='budget-kind';
  kind.textContent=item.kind;
  row.append(kind,link(item.name,item.url));
  const price=document.createElement('small');
  price.textContent=item.quantity+' × '+money(item.price)+' = '+money(item.quantity*item.price);
  if(item.priceSource)price.append(' · ',link('цена Mebio',item.priceSource));
  row.append(price);
  list.insertBefore(row,rugItem);
 }
 rugs.forEach((rug,index)=>{
  select.add(new Option(rug.name+' · '+money(rug.price),index));
 });
 function update(){
  const index=select.selectedIndex;
  const rug=rugs[index];
  rugLink.textContent=rug.name;
  rugLink.href=rug.url;
  rugDetails.textContent=rugSize(rug)+' · '+rug.description;
  total.textContent=money(furnitureTotal+rug.price);
  onSelect(rug,index);
 }
 select.addEventListener('change',update);
 select.disabled=false;
 update();
}
