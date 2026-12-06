import {localize} from './language.js';
import {playableApartmentNumber} from './apartment-numbers.js';
import {streetDoors,streetWallDepth} from './stair-layout.js';
export const width=3.20;
export const length=5.58;
export const height=2.50;
export const balconyDepth=.80;
// Scaled from the 3.20 m room width on the technical plan. The frame sits at the outer rebate.
export const balconyReveal=.38,balconyBack=-streetWallDepth,balconyFront=balconyBack-balconyDepth;
export const balconyDoor={left:.30,right:1.04};
export const balconyLeaf={x:balconyDoor.right-.035,z:-balconyReveal+.022,span:.665};
export const balconyCeiling=2.36;
export const balcony={left:-1.22,right:1.78};

const left=-width/2,right=width/2;
const kitchenLeft=left-.05-2.53,hallLeft=-5.48,hallReturn=4.49;
const bathBottom=2.50,bathTop=4.37,kitchenDoorZ=3.04;
const bathRight=-2.65;
const bathCorner=[bathRight,3.54],bathShoulder=[-3.57,bathTop];
const bathHinge=[-2.76,3.64],bathJamb=[-3.41,4.23];
const livingEntry=3.72,nicheFront=4.68,nicheRight=-.92;
const nicheLabel=playableApartmentNumber+'–5';
export const closetFront=4.99;
export const closetFaceThickness=.055;
export const center={x:(hallLeft+balcony.right)/2,z:(length+balconyFront)/2};
export const spawn={x:-4.90,z:5.24,yaw:-1.54,pitch:-.05};
const entranceLeft=-5.34,entranceRight=-4.47;
export const entranceThreshold={a:[entranceLeft,length+.20],b:[entranceRight,length+.20],thickness:0};
export const balconyWindow={left:-.87,right:balconyDoor.left,sill:.83,head:2.14};
export const kitchenWindow={left:-3.86,right:-2.42,sill:.86,head:2.14};

const bedWallEdge=-1.54,bedFoot=2.43;
export const beds={
 original:{name:localize('Existing bed','Текущая кровать'),width:1.64,depth:2.04,height:.76,top:.455,mattressWidth:1.60,headDepth:.02},
 kassiopeya:{name:localize('Kassiopeya 19 BMS','Кассиопея 19 BMS'),width:1.87,depth:2.25,height:1.20,top:.58,mattressWidth:1.80,headDepth:.23}
};
for(const bed of Object.values(beds)){
 bed.id='bed';
 bed.action=localize('Lie on the bed','Лечь на кровать');
 bed.lying=true;
 bed.restYaw=Math.PI;
 bed.x=bedWallEdge+bed.width/2;
 bed.z=bedFoot-bed.depth/2;
 bed.mattressDepth=2;
}
export const bookcase={x:-1.04,z:2.60,width:.99,depth:.32};
// Footprints use room axes. The sofa faces across the room, so its arm-to-arm width runs along Z.
export const couch={id:"sofa",top:.4505,action:localize('Sit on the sofa','Сесть на диван'),restYaw:Math.PI/2,x:1.16,z:3.97,width:.80,depth:1.17};
// Two pull-out sections extend towards the centre of the room (negative X).
export const sofaTravel=1.266;
export const openCouch={...couch,action:localize('Lie on the sofa','Лечь на диван'),lying:true,x:couch.x-sofaTravel/2,width:couch.width+sofaTravel};
export const hallChair={id:'hall-chair',x:-3.58,z:4.70,width:.40,depth:.40,top:.45,action:localize('Sit on the chair','Сесть на стул'),restYaw:Math.PI};
export const hallBench={id:'hall-bench',x:-5.00,z:4.678,width:.87,depth:.35,top:.44,action:localize('Sit on the bench','Сесть на скамью'),restYaw:Math.PI};
export const vacuum={x:1.35,z:4.72,width:.32,depth:.245};
export const deskCenters=[.786,2.734];
export const deskTop=.780;
export const chairWallOffset=.675;
export const kitchenChairs=[[-2.57,1.38,-Math.PI/2],[-1.99,1.98,0]].map(([x,z,restYaw],index)=>({
 id:'kitchen-chair-'+index,x,z,width:.34,depth:.34,top:.4585,
 action:localize('Sit on the chair','Сесть на стул'),restYaw
}));
export const chairSeat=.5185;
export const rackCenter=1.76;
export const livingRug={x:.36,z:rackCenter,width:1.60,depth:2.40};
export function onLivingRug({x,z},width=livingRug.width,depth=livingRug.depth){
 return Math.abs(x-livingRug.x)<width/2&&Math.abs(z-livingRug.z)<depth/2;
}


