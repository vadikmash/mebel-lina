import {localize} from './language.js';
import * as T from 'three';
import {box,curve,group,kraft,mat,mesh,rod,sphere,walkFixture,white} from './furniture.js';
import {hallBench,hallChair,rooms} from './dimensions.js';

const nickel=mat('Сатинированный никель','#b9b6aa',.32,.68);
const lining=mat('Льняное полотно','#c8b699',.95);
const walnut=kraft.clone();
walnut.color.set('#82634e');
const ivory=mat('Тёплый белый ламинат','#ded4c9',.61);
const graphite=mat('Графитовая ткань','#343b40',.94);

// Each row traces the left and right edge of a garment on the 512 x 786 texture.
const garments=[
 [[32,152,159],[48,127,178],[95,100,203],[124,90,241],[181,80,250],[235,75,246],[315,60,220],[465,33,163],[554,22,146],[611,35,161],[679,15,178],[693,49,173],[708,120,146]],
 [[14,284,295],[35,281,308],[61,273,329],[103,263,338],[182,254,332],[235,248,336],[305,229,351],[401,201,375],[503,153,399],[552,160,411],[675,188,425],[710,202,427],[744,219,394],[766,249,295]],
 [[40,369,391],[53,362,423],[97,349,447],[152,344,465],[200,344,482],[247,341,491],[352,363,496],[451,388,492],[537,413,486],[549,419,469],[648,432,479],[697,438,466]]
];

