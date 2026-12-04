import * as T from 'three';
import {box,curve,group,kraft,kraftV,mat,mesh,rod,sphere,walkFixture,white} from './furniture.js';
import {hallBench,hallChair,rooms} from './dimensions.js';

const nickel=mat('Сатинированный никель','#b9b6aa',.32,.68);
const lining=mat('Льняное полотно','#c8b699',.95);
const graphite=mat('Графитовая ткань','#343b40',.94);

function jacket(rack,x,length,cloth){
 const coat=group(rack,'Куртка',x,1.58,-.16);
 const profile=[[.119,0],[.14,.026],[.126,length*.70],[.14,length-.095],[.096,length-.037],[.039,length]];
 const body=mesh(coat,'Полы',new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),24),cloth,0,-length,0);
 body.scale.z=.53;
 for(const side of [-1,1]){
  const sleeve=sphere(coat,'Рукав',side*.129,-length*.48,0,.048,length*.43,.057,cloth);
  sleeve.rotation.z=side*.09;
 }
 for(const side of [-1,1]){
  const lapel=box(coat,'Воротник',side*.041,-.055,-.05,.043,.115,.014,cloth,.007);
  lapel.rotation.z=-side*.44;
  const pocket=box(coat,'Планка кармана',side*.085,-length*.69,-.055,.052,.013,.012,cloth,.003);
  pocket.rotation.z=side*.51;
 }
 curve(coat,'Застёжка',[[0,-.045,-.035],[.008,-length*.45,-.071],[.005,-length+.018,-.067]],.003,nickel);
}

function entryRack(root){
 const {x,z,width,depth,top,id}=hallBench;
 const bench=group(root,'Обувница со скамьёй',x,0,z);
 bench.userData.furnitureId=id;
 box(bench,'Сиденье',0,top-.019,0,width,.038,depth,white,.009);
 for(const side of [-1,1])box(bench,'Опора',side*(width/2-.014),.21,0,.027,.42,depth-.02,white);
 for(const y of [.07,.215])box(bench,'Полка для обуви',0,y,0,width-.05,.017,depth-.035,white);
 for(const x of [-.23,-.098]){
  sphere(bench,'Подошва тапочки',x,.092,-.005,.051,.014,.108,lining);
  sphere(bench,'Носок тапочки',x,.108,.023,.052,.030,.073,graphite);
 }
 const rack=group(root,'Вешалка',x,0,5.55);
 for(const side of [-1,1]){
  const dx=side*.34;
  rod(rack,'Подвес штанги',[dx,1.685,-.15],[dx,1.85,-.15],.008,nickel);
  curve(rack,'Консоль',[[dx,1.59,0],[dx,1.68,-.018],[dx,1.80,-.28],[dx,1.85,-.28],[dx,1.85,-.008]],.009,nickel);
 }
 for(let i=0;i<5;i++)rod(rack,'Прут полки',[-.37,1.85,-i*.065],[.37,1.85,-i*.065],.008,nickel);
 rod(rack,'Штанга',[-.35,1.685,-.15],[.35,1.685,-.15],.012,nickel);
 for(const x of [-.19,.13]){
  curve(rack,'Плечики',[[x-.14,1.52,-.16],[x,1.59,-.16],[x+.14,1.52,-.16]],.009,kraft);
  curve(rack,'Крючок',[[x,1.59,-.16],[x,1.64,-.16],[x+.012,1.699,-.15],[x+.034,1.676,-.15]],.004,nickel);
 }
 jacket(rack,-.19,.78,graphite);
 jacket(rack,.13,.67,mat('Оливковая ткань','#616254',.93));
 box(rack,'Сумка',.015,1.976,-.14,.32,.235,.21,lining,.043);
 curve(rack,'Ручки сумки',[[-.082,2.066,-.15],[-.045,2.16,-.15],[.076,2.16,-.15],[.108,2.066,-.15]],.011,lining);
}

function shelves(root){
 const unit=group(root,'Открытый стеллаж',-4.40,0,4.658);
 unit.rotation.y=Math.PI;
 for(const x of [-.292,.292])walkFixture(box(unit,'Боковина',x,1.075,0,.018,2.15,.32,white));
 box(unit,'Спинка',0,1.075,.149,.58,2.15,.014,white);
 for(const y of [.08,.40,.73,1.06,1.39,1.72,2.14])
  walkFixture(box(unit,'Полка',0,y,0,.58,.018,.32,white));
 for(const [x,y,w,m] of [[-.08,.49,.33,lining],[.075,1.476,.31,lining],[-.09,1.867,.30,graphite]]){
  box(unit,'Короб',x,y,-.008,w,(y===1.867?.27:.15),.246,m,.008);
  box(unit,'Прорезная ручка',x,y+.018,-.133,.075,.016,.005,graphite,.006);
 }
}