// The footprints meet along partitions so floor, ceiling and walking share the same outline.
export const rooms=[
 {id:'living',name:localize('Living room','Жилая комната'),area:17.4,label:[.30,2.77],finish:'wood',
  outline:[[left,0],[right,0],[right,closetFront],[nicheRight,closetFront],[nicheRight,nicheFront],[left,nicheFront]]},
 {id:'kitchen',name:localize('Kitchen','Кухня'),area:6.6,label:[-2.94,1.31],finish:'wood',
  outline:[[kitchenLeft,0],[left,0],[left,kitchenDoorZ],[bathRight,kitchenDoorZ],[bathRight,bathBottom],[kitchenLeft,bathBottom]]},
 {id:'bath',name:localize('Bathroom','Санузел'),area:2.6,label:[-3.49,3.34],finish:'tile',
  outline:[[kitchenLeft,bathBottom],[bathRight,bathBottom],bathCorner,bathShoulder,[kitchenLeft,bathTop]]},
 {id:'hall',name:localize('Hallway','Коридор'),area:5.8,label:[-3.43,4.94],finish:'wood',
  outline:[[hallLeft,hallReturn],[kitchenLeft,hallReturn],[kitchenLeft,bathTop],bathShoulder,bathCorner,[bathRight,kitchenDoorZ],[left,kitchenDoorZ],[left,length],[entranceRight,length],entranceThreshold.b,entranceThreshold.a,[entranceLeft,length],[hallLeft,length]]},
 {id:'niche',name:nicheLabel,area:0.5,label:[-1.26,5.17],finish:'wood',
  outline:[[left,nicheFront],[nicheRight,nicheFront],[nicheRight,length],[left,length]]},
 {id:'closet',name:localize('Built-in wardrobe','Встроенный шкаф'),label:[.36,5.27],finish:'wood',
  outline:[[nicheRight,closetFront],[right,closetFront],[right,length],[nicheRight,length]]},
 {id:'balcony',name:localize('Balcony','Балкон'),area:2.4,label:[-.38,balconyBack-balconyDepth/2],finish:'wood',
  outline:[[balcony.left,balconyFront],[balcony.right,balconyFront],[balcony.right,balconyBack],[balconyDoor.right,balconyBack],[balconyDoor.right,0],[balconyDoor.left,0],[balconyDoor.left,balconyBack],[balcony.left,balconyBack]]}
];

export const walls=[];
function wall(name,a,b,{thickness=.10,base=0,top=height,exterior=false}={}){
 walls.push({name,a,b,thickness,base,top,exterior});
}
function exterior(name,a,b){wall(name,a,b,{thickness:.20,exterior:true})}
function windowWall(name,x1,x2,opening,door){
 const end=door?.right??opening.right;
 const z=-streetWallDepth/2;
 const facade=(label,left,right,base,top)=>wall(label,[left,z],[right,z],{thickness:streetWallDepth,base,top,exterior:true});
 facade(name,x1,opening.left,0,height);
 facade(name,end,x2,0,height);
 facade('Стена под окном',opening.left,opening.right,0,opening.sill);
 facade('Перемычка',opening.left,end,opening.head,height);
}
exterior('Наружная правая стена',[right+.10,-.07],[right+.10,length+.10]);
exterior('Задняя стена',[right+.20,length+.10],[entranceRight,length+.10]);
exterior('Стена у входа',[entranceLeft,length+.10],[hallLeft-.10,length+.10]);
exterior('Стена прихожей',[hallLeft-.10,length+.20],[hallLeft-.10,hallReturn-.10]);
exterior('Стена прихожей',[hallLeft-.20,hallReturn-.10],[kitchenLeft-.10,hallReturn-.10]);
exterior('Наружная стена кухни и санузла',[kitchenLeft-.10,hallReturn],[kitchenLeft-.10,-.07]);
windowWall('Фасад кухни',kitchenLeft-.20,left,kitchenWindow);
windowWall('Фасад жилой комнаты',left,right+.20,balconyWindow,balconyDoor);

