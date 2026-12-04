import {playableApartmentNumber} from './apartment-numbers.js';
import {plantWindowsill} from './windowsill-plants.js';
import {cladStreetBalcony} from './street-balcony.js';
import {frameFinish,furnishPassageDoor} from './door-panels.js';
import {furnishCorridor} from './corridor.js';
import {furnishKitchen} from './kitchen.js';
import * as T from 'three';
import {furnishBathroom,tealTile,windowBlinds} from './bathroom.js';
import {box,group,mat,mesh,furnishLivingRoom,makeBeds,floorMats,plaster,white,curve,rod,texture,walkFixture} from './furniture.js';
import {
 balcony,balconyBack,balconyFront,balconyReveal,balconyCeiling,balconyDepth,balconyDoor,balconyDoorLeaf,balconyWindow,doors,doorJambWidth,doorLeaf,height,kitchenWindow,rooms,walls
} from './dimensions.js';

const trim=mat('Плинтус','#b6a48e');
const wallOutside=mat('Торец стены','#c0ab92');
const slab=mat('Основание пола','#a99176');
const aluminum=mat('Матовый алюминий','#a6afb1',.36,.62);
const glass=new T.MeshPhysicalMaterial({
 name:'Оконное стекло',color:'#b0d1db',transparent:true,opacity:.23,
 roughness:.2,depthWrite:false,side:T.DoubleSide
});
const sill=mat('Подоконник','#d3c5b2');
const doorWood=mat('Дерево двери','#9a795d');
const brass=mat('Дверная фурнитура','#ba8e57',.44,.52);
const closetFinish=mat('Светлый фасад шкафа','#e5e0d7');
const closetBand=mat('Вставка на дверях шкафа','#b9acaa');
const parquet=new T.MeshStandardMaterial({name:'Дубовый паркет',roughness:.71,
 map:texture(1024,256,(ctx,w,h)=>{
  const rows=8,columns=4;
  const rowHeight=h/rows,plankWidth=w/columns;
  ctx.fillStyle='#8c6b53';
  ctx.fillRect(0,0,w,h);
  for(let row=0;row<rows;row++){
   const shift=(row%3)*plankWidth/3;
   for(let column=-1;column<columns;column++){
    const pattern=floorMats[(row*7+(column+columns)%columns*3)%floorMats.length].map.image;
    ctx.drawImage(pattern,column*plankWidth+shift,row*rowHeight,plankWidth-1,rowHeight-1);
   }
  }
 })});
const paleTile=new T.MeshStandardMaterial({name:'Керамическая плитка',roughness:.77,
 map:texture(128,128,(ctx,w,h)=>{
  ctx.fillStyle='#87938e';
  ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#b9c9c4';
  ctx.fillRect(2,2,w-4,h-4);
  ctx.strokeStyle='#cdd7d3';
  ctx.strokeRect(2.5,2.5,w-5,h-5);
 })});
for(const material of [parquet,paleTile])material.map.wrapS=material.map.wrapT=T.RepeatWrapping;

function segment(g,name,a,b,y,h,d,m){
 const dx=b[0]-a[0],dz=b[1]-a[1];
 const object=box(g,name,(a[0]+b[0])/2,y,(a[1]+b[1])/2,Math.hypot(dx,dz),h,d,m);
 object.rotation.y=-Math.atan2(dz,dx);
 return object;
}
function addRoomSurfaces(root,roof,{id,name,outline,finish}){
 const floor=group(root,'Пол · '+name);
 const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)));
 const y=id==='balcony'?-.005:0;
 const base=new T.ExtrudeGeometry(shape,{depth:.07,bevelEnabled:false});
 const foundation=mesh(floor,'Основание пола',base,slab,0,y-.071,0);
 foundation.rotation.x=-Math.PI/2;
 foundation.castShadow=false;

 const tile=finish==='tile';
 const flooring=new T.ShapeGeometry(shape);
 const uv=flooring.attributes.uv;
 // Use one metric origin so the parquet pattern continues across every doorway.
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/(tile?.33:4.20),uv.getY(i)/(tile?.33:1.28));
 const finishMaterial=id==='bath'?tealTile:tile?paleTile:parquet;
 const top=mesh(floor,'Покрытие пола',flooring,finishMaterial,0,y,0);
 top.rotation.x=-Math.PI/2;
 top.castShadow=false;

 if(id==='balcony')return;
 const ceilingShape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,z)));
 const ceiling=mesh(roof,'Потолок · '+name,new T.ShapeGeometry(ceilingShape),white,0,height,0);
 ceiling.rotation.x=Math.PI/2;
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

