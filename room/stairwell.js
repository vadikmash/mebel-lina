import {localize} from './language.js';
import {apartmentsPerFloor,firstApartmentByEntrance,playableApartmentNumber} from './apartment-numbers.js';
import {cladStreetBalcony,streetBalconyWidth,streetBalconyCenter} from './street-balcony.js';
import {balconyFront,balconyBack,balconyWindow,balconyDoor,kitchenWindow} from './dimensions.js';
import * as T from 'three';
import {box,group,mat,mesh,rod,texture} from './furniture.js';
import {entryDoor,sections,axis,farWall,ground,landingEnd,leftEnd,levels,nearWall,rightEnd,risers,storey,tread,turnStart} from './stair-layout.js';
import {doorLeaf} from './dimensions.js';

export function makeStairwell(batch,section){
 const shell=new T.Group();
 const first=firstApartmentByEntrance[section.number-1];
 const apartmentCount=levels.length*apartmentsPerFloor;
 const enamel=mat('Масляная краска','#96b4a4'),lime=mat('Побелка','#e5dfcb');
 const concrete=mat('Мозаичный бетон','#8c9193'),trim=mat('Окантовка ступеней','#ccc3af');
 concrete.map=texture(256,256,(ctx,w,h)=>{
  ctx.fillStyle='#dedbd4';ctx.fillRect(0,0,w,h);
  let seed=5;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<6500;i++){
   ctx.fillStyle=i%3?'#d1cfc7':'#ebe8e3';
   ctx.fillRect(random()*w,random()*h,1+random()*2,1);
  }
 });
 concrete.map.wrapS=concrete.map.wrapT=T.RepeatWrapping;
 const iron=mat('Крашеная сталь','#395663'),wood=mat('Поручень','#4f5250');
 const slab=mat('Дерматин','#624237'),steel=mat('Сталь','#78827c');
 const lamp=mat('Матовое стекло','#fff5cd');lamp.emissive.set('#efcea2');
 const width=rightEnd-leftEnd;
 function block(name,x,y,z,w,h,d,m){return box(shell,name,x,y,z,w,h,d,m)}
 function sign(parent,label,x,y,z,w,h,angle=0){
  const map=texture(256,96,(ctx)=>{
   ctx.fillStyle='#283e42';ctx.fillRect(0,0,256,96);
   ctx.strokeStyle='#e6dec6';ctx.lineWidth=3;ctx.strokeRect(5,5,246,86);
   ctx.fillStyle='#fff4dc';ctx.font='bold 54px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.translate(256,0);ctx.scale(-1,1);ctx.fillText(label,128,50,232);
  });
  const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map}));
  face.position.set(x,y,z);face.rotation.y=angle;parent.add(face);
 }
 const roofMetal=mat('Фальцевая кровля','#656d70');
 const frameWood=mat('Окрашенная столярка','#dbdacc');
 const baseboard=mat('Плинтус','#505956');
 const rail=mat('Сталь ограждения','#416573');
 const upperFinish=mat('Светлая фасадная штукатурка','#e5e2d9');
 const lowerFinish=mat('Персиковая фасадная штукатурка','#dab99b');
 const baseFinish=mat('Штукатурка цоколя','#a3948d');
 // Carry the horizontal colour breaks through the reveals and around the end walls.
 function masonry(x,y,z,w,h,d){
  const bottom=y-h/2,top=y+h/2;
  for(const [low,high,finish] of [[bottom,Math.min(top,levels[0]),baseFinish],
   [Math.max(bottom,levels[0]),Math.min(top,0),lowerFinish],[Math.max(bottom,0),top,upperFinish]]){
   if(high>low+.0001)block('Штукатурка фасада',x,(low+high)/2,z,w,high-low,d,finish);
  }
 }
 function landing(z1,z2,y){
  block('Площадка',axis,y-.085,(z1+z2)/2,width,.17,z2-z1,concrete);
 }
 // Each flight and its painted dado use the same end heights as walking.
 function sidePaint(x,z1,z2,y1,y2){
  const face=new T.Shape();
  face.moveTo(0,0);face.lineTo(z2-z1,y2-y1);
  face.lineTo(z2-z1,y2-y1+1.36);face.lineTo(0,1.36);face.closePath();
  const paint=new T.Mesh(new T.ShapeGeometry(face),enamel);
  paint.position.set(x,y1,z1);paint.rotation.y=-Math.PI/2;shell.add(paint);
 }
 enamel.side=T.DoubleSide;
 function flight(left,level){
  const x=axis+(left?-1:1)*width/4,span=width/2-.08;
  const rise=(left?-1:1)*storey/2,run=turnStart-landingEnd;
  const side=left?leftEnd+.068:rightEnd-.068;
  sidePaint(side,landingEnd,turnStart,level,level+rise);
  const profile=new T.Shape();
  profile.moveTo(0,-.26);
  for(let i=0;i<risers;i++){
   const h=(left?i+1:i)*rise/risers;
   profile.lineTo(i*tread,h);profile.lineTo((i+1)*tread,h);
  }
  profile.lineTo(run,rise-.26);profile.closePath();
  const stair=mesh(shell,'Железобетонный марш',new T.ExtrudeGeometry(profile,{depth:span,bevelEnabled:false}),
   concrete,x+span/2,level,landingEnd);
  stair.rotation.y=-Math.PI/2;
  const railX=axis+(left?-.10:.10);
  for(let i=0;i<risers;i++){
   const z=landingEnd+tread*(i+.5),y=level+(left?i+1:i)*rise/risers;
   block('Кромка ступени',x,y+.003,z+(left?1:-1)*(tread/2-.014),span,.006,.028,trim);
   block('Окрашенный плинтус',side+(left?.018:-.018),y+.043,z,.035,.086,tread,baseboard);
   for(const dz of [-.068,.068]){
    const at=z+dz,railY=level+rise*(at-landingEnd)/run;
    rod(shell,'Стойка ограждения',[railX,y-.05,at],[railX,railY+.88,at],.012,rail);
   }
  }
  for(const [h,r,m] of [[.22,.014,rail],[.86,.02,rail],[.92,.036,wood]]){
   rod(shell,'Ограждение',[railX,level+h,landingEnd],[railX,level+rise+h,turnStart],r,m);
  }
 }
 function door(n,x,z,y,angle){
  const frame=group(shell,'Квартира '+n,x,y,z);frame.rotation.y=angle;
  box(frame,'Наличник',0,1.02,0,.92,2.04,.054,wood);
  box(frame,'Обивка',0,1,.038,.84,1.99,.042,slab);
  box(frame,'Ручка',.31,.97,.087,.105,.032,.066,steel);
  sign(frame,String(n),0,1.55,.061,.14,.08);
 }
 const top=levels.at(-1)+2.57;
 for(const x of [leftEnd-.065,rightEnd+.065])block('Оштукатуренная стена',x,(top+ground)/2,
  (nearWall+farWall)/2,.25,top-ground,farWall-nearWall,lime);
 for(const [i,y] of levels.entries()){
  const n=first+i*apartmentsPerFloor;
  landing(nearWall,landingEnd,y);
  landing(turnStart,farWall,y-storey/2);
  flight(true,y);
  if(i<levels.length-1)flight(false,y);
  else{
   const lastX=(axis+rightEnd)/2;
   block('Ограждение верхней площадки',lastX,y+.90,landingEnd,width/2,.055,.05,wood);
   for(let x=axis+.09;x<rightEnd;x+=.13)block('Стойка',x,y+.44,landingEnd,.025,.88,.025,rail);
  }
  for(const x of [leftEnd+.067,rightEnd-.067]){
   sidePaint(x,nearWall,landingEnd,y,y);
   sidePaint(x,turnStart,farWall,y-storey/2,y-storey/2);
  }
  // The actual apartment leaf opens through the back wall on floor two.
  for(const [a,b] of y===0&&section.index===0?[[leftEnd,-5.34],[-4.47,rightEnd]]:[[leftEnd,rightEnd]]){
   block('Стена площадки',(a+b)/2,y+storey/2,nearWall-.05,b-a,storey,.12,lime);
   block('Панель',(a+b)/2,y+.68,nearWall+.014,b-a,1.36,.008,enamel);
  }
  if(y===0&&section.index===0){
   block('Перемычка',-4.905,y+2.40,nearWall-.05,.87,.60,.12,lime);
   sign(shell,String(playableApartmentNumber),-4.905,2.20,nearWall+.019,.14,.08);
  }else door(n+3,-4.905,nearWall+.026,y,0);
  door(n+2,axis-.62,nearWall+.026,y,0);
  door(n,leftEnd+.08,nearWall+.82,y,Math.PI/2);
  door(n+1,rightEnd-.08,nearWall+.82,y,-Math.PI/2);
  sign(shell,localize('Floor '+(i+1),(i+1)+' этаж'),axis,y+1.73,nearWall+.015,.32,.13);
  block('Плафон',axis,y+2.27,nearWall+.06,.23,.13,.11,lamp);
 }
 landing(nearWall,farWall,top);
 const doorX=(entryDoor.a[0]+entryDoor.b[0])/2;
 const facadeZ=farWall+.255,lintel=ground+entryDoor.head;
 function facade(a,b,bottom,height){
  masonry((a+b)/2,bottom+height/2,facadeZ,b-a,height,.51);
 }
 const openingWidth=1.62,wl=axis-openingWidth/2,wr=axis+openingWidth/2;
 facade(leftEnd,wl,ground,top-ground);facade(wr,rightEnd,ground,top-ground);
 facade(wl,entryDoor.a[0],ground,2.08);facade(entryDoor.b[0],wr,ground,2.08);
 let last=lintel;
 for(const level of levels.slice(1)){
  const sill=level-storey/2+.78,head=sill+1.52;
  facade(wl,wr,last,sill-last);
  const glazing=new T.MeshBasicMaterial({color:'#94aab6',transparent:true,opacity:.18,depthWrite:false});
  block('Оконное стекло лестницы',axis,(sill+head)/2,farWall+.31,openingWidth,head-sill,.01,glazing);
  block('Подоконник',axis,sill,farWall+.19,openingWidth+.12,.07,.63,frameWood);
  for(const x of [wl+.035,axis,wr-.035])block('Оконная коробка',x,(sill+head)/2,farWall+.33,.064,head-sill,.09,frameWood);
  for(const y of [sill,head-.35,head])block('Оконный переплёт',axis,y,farWall+.33,openingWidth,.06,.09,frameWood);
  last=head;
 }
 facade(wl,wr,last,top-last);
 // Continue the brick facade on both sides of the stairwell. Recess each window.
 const glass=['#73828a','#8e9798','#6f7a7f','#abb2af'].map(color=>mat('Оконное стекло',color,.35,.17));
 const courtyardPaint=[mat('Светлая эмаль','#e0ded4'),mat('Бежевая эмаль','#cfc5b2')];
 const courtyardRib=mat('Сгиб светлого профлиста','#c6bdad');
 const plinth=mat('Цементный цоколь','#666b6b');
 function windowBay(cx,y,z,outward,w=1.24){
  const h=1.35;
  block('Оконная коробка',cx,y+1.505,z,w,h,.064,frameWood);
  for(const side of [-1,1]){
   const id=Math.abs(Math.round(cx*3+y*4)+side+section.index)%glass.length;
   block('Стекло',cx+side*w*.237,y+1.505,z+outward*.038,w*.43,h-.10,.009,glass[id]);
  }
  block('Форточка',cx-w*.237,y+1.81,z+outward*.048,w*.44,.032,.018,frameWood);
  block('Отлив',cx,y+.83,z+outward*.13,w+.09,.048,.29,steel);
 }
 function balconyBay(cx,y,variant){
  if(y===levels[0])return;
  const finish=courtyardPaint[variant%2];
  const at=distance=>farWall+.48+distance;
  block('Балконная плита',cx,y+.04,at(.45),2.25,.13,1.02,concrete);
  block('Экран балкона',cx,y+.52,at(.93),2.22,.84,.042,finish);
  for(let i=1;i<7;i++)block('Горизонтальный сгиб',cx,y+.10+i*.12,at(.956),2.22,.025,.023,courtyardRib);
  for(const side of [-1,1]){
   block('Боковина',cx+side*1.1,y+.52,at(.46),.04,.84,.93,finish);
   block('Боковой поручень',cx+side*1.1,y+1.01,at(.46),.035,.045,.93,rail);
  }
  block('Поручень',cx,y+1.01,at(.93),2.26,.045,.045,rail);
  if(variant%3!==0){
   for(const dx of [-1.08,-.36,.36,1.08])block('Балконная рама',cx+dx,y+1.70,at(.91),.042,1.42,.045,frameWood);
   block('Верх рамы',cx,y+2.42,at(.91),2.2,.045,.055,frameWood);
   block('Балконный козырёк',cx,y+2.47,at(.46),2.29,.055,1.03,steel);
  }
 }
 for(const [a,b] of [[-10,leftEnd],[rightEnd,9.85]]){
  const bays=Math.max(2,Math.round((b-a)/2.65)),bay=(b-a)/bays;
  facade(a,b,ground,levels[0]-ground);
  for(let i=0;i<bays;i++){
   const cx=a+(i+.5)*bay;
   block('Подвальное окно',cx,ground+.85,farWall+.517,1.1,.63,.035,glass[i%glass.length]);
   for(let j=-3;j<=3;j++)block('Решётка',cx+j*.14,ground+.85,farWall+.55,.019,.64,.018,steel);
  }
  block('Цоколь',(a+b)/2,ground+.23,farWall+.517,b-a,.46,.033,plinth);
  for(const y of levels){
   facade(a,b,y,.83);facade(a,b,y+2.18,storey-2.18);
   for(let i=0;i<bays;i++){
    const cx=a+(i+.5)*bay;
    facade(cx-bay/2,cx-.62,y+.83,1.35);facade(cx+.62,cx+bay/2,y+.83,1.35);
    windowBay(cx,y,farWall+.25,1);
    if((i===bays-2||i===0)&&bays>3)balconyBay(cx,y,Math.round(y/storey)+section.index+4);
   }
  }
 }
 // The existing apartment supplies its own street-facing wall on floor two.
 const frontA=-10,frontB=9.85;
 const frontZ=balconyBack-.018;
 function frontWall(a,b,low,high){
  const depth=section.index===0&&low>=0&&high<=storey?.018:.24;
  masonry((a+b)/2,(low+high)/2,frontZ+depth/2,b-a,high-low,depth);
 }
 const streetWindows=[-8.55,-6.10,(kitchenWindow.left+kitchenWindow.right)/2,streetBalconyCenter,3.54,6.12,8.52];
 for(const y of levels){
  const playable=y===0&&section.index===0;
  if(playable){
   // Continuous render around the real windows, including the strip above the apartment ceiling.
   let start=frontA;
   for(const opening of [kitchenWindow,balconyWindow,balconyDoor]){
    if(opening.left>start)frontWall(start,opening.left,y,y+storey);
    if(opening.sill)frontWall(opening.left,opening.right,y,y+opening.sill);
    frontWall(opening.left,opening.right,y+(opening.head??balconyWindow.head),y+storey);
    start=opening.right;
   }
   frontWall(start,frontB,y,y+storey);
  }else frontWall(frontA,frontB,y,y+storey);
  for(const cx of streetWindows){
   const real=playable&&(cx===streetBalconyCenter||cx===(kitchenWindow.left+kitchenWindow.right)/2);
   if(!real)windowBay(cx,y,frontZ-.025,-1);
   if(y===levels[0]||real||!(cx===streetBalconyCenter||cx===-6.10))continue;
   cladStreetBalcony(shell,cx,y);
   block('Балконная плита',cx,y-.095,(balconyFront+balconyBack)/2,streetBalconyWidth+.12,.18,.81,concrete);
   for(const dx of [-1.48,-.50,.50,1.48])block('Балконная рама',cx+dx,y+1.62,balconyFront,.04,1.48,.04,frameWood);
   block('Верх рамы',cx,y+2.36,balconyFront,streetBalconyWidth,.05,.05,frameWood);
   block('Балконный козырёк',cx,y+2.42,(balconyFront+balconyBack)/2,streetBalconyWidth+.09,.08,.72,steel);
  }
 }
 frontWall(frontA,frontB,ground,levels[0]);
 if(section===sections[0]||section===sections.at(-1)){
  const side=Math.sign(section.index),end=side<0?frontA:frontB;
  masonry(end,(ground+top)/2,(farWall+frontZ)/2,.32,top-ground,farWall-frontZ);
  for(const y of levels)for(const z of [1.50,4.12,6.74,9.36]){
   block('Рама торцевого окна',end+side*.17,y+1.50,z,.05,1.35,1.24,frameWood);
   for(const dz of [-.29,.29])block('Стекло',end+side*.201,y+1.50,z+dz,.012,1.23,.52,glass[1]);
   if(y===levels[0]){
    for(let i=-3;i<=3;i++)block('Оконная решётка',end+side*.224,y+1.50,z+i*.15,.018,1.23,.018,steel);
   }
  }
 }
 // The end entrance faces the footpath beneath a projecting concrete canopy.
 if(section===sections.at(-1)){
  const end=frontB,z=5.45;
  block('Дверь торцевого входа',end+.185,ground+1.32,z,.055,2.14,1.06,iron);
  block('Ручка',end+.243,ground+1.26,z-.35,.072,.16,.03,steel);
  block('Козырёк над крыльцом',end+.56,ground+2.56,z,1.45,.12,3.38,concrete);
  for(let i=0;i<3;i++){
   const h=(3-i)*.084;
   block('Ступень крыльца',end+.28+i*.25,ground+h/2,z,.25,h,2.36,concrete);
  }
 }
 // Rainwater pipes run from the eaves to the plinth between window bays.
 for(const x of [rightEnd+.1,9.6]){
  rod(shell,'Водосточная труба',[x,ground+.22,farWall+.62],[x,top+.06,farWall+.62],.055,steel);
 }
 const halfRoof=(farWall-frontZ)/2,ridgeZ=frontZ+halfRoof,pitch=.12;
 for(const direction of [-1,1]){
  const roof=block('Скат крыши',-.075,top+.23+halfRoof*pitch/2,ridgeZ+direction*halfRoof/2,19.86,.11,halfRoof+.68,roofMetal);
  roof.rotation.x=direction*Math.atan(pitch);
 }
 block('Карниз',-.075,top+.11,farWall+.24,19.85,.17,.76,concrete);
 for(const x of [-7.8,5.8])masonry(x,top+.98,farWall*.56,.78,1.57,.53);
 block('Козырёк',doorX,lintel+.18,farWall+.95,2.06,.14,1.78,concrete);
 sign(shell,localize('ENTRANCE ','ПОДЪЕЗД ')+section.number,doorX+.99,ground+1.77,farWall+.516,.47,.13);
 sign(shell,localize('APTS. ','КВ. ')+first+'–'+(first+apartmentCount-1),doorX,lintel+.055,farWall+.515,.82,.095);
 for(let i=0;i<apartmentCount;i++){
  const z=turnStart+.25+(i%apartmentsPerFloor)*.24,y=ground+1.63-Math.floor(i/apartmentsPerFloor)*.245;
  block('Почтовый ящик',leftEnd+.14,y,z,.15,.235,.23,steel);
  block('Щель для писем',leftEnd+.217,y+.06,z,.009,.021,.18,iron);
  sign(shell,String(first+i),leftEnd+.218,y-.035,z,.072,.037,Math.PI/2);
 }
 shell.updateMatrixWorld(true);
 const display=batch(shell);
 const [hinge,tip]=doorLeaf({...entryDoor,angle:0}),span=tip[0]-hinge[0];
 const leaf=group(display,entryDoor.name,hinge[0],ground,farWall);
 box(leaf,'Металлическая дверь',span/2,1.06,0,span,2.12,.065,iron);
 for(const side of [-1,1]){
  const z=side*.095;
  box(leaf,'Ручка-скоба',span-.16,1.04,z,.037,.27,.034,steel);
  for(const y of [.92,1.16])box(leaf,'Крепление ручки',span-.16,y,side*.063,.038,.033,.068,steel);
  box(leaf,'Отбойная полоса',span/2,.14,side*.035,span-.045,.22,.006,steel);
 }
 box(leaf,'Доводчик',.20,1.99,-.072,.19,.058,.068,steel);
 const panel=group(display,'Домофон',entryDoor.b[0]+.19,ground+1.33,farWall+.55);
 box(panel,'Корпус',0,0,0,.19,.33,.045,steel);
 box(panel,'Дисплей',0,.097,.025,.13,.048,.014,iron);
 sign(panel,localize('KEY','КЛЮЧ'),0,.098,.034,.11,.032);
 for(let i=0;i<12;i++){
  const x=(i%3-1)*.044,y=.039-Math.floor(i/3)*.035;
  box(panel,'Клавиша',x,y,.029,.034,.027,.014,trim);
  sign(panel,localize('123456789C0B','123456789С0В')[i],x,y,.037,.029,.022);
 }
 box(panel,'Считыватель ключа',0,-.116,.026,.067,.039,.018,iron);
 const exitButton=group(display,'Кнопка выхода',entryDoor.b[0]+.19,ground+1.30,farWall-.028);
 exitButton.rotation.y=Math.PI;
 box(exitButton,'Корпус кнопки',0,0,0,.16,.22,.05,steel);
 sign(exitButton,localize('EXIT','ВЫХОД'),0,.060,.027,.12,.038);
 const push=mesh(exitButton,'Нажимная кнопка',new T.CylinderGeometry(.042,.042,.024,24),enamel,0,-.031,.037);
 push.rotation.x=Math.PI/2;
 display.position.x=section.offset;
 return {display,leaf,panel,exitButton,rotate(angle){leaf.rotation.y=-angle}};
}
