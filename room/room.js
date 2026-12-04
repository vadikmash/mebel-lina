import * as T from 'three';
import {box,group,mat,mesh,floorMats,plaster,white,rod} from './furniture.js';
import {
 balcony,balconyCeiling,balconyDepth,balconyDoor,balconyLeaf,balconyWindow,doors,doorLeaf,height,kitchenWindow,rooms,walls
} from './dimensions.js';

const trim=mat('Плинтус','#b6a48e');
const wallOutside=mat('Торец стены','#c0ab92');
const hallFloor=mat('Пол балкона','#bca78b');
const aluminum=mat('Матовый алюминий','#a6afb1',.36,.62);
const glass=new T.MeshPhysicalMaterial({
 name:'Оконное стекло',color:'#b0d1db',transparent:true,opacity:.23,
 roughness:.2,depthWrite:false,side:T.DoubleSide
});
const sill=mat('Подоконник','#d3c5b2');
const doorWood=mat('Дерево двери','#9a795d');
const brass=mat('Дверная фурнитура','#ba8e57',.44,.52);
const closetFinish=mat('Фасад встроенного шкафа','#d2bea3');
const kitchenFloor=mat('Пол кухни','#c6bdab');
const bathFloor=mat('Пол санузла','#9db0ac');

function segment(g,name,a,b,y,h,d,m){
 const dx=b[0]-a[0],dz=b[1]-a[1];
 const object=box(g,name,(a[0]+b[0])/2,y,(a[1]+b[1])/2,Math.hypot(dx,dz),h,d,m);
 object.rotation.y=-Math.atan2(dz,dx);
 return object;
}
function surface(g,name,outline,y,material,ceiling=false){
 const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,ceiling?z:-z)));
 const geometry=ceiling?new T.ShapeGeometry(shape):new T.ExtrudeGeometry(shape,{depth:.07,bevelEnabled:false});
 const object=mesh(g,name,geometry,material,0,ceiling?y:y-.07,0);
 object.rotation.x=ceiling?Math.PI/2:-Math.PI/2;
 object.castShadow=ceiling;
 return object;
}
function alongX(g,x1,x2,z,y,h=.032,d=.036,material=white,name='Рама'){
 return box(g,name,(x1+x2)/2,y,z,x2-x1,h,d,material,.0013);
}
function upright(g,x,z,y1,y2,material=white,name='Рама'){
 return box(g,name,x,(y1+y2)/2,z,.039,y2-y1,.041,material,.0013);
}
function pane(g,name,a,b,lower,upper,material=glass){
 const object=segment(g,name,a,b,(lower+upper)/2,upper-lower,.004,material);
 object.castShadow=false;
}

