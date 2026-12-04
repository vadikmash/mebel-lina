import * as T from 'three';
import {box,group,mat,mesh,floorMats,plaster,white,linen,rod,texture,makeFurniture} from './furniture.js';
import {width,length,height,balconyDepth,balconyDoor,balcony,notch,collision} from './dimensions.js';
const trim=mat('Плинтус','#b6a48e');
const wallOutside=mat('Торец стены','#c0ab92');
const hallFloor=mat('Пол балкона','#bca78b');
const balconyMetal=mat('Крашеная ограда','#53453c',.66,.35);
const glass=new T.MeshPhysicalMaterial({name:'Оконное стекло',color:'#badbe4',transparent:true,opacity:.105,roughness:.2,depthWrite:false,side:T.DoubleSide});
const sill=mat('Подоконник','#d3c5b2');
const doorWood=mat('Дерево входной двери','#9a795d');
const brass=mat('Дверная фурнитура','#ba8e57',.44,.52);
const indoorHalf=width/2;

export function roomModel(){
 const root=new T.Group();root.name='Комната 24–4 · хрущёвка';
 const build=group(root,'Стены и проёмы');
 const leftWall=group(build,'Левая стена с входом');
 const rightWall=group(build,'Правая стена');
 const entranceEnd=group(build,'Дальняя стена');
 const balconyWall=group(build,'Балконный блок');
 const roof=group(build,'Потолок');
 const balconyGroup=group(build,'Балкон');
 const wallThickness=.14;
 function longWall(g,x,z1,z2,name,material=plaster){
  box(g,name,x,height/2,(z1+z2)/2,wallThickness,height,z2-z1,material);
 }
 function endWall(g,x1,x2,z,y1=0,y2=height,name='Стена'){
  box(g,name,(x1+x2)/2,(y1+y2)/2,z,x2-x1,y2-y1,wallThickness,plaster);
 }
 function alongX(g,x1,x2,z,y,h=.032,d=.036,material=white,name='Рама'){
  return box(g,name,(x1+x2)/2,y,z,x2-x1,h,d,material,.0013);
 }
 function upright(g,x,z,y1,y2,material=white,name='Рама'){
  return box(g,name,x,(y1+y2)/2,z,.039,y2-y1,.041,material,.0013);
 }
 longWall(rightWall,indoorHalf+.07,-.07,length+.07,'Правая длинная стена');
 longWall(leftWall,-indoorHalf-.07,-.07,3.83,'Левая стена до входа');
 longWall(leftWall,notch.right-.07,notch.start,length,'Стена ниши 24–5');
 endWall(leftWall,-1.60,notch.right,notch.start+.07,0,height,'Ниша 24–5');
 endWall(entranceEnd,notch.right,1.60,length+.07,0,height,'Дальняя торцевая стена');
 box(roof,'Потолок',0,height+.035,length/2,width+.28,.07,length+.28,white);
 for(const [x,z1,z2,g] of [[-1.59,0,3.83,leftWall],[1.59,0,length,rightWall],[notch.right+.006,notch.start,length,leftWall]])
  box(g,'Плинтус',x,.04,(z1+z2)/2,.016,.08,z2-z1,trim,.002);
 box(entranceEnd,'Плинтус',(notch.right+1.6)/2,.04,length-.007,1.60-notch.right,.08,.014,trim,.002);
 box(leftWall,'Плинтус у ниши',(-1.6+notch.right)/2,.04,notch.start-.006,notch.right+1.6,.08,.014,trim,.002);
 const entry=group(leftWall,'Входной проём');
 for(const z of [3.85,4.70]){
  box(entry,'Коробка входной двери',-1.627,1.03,z,.14,2.06,.032,doorWood,.003);
 }
 box(entry,'Верх дверной коробки',-1.627,2.075,4.275,.14,.047,.88,doorWood,.003);
 box(entry,'Перемычка над входом',-1.67,2.29,4.275,.14,.42,.887,plaster);
 const openEntry=group(entry,'Створка входа',-1.645,0,4.686);
 openEntry.rotation.y=-Math.PI/2;
 box(openEntry,'Дверное полотно',0,1.01,-.408,.036,2.00,.814,doorWood,.003);
 for(const x of [-.026,.026])rod(openEntry,'Ручка входа',[x,1.007,-.706],[x,1.007,-.792],.008,brass);
 box(entry,'Порог входа',-1.63,.002,4.273,.197,.013,.829,sill,.002);
 const windowLeft=-.87, windowRight=balconyDoor.left, lower=.83, lintel=2.14;
 endWall(balconyWall,-1.60,windowLeft,-.07,0,height,'Левый простенок у окна');
 endWall(balconyWall,balconyDoor.right,1.60,-.07,0,height,'Правый простенок у балкона');
 endWall(balconyWall,windowLeft,balconyDoor.right,-.07,lintel,height,'Перемычка балконного блока');
 endWall(balconyWall,windowLeft,windowRight,-.07,0,lower,'Стена под окном');
 alongX(balconyWall,windowLeft-.02,windowRight+.018,.025,lower,.037,.20,sill,'Подоконник');
 for(const x of [windowLeft+.024,-.306,windowRight-.024])upright(balconyWall,x,-.045,lower,lintel);
 for(const y of [lower+.028,1.685,lintel-.022])alongX(balconyWall,windowLeft,windowRight,-.045,y);
 for(const [x1,x2] of [[windowLeft+.043,-.326],[-.286,windowRight-.043]])
  for(const [y1,y2] of [[lower+.046,1.665],[1.705,lintel-.044]]){
   const pane=box(balconyWall,'Стекло окна',(x1+x2)/2,(y1+y2)/2,-.048,x2-x1,y2-y1,.003,glass);
   pane.castShadow=false;
  }
 for(const x of [balconyDoor.left+.021,balconyDoor.right-.021])upright(balconyWall,x,-.04,0,lintel);
 alongX(balconyWall,balconyDoor.left,balconyDoor.right,-.04,lintel-.021);
 alongX(balconyWall,balconyDoor.left,balconyDoor.right,-.005,.014,.023,.20,sill,'Порог балкона');
 const leaf=group(balconyWall,'Открытая балконная дверь',balconyDoor.right-.035,0,.022);
 leaf.rotation.y=-Math.PI/2;
 for(const x of [-.012,-.644])upright(leaf,x,0,.03,2.105);
 for(const y of [.05,.775,1.705,2.086])alongX(leaf,-.665,.008,0,y,.041,.046);
 box(leaf,'Нижняя панель двери',-.327,.404,0,.624,.694,.024,white,.002);
 for(const [y1,y2] of [[.80,1.68],[1.731,2.06]]){
  const pane=box(leaf,'Стекло двери',-.327,(y1+y2)/2,0,.613,y2-y1,.005,glass);
  pane.castShadow=false;
 }
 rod(leaf,'Ручка двери',[-.61,1.009,.030],[-.525,1.009,.030],.008,brass);
 for(let i=0;i<13;i++){
  const x=-1.24+i*.028,z=.101+Math.sin(i*1.65)*.022;
  box(balconyWall,'Складка льняной шторы',x,1.256,z,.032,2.41,.039,linen,.014);
 }
 rod(balconyWall,'Карниз',[-1.42,2.47,.112],[.26,2.47,.112],.012,white);
 box(balconyGroup,'Плита балкона',(balcony.left+balcony.right)/2,-.095,-balconyDepth/2,balcony.right-balcony.left,.18,balconyDepth,hallFloor);
 box(balconyGroup,'Парапет балкона',(balcony.left+balcony.right)/2,.37,-balconyDepth,balcony.right-balcony.left,.74,.075,wallOutside);
 for(const x of [balcony.left,balcony.right])
  box(balconyGroup,'Боковой парапет',x,.37,-balconyDepth/2,.065,.74,balconyDepth,wallOutside);
 for(const y of [.77,.97]){
  rod(balconyGroup,'Поручень',[balcony.left,y,-balconyDepth],[balcony.right,y,-balconyDepth],.015,balconyMetal);
  for(const x of [balcony.left,balcony.right])rod(balconyGroup,'Боковое ограждение',[x,y,0],[x,y,-balconyDepth],.014,balconyMetal);
 }
 for(let i=0;i<=12;i++){
  const x=balcony.left+(balcony.right-balcony.left)*i/12;
  rod(balconyGroup,'Стойка ограждения',[x,.67,-balconyDepth],[x,.97,-balconyDepth],.010,balconyMetal);
 }
 const floor=group(root,'Паркет жилой комнаты');
 box(floor,'Основание пола',0,-.04,notch.start/2,width,.074,notch.start,trim);
 box(floor,'Основание пола у ниши',(notch.right+1.6)/2,-.04,(notch.start+length)/2,1.6-notch.right,.074,length-notch.start,trim);
 const rows=34;
 for(let row=0;row<rows;row++){
  const z1=row*length/rows,z2=(row+1)*length/rows;
  for(const [xa,xb,za,zb] of z1<notch.start&&z2>notch.start?[[-1.6,1.6,z1,notch.start],[notch.right,1.6,notch.start,z2]]:[[z1>=notch.start?notch.right:-1.6,1.6,z1,z2]]){
   let a=xa,b=a+.46+row%3*.23,i=0;
   while(a<xb-.001){
    b=Math.min(xb,b);const plank=box(floor,'Паркетная доска',(a+b)/2,-.015,(za+zb)/2,b-a-.0016,.03,zb-za-.0015,floorMats[(row*7+i*3)%floorMats.length]);plank.castShadow=false;
    a=b;b+=1.05;i++;
   }
  }
 }
 const {luminaire,run}=makeFurniture(root);
 const plan=group(root,'Контур по техпаспорту');
 const ink=mat('Контур плана','#68574c');
 function border(points){
  for(let i=1;i<points.length;i++){
   const [ax,az]=points[i-1],[bx,bz]=points[i];
   rod(plan,'Контур стены',[ax,.014,az],[bx,.014,bz],.014,ink);
  }
 }
 border([[-1.6,3.83],[-1.6,0],[-.87,0]]);
 border([[-1.6,notch.start],[notch.right,notch.start],[notch.right,length],[1.6,length],[1.6,0],[balconyDoor.right,0]]);
 border([[balcony.left,0],[balcony.left,-balconyDepth],[balcony.right,-balconyDepth],[balcony.right,0]]);
 alongX(plan,-.87,balconyDoor.left,-.045,.014,.026,.033,sill,'Окно на плане');
 alongX(plan,balconyDoor.left,balconyDoor.right,-.045,.009,.012,.033,sill,'Порог на плане');
 plan.visible=false;
 return {root,run,leftWall,rightWall,entranceEnd,balconyWall,balconyGroup,roof,plan,luminaire,collision,notch};
}
