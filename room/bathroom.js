import {localize} from './language.js';
import * as T from 'three';
import {addBathroomDetails,cabinetContents,cabinetOrganizer} from './bathroom-details.js';
import {box,group,mat,mesh,rod,texture,walkFixture} from './furniture.js';
import {balconyWindow,balconyReveal} from './dimensions.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const porcelain=mat('Белый фарфор','#fafbf5',.19);
const enamel=mat('Эмаль ванны','#f7faf6',.22);
const chrome=mat('Хром','#d6e0df',.17,.92);
const whitePanel=mat('Белая эмаль шкафа','#e5e6df',.46);
const fabric=mat('Шторка из льна','#e8dfcd',.94);
fabric.side=T.DoubleSide;
const water=mat('Струя воды','#a9dcde',.12);
water.transparent=true;
water.opacity=.67;

function glaze(name,base,grout){
 const map=texture(256,256,(c,w,h)=>{
  c.fillStyle=base;c.fillRect(0,0,w,h);
  for(let i=0;i<80;i++){
   const x=(i*101)%w,y=(i*79)%h;
   const cloud=c.createRadialGradient(x,y,0,x,y,27);
   cloud.addColorStop(0,'rgba(255,255,255,.09)');cloud.addColorStop(1,'rgba(255,255,255,0)');
   c.fillStyle=cloud;c.fillRect(x-27,y-27,54,54);
  }
  c.strokeStyle=grout;c.lineWidth=2;c.strokeRect(0,0,w,h);
 });
 map.wrapS=map.wrapT=T.RepeatWrapping;
 return new T.MeshStandardMaterial({name,map,roughness:.36});
}
export const tealTile=glaze('Бирюзовая керамика','#33716f','#aec4b9');
const ivoryTile=glaze('Молочная керамика','#bfc5c1','#c9cbc3');
const accent=mat('Бирюзовая мозаика','#347570',.33);

function tiledFace(parent,x,z,width,rotation){
 const wall=group(parent,'Облицовка санузла',x,0,z);
 wall.rotation.y=rotation;
 for(const [low,high,m] of [[0,.78,tealTile],[.78,2.50,ivoryTile]]){
  const face=new T.PlaneGeometry(width,high-low);
  const uv=face.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*width/.24,uv.getY(i)*(high-low)/.30);
  mesh(wall,'Настенный кафель',face,m,0,(low+high)/2,0);
 }
 for(let x=-width/2+.033;x<width/2-.022;x+=.061){
  box(wall,'Бордюр',x,.808,.002,.055,.047,.003,accent);
 }
 for(let x=-width/2+.28;x<width/2-.15;x+=.76){
  for(const [dx,dy] of [[0,0],[.054,.054]])box(wall,'Вставка',x+dx,1.52+dy,.002,.046,.046,.003,accent);
 }
}