export function roomModel(tapestryMap,spinesMap,rugMap,coatMap=null,printMap=null){
 const root=new T.Group();
 root.name='Квартира '+playableApartmentNumber;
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
 for(const room of rooms)addRoomSurfaces(root,roof,room);

 const doorModels=[];
 function addDoor(door,parent){
  const [start,end]=doorLeaf({...door,angle:0});
  const bearing=Math.atan2(end[1]-start[1],end[0]-start[0]);
  const span=Math.hypot(end[0]-start[0],end[1]-start[1]);
  const leaf=group(parent,door.name,start[0],0,start[1]);
  const outline=group(plan,door.name,start[0],0,start[1]);
  box(outline,'Дверное полотно',span/2,.034,0,span,.032,.035,door===balconyDoorLeaf?windowInk:doorWood);
  const rotate=angle=>{leaf.rotation.y=outline.rotation.y=-bearing-angle};
  rotate(door.closed?0:door.angle);
  doorModels.push({door,leaf,outline,rotate});
  return {leaf,span};
 }
 for(const door of doors){
  const {name,a,b,head,thickness=.10}=door;
  const finish=door.mirrored?white:frameFinish(door);
  const assembly=group(openings,name);
  const bearing=Math.atan2(b[1]-a[1],b[0]-a[0]);
  const casingDepth=thickness+.012;
  if(!door.mirrored){
   for(const [x,z] of [a,b]){
    const jamb=box(assembly,'Дверная коробка',x,head/2,z,doorJambWidth,head,casingDepth,finish);
    jamb.rotation.y=-bearing;
   }
   const frame=group(assembly,'Наличники',a[0],0,a[1]);
   frame.rotation.y=-bearing;
   const openingWidth=Math.hypot(b[0]-a[0],b[1]-a[1]);
   if(door.id==='bathroom'||door.id==='entrance'){
    // The rebated stop overlaps the closed panel in front view, behind its swing.
    const inset=.058,depth=.016,z=(door.hingeOffset??0)-door.leafThickness/2-depth/2-.002;
    for(const x of [inset/2,openingWidth-inset/2])
     box(frame,'Притвор двери',x,(head-.049)/2,z,inset,head-.049,depth,finish);
    box(frame,'Притвор двери',openingWidth/2,head-.04,z,openingWidth,.018,depth,finish);
   }
   const trimWidth=door.exterior?.063:.047;
   const topTrim=door.id==='kitchen'?.024:trimWidth; // The overhead cupboard sits just above this frame.
   for(const side of [-1,1]){
    const z=side*(casingDepth/2+.004);
    for(const x of [-trimWidth/2,openingWidth+trimWidth/2])
     box(frame,'Боковой наличник',x,head/2,z,trimWidth,head,.008,finish,.0015);
    box(frame,'Верхний наличник',openingWidth/2,head+topTrim/2,z,openingWidth+2*trimWidth,topTrim,.008,finish,.0015);
   }
   const dx=Math.cos(bearing)*doorJambWidth/2,dz=Math.sin(bearing)*doorJambWidth/2;
   segment(assembly,'Верх дверной коробки',[a[0]+dx,a[1]+dz],[b[0]-dx,b[1]-dz],head-.016,.032,casingDepth,finish);
  }
  const {leaf,span}=addDoor(door,assembly);
  if(door.mirrored){
   box(leaf,'Дверное полотно',span/2,(head-.03)/2,0,span,head-.056,.035,finish);
   const side=Math.sign(b[1]-a[1]);
   const face=box(leaf,'Зеркало шкафа',span/2,1.04,side*.021,.004,2.025,span-.009,aluminum);
   face.rotation.y=-side*Math.PI/2;
   const x=span*.87,z=side*.026;
   curve(leaf,'Скоба зеркальной двери',[[x,.962,z],[x,.977,z+side*.029],[x,1.083,z+side*.029],[x,1.098,z]],.006,aluminum);
   const upper=box(openings,'Верхний фасад ниши',a[0]-.053,2.292,(a[1]+b[1])/2,.021,.401,Math.abs(b[1]-a[1])-.005,white);
   upper.castShadow=false;
   continue;
  }
  furnishPassageDoor(leaf,door,span);
 }
 const niche=rooms.find(room=>room.id==='niche').outline;
 const [nx,nz]=niche[0],depth=niche[1][0]-nx,nicheWidth=niche[3][1]-nz;
 for(const y of [.10,.56,1.85])walkFixture(box(root,'Полка в нише',nx+depth/2,y,nz+nicheWidth/2,depth-.08,.018,nicheWidth-.09,white));
 const wardrobe=group(openings,'Встроенный шкаф во всю доступную ширину');
 const closetOutline=rooms.find(room=>room.id==='closet').outline;
 const [closetLeft,closetZ]=closetOutline[0],closetRight=closetOutline[1][0];
 for(const y of [.041,height-.04])alongX(wardrobe,closetLeft,closetRight,closetZ-.032,y,.065,.037,trim,'Рама шкафа');
 const leafWidth=(closetRight-closetLeft)/2;
 for(let i=0;i<2;i++){
  const x=closetLeft+(i+.5)*leafWidth,z=closetZ-.046-i*.023;
  walkFixture(box(wardrobe,'Раздвижная створка шкафа',x,height/2,z,leafWidth-.008,height-.12,.022,closetFinish,.004));
  walkFixture(box(wardrobe,'Горизонтальная вставка',x,1.12,z-.013,leafWidth-.018,.24,.005,closetBand));
  for(const side of [-1,1])
   walkFixture(box(wardrobe,'Профиль створки',x+side*(leafWidth/2-.011),height/2,z-.012,.016,height-.12,.018,aluminum));
 }

 const balconyWall=group(openings,'Балконный блок');
 const {left:windowLeft,right:windowRight,sill:lower,head:lintel}=balconyWindow;
 const windowSill=alongX(balconyWall,windowLeft-.02,windowRight+.018,-balconyReveal/2+.015,lower,.037,balconyReveal+.07,sill,'Подоконник');
 plantWindowsill(windowSill);
 for(const x of [windowLeft+.024,-.306,windowRight-.024])upright(balconyWall,x,-balconyReveal,lower,lintel);
 for(const y of [lower+.028,1.685,lintel-.022])alongX(balconyWall,windowLeft,windowRight,-balconyReveal,y);
 for(const [x1,x2] of [[windowLeft+.043,-.326],[-.286,windowRight-.043]])
  for(const [y1,y2] of [[lower+.046,1.665],[1.705,lintel-.044]]){
   const pane=box(balconyWall,'Стекло окна',(x1+x2)/2,(y1+y2)/2,-balconyReveal-.003,x2-x1,y2-y1,.003,glass);
   pane.castShadow=false;
  }
 for(const x of [balconyDoor.left+.021,balconyDoor.right-.021])walkFixture(upright(balconyWall,x,-balconyReveal,0,lintel));
 alongX(balconyWall,balconyDoor.left,balconyDoor.right,-balconyReveal,lintel-.021);
 alongX(balconyWall,balconyDoor.left,balconyDoor.right,-balconyReveal,.014,.023,.085,sill,'Порог балкона');
 const {leaf,span}=addDoor(balconyDoorLeaf,balconyWall);
 for(const y of [.23,1.81])rod(leaf,'Петля балконной двери',[0,y,0],[0,y+.105,0],.014,white);
 for(const x of [.018,span-.018])upright(leaf,x,0,.03,2.105);
 for(const y of [.05,.775,1.705,2.086])alongX(leaf,0,span,0,y,.041,.046);
 box(leaf,'Нижняя панель двери',span/2,.404,0,span-.045,.694,.024,white,.002);
 for(const [y1,y2] of [[.80,1.68],[1.731,2.06]]){
  const pane=box(leaf,'Стекло двери',span/2,(y1+y2)/2,0,span-.056,y2-y1,.005,glass);
  pane.castShadow=false;
 }
 for(const z of [-.030,.030])rod(leaf,'Ручка двери',[span-.14,1.009,z],[span-.055,1.009,z],.008,brass);
 segment(plan,'Окно у балкона',[windowLeft,-balconyReveal],[windowRight,-balconyReveal],.045,.032,.05,windowInk);
 segment(plan,'Порог балкона',[balconyDoor.left,-balconyReveal],[balconyDoor.right,-balconyReveal],.012,.025,.14,sill);

 const kitchenFrame=group(openings,'Кухонное окно');
 const {left:kl,right:kr,sill:ks,head:kh}=kitchenWindow;
 const worktopEdge=rooms.find(room=>room.id==='kitchen').outline[0][0]+.015+.58;
 walkFixture(alongX(kitchenFrame,kl-.018,worktopEdge,-.005,ks,.039,.13,white,'Подоконник за столешницей'));
 walkFixture(alongX(kitchenFrame,worktopEdge,kr+.11,.067,ks,.039,.27,white,'Кухонный подоконник'));
 for(const y of [ks+.023,kh-.023])alongX(kitchenFrame,kl,kr,-.045,y);
 const km=(kl+kr)/2;
 for(const x of [kl+.02,km,kr-.02])upright(kitchenFrame,x,-.045,ks,kh);
 for(const [a,b] of [[kl+.04,km-.02],[km+.02,kr-.04]])pane(kitchenFrame,'Кухонное стекло',[a,-.045],[b,-.045],ks+.04,kh-.04);

 const front=balconyFront;
 const glazingBottom=.88,glazingTop=balconyCeiling;
 const balconyEdges=[
  [[balcony.left,balconyBack],[balcony.left,front]],
  [[balcony.left,front],[balcony.right,front]],
  [[balcony.right,front],[balcony.right,balconyBack]]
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
   sliders.push({panel,x,width:panelWidth,bottom:glazingBottom,top:glazingTop,travel:(i===1?-1:1)*(panelWidth-.046)});
  }
 }
 for(const x of [balcony.left,balcony.right]){
  for(const z of [front,balconyBack])upright(balconyGroup,x,z,glazingBottom,glazingTop,aluminum);
  pane(balconyGroup,'Боковое остекление',[x,front+.023],[x,balconyBack-.024],glazingBottom+.042,glazingTop-.041);
 }
 const balconyWidth=balcony.right-balcony.left;
 const balconyCenter=(balcony.left+balcony.right)/2;
 cladStreetBalcony(balconyGroup,balconyCenter,0);
 box(balconyGroup,'Плита балкона',balconyCenter,-.096,(front+balconyBack)/2,balconyWidth,.18,balconyDepth,slab);
 box(balconyGroup,'Козырёк закрытого балкона',balconyCenter,glazingTop+.045,(front+balconyBack)/2,balconyWidth+.09,.09,balconyDepth+.08,wallOutside);
 const {rug,sleeper,curtains,deskModels,rackModels}=furnishLivingRoom(root,roof,tapestryMap,spinesMap,rugMap);
 const bedModels=makeBeds(root);
 const kitchen=furnishKitchen(root,roof);
 const bathroom=furnishBathroom(root,partitions,exterior);
 const corridor=furnishCorridor(root,roof,coatMap,printMap);
 const fixtureControls=[...corridor.controls,...bathroom.controls,...windowBlinds(root)];
 const mirrors=[{face:bathroom.mirrorFace,range:2}];
 return {root,kitchen,hallLight:corridor.light,mirrors,fixtureControls,bedModels,partitions,exterior,openings,balconyGroup,roof,plan,sliders,doorModels,rug,sleeper,curtains,deskModels,rackModels};
}
