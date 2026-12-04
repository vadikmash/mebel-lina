import * as T from 'three';
import {box,group,mat,mesh,rod,texture} from './furniture.js';
import {entryDoor,axis,farWall,ground,landingEnd,leftEnd,levels,nearWall,rightEnd,risers,storey,tread,turnStart} from './stair-layout.js';
import {doorLeaf} from './dimensions.js';

export function makeStairwell(batch){
 const shell=new T.Group();
 const enamel=mat('Масляная краска','#5e9fb7'),lime=mat('Побелка','#e5dfcb');
 const concrete=mat('Мозаичный бетон','#aaa398'),trim=mat('Окантовка ступеней','#ccc3af');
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
 const iron=mat('Крашеная сталь','#395663'),wood=mat('Поручень','#79503a');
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
 const frameWood=mat('Окрашенная столярка','#dbdacc');
 const baseboard=mat('Плинтус','#507f91');
 const rail=mat('Сталь ограждения','#416573');
 const asphalt=mat('Асфальт','#888989');
 const brick=mat('Силикатный кирпич','#ddd5bd');
 brick.map=texture(512,256,(c,w,h)=>{
  c.fillStyle='#a79f8d';c.fillRect(0,0,w,h);
  const tones=['#dcd7c6','#c9c4af','#d3cdb9','#ded7c3','#c6bdab'];
  for(let row=0;row<8;row++)for(let col=-1;col<5;col++){
   c.fillStyle=tones[Math.abs(row*17+col*13+row*col)%tones.length];
   c.fillRect(col*128+(row%2)*64+2,row*32+2,125,29);
  }
 });
 brick.map.wrapS=brick.map.wrapT=T.RepeatWrapping;
 function masonry(x,y,z,w,h,d){
  const piece=block('Кирпичная кладка',x,y,z,w,h,d,brick);
  const {position,normal,uv}=piece.geometry.attributes;
  for(let i=0;i<uv.count;i++){
   const u=Math.abs(normal.getX(i))>.5?position.getZ(i)+z:position.getX(i)+x;
   const v=Math.abs(normal.getY(i))>.5?position.getZ(i)+z:position.getY(i)+y;
   uv.setXY(i,u/1.04,v/.62);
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
  const n=17+4*i;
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
  for(const [a,b] of y===0?[[leftEnd,-5.34],[-4.47,rightEnd]]:[[leftEnd,rightEnd]]){
   block('Стена площадки',(a+b)/2,y+storey/2,nearWall-.05,b-a,storey,.12,lime);
   block('Панель',(a+b)/2,y+.68,nearWall+.014,b-a,1.36,.008,enamel);
  }
  if(y===0){
   block('Перемычка',-4.905,y+2.40,nearWall-.05,.87,.60,.12,lime);
   sign(shell,'24',-4.905,2.20,nearWall+.019,.14,.08);
  }else door(n+3,-4.905,nearWall+.026,y,0);
  door(n+2,-3.52,nearWall+.026,y,0);
  door(n,leftEnd+.08,nearWall+.82,y,Math.PI/2);
  door(n+1,rightEnd-.08,nearWall+.82,y,-Math.PI/2);
  sign(shell,String(i+1)+' этаж',axis,y+1.73,nearWall+.015,.32,.13);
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
  block('Подоконник',axis,sill,farWall+.19,openingWidth+.12,.07,.63,frameWood);
  for(const x of [wl+.035,axis,wr-.035])block('Оконная коробка',x,(sill+head)/2,farWall+.33,.064,head-sill,.09,frameWood);
  for(const y of [sill,head-.35,head])block('Оконный переплёт',axis,y,farWall+.33,openingWidth,.06,.09,frameWood);
  last=head;
 }
 facade(wl,wr,last,top-last);
 // Continue the brick facade on both sides of the stairwell. Recess each window.
 const pane=mat('Оконное стекло','#677e87',.22,.26);
 for(const [a,b] of [[-10,leftEnd],[rightEnd,9.85]]){
  const bays=Math.max(2,Math.round((b-a)/2.65)),bay=(b-a)/bays;
  facade(a,b,ground,levels[0]-ground);
  for(const y of levels){
   facade(a,b,y,.83);facade(a,b,y+2.18,storey-2.18);
   for(let i=0;i<bays;i++){
    const cx=a+(i+.5)*bay;
    facade(cx-bay/2,cx-.62,y+.83,1.35);facade(cx+.62,cx+bay/2,y+.83,1.35);
    block('Окно квартиры',cx,y+1.505,farWall+.25,1.24,1.35,.055,pane);
    block('Рама',cx,y+1.505,farWall+.31,.055,1.35,.055,frameWood);
    block('Отлив',cx,y+.83,farWall+.45,1.33,.048,.22,steel);
   }
  }
 }
 // Close the sides and roof of the wings visible from the courtyard.
 for(const [a,b] of [[-10,leftEnd-.18],[rightEnd+.18,9.85]]){
  masonry((a+b)/2,top+.035,farWall/2,b-a,.16,farWall);
  const x=a===-10?a:b;
  masonry(x,(ground+top)/2,farWall/2,.32,top-ground,farWall);
  // Upper and lower apartments enclose the existing second-floor cutaway.
  masonry((a+b)/2,storey+(top-storey)/2,.12,b-a,top-storey,.24);
  masonry((a+b)/2,ground/2,.12,b-a,-ground,.24);
 }
 block('Козырёк',doorX,lintel+.18,farWall+.95,2.06,.14,1.78,concrete);
 block('Тротуар у подъезда',0,ground-.084,(farWall+14)/2,25,.16,14-farWall,asphalt);
 sign(shell,'КВ. 17–32',doorX,lintel+.10,farWall+.515,.48,.12);
 for(let i=0;i<16;i++){
  const z=turnStart+.25+(i%4)*.24,y=ground+1.63-Math.floor(i/4)*.245;
  block('Почтовый ящик',leftEnd+.14,y,z,.15,.235,.23,steel);
  block('Щель для писем',leftEnd+.217,y+.06,z,.009,.021,.18,iron);
  sign(shell,String(i+17),leftEnd+.218,y-.035,z,.072,.037,Math.PI/2);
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
 sign(panel,'КЛЮЧ',0,.098,.034,.11,.032);
 for(let i=0;i<12;i++){
  const x=(i%3-1)*.044,y=.039-Math.floor(i/3)*.035;
  box(panel,'Клавиша',x,y,.029,.034,.027,.014,trim);
  sign(panel,'123456789С0В'[i],x,y,.037,.029,.022);
 }
 box(panel,'Считыватель ключа',0,-.116,.026,.067,.039,.018,iron);
 return {display,leaf,panel,rotate(angle){leaf.rotation.y=-angle}};
}