function hangingCoats(rack,map){
 const cloth=new T.MeshStandardMaterial({name:'Одежда на крючках',map,roughness:.98,side:T.DoubleSide});
 const scale=.00158;
 for(const rows of garments){
  const vertices=[],uv=[],indices=[],steps=32;
  for(const [j,[y,left,right]] of rows.entries()){
   for(let i=0;i<=steps;i++){
    const a=2*Math.PI*i/steps;
    const px=left+(right-left)*(.5+.5*Math.cos(a));
    const depth=(.035+.058*Math.min(1,(right-left)/130))*Math.sin(a);
    vertices.push((256-px)*scale,1.79-y*scale,.162+depth);
    uv.push(px/512,1-y/786);
    if(j&&i){
     const n=j*(steps+1)+i;
     indices.push(n-1,n-steps-2,n,n,n-steps-2,n-steps-1);
    }
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  mesh(rack,'Складки верхней одежды',geo,cloth);
  const [y,left,right]=rows[0],x=(256-(left+right)/2)*scale;
  curve(rack,'Крючок',[[x,1.79-y*scale,.162],[x,1.79,.168],[x+.013,1.81,.156],[x+.025,1.783,.15]],.0035,nickel);
 }
}

function entryRack(root,coatMap){
 const {x,z,width,depth,top,id}=hallBench;
 const bench=group(root,'Обувница со скамьёй',x,0,z);
 bench.userData.furnitureId=id;
 for(const y of [.054,.31,top-.009])box(bench,'Полка обувницы',0,y,0,width,.018,depth,ivory);
 for(const dx of [-width/2+.009,0,width/2-.009])
  box(bench,'Перегородка',dx,top/2,0,.018,top,depth,ivory);
 box(bench,'Задник',0,.22,-.167,width,.42,.012,ivory);
 for(const x of [-.32,-.21,.12,.23]){
  sphere(bench,'Ботинок',x,.105,-.003,.045,.045,.105,graphite);
  sphere(bench,'Голенище',x,.142,-.057,.042,.071,.052,graphite);
 }
 const rack=group(root,'Вешалка',x,0,4.501);
 for(const dx of [-.386,.386]){
  curve(rack,'Консоль',[[dx,1.65,.018],[dx,1.71,.12],[dx,1.82,.29],[dx,1.86,.28],[dx,1.86,.012]],.008,nickel);
 }
 for(let i=0;i<7;i++)rod(rack,'Решётка',[-.40,1.86,i*.045],[.40,1.86,i*.045],.005,nickel);
 rod(rack,'Штанга',[-.39,1.79,.154],[.39,1.79,.154],.009,nickel);
 hangingCoats(rack,coatMap);
 for(const dx of [-.386,.386])rod(rack,'Подвес штанги',[dx,1.79,.154],[dx,1.86,.154],.006,nickel);
 box(rack,'Мягкая дорожная сумка',-.04,2.006,.145,.43,.275,.242,lining,.043);
 curve(rack,'Ручка сумки',[[-.176,2.13,.14],[-.12,2.20,.14],[.04,2.20,.14],[.09,2.13,.14]],.013,lining);
 sphere(rack,'Шапка',.278,1.93,.14,.104,.074,.11,mat('Бордовый трикотаж','#783a49'));
}

function shelves(root,controls){
 const cx=-4.174,cz=4.666,w=.77;
 const unit=group(root,'Стеллаж с нижней тумбой',cx,0,cz);
 for(const x of [-w/2+.009,w/2-.009])walkFixture(box(unit,'Боковина',x,1.18,0,.018,2.36,.33,ivory));
 box(unit,'Спинка',0,1.18,-.155,w,2.36,.012,ivory);
 const levels=[.06,.53,.80,1.095,1.40,1.71,2.02,2.35];
 for(const y of levels)walkFixture(box(unit,'Полка',0,y,0,w,.017,.33,ivory));
 const lid=group(root,'Откидная дверца тумбы',cx,.069,cz+.169);
 walkFixture(box(lid,'Фасад',0,.222,0,w-.016,.445,.018,ivory));
 curve(lid,'Скоба',[[-.063,.397,.013],[-.048,.391,.034],[.048,.391,.034],[.063,.397,.013]],.005,nickel);
 controls.push({object:lid,movingFixture:true,off:localize('Open the shoe cabinet','Открыть обувную тумбу'),on:localize('Close the shoe cabinet','Закрыть обувную тумбу'),apply(open){lid.rotation.x=open?1.00:0}});
 const rose=mat('Пыльная роза','#b88086');
 for(const [x,y,m] of [[-.19,1.41,rose],[.055,1.41,ivory]]){
  box(unit,'Корзинка',x,y+.068,.019,.204,.132,.193,m,.01);
  box(unit,'Бортик корзинки',x,y+.136,.019,.211,.018,.20,m,.005);
  for(let i=0;i<4;i++)for(let j=0;j<2;j++)
   box(unit,'Перфорация',x+(i-1.5)*.041,y+.045+j*.047,.117,.020,.013,.003,graphite,.004);
 }
 box(unit,'Косметичка',.15,1.16,.045,.22,.11,.14,rose,.032);
 for(let i=0;i<4;i++)box(unit,'Папка',-.27+i*.049,2.16,-.032,.04,.255,.22,graphite,.003);
 box(unit,'Футляр',-.10,.573,.018,.34,.066,.19,graphite,.009);
 sphere(unit,'Шапка',.20,1.78,.01,.093,.058,.095,lining);
}

function chair(root){
 const {x,z,top,id}=hallChair;
 const chair=group(root,'Стул с гнутой спинкой',x,0,z);
 chair.userData.furnitureId=id;
 chair.rotation.y=-.14;
 const seat=new T.Shape();
 seat.moveTo(-.17,-.16);seat.quadraticCurveTo(0,-.20,.17,-.16);
 seat.quadraticCurveTo(.218,-.12,.195,.13);seat.quadraticCurveTo(.18,.21,0,.193);
 seat.quadraticCurveTo(-.21,.212,-.195,.12);seat.quadraticCurveTo(-.21,-.12,-.17,-.16);
 const board=new T.ExtrudeGeometry(seat,{depth:.021,bevelThickness:.004,bevelSize:.004,bevelSegments:2});
 board.rotateX(-Math.PI/2);
 mesh(chair,'Сиденье',board,walnut,0,top-.025,0);
 for(const sx of [-1,1])for(const sz of [-1,1])
  rod(chair,'Точёная ножка',[sx*.195,.013,sz*.184],[sx*.143,.429,sz*.136],.016,walnut);
 for(const x of [-.174,.174])rod(chair,'Проножка',[x,.16,-.16],[x,.16,.16],.013,walnut);
 const hoop=[];
 for(let i=0;i<=24;i++){
  const a=Math.PI*i/24;
  hoop.push([.196*Math.cos(a),.633+.135*Math.sin(a),.035-.22*Math.sin(a)]);
 }
 curve(chair,'Гнутая дуга',hoop,.022,walnut);
 for(let i=0;i<7;i++){
  const a=Math.PI*i/6,dx=.19*Math.cos(a),dz=.035-.21*Math.sin(a);
  rod(chair,'Веретено',[dx*.85,top-.01,dz*.82],[dx,.625+.135*Math.sin(a),dz],.011,walnut);
 }
}

function cupboards(root,controls){
 const upper=group(root,'Антресоль над дверью кухни',-2.11,2.28,3.22);
 for(const y of [-.18,.18])box(upper,'Полка антресоли',0,y,0,.90,.018,.29,white);
 for(const x of [-.44,.44])box(upper,'Боковина',x,0,0,.018,.36,.29,white);
 for(const side of [-1,1]){
  const leaf=group(root,'Дверца антресоли',-2.11+side*.44,2.28,3.377);
  box(leaf,'Фасад',-side*.216,0,0,.43,.348,.016,white,.003);
  rod(leaf,'Ручка',[-side*.386,-.07,.022],[-side*.386,.036,.022],.008,nickel);
  controls.push({object:leaf,off:localize('Open the overhead cupboard','Открыть антресоль'),on:localize('Close the overhead cupboard','Закрыть антресоль'),apply(open){leaf.rotation.y=open?side*1.48:0}});
 }

}

function hallLamp(root,roof,controls){
 const {label:[x,z]}=rooms.find(room=>room.id==='hall');
 const lamp=group(roof,'Светильник в коридоре',x,2.50,z);
 const bronze=mat('Бронза','#42322b',.36,.62);
 const bulb=mat('Матовое стекло','#f9efd9',.36);
 bulb.emissive.set('#fff0ce');
 sphere(lamp,'Чашка',0,-.021,0,.076,.031,.076,bronze);
 for(let i=0;i<3;i++){
  const arm=group(lamp,'Рожок');
  arm.rotation.y=i*2*Math.PI/3;
  curve(arm,'Гнутая трубка',[[0,-.025,0],[.062,-.105,.075],[.185,-.102,.069],[.227,-.174,0]],.008,bronze);
  sphere(arm,'Патрон',.227,-.174,0,.023,.032,.023,bronze);
  sphere(arm,'Лампа',.227,-.219,0,.032,.045,.032,bulb);
 }
 const plate=group(root,'Выключатель в коридоре',-4.155,1.05,5.558);
 plate.rotation.y=Math.PI;
 box(plate,'Рамка',0,0,0,.076,.082,.014,white,.006);
 const rocker=box(plate,'Клавиша',0,0,.01,.051,.056,.009,lining,.003);
 const light=new T.PointLight('#fff0dd',5.4,4,2);
 // The switch stays in the interactive scene when the ceiling is hidden.
 plate.add(light);
 light.position.set(plate.position.x-x,2.24-plate.position.y,plate.position.z-z);
 controls.push({object:plate,off:localize('Turn off the hallway light','Выключить свет в коридоре'),on:localize('Turn on the hallway light','Включить свет в коридоре'),apply(off){
  rocker.rotation.x=off?.14:-.14;
  light.visible=!off;
  bulb.emissiveIntensity=off?0:.85;
 }});
 return light;
}

export function furnishCorridor(root,roof,coatMap,printMap){
 const phone=group(root,'Домофон',-4.30,1.47,5.555);
 phone.rotation.y=Math.PI;
 box(phone,'Основание',0,0,0,.105,.23,.033,white,.014);
 box(phone,'Трубка',-.017,.014,.028,.045,.186,.035,lining,.014);
 for(const y of [-.064,.092])box(phone,'Оголовок',-.017,y,.035,.057,.044,.047,lining,.015);
 const cord=[];
 for(let i=0;i<=80;i++){
  const t=i/80;
  cord.push([-.017+.056*t+.005*Math.cos(i),-.086-.155*Math.sin(Math.PI*t)+.004*Math.sin(i),.031]);
 }
 curve(phone,'Витой шнур',cord,.0025,lining);
 const frame=group(root,'Панно на стене',-3.24,1.68,5.553);
 box(frame,'Основа панно',0,0,0,.32,.49,.018,walnut);
 const print=mesh(frame,'Цветочный орнамент',new T.PlaneGeometry(.317,.486),new T.MeshStandardMaterial({map:printMap,roughness:.9}),0,0,-.011);
 print.rotation.y=Math.PI;
 entryRack(root,coatMap);
 const controls=[];
 shelves(root,controls);
 chair(root);
 cupboards(root,controls);
 const light=hallLamp(root,roof,controls);
 return {controls,light};
}