// The masonry narrows at the frame on the balcony side of the opening.
const rebateDepth=streetWallDepth-balconyReveal,rebateZ=balconyBack+rebateDepth/2;
for(const [a,b,base] of [[balconyWindow.left,balconyWindow.left+.065,balconyWindow.sill],
 [balconyDoor.right-.065,balconyDoor.right,0]]){
 wall('Четверть балконного проёма',[a,rebateZ],[b,rebateZ],{thickness:rebateDepth,base,top:balconyWindow.head,exterior:true});
}

wall('Перегородка кухни и жилой комнаты',[left,0],[left,livingEntry]);
wall('Перегородка санузла',[kitchenLeft,bathBottom],[bathRight,bathBottom]);
wall('Перегородка санузла',[bathRight,bathBottom],bathCorner);
wall('Скошенная стена санузла',bathCorner,bathHinge);
wall('Скошенная стена санузла',bathJamb,bathShoulder);
wall('Перегородка коридора',[kitchenLeft,bathTop],bathShoulder);
wall('Стена шкафа '+nicheLabel,[left,nicheFront],[nicheRight,nicheFront]);
wall('Стена шкафа '+nicheLabel,[nicheRight,nicheFront],[nicheRight,length]);
wall('Фасад встроенного шкафа',[nicheRight,closetFront],[right,closetFront],{thickness:closetFaceThickness});

export const doors=[
 {id:'entrance',leafThickness:.042,name:'Входная дверь',a:[entranceLeft,length+.10],b:[entranceRight,length+.10],head:2.10,thickness:.20,exterior:true,angle:Math.PI*.48,closed:true,targetOpening:true},
 {id:'kitchen',glazed:true,leafThickness:.035,name:'Дверь кухни',a:[left-.05,kitchenDoorZ],b:[-2.57,kitchenDoorZ],head:2.06,angle:Math.PI*.41,targetOpening:true},
 {id:'bathroom',hingeOffset:.050,leafThickness:.035,name:'Дверь санузла',a:bathJamb,b:bathHinge,head:2.04,angle:Math.PI*.65,targetOpening:true,checkSweep:false},
 ...[[length,-1],[nicheFront,1]].map(([hinge,side],i)=>({
  id:i?'closet-right':'closet',name:'Зеркальная дверца шкафа '+nicheLabel,mirrored:true,
  a:[left,hinge],b:[left,(length+nicheFront)/2],hingeOffset:side*.036,hingeGap:.026,jamb:.006,head:2.08,angle:side*Math.PI*.45,closed:true
 }))
];
for(const {name,a,b,head,thickness,exterior} of doors)wall('Перемычка · '+name,a,b,{thickness,base:head,exterior});

export const balconyDoorLeaf={
 id:'balcony',name:'Балконная дверь',a:[balconyLeaf.x,balconyLeaf.z],b:[balconyLeaf.x-balconyLeaf.span,balconyLeaf.z],
 head:balconyWindow.head,angle:-83*Math.PI/180,leafThickness:.046,jamb:0
};
export const walkDoors=[...doors,balconyDoorLeaf,...streetDoors];
export const doorJambWidth=.025;
export const woodDoorHandle={position:.87,width:.12,depth:.124};

export function doorLeaf({a,b,angle=0,jamb=.038,hingeGap=jamb,hingeOffset=0}){
 const bearing=Math.atan2(b[1]-a[1],b[0]-a[0]);
 const direction=bearing+angle;
 const start=[a[0]+Math.cos(bearing)*hingeGap-Math.sin(bearing)*hingeOffset,a[1]+Math.sin(bearing)*hingeGap+Math.cos(bearing)*hingeOffset];
 const span=Math.hypot(b[0]-a[0],b[1]-a[1])-hingeGap-jamb;
 return [start,[start[0]+Math.cos(direction)*span,start[1]+Math.sin(direction)*span]];
}
