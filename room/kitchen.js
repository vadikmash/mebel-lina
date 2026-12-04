import * as T from 'three';
import {stockFridge,stockKitchenShelves} from './kitchen-groceries.js';
import {box,group,mat,mesh,rod,walkFixture,white,floorMats} from './furniture.js';
import {kitchenWindow,kitchenChairs,rooms} from './dimensions.js';

export function furnishKitchen(root,roof){
 const shell=group(root,'Кухонная мебель');
 const moving=group(root,'Подвижные части кухни');
 const actions=[];
 const [wallX]=rooms.find(room=>room.id==='kitchen').outline[0];
 const run=group(shell,'Рабочая линия',wallX+.015,0,.06);
 const ivory=mat('Кремовая эмаль','#e2dbce',.48);
 const counter=mat('Серая столешница','#a8a39c',.48);
 const steel=mat('Матовая сталь','#a5aaad',.32,.68);
 const graphite=mat('Графит','#484d50',.38,.46);
 const black=mat('Чёрное стекло','#20262a',.19,.28);
 const stripe=mat('Ткань штор','#999a96',.92);
 const tile=mat('Кухонный фартук','#dbdcd4',.32);
 const wood=floorMats[1];
 function solid(...args){return walkFixture(box(...args))}
 function disc(parent,name,x,y,z,r,depth,material){
  const disc=mesh(parent,name,new T.CylinderGeometry(r,r,depth,32),material,x,y,z);
  disc.rotation.z=Math.PI/2;
  return disc;
 }
 function control(target,labels,change){
  moving.attach(target);
  let on=false;
  actions.push({target,prompt:()=>'E — '+labels[Number(on)],toggle(){
   on=!on;
   change(on);
  }});
 }
 // Keep the pivot in the module's local axes when the front is detached for rendering.
 function door(parent,name,x,y,z,width,height,finish,handleY=height*.34){
  const hinge=group(parent,name,x,y,z);
  solid(hinge,name,0,0,width/2,.024,height,width-.006,finish);
  box(hinge,'Ручка',.032,handleY,width*.66,.034,.018,Math.min(.18,width*.5),steel,.005);
  const rest=parent.getWorldQuaternion(new T.Quaternion());
  const axis=new T.Vector3(0,1,0);
  control(hinge,['открыть '+name,'закрыть '+name],open=>{
   hinge.quaternion.copy(rest).multiply(new T.Quaternion().setFromAxisAngle(axis,open?1.38:0));
  });
 }
 function cabinet(parent,z,w,y,h,d,name,openTop=false){
  for(const end of [z+.01,z+w-.01])solid(parent,'Боковина',d/2,y+h/2,end,d,h,.02,ivory);
  const levels=[y+.012,y+h*.51];
  if(!openTop)levels.push(y+h-.012);
  for(const level of levels)
   solid(parent,'Полка',d/2,level,z+w/2,d,.024,w,ivory);
  box(parent,'Задняя стенка',.012,y+h/2,z+w/2,.02,h,w,ivory);
  door(parent,name,d+.014,y+h/2,z,w,h,ivory,y>1?-h*.40:h*.34);
 }
 for(let row=0;row<5;row++){
  const h=.14;
  for(let col=-1;col<6;col++){
   const start=Math.max(0,(col+(row%2)/2)*.46);
   const end=Math.min(2.36,(col+1+(row%2)/2)*.46);
   if(end>start)box(run,'Плитка',.009,.86+(row+.5)*h,(start+end)/2,.016,h-.003,end-start-.003,tile);
  }
 }
 cabinet(run,0,.56,.08,.75,.53,'тумбу');
 box(run,'Столешница',.29,.854,.28,.58,.048,.56,counter);
 // Microwave, freestanding range, washing machine and sink follow the window-to-door order.
 const micro=group(run,'Микроволновка',.08,.88,.04);
 solid(micro,'Корпус',.16,.145,.24,.32,.29,.48,graphite);
 box(micro,'Камера',.322,.145,.20,.006,.225,.36,black);
 door(micro,'микроволновку',.337,.145,.012,.37,.25,black);
 for(const y of [.10,.20])disc(micro,'Регулятор',.332,y,.432,.026,.016,steel);

 const stove=group(run,'Газовая плита',0,0,.57);
 for(const z of [.015,.545])solid(stove,'Боковина плиты',.275,.43,z,.55,.86,.025,steel);
 solid(stove,'Задняя стенка',.02,.43,.28,.04,.86,.55,black);
 for(const [y,h] of [[.06,.12],[.735,.25]])solid(stove,'Корпус плиты',.275,y,.28,.55,h,.55,graphite);
 for(let i=0;i<9;i++)rod(stove,'Полка духовки',[.055,.33,.06+i*.055],[.51,.33,.06+i*.055],.004,steel);
 const oven=group(stove,'Дверца духовки',.567,.12,.28);
 solid(oven,'Рамка',0,.245,0,.027,.49,.51,steel);
 box(oven,'Стекло',.016,.246,0,.009,.385,.43,black,.012);
 box(oven,'Ручка',.044,.475,0,.059,.022,.42,graphite);
 control(oven,['открыть духовку','закрыть духовку'],open=>{oven.rotation.z=open?-1.35:0});
 disc(stove,'Регулятор духовки',.563,.745,.28,.027,.024,black);
 const flame=mat('Газовое пламя','#70b8ff');flame.emissive.set('#227dda');
 for(const [x,z,knobZ] of [[.15,.15,.08],[.41,.15,.18],[.41,.41,.38],[.15,.41,.48]]){
  const knob=group(stove,'Ручка конфорки',.563,.745,knobZ);
  disc(knob,'Ручка',0,0,0,.027,.024,black);
  const mark=box(knob,'Метка',.014,.016,0,.004,.012,.003,white);
  const ring=mesh(stove,'Кольцо пламени',new T.TorusGeometry(.074,.006,8,32),flame,x,.884,z);
  ring.rotation.x=Math.PI/2;ring.visible=false;
  moving.attach(ring);
  control(knob,['зажечь конфорку','погасить конфорку'],on=>{
   ring.visible=on;mark.rotation.x=on?Math.PI/2:0;
   mark.position.set(.014,on?0:.016,on?.016:0);
  });
  mesh(stove,'Конфорка',new T.CylinderGeometry(.076,.076,.018,24),black,x,.872,z);
  for(const turn of [0,Math.PI/2])box(stove,'Решётка',x,.889,z,.19,.015,.013,graphite).rotation.y=turn;
 }
 const washer=group(run,'Стиральная машина',0,0,1.14);
 solid(washer,'Корпус',.27,.415,.276,.54,.83,.552,white,.014);
 disc(washer,'Барабан',.544,.39,.276,.192,.014,black);
 const hatch=group(washer,'Люк',.56,.39,.084);
 disc(hatch,'Обод люка',0,0,.192,.207,.04,steel);
 disc(hatch,'Стекло люка',.024,0,.192,.162,.022,black);
 control(hatch,['открыть люк','закрыть люк'],open=>{hatch.rotation.y=open?1.55:0});
 box(washer,'Лоток',.549,.745,.13,.018,.095,.20,ivory);
 disc(washer,'Селектор',.56,.745,.41,.045,.026,steel);
 box(run,'Столешница',.29,.854,1.42,.58,.048,.56,counter);

 cabinet(run,1.71,.65,.08,.73,.53,'шкаф под мойкой',true);
 const sink=group(run,'Мойка',.30,.86,2.035);
 for(const x of [-.24,.24])box(sink,'Край столешницы',x,0,0,.10,.045,.65,counter);
 for(const z of [-.278,.278])box(sink,'Край столешницы',0,0,z,.38,.045,.094,counter);
 for(const x of [-.184,.184])box(sink,'Чаша',x,-.058,0,.012,.145,.465,steel);
 for(const z of [-.225,.225])box(sink,'Чаша',0,-.058,z,.37,.145,.012,steel);
 box(sink,'Дно мойки',0,-.132,0,.37,.014,.46,steel);
 const faucet=group(sink,'Смеситель',-.23,.02,0);
 const arc=new T.CatmullRomCurve3([[0,0],[0,.18],[.035,.25],[.13,.25],[.165,.18]].map(([x,y])=>new T.Vector3(x,y,0)));
 mesh(faucet,'Излив',new T.TubeGeometry(arc,16,.012,9,false),steel,0,0,0);
 rod(faucet,'Рычаг',[0,.06,0],[.035,.12,.04],.012,steel);
 const water=rod(faucet,'Вода',[.165,.175,0],[.165,-.144,0],.006,mat('Вода','#91c9ce'));
 water.visible=false;
 control(faucet,['включить воду','выключить воду'],on=>{water.visible=on});

 for(const [z,w] of [[0,.56],[1.14,.60],[1.75,.61]])cabinet(run,z,w,1.55,.65,.31,'навесной шкаф');
 cabinet(run,.57,.55,1.80,.40,.31,'шкаф над вытяжкой');
 const hood=group(run,'Вытяжка',0,1.66,.845);
 box(hood,'Корпус вытяжки',.225,0,0,.45,.095,.55,ivory,.012);
 box(hood,'Фильтр',.24,-.05,0,.28,.007,.41,steel);
 const lamp=mat('Подсветка','#faf0d4');
 box(hood,'Светильник',.40,-.05,0,.032,.01,.42,lamp);
 const light=new T.PointLight('#ffefd0',0,2,2);
 light.position.set(.39,-.08,0);hood.add(light);
 control(hood,['включить подсветку','выключить подсветку'],on=>{
  lamp.emissive.set(on?'#fff1c8':'#000000');light.intensity=on?1.6:0;
 });

 const dining=group(shell,'Обеденная сторона',-1.66,0,0);
 dining.rotation.y=Math.PI;
 const fridge=group(shell,'Холодильник',-1.68,0,.065);
 fridge.rotation.y=-Math.PI/2;
 for(const z of [.012,.598])solid(fridge,'Стенка',.28,.94,z,.56,1.88,.024,graphite);
 solid(fridge,'Спинка',.016,.94,.305,.032,1.88,.61,ivory);
 for(const y of [.055,.59,.95,1.30,1.61,1.86])solid(fridge,'Полка',.28,y,.305,.55,.026,.58,ivory);
 for(const [y,h,name] of [[.31,.54,'морозилку'],[1.235,1.26,'холодильник']])
  door(fridge,name,.578,y,0,.61,h,steel);
 stockFridge(fridge);
 const table=group(dining,'Обеденный стол',0,0,-1.37);
 solid(table,'Белая столешница',.32,.75,0,.62,.045,.94,white,.012);
 for(const x of [.065,.575])for(const z of [-.415,.415])solid(table,'Ножка',x,.366,z,.035,.732,.035,black);
 for(const seat of kitchenChairs){
  const facing=seat.restYaw===0?1:-1;
  const chair=group(shell,'Чёрный стул',seat.x,0,seat.z);
  chair.rotation.y=Math.PI;
  chair.userData.furnitureId=seat.id;
  box(chair,'Сиденье',0,seat.top-.0185,0,seat.width,.037,seat.depth,black,.015);
  for(const x of [-.146,.146])for(const side of [-1,1]){
   const h=side===-facing?.86:.425;
   solid(chair,'Стойка',x,h/2,side*.146,.018,h,.018,graphite);
  }
  for(const y of [.62,.71,.80,.85])rod(chair,'Спинка',[-.146,y,-facing*.146],[.146,y,-facing*.146],.009,black);
 }
 for(const y of [1.50,1.84])solid(dining,'Деревянная полка',.11,y,-1.37,.22,.031,1.05,wood);
 stockKitchenShelves(dining,run);
 const {left,right,sill,head}=kitchenWindow;
 const middle=(left+right)/2;
 const radiator=group(shell,'Экран радиатора',middle,.44,.085);
 solid(radiator,'Короб',0,0,0,.93,.74,.12,ivory);
 for(let i=0;i<30;i++)box(radiator,'Решётка',(i-14.5)*.029,0,.065,.012,.64,.008,steel);
 const pendant=group(roof,'Кухонный подвес',-2.85,2.50,1.32);
 rod(pendant,'Шнур',[0,-.20,0],[0,0,0],.006,black);
 mesh(pendant,'Абажур',new T.CylinderGeometry(.065,.15,.105,32),graphite,0,-.247,0);
 mesh(pendant,'Рассеиватель',new T.CylinderGeometry(.145,.145,.007,32),white,0,-.302,0);
 for(const [a,b] of [[left,middle],[middle,right]]){
  const blind=group(shell,'Рулонная штора',(a+b)/2,head-.028,.054);
  const w=b-a-.038,drop=head-sill-.085;
  box(blind,'Кассета',0,0,0,w+.012,.05,.043,white,.008);
  const fabric=group(blind,'Полотно');
  const sheer=new T.MeshStandardMaterial({color:'#b8b8b4',transparent:true,opacity:.78,depthWrite:false});
  box(fabric,'Сетка',0,-drop/2,0,w,drop,.003,sheer);
  for(let i=0;i<12;i++)box(fabric,'Полоса',0,-drop*(i+.33)/12,.006,w,drop*.66/12,.003,stripe);
  const rail=box(blind,'Утяжелитель',0,-drop,.006,w,.018,.021,ivory);
  control(blind,['поднять штору','опустить штору'],up=>{
   fabric.scale.y=up?.055:1;rail.position.y=-drop*fabric.scale.y;
  });
 }
 return {moving,actions};
}