// A closed sequence of elliptical rings forms the foot, lip and recessed interior.
function vessel(parent,name,profile,power,material){
 const vertices=[],uv=[],indices=[],steps=64;
 for(const [rx,y,rz] of profile){
  for(let i=0;i<steps;i++){
   const a=i/steps*Math.PI*2;
   const edge=v=>Math.sign(v)*Math.pow(Math.abs(v),power);
   uv.push(i/steps,y);
   vertices.push(rx*edge(Math.cos(a)),y,rz*edge(Math.sin(a)));
  }
 }
 for(let r=1;r<profile.length;r++)for(let i=0;i<steps;i++){
  const a=(r-1)*steps+i,b=(r-1)*steps+(i+1)%steps;
  indices.push(a,a+steps,b,b,a+steps,b+steps);
 }
 const geometry=new T.BufferGeometry();
 geometry.setIndex(indices);geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geometry.computeVertexNormals();
 return mesh(parent,name,geometry,material);
}
function disc(g,name,x,y,z,rx,rz,m){
 const o=mesh(g,name,new T.CylinderGeometry(1,1,.006,32),m,x,y,z);
 o.scale.set(rx,1,rz);return o;
}
function tap(parent,x,y,z,drop,controls){
 const tap=group(parent,'Смеситель',x,y,z);
 rod(tap,'Корпус',[0,0,0],[0,.105,0],.023,chrome);
 rod(tap,'Излив',[0,.095,0],[.105,.093,0],.014,chrome);
 const lever=box(tap,'Рычаг',.02,.126,0,.088,.013,.024,chrome,.005);
 const stream=rod(tap,'Вода',[.104,.086,0],[.104,-drop,0],.005,water);
 controls.push({object:tap,sound:'tap',off:localize('Turn on the tap','Включить воду'),on:localize('Turn off the tap','Выключить воду'),apply(active){
  stream.visible=active;lever.rotation.z=active?.32:0;
 }});
}
export function furnishBathroom(root,partitions,exterior){
 const controls=[];
 tiledFace(exterior,-4.177,3.44,1.77,Math.PI/2);
 tiledFace(partitions,-3.44,2.552,1.47,0);
 tiledFace(partitions,-2.702,3.047,.99,-Math.PI/2);
 tiledFace(partitions,-3.88,4.318,.59,Math.PI);
 const tub=group(root,'Ванна',-3.44,0,2.865);
 controls.push({object:tub,action:'enterTub'});
 walkFixture(box(tub,'Бирюзовый экран',0,.258,.28,1.41,.516,.022,tealTile,.005),true);
 for(const side of [-1,1])walkFixture(box(tub,'Торец ванны',side*.713,.264,0,.022,.528,.60,tealTile),true);
 vessel(tub,'Эмалированная чаша',[[.724,.476,.306],[.724,.515,.306],[.707,.528,.302],[.652,.528,.253],[.625,.505,.237],[.575,.26,.211],[.52,.185,.17]],.35,enamel);
 walkFixture(vessel(tub,'Дно чаши',[[.52,.185,.17],[.001,.18,.001]],.35,enamel),true);
 disc(tub,'Слив',-.46,.19,0,.028,.028,chrome);
 rod(tub,'Подводка смесителя',[-.738,.703,.015],[-.705,.703,.015],.021,chrome);
 tap(root,-4.145,.68,2.88,.47,controls);
 const hose=new T.CatmullRomCurve3([
  [-4.127,.70,2.88],[-4.095,.59,2.80],[-4.115,.81,2.88],[-4.125,1.58,2.88]
 ].map(point=>new T.Vector3(...point)));
 mesh(root,'Душевой шланг',new T.TubeGeometry(hose,48,.007,8,false),chrome);
 rod(root,'Кронштейн душа',[-4.177,1.64,2.88],[-4.117,1.64,2.88],.02,chrome);
 rod(root,'Рукоятка душа',[-4.125,1.57,2.88],[-4.078,1.77,2.88],.018,chrome);
 const head=mesh(root,'Душевая лейка',new T.SphereGeometry(1,24,16),chrome,-4.069,1.79,2.88);
 head.scale.set(.026,.062,.047);head.rotation.z=-.42;
 const railZ=3.15;
 rod(root,'Карниз шторки',[-4.16,2.05,railZ],[-2.72,2.05,railZ],.012,chrome);
 const drape=group(root,'Шторка ванны',-2.73,2.05,railZ);
 const cloth=new T.PlaneGeometry(1,1.52,80,10);
 const pos=cloth.attributes.position;
 for(let i=0;i<pos.count;i++){
  const t=pos.getX(i)+.5;
  pos.setXYZ(i,-t,pos.getY(i)-.805,.043*Math.cos(t*16*Math.PI));
 }
 cloth.computeVertexNormals();
 mesh(drape,'Складки ткани',cloth,fabric);
 for(let i=0;i<=8;i++)mesh(drape,'Кольцо',new T.TorusGeometry(.025,.003,6,16),chrome,-i/8,-.012,0).rotation.y=Math.PI/2;
 controls.push({object:drape,off:localize('Close the shower curtain','Задвинуть шторку'),on:localize('Open the shower curtain','Отодвинуть шторку'),apply(active){drape.scale.x=active?1.42:.21}});
 const sink=group(root,'Раковина на пьедестале',-3.96,0,3.44);
 walkFixture(vessel(sink,'Пьедестал',[[.11,0,.104],[.10,.06,.098],[.067,.49,.075],[.115,.72,.126]],1,porcelain));
 walkFixture(vessel(sink,'Раковина',[[.085,.64,.105],[.18,.74,.206],[.216,.82,.225],[.211,.838,.22],[.17,.827,.18],[.129,.75,.14],[.001,.715,.001]],1,porcelain));
 disc(sink,'Пробка',0,.718,0,.021,.021,chrome);
 tap(root,-4.132,.835,3.44,.105,controls);
 const mirror=mat('Зеркальное стекло','#e6f4f3',.045,1);
 const vanity=group(root,'Зеркальный шкафчик',-4.103,0,3.424);
 box(vanity,'Задняя стенка',-.066,1.53,0,.012,.873,.457,whitePanel);
 for(const side of [-1,1])box(vanity,'Боковина',0,1.53,side*.223,.144,.873,.012,whitePanel);
 for(const y of [1.095,1.366,1.638,1.967])box(vanity,'Полочка',0,y,0,.145,.014,.457,whitePanel);
 cabinetContents(vanity);
 const mirrorDoor=group(root,'Зеркальная дверца',-4.021,1.53,3.195);
 box(mirrorDoor,'Основа дверцы',0,0,.228,.015,.873,.456,whitePanel,.005);
 const mirrorFace=box(mirrorDoor,'Зеркало',.009,0,.228,.004,.863,.449,mirror,.002);
 controls.push({object:mirrorDoor,off:localize('Open the mirror cabinet','Открыть зеркальный шкафчик'),on:localize('Close the mirror cabinet','Закрыть зеркальный шкафчик'),apply(open){mirrorDoor.rotation.y=open?1.38:0}});
 const wc=group(root,'Унитаз',-3.858,0,3.945);
 walkFixture(vessel(wc,'Чаша унитаза',[[.125,0,.107],[.112,.16,.096],[.17,.24,.135],[.232,.373,.163],[.222,.395,.158],[.174,.392,.113],[.105,.25,.07],[.001,.235,.001]],1,porcelain));
 const tank=walkFixture(box(wc,'Бачок',-.229,.51,0,.148,.406,.317,porcelain,.032));
 vessel(wc,'Сиденье',[[.23,.395,.159],[.228,.409,.158],[.178,.409,.115],[.175,.396,.113]],1,whitePanel);
 const flush=group(root,'Смыв',-4.087,.717,3.945);
 flush.attach(tank);
 const button=disc(flush,'Кнопка смыва',0,0,0,.026,.026,chrome);
 const pool=disc(flush,'Вода в унитазе',.229,-.452,0,.108,.073,water);
 controls.push({object:flush,off:localize('Flush the toilet','Смыть воду'),sound:'flush',duration:2.6,apply(progress){
  const swirl=Math.sin(Math.PI*progress);
  pool.scale.set(.108+swirl*.022,1,.073+swirl*.013);
  pool.position.y=-.452+swirl*.035;
  button.position.y=progress>0&&progress<.16?-.004:0;
 }});
 const lid=group(root,'Крышка унитаза',-3.991,.414,3.945);
 disc(lid,'Крышка',.159,0,0,.204,.156,porcelain);
 controls.push({object:lid,off:localize('Lower the lid','Опустить крышку'),on:localize('Lift the lid','Поднять крышку'),apply(closed){lid.rotation.z=closed?0:1.55}});
 const cabinet=group(root,'Шкаф над унитазом',-4.055,0,3.936);
 for(const side of [-1,1])box(cabinet,'Боковина',0,1.60,side*.267,.23,1.45,.015,whitePanel);
 for(const y of [.884,1.415,1.69,2.32])box(cabinet,'Полка',0,y,0,.23,.016,.54,whitePanel);
 box(cabinet,'Верхний фасад',.12,2.01,0,.016,.62,.54,whitePanel,.004);
 for(const side of [-1,1]){
  const door=group(root,'Дверца шкафа',-3.93,0,3.936+side*.266);
  box(door,'Фасад',0,1.148,-side*.132,.018,.51,.262,whitePanel,.005);
  box(door,'Ручка',.016,1.345,-side*.228,.024,.065,.011,chrome,.004);
  controls.push({object:door,off:localize('Open the cabinet','Открыть шкафчик'),on:localize('Close the cabinet','Закрыть шкафчик'),apply(open){door.rotation.y=open?-side*1.35:0}});
 }
 cabinetOrganizer(cabinet);
 const warmer=group(root,'Полотенцесушитель',-3.86,0,4.264);
 const bends=[[-.20,1.56],[.13,1.56],[.18,1.53],[.18,1.44],[.13,1.41],[-.045,1.41],[-.084,1.38],[-.084,1.27],[-.045,1.24],[.13,1.24],[.18,1.21],[.18,1.10],[.13,1.07],[-.20,1.07]];
 const pipe=new T.CatmullRomCurve3(bends.map(([x,y])=>new T.Vector3(x,y,0)));
 mesh(warmer,'Змеевик',new T.TubeGeometry(pipe,96,.013,12,false),chrome);
 for(const y of [1.56,1.07])rod(warmer,'Подводка',[-.20,y,0],[-.20,y,.054],.017,chrome);
 addBathroomDetails(root,controls);
 return {controls,mirrorFace};
}

export function windowBlinds(root){
 return [[balconyWindow,'в комнате']].map(([opening,room])=>{
  const {left,right,head,sill}=opening,w=right-left-.025,h=head-sill-.05;
  const blind=group(root,'Жалюзи '+room,(left+right)/2,head,.048-balconyReveal);
  box(blind,'Карниз жалюзи',0,0,0,w,.041,.039,whitePanel);
  const moving=group(blind,'Полотно жалюзи');
  const slats=[];
  for(let i=0;i<32;i++){
   const slat=new T.BoxGeometry(w,.003,.036);
   slat.rotateX(.64);slat.translate(0,-(i+.66)*h/32,0);slats.push(slat);
  }
  mesh(moving,'Ламели',mergeGeometries(slats),whitePanel);
  slats.forEach(g=>g.dispose());
  for(const x of [-w*.34,w*.34])rod(moving,'Тесьма',[x,0,0],[x,-h,0],.0025,fabric);
  box(moving,'Нижняя планка',0,-h,0,w,.015,.025,whitePanel);
  return {object:blind,off:localize('Lower the living room blinds','Опустить жалюзи '+room),on:localize('Raise the living room blinds','Поднять жалюзи '+room),apply(down){moving.scale.y=down?1:.13}};
 });
}