export function roomModel(){
 const root=new T.Group();
 root.name='Квартира 24';
 const shell=group(root,'Стены и проёмы');
 const partitions=group(shell,'Внутренние стены');
 const exterior=group(shell,'Наружные стены');
 const openings=group(shell,'Двери и окна');
 const roof=group(shell,'Потолок');
 const balconyGroup=group(shell,'Закрытый балкон');
 const plan=group(root,'Контур по техпаспорту');
 plan.visible=false;
 const ink=mat('Контур плана','#68574c');
 const windowInk=mat('Остекление на плане','#5d8189');

 for(const {name,a,b,thickness,base,top,exterior:isExterior} of walls){
  const material=name==='Фасад встроенного шкафа'?closetFinish:plaster;
  segment(isExterior?exterior:partitions,name,a,b,(base+top)/2,top-base,thickness,material);
  if(base===0)segment(plan,name,a,b,.018,.036,thickness,name==='Стена под окном'?windowInk:ink);
 }
 for(const room of rooms){
  const isBalcony=room.id==='balcony';
  const finish=isBalcony?hallFloor:room.id==='bath'?bathFloor:room.id==='kitchen'?kitchenFloor:trim;
  const floor=group(root,'Пол · '+room.name);
  surface(floor,'Покрытие пола',room.outline,isBalcony?-.005:-.002,finish);
  if(!isBalcony)surface(roof,'Потолок · '+room.name,room.outline,height,white,true);
 }
 const parquet=group(root,'Паркет жилой комнаты');
 const living=rooms.find(room=>room.id==='living').outline;
 const [[livingLeft],[livingRight], [,plankEnd],[nicheRight], [,nicheFront]]=living;
 for(let row=0;row<32;row++){
  const z1=row*plankEnd/32,z2=(row+1)*plankEnd/32;
  const intervals=z1<nicheFront&&z2>nicheFront?[[livingLeft,z1,nicheFront],[nicheRight,nicheFront,z2]]:[[z1>=nicheFront?nicheRight:livingLeft,z1,z2]];
  for(const [left,start,end] of intervals){
   let a=left,b=a+.46+row%3*.23,i=0;
   while(a<livingRight-.002){
    b=Math.min(livingRight,b);
    const plank=box(parquet,'Паркетная доска',(a+b)/2,-.016,(start+end)/2,b-a-.0016,.032,end-start-.0015,floorMats[(row*7+i*3)%floorMats.length]);
    plank.castShadow=false;
    a=b;b+=1.05;i++;
   }
  }
 }

 for(const door of doors){
  const {name,a,b,head,thickness=.10}=door;
  const assembly=group(openings,name);
  const [start,end]=doorLeaf(door);
  for(const [x,z] of [a,b])box(assembly,'Дверная коробка',x,head/2,z,.055,head,thickness,doorWood);
  segment(assembly,'Верх дверной коробки',a,b,head-.016,.032,thickness,doorWood);
  segment(assembly,'Дверное полотно',start,end,(head-.03)/2,head-.056,.035,doorWood);
  const handle=start.map((value,i)=>value+(end[i]-value)*.87);
  box(assembly,'Ручка',handle[0],1.02,handle[1],.067,.026,.067,brass,.009);
  segment(plan,'Дверное полотно',start,end,.034,.032,.035,doorWood);
 }
 const wardrobe=group(openings,'Встроенный шкаф во всю доступную ширину');
 const closetOutline=rooms.find(room=>room.id==='closet').outline;
 const [closetLeft,closetZ]=closetOutline[0],closetRight=closetOutline[1][0];
 for(const y of [.041,height-.04])alongX(wardrobe,closetLeft,closetRight,closetZ-.032,y,.065,.037,trim,'Рама шкафа');
 for(let i=0;i<4;i++){
  const step=(closetRight-closetLeft)/4;
  const x=closetLeft+(i+.5)*step;
  box(wardrobe,'Фасад шкафа',x,height/2,closetZ-.033,step-.013,height-.16,.024,closetFinish,.004);
  rod(wardrobe,'Ручка шкафа',[x+step*.30,1.00,closetZ-.06],[x+step*.30,1.23,closetZ-.06],.008,brass);
 }

 const balconyWall=group(openings,'Балконный блок');
 const {left:windowLeft,right:windowRight,sill:lower,head:lintel}=balconyWindow;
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
 const leaf=group(balconyWall,'Открытая балконная дверь',balconyLeaf.x,0,balconyLeaf.z);
 leaf.rotation.y=-Math.PI/2;
 for(const x of [-.012,-.644])upright(leaf,x,0,.03,2.105);
 for(const y of [.05,.775,1.705,2.086])alongX(leaf,-balconyLeaf.span,.008,0,y,.041,.046);
 box(leaf,'Нижняя панель двери',-.327,.404,0,.624,.694,.024,white,.002);
 for(const [y1,y2] of [[.80,1.68],[1.731,2.06]]){
  const pane=box(leaf,'Стекло двери',-.327,(y1+y2)/2,0,.613,y2-y1,.005,glass);
  pane.castShadow=false;
 }
 rod(leaf,'Ручка двери',[-.61,1.009,.030],[-.525,1.009,.030],.008,brass);
 segment(plan,'Окно у балкона',[windowLeft,-.07],[windowRight,-.07],.045,.032,.05,windowInk);
 segment(plan,'Порог балкона',[balconyDoor.left,-.07],[balconyDoor.right,-.07],.012,.025,.14,sill);
 const {x:leafX,z:leafZ,span:leafSpan}=balconyLeaf;
 segment(plan,'Балконная дверь',[leafX,leafZ],[leafX,leafZ-leafSpan],.036,.032,.039,windowInk);

 const kitchenFrame=group(openings,'Кухонное окно');
 const {left:kl,right:kr,sill:ks,head:kh}=kitchenWindow;
 alongX(kitchenFrame,kl-.018,kr+.018,.025,ks,.036,.20,sill,'Кухонный подоконник');
 for(const y of [ks+.023,kh-.023])alongX(kitchenFrame,kl,kr,-.045,y);
 const km=(kl+kr)/2;
 for(const x of [kl+.02,km,kr-.02])upright(kitchenFrame,x,-.045,ks,kh);
 for(const [a,b] of [[kl+.04,km-.02],[km+.02,kr-.04]])pane(kitchenFrame,'Кухонное стекло',[a,-.045],[b,-.045],ks+.04,kh-.04);

 const front=-balconyDepth;
 const glazingBottom=.88,glazingTop=balconyCeiling;
 const balconyEdges=[
  [[balcony.left,-.16],[balcony.left,front]],
  [[balcony.left,front],[balcony.right,front]],
  [[balcony.right,front],[balcony.right,-.16]]
 ];
 for(const [a,b] of balconyEdges){
  segment(balconyGroup,'Утеплённый парапет',a,b,glazingBottom/2,glazingBottom,.088,wallOutside);
  for(const y of [glazingBottom+.018,glazingTop-.02])segment(balconyGroup,'Направляющая',a,b,y,.04,.073,aluminum);
  segment(plan,'Остекление балкона',a,b,.027,.052,.075,windowInk);
 }
 const sliders=[];
 const panelWidth=(balcony.right-balcony.left)/4;
 for(let i=0;i<4;i++){
  const moving=i===1||i===2;
  const x=balcony.left+i*panelWidth;
  const z=front+(moving?.022:-.014);
  const panel=group(balconyGroup,moving?'Раздвижная створка':'Неподвижная створка',x,0,z);
  for(const edge of [.018,panelWidth-.018])upright(panel,edge,0,glazingBottom,glazingTop,aluminum);
  for(const y of [glazingBottom+.036,glazingTop-.038])alongX(panel,0,panelWidth,0,y,.034,.032,aluminum);
  pane(panel,'Стекло алюминиевой створки',[.038,0],[panelWidth-.039,0],glazingBottom+.053,glazingTop-.055);
  if(moving){
   const handle=i===1?panelWidth-.065:.065;
   box(panel,'Ручка створки',handle,1.26,.027,.020,.11,.025,aluminum,.004);
   sliders.push({panel,x,travel:(i===1?-1:1)*(panelWidth-.046)});
  }
 }
 for(const x of [balcony.left,balcony.right]){
  for(const z of [front,-.16])upright(balconyGroup,x,z,glazingBottom,glazingTop,aluminum);
  pane(balconyGroup,'Боковое остекление',[x,front+.023],[x,-.184],glazingBottom+.042,glazingTop-.041);
 }
 const balconyWidth=balcony.right-balcony.left;
 const balconyCenter=(balcony.left+balcony.right)/2;
 box(balconyGroup,'Плита балкона',balconyCenter,-.096,front/2,balconyWidth,.18,balconyDepth,hallFloor);
 box(balconyGroup,'Козырёк закрытого балкона',balconyCenter,glazingTop+.045,front/2,balconyWidth+.09,.09,balconyDepth+.08,wallOutside);
 return {root,partitions,exterior,openings,balconyGroup,roof,plan,sliders};
}