function chair(root){
 const {x,z,top,id}=hallChair;
 const chair=group(root,'Венский стул',x,0,z);
 chair.userData.furnitureId=id;
 box(chair,'Деревянное сиденье',0,top-.024,0,.40,.048,.40,kraft,.035);
 for(const sx of [-1,1])for(const sz of [-1,1])
  rod(chair,'Ножка',[sx*.185,.014,sz*.18],[sx*.147,.43,sz*.141],.018,kraftV);
 for(const x of [-.17,.17])rod(chair,'Проножка',[x,.16,-.16],[x,.16,.16],.013,kraft);
 const bow=[];
 for(let i=0;i<=24;i++){
  const a=i/24*Math.PI;
  bow.push([.186*Math.cos(a),.73+.129*Math.sin(a),-.17-.035*Math.sin(a)]);
 }
 curve(chair,'Гнутая спинка',[[.169,.45,-.145],...bow,[-.169,.45,-.145]],.022,kraft);
 for(const x of [-.112,0,.112])rod(chair,'Веретено',[x,.45,-.145],[x,.727+.129*Math.sqrt(1-(x/.186)**2),-.195],.011,kraft);
}

function cupboards(root,controls){
 const wardrobe=group(root,'Шкаф-купе',-3.08,0,5.455);
 for(const x of [-.53,.53])walkFixture(box(wardrobe,'Стойка',x,1.21,0,.023,2.42,.22,white));
 walkFixture(box(wardrobe,'Спинка',0,1.21,.102,1.06,2.42,.016,white));
 for(const y of [.08,.72,1.66,2.37])walkFixture(box(wardrobe,'Полка',0,y,0,1.06,.02,.215,white));
 box(wardrobe,'Правая створка',.26,1.22,-.115,.519,2.27,.026,white);
 const door=group(root,'Зеркальная створка',-3.34,1.22,5.310);
 door.rotation.y=Math.PI/2;
 box(door,'Алюминиевая рамка',0,0,0,.021,2.27,.534,nickel);
 const face=box(door,'Ростовое зеркало',.012,0,0,.004,2.24,.507,mat('Серебряное стекло','#d6e0de',.04,1));
 controls.push({object:door,off:'Открыть шкаф-купе',on:'Закрыть шкаф-купе',apply(open){door.position.x=open?-2.83:-3.34}});
 const upper=group(root,'Антресоль над дверью кухни',-2.11,2.28,3.22);
 for(const y of [-.18,.18])box(upper,'Полка антресоли',0,y,0,.90,.018,.29,white);
 for(const x of [-.44,.44])box(upper,'Боковина',x,0,0,.018,.36,.29,white);
 for(const side of [-1,1]){
  const leaf=group(root,'Дверца антресоли',-2.11+side*.44,2.28,3.377);
  box(leaf,'Фасад',-side*.216,0,0,.43,.348,.016,white,.003);
  rod(leaf,'Ручка',[-side*.386,-.07,.022],[-side*.386,.036,.022],.008,nickel);
  controls.push({object:leaf,off:'Открыть антресоль',on:'Закрыть антресоль',apply(open){leaf.rotation.y=open?side*1.48:0}});
 }
 return face;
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
 const plate=group(root,'Выключатель в коридоре',-4.067,1.05,4.432);
 box(plate,'Рамка',0,0,0,.076,.082,.014,white,.006);
 const rocker=box(plate,'Клавиша',0,0,.01,.051,.056,.009,lining,.003);
 const light=new T.PointLight('#fff0dd',5.4,4,2);
 // The switch stays in the interactive scene when the ceiling is hidden.
 plate.add(light);
 light.position.set(x-plate.position.x,2.24-plate.position.y,z-plate.position.z);
 controls.push({object:plate,off:'Выключить свет в коридоре',on:'Включить свет в коридоре',apply(off){
  rocker.rotation.x=off?.14:-.14;
  light.visible=!off;
  bulb.emissiveIntensity=off?0:.85;
 }});
 return light;
}

export function furnishCorridor(root,roof){
 const phone=group(root,'Домофон',-3.93,1.44,4.436);
 box(phone,'Основание',0,0,0,.105,.23,.033,white,.014);
 box(phone,'Трубка',-.017,.014,.028,.045,.186,.035,lining,.014);
 for(const y of [-.064,.092])box(phone,'Оголовок',-.017,y,.035,.057,.044,.047,lining,.015);
 const cord=[];
 for(let i=0;i<=80;i++){
  const t=i/80;
  cord.push([-.017+.056*t+.005*Math.cos(i),-.086-.155*Math.sin(Math.PI*t)+.004*Math.sin(i),.031]);
 }
 curve(phone,'Витой шнур',cord,.0025,lining);
 entryRack(root);
 shelves(root);
 chair(root);
 const controls=[];
 const mirrorFace=cupboards(root,controls);
 const light=hallLamp(root,roof,controls);
 return {controls,mirrorFace,light};
}
