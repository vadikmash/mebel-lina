import {localize} from './language.js';
import {sharedFloor,fitsStairwell,floorElevation,streetDoors,ground,farWall} from './stair-layout.js';
import {beds,hallBench,hallChair,kitchenChairs,chairWallOffset,width,bookcase,couch,openCouch,vacuum,deskCenters,chairSeat,onLivingRug,balcony,balconyCeiling,balconyBack,balconyFront,doors,walkDoors,doorJambWidth,doorLeaf,height,rooms,spawn,walls,woodDoorHandle} from './dimensions.js';
import {desks,deskCenterX} from './desks.js';
import {racks,rackFootprint} from './racks.js';

import {createGait} from './gait.js';

const radius=.135;
const walkPoseKey='mebel-lina.walk-pose';
const walkSaveInterval=500;
export const defaultEyeLevel=1.72;
function inOutline(x,z,outline){
 let inside=false;
 for(let i=0,j=outline.length-1;i<outline.length;j=i++){
  const [ax,az]=outline[j],[bx,bz]=outline[i];
  if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside;
 }
 return inside;
}

const floorAt=(x,z)=>rooms.find(room=>inOutline(x,z,room.outline))??sharedFloor(x,z);
function wallFootprint({a,b,thickness}){
 const dx=b[0]-a[0],dz=b[1]-a[1],span=Math.hypot(dx,dz);
 return {a,span,wide:thickness/2,ux:dx/span,uz:dz/span};
}
const lintels=walls.filter(wall=>wall.base>0).map(wall=>({...wallFootprint(wall),head:wall.base}));
function furnitureFootprint({x,z,width,depth}){
 return {a:[x,z-depth/2],b:[x,z+depth/2],thickness:width};
}
const maxJumpHeight=1.05;
const furniture=[
 ...kitchenChairs,
 ...deskCenters.map((z,i)=>({id:"chair-"+i,action:localize('Sit in the armchair','Сесть в кресло'),x:width/2-chairWallOffset,z:z+(i===0?.184:-.184),width:.50,depth:.50,top:chairSeat,label:localize('On the armchair','На кресле')})),
 hallChair,hallBench,couch,{...bookcase,top:1.86},{...vacuum,top:1.19}
];
const rackObstacles=Object.fromEntries(Object.entries(racks).map(([id,rack])=>[
 id,wallFootprint(furnitureFootprint(rackFootprint(rack)))
]));
const platform=item=>({...wallFootprint(furnitureFootprint(item)),item});
const platformsByDesk=Object.fromEntries(Object.entries(desks).map(([id,desk])=>[
 id,deskCenters.map((z,i)=>platform({id:'desk-'+i,x:deskCenterX(desk),z,width:desk.depth,depth:desk.width,top:desk.height,label:localize('On the desk','На столе')}))
]));
const platformsByBed=Object.fromEntries(Object.entries(beds).map(([id,bed])=>[
 id,[...furniture.filter(item=>item.top<=maxJumpHeight),bed].sort((a,b)=>b.top-a.top).map(platform)
]));
const bedHeads=Object.fromEntries(Object.entries(beds).map(([id,bed])=>[
 id,wallFootprint(furnitureFootprint({...bed,z:bed.z-(bed.depth-bed.headDepth)/2,depth:bed.headDepth}))
]));
const jambs=doors.filter(door=>!door.mirrored).flatMap(({a,b,thickness=.10})=>{
 const span=Math.hypot(b[0]-a[0],b[1]-a[1]);
 const dx=(b[0]-a[0])/span*doorJambWidth/2,dz=(b[1]-a[1])/span*doorJambWidth/2;
 return [a,b].map(([x,z])=>({a:[x-dx,z-dz],b:[x+dx,z+dz],thickness}));
});
const obstacles=[
 ...furniture.filter(item=>item.top>maxJumpHeight).map(furnitureFootprint),
 ...walls.filter(wall=>wall.base===0),
 ...jambs,
 {a:[balcony.left,balconyFront],b:[balcony.right,balconyFront],thickness:.088},
 ...[balcony.left,balcony.right].map(x=>({a:[x,balconyFront],b:[x,balconyBack],thickness:.088}))
].map(wallFootprint);

function touchesWall(x,z,{a,span,wide,ux,uz},reach=radius){
 const dx=x-a[0],dz=z-a[1];
 const along=dx*ux+dz*uz,across=dx*uz-dz*ux;
 const endGap=Math.max(0,-along,along-span);
 const sideGap=Math.max(0,Math.abs(across)-wide);
 return endGap**2+sideGap**2<reach**2;
}

function ceilingAt(x,z,floor){
 let ceiling=floor?.id==='balcony'?balconyCeiling:height;
 for(const lintel of lintels)
  if(touchesWall(x,z,lintel))ceiling=Math.min(ceiling,lintel.head);
 return ceiling;
}

function doorColliders(door,angle){
 const [a,b]=doorLeaf({...door,angle});
 const parts=[wallFootprint({a,b,thickness:door.leafThickness??.035})];
 if(doors.includes(door)){
  const {position,width,depth}=door.mirrored?{position:.87,width:.012,depth:.041}:woodDoorHandle;
  // The cupboard pull projects only from the mirrored side of the leaf.
  const offset=door.mirrored?Math.sign(door.b[1]-door.a[1])*.041:0;
  const span=parts[0].span;
  const point=distance=>[a[0]+(b[0]-a[0])*distance-parts[0].uz*offset,a[1]+(b[1]-a[1])*distance+parts[0].ux*offset];
  parts.push(wallFootprint({a:point(position-width/(2*span)),b:point(position+width/(2*span)),thickness:depth}));
 }
 return parts;
}

export function createWalkCollision({doors:doorStates,sofaOpen=false}={}){
 const extended=platform(openCouch);
 let bedId='original';
 let deskPlatforms=platformsByDesk.original;
 let rackObstacle=rackObstacles.original;
 let fixedFixtures=[],fixturePlatforms=[];
 function platformAt(x,z){
  let support=platformsByBed[bedId].find(platform=>touchesWall(x,z,platform))?.item;
  const desk=deskPlatforms.find(platform=>touchesWall(x,z,platform))?.item;
  if(desk&&desk.top>=(support?.top??0))support=desk;
  if(sofaOpen&&openCouch.top>=(support?.top??0)&&touchesWall(x,z,extended))support=openCouch;
  for(const fixture of fixturePlatforms){
   if(fixture.item.top>(support?.top??0)&&touchesWall(x,z,fixture))support=fixture.item;
  }
  return support;
 }
 const leaves=new Map(walkDoors.map(door=>{
  const savedOpen=doorStates?.[door.id];
  const open=typeof savedOpen==='boolean'?savedOpen:!door.closed;
  const angle=open?door.angle:0;
  return [door,{angle,parts:doorColliders(door,angle)}];
 }));

 const holdSeconds=2.2;
 const holds=new Map(streetDoors.map(door=>[door,holdSeconds]));
 function moveLeaf(door,next,position){
  const {angle}=leaves.get(door);
  // Check intermediate positions as well, including on a slow rendering frame.
  const steps=door.checkSweep===false?1:Math.max(1,Math.ceil(Math.abs(next-angle)/.035));
  let parts;
  for(let i=1;i<=steps;i++){
   parts=doorColliders(door,i===steps?next:angle+(next-angle)*i/steps);
   if(position&&parts.some(part=>touchesWall(position.x,position.z,part)))return null;
  }
  leaves.set(door,{angle:next,parts});
  return next;
 }

 return {
  setBed(id){bedId=id},
  setDesk(id){deskPlatforms=platformsByDesk[id]},
  setRack(id){rackObstacle=rackObstacles[id]},
  setFixtures(fixtures){
   fixedFixtures=[];
   fixturePlatforms=[];
   for(const fixture of fixtures){
    const footprint=wallFootprint(fixture);
    if(fixture.landable)fixturePlatforms.push({...footprint,item:{top:fixture.top}});
    else fixedFixtures.push({...footprint,bottom:fixture.bottom,top:fixture.top});
   }
  },
  ceilingAt(x,z,feet){
   let ceiling=ceilingAt(x,z,floorAt(x,z));
   for(const fixture of fixedFixtures){
    if(fixture.bottom>=feet+.60&&fixture.bottom<ceiling&&touchesWall(x,z,fixture))ceiling=fixture.bottom;
   }
   return ceiling;
  },
  platformAt,
  sofaIsOpen(){return sofaOpen},
  toggleSofa(position,feet,head){
   // Step clear of the pull-out section if operating it from directly in front.
   if(!sofaOpen&&feet<couch.top&&touchesWall(position.x,position.z,extended)){
    const clearX=openCouch.x-openCouch.width/2-radius-.01;
    for(let x=position.x;x>clearX;x-=.04)if(!this.canStand(x,position.z,feet,head))return false;
    if(!this.canStand(clearX,position.z,feet,head))return false;
    position.x=clearX;
   }
   sofaOpen=!sofaOpen;
   return true;
  },
  platformFor(id){
   if(sofaOpen&&id===couch.id)return openCouch;
   return deskPlatforms.find(({item})=>item.id===id)?.item??platformsByBed[bedId].find(({item})=>item.id===id)?.item;
  },
  canStand(x,z,feet=0,head=defaultEyeLevel+.10,elevation=0){
   const next=floorElevation(x,z,elevation);
   if(Math.abs(next-elevation)>.23||!fitsStairwell(x,z,elevation,radius))return false;
   if(sharedFloor(x,z)){
    if(Math.abs(next-ground)<.3&&streetDoors.some(door=>leaves.get(door).parts.some(part=>touchesWall(x,z,part))))return false;
    if(Math.abs(next)>.3)return true;
   }
   if(touchesWall(x,z,bedHeads[bedId]))return false;
   if((platformAt(x,z)?.top??0)>Math.max(0,feet))return false;
   if(!floorAt(x,z)||touchesWall(x,z,rackObstacle)||obstacles.some(wall=>touchesWall(x,z,wall)))return false;
   if(fixedFixtures.some(fixture=>fixture.bottom+1e-6<head&&fixture.top>feet+1e-6&&touchesWall(x,z,fixture)))return false;
   for(const [door,{parts}] of leaves)if(!streetDoors.includes(door)&&parts.some(part=>touchesWall(x,z,part)))return false;
   return true;
  },
  isOpen(door){return leaves.get(door).angle!==0},
  toggleDoor(door,position,next=this.isOpen(door)?0:door.angle){
   const angle=moveLeaf(door,next,position);
   if(angle!==null&&streetDoors.includes(door))holds.set(door,holdSeconds);
   return angle;
  },
  releaseCloser(door){holds.set(door,0)},
  advanceClosers(dt,position,onMove){
   let changed=false;
   for(const door of streetDoors){
    const {angle}=leaves.get(door);
    if(!angle)continue;
    const remaining=holds.get(door);
    holds.set(door,Math.max(0,remaining-dt));
    const travelTime=dt-remaining;
    if(travelTime<=0)continue;
    const nearby=Math.abs(position.elevation-ground)<.3?position:null;
    // Keep the passage clear while someone is crossing the threshold.
    if(nearby&&Math.abs(nearby.z-door.a[1])<.28&&
       nearby.x>door.a[0]-radius&&nearby.x<door.b[0]+radius)continue;
    const speed=.34+.98*angle/door.angle;
    const next=Math.max(0,angle-speed*travelTime);
    if(moveLeaf(door,next,nearby)===null)continue;
    onMove(door,next);
    changed=true;
   }
   return changed;
  }
 };
}

const defaultCollision=createWalkCollision();
export const canStand=defaultCollision.canStand;
export function stepWalk(position,dx,dz,feet=0,collision=defaultCollision,head){
 if(collision.canStand(position.x+dx,position.z,feet,head,position.elevation))position.x+=dx;
 if(collision.canStand(position.x,position.z+dz,feet,head,position.elevation))position.z+=dz;
 position.elevation=floorElevation(position.x,position.z,position.elevation);
}

function readWalkPose(){
 try{
  const pose=JSON.parse(window.localStorage.getItem(walkPoseKey));
  if(pose&&[pose.x,pose.z,pose.yaw,pose.pitch].every(Number.isFinite))return pose;
 }catch{} // Storage may be disabled or the saved value may be invalid.
 return null;
}

export function walkingControls({canvas,camera,paint,audio,ambientVisible=()=>false,isOnRug=onLivingRug,collision=defaultCollision,onDoorChange,onDoorMotion,onSofaChange,onExit,onLockChange,placePile,removePile,aim,onHint,onCrouchChange=()=>{}}){
 const activeKeys=new Set();
 const movementKeys=new Map([
  ['KeyW','forward'],['ArrowUp','forward'],['KeyS','back'],['ArrowDown','back'],
  ['KeyA','left'],['ArrowLeft','left'],['KeyD','right'],['ArrowRight','right']
 ]);
 const gait=createGait();
 const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const position={x:spawn.x,z:spawn.z};
 let savedPose=readWalkPose();
 if(savedPose&&!Number.isFinite(savedPose.elevation))savedPose.elevation=0;
 let yaw=0,pitch=0,running=false,drag=null,frame=0,last=null;
 let paused=false;
 let nextAmbientFrame=0;
 let nextHint=0,nextSave=0,blockedDoor=null;
 let eyeLevel=defaultEyeLevel,crouchOffset=0,crouched=false;
 const crouchInputs=new Set();
 let velocityX=0,velocityZ=0,airborne=false,roll=0,animated=false,dragged=false;
 let feet=0,ceiling=height,standingPose=null;
 const heldTouch=new Set();
 const isLocked=()=>document.pointerLockElement===canvas;
 const has=(dir)=>heldTouch.has(dir)||[...activeKeys].some(key=>movementKeys.get(key)===dir);
 function direction(){
  const forward=Number(has('forward'))-Number(has('back'));
  const sideways=Number(has('right'))-Number(has('left'));
  const sin=Math.sin(yaw),cos=Math.cos(yaw);
  return {x:-sin*forward-cos*sideways,z:-cos*forward+sin*sideways};
 }
 function look(){
  camera.rotation.set(pitch,yaw,roll,'YXZ');
 }
 function setCrouched(next){
  if(crouched===next)return;
  crouched=next;
  onCrouchChange(next);
 }
 function syncCrouch(){
  setCrouched(running&&!standingPose&&!airborne&&crouchInputs.size>0);
 }
 function holdCrouch(input,held){
  if(held)crouchInputs.add(input);
  else crouchInputs.delete(input);
  syncCrouch();
 }
 function cameraHeight(){
  if(standingPose)return standingPose.item.top+(standingPose.item.lying?.17:.76);
  const standingEye=eyeLevel-crouchOffset;
  // Feet tuck up more than the head rises. Keep that ratio constant throughout the arc.
  const headTravel=Math.min(.45,(ceiling-.10-standingEye)/(ceiling-.60));
  return standingEye+feet*headTravel;
 }
 function savePose(){
  const {x,z}=position;
  const heading=standingPose?.yaw??yaw,tilt=standingPose?.pitch??pitch;
  const resting=standingPose?.item.id,previousRest=savedPose?.rest;
  if(savedPose?.x===x&&savedPose.z===z&&savedPose.yaw===heading&&savedPose.pitch===tilt&&
     (savedPose.elevation??0)===position.elevation&&previousRest?.id===resting&&(!resting||(previousRest.yaw===yaw&&previousRest.pitch===pitch)))return;
  savedPose={x,z,yaw:heading,pitch:tilt};
  if(position.elevation)savedPose.elevation=position.elevation;
  if(resting)savedPose.rest={id:resting,yaw,pitch};
  try{window.localStorage.setItem(walkPoseKey,JSON.stringify(savedPose))}
  catch{} // Keep the pose in memory when storage is disabled.
 }
 function restorePose({x,z,yaw:heading,pitch:tilt,rest,elevation=0},support=0){
  position.x=x;position.z=z;
  position.elevation=floorElevation(x,z,elevation);
  yaw=heading;
  pitch=tilt;
  velocityX=velocityZ=roll=0;
  feet=support;ceiling=collision.ceilingAt(x,z,feet);crouchOffset=0;
  crouchInputs.clear();setCrouched(false);
  standingPose=null;
  blockedDoor=null;
  airborne=animated=false;
  gait.reset(feet);
  camera.position.set(x,Math.min(cameraHeight(),ceiling-.10)+position.elevation,z);
  if(rest&&Number.isFinite(rest.yaw)&&Number.isFinite(rest.pitch)){
   const item=collision.platformFor(rest.id);
   if(item?.action&&canReach(item))restOn(item,rest.yaw,rest.pitch);
  }
  onHint('');
  look();
  paint();
 }
 function reset(){
  restorePose(spawn);
  savePose();
 }
 function restoreAt(x,z,floor){
  const support=collision.platformAt(x,z)?.top??(floor.id==='balcony'?-.005:0);
  if(!collision.canStand(x,z,support,eyeLevel+.10+support*.45,savedPose.elevation))return false;
  restorePose({...savedPose,x,z},support);
  return true;
 }
 function resume(){
  if(!savedPose)return reset();
  const {x,z}=savedPose;
  const floor=floorAt(x,z);
  if(!floor)return reset();
  if(restoreAt(x,z,floor))return;

  // A door or changed furniture can occupy the saved spot.
  // Search outward within the same room so a wall cannot move the player into another room.
  for(let ring=1;ring<=10;ring++){
   const distance=ring*.05;
   for(let direction=0;direction<16;direction++){
    const angle=direction*Math.PI/8;
    const nearbyX=x+distance*Math.cos(angle),nearbyZ=z+distance*Math.sin(angle);
    if(floorAt(nearbyX,nearbyZ)===floor&&restoreAt(nearbyX,nearbyZ,floor)){
     savePose();
     return;
    }
   }
  }
  reset();
 }
 function tick(time){
  if(!running)return;
  if(paused){last=null;frame=requestAnimationFrame(tick);return}
  const elapsed=last===null?0:Math.min((time-last)/1000,.5);
  last=time;
  if(time>=nextHint){
   const {pile,item,opening,sofaFrame}=focus();
   let message='';
   if((opening?.door??opening)!==blockedDoor)blockedDoor=null;
   if(pile)message=localize('E — remove the pile','E — убрать кучу');
   else if(standingPose)message=localize('E — stand up','E — встать');
   else if(opening&&!airborne){
    if((opening.door??opening)===blockedDoor)message=localize('Step away from the door','Отойдите от двери');
    else if(opening.prompt)message=opening.prompt();
    else message='E — '+(collision.isOpen(opening)?localize('close ','закрыть '):localize('open ','открыть '))+(opening.mirrored?localize('the mirrored door','зеркальную дверцу'):localize('the door','дверь'));
   }
   else if(sofaFrame&&!airborne)message=collision.sofaIsOpen()?localize('E — fold the sofa','E — сложить диван'):localize('E — unfold the sofa','E — разложить диван');
   else if(item&&!airborne){
    if(item.action)message='E — '+item.action.toLowerCase();
   }
   onHint(message);
   nextHint=time+120;
  }
  let changed=false;
  if(!standingPose){
   const steps=Math.max(1,Math.ceil(elapsed*120));
   for(let i=0;i<steps;i++){
    if(step(elapsed/steps))changed=true;
   }
  }
  if(collision.advanceClosers(elapsed,position,(door,angle)=>{
   if(angle===0){
    onDoorChange(door,0);
    if(Math.hypot(position.x-door.a[0],position.z-door.a[1],position.elevation-ground)<5)audio.playDoor(false);
   }else onDoorMotion(door,angle);
  }))changed=true;
  if(changed||(time>=nextAmbientFrame&&ambientVisible())){
   paint();
   nextAmbientFrame=time+1000/24;
  }
  if(time>=nextSave){
   savePose();
   nextSave=time+walkSaveInterval;
  }
  frame=requestAnimationFrame(tick);
 }
 function step(dt){
  syncCrouch();
  const desiredOffset=crouched?.55:0;
  const changingHeight=Math.abs(desiredOffset-crouchOffset)>.001;
  crouchOffset=changingHeight&&!reducedMotion.matches?crouchOffset+(desiredOffset-crouchOffset)*(1-Math.exp(-dt*17)):desiredOffset;
  const sprinting=!crouched&&(activeKeys.has('ShiftLeft')||activeKeys.has('ShiftRight'));
  const speed=crouched?.85:sprinting?4.6:2.55;
  const travel=direction();
  const norm=Math.max(1,Math.hypot(travel.x,travel.z));
  const sin=Math.sin(yaw),cos=Math.cos(yaw);
  const targetX=travel.x*speed/norm;
  const targetZ=travel.z*speed/norm;
  const smoothing=1-Math.exp(-dt*(airborne?4.8:15));
  velocityX+=(targetX-velocityX)*smoothing;
  velocityZ+=(targetZ-velocityZ)*smoothing;
  const prevX=position.x,prevZ=position.z;
  if(Math.hypot(velocityX,velocityZ)>.009){
   stepWalk(position,velocityX*dt,velocityZ*dt,feet,collision,headHeight());
  }
  const distance=Math.hypot(position.x-prevX,position.z-prevZ);
  if(distance>0)blockedDoor=null;
  const floor=floorAt(position.x,position.z);
  const platform=collision.platformAt(position.x,position.z);
  const support=platform?.top??(floor?.id==='balcony'?-.005:0);
  const previousCeiling=ceiling;
  ceiling=collision.ceilingAt(position.x,position.z,feet);
  const clearance=ceiling-.60;
  const motion=gait.tick(dt,distance,sprinting,Math.max(support,clearance),support);
  feet=motion.height;
  airborne=motion.airborne;
  if(motion.impact){
   audio.play(platform?.id==='bed'||(!platform&&isOnRug(position))?'carpet':floor?.finish==='tile'?'balcony':'wood',motion.impact);
  }
  const scale=reducedMotion.matches?.10:1;
  const lateral=motion.sway*scale;
  const cameraOffset=(motion.bob-motion.landing)*scale;
  const transitioning=changingHeight||distance>0||airborne||Math.abs(cameraOffset)>.00025||Math.abs(lateral)>.00025;
  const changed=transitioning||animated||previousCeiling!==ceiling||motion.impact==='land';
  if(changed){
   camera.position.set(position.x-cos*lateral,Math.min(cameraHeight()+cameraOffset,ceiling-.10)+position.elevation,position.z+sin*lateral);
   roll=motion.roll*scale;
   look();
  }
  animated=transitioning;
  return changed;
 }
 function changeLook(dx,dy){
  yaw+=dx*.0023;
  pitch=Math.max(-Math.PI/2+.001,Math.min(1.34,pitch-dy*.0023));
  look();paint();
 }
 function headHeight(){return Math.min(cameraHeight()+.10,ceiling)}
 function jump(){
  if(!running||paused||standingPose||crouched)return;
  audio.enable();
  if(gait.jump())airborne=true;
 }
 function place(){
  if(!running||paused)return;
  const x=standingPose?camera.position.x:position.x;
  const z=standingPose?camera.position.z:position.z;
  placePile(x,(standingPose?.item.top??feet)+position.elevation+.18,-z);
  nextHint=0;
 }
 function canReach(item){
  return Math.hypot(Math.max(0,Math.abs(position.x-item.x)-item.width/2),
   Math.max(0,Math.abs(position.z-item.z)-item.depth/2))<=1.05;
 }
 function focus(){
  const hit=aim();
  let opening=hit?.opening;
  if(streetDoors.includes(opening)&&!collision.isOpen(opening))opening=null;
  if(opening?.unlockFrom&&opening.unlockFrom!==(position.z>farWall?'outside':'inside'))opening=null;
  const sofaFrame=hit?.id==='sofa-frame';
  const item=collision.platformFor(sofaFrame?couch.id:hit?.id);
  const close=item&&canReach(item);
  return {sofaFrame:close&&sofaFrame,opening,pile:hit?.pile,item:close?item:null};
 }
 function restOn(item,heading=item.restYaw??-Math.PI/2,tilt=item.lying?.45:-.08){
  standingPose={yaw,pitch,item};
  setCrouched(false);
  velocityX=velocityZ=roll=0;
  yaw=heading;
  pitch=tilt;
  const restYaw=item.restYaw??-Math.PI/2,headOffset=item.lying?.66:0;
  camera.position.set(item.x+Math.sin(restYaw)*headOffset,cameraHeight(),item.z+Math.cos(restYaw)*headOffset);
 }
 function interact(){
  if(!running||paused)return;
  nextHint=0;
  if(removePile())return;
  if(standingPose){
   ({yaw,pitch}=standingPose);
   standingPose=null;
   camera.position.set(position.x,Math.min(cameraHeight(),ceiling-.10),position.z);
  }else{
   if(airborne)return;
   const target=focus();
   if(target.opening){
    if(target.opening.toggle)target.opening.toggle();
    else{
     const door=target.opening.door??target.opening;
     const unlock=target.opening.unlockFrom;
     if(!unlock&&streetDoors.includes(door)){
      collision.releaseCloser(door);
      return;
     }
     const wasOpen=collision.isOpen(door);
     const angle=collision.toggleDoor(door,position,unlock?door.angle:undefined);
     blockedDoor=angle===null?door:null;
     if(angle!==null){
      onDoorChange(door,angle);
      if(unlock)audio.playIntercom();
      if(!unlock||!wasOpen)audio.playDoor(angle!==0);
     }
    }
    return;
   }
   if(target.sofaFrame){
    if(collision.toggleSofa(position,feet,headHeight())){
     camera.position.x=position.x;
     camera.position.z=position.z;
     velocityX=velocityZ=0;
     savePose();
     onSofaChange(collision.sofaIsOpen());
    }
    return;
   }
   const item=target.item??collision.platformAt(position.x,position.z);
   if(!item?.action)return;
   restOn(item);
  }
  savePose();
  look();
  paint();
 }
 function clearKeys(){activeKeys.clear();heldTouch.clear();crouchInputs.clear();syncCrouch()}
 function requestLock(){
  if(!running||paused||isLocked()||!canvas.requestPointerLock)return;
  try{
   const result=canvas.requestPointerLock();
   if(result?.catch)result.catch(()=>{});
  }catch{}
 }
 document.addEventListener('keydown',e=>{
  if(!running||paused)return;
  const editing=e.target?.closest?.('input, textarea, select, [contenteditable=true]');
  if(e.code==='ControlLeft'||e.code==='ControlRight'){
   if(!e.repeat&&!editing&&!e.metaKey&&!e.altKey)holdCrouch(e.code,true);
   return;
  }
  if(e.metaKey||e.altKey||(e.ctrlKey&&!crouchInputs.size))return;
  if(e.code==='Escape'){
   if(e.repeat)return;
   clearKeys();
   if(isLocked())document.exitPointerLock();
   else onExit();
   return;
  }
  if(editing)return;
  if(e.code==='KeyE'||e.code==='KeyH'){
   e.preventDefault();
   if(!e.repeat)(e.code==='KeyE'?interact:place)();
   return;
  }
  if(e.code==='Space'&&!e.target?.closest?.('button')){
   e.preventDefault();
   if(!e.repeat)jump();
   return;
  }
  if(movementKeys.has(e.code)||e.code.startsWith('Shift')){
   e.preventDefault();
   if(!e.repeat)audio.enable();
   activeKeys.add(e.code);
  }
 });
 document.addEventListener('keyup',e=>{
  activeKeys.delete(e.code);
  if(e.code==='ControlLeft'||e.code==='ControlRight')holdCrouch(e.code,false);
 });
 window.addEventListener('blur',clearKeys);
 document.addEventListener('visibilitychange',()=>{
  last=null;
  if(document.hidden){
   clearKeys();
   if(running)savePose();
  }
 });
 window.addEventListener('pagehide',()=>{if(running)savePose()});
 document.addEventListener('pointerlockchange',()=>{
  const locked=isLocked();
  if(!locked){clearKeys();drag=null;}
  onLockChange(locked);
 });
 document.addEventListener('mousemove',e=>{if(running&&!paused&&isLocked())changeLook(e.movementX,e.movementY)});
 canvas.addEventListener('pointerdown',e=>{
  if(!running||paused||isLocked()||e.button!==0)return;
  dragged=false;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId||isLocked())return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  // A small cursor movement while releasing the button is still a click.
  if(!dragged&&Math.hypot(dx,dy)<7)return;
  dragged=true;
  changeLook(dx,dy);
  drag.x=e.clientX;drag.y=e.clientY;
 });
 canvas.addEventListener('lostpointercapture',()=>{drag=null});
 canvas.addEventListener('pointercancel',()=>{drag=null;dragged=true});
 canvas.addEventListener('click',e=>{
  if(e.pointerType!=='touch'&&e.pointerType!=='pen'&&!dragged)requestLock();
 });
 for(const button of document.querySelectorAll('[data-move]')){
  function release(){heldTouch.delete(button.dataset.move)}
  button.addEventListener('pointerdown',e=>{
   if(!running)return;
   e.preventDefault();
   button.setPointerCapture(e.pointerId);
   audio.enable();
   heldTouch.add(button.dataset.move);
  });
  button.addEventListener('pointerup',release);
  button.addEventListener('pointercancel',release);
  button.addEventListener('lostpointercapture',release);
  button.addEventListener('keydown',e=>{
   if(e.code==='Space'||e.code==='Enter'){e.preventDefault();heldTouch.add(button.dataset.move);}
  });
  button.addEventListener('keyup',release);
  button.addEventListener('blur',release);
 }
 return {
  reset,
  inTub(){return floorAt(position.x,position.z)?.id==='bath'&&position.z<3.16},
  crossTubRim(){
   const z=this.inTub()?3.46:2.865;
   const x=-3.44,support=collision.platformAt(x,z)?.top??0;
   if(!collision.canStand(x,z,support))return;
   restorePose({x,z,yaw,pitch},support);
   savePose();
  },
  visitBathroom(){
   restorePose({x:-3.06,z:3.64,yaw:1.38,pitch:-.52});
   savePose();
  },
  selectBed(id){
   collision.setBed(id);
   nextHint=0;
   if(running&&standingPose?.item.id==='bed'){savePose();resume()}
  },
  hasClearance(){return !running||collision.canStand(position.x,position.z,feet,headHeight())},
  clearsFixtures(fixtures){
   return !running||!fixtures.some(fixture=>fixture.bottom<headHeight()&&fixture.top>feet&&
    touchesWall(position.x,position.z,wallFootprint(fixture)));
  },
  refreshCollision(){
   if(running&&!collision.canStand(position.x,position.z,feet,headHeight(),position.elevation)){savePose();resume()}
  },
  jump,
  place,
  interact,
  holdCrouch,
  pause(value){paused=value;clearKeys();drag=null;last=null},
  capture:requestLock,
  setEyeLevel(next){
   eyeLevel=next;
   camera.position.y=Math.min(cameraHeight(),ceiling-.10)+position.elevation;
   if(running)paint();
  },
  setMuted:next=>audio.setMuted(next),
  start({enableAudio=true}={}){
   running=true;
   last=null;
   nextHint=nextSave=0;
   if(enableAudio)audio.enable();
   resume();
   frame=requestAnimationFrame(tick);
  },
  stop(){
   if(running)savePose();
   running=false;drag=null;cancelAnimationFrame(frame);clearKeys();
   if(isLocked())document.exitPointerLock();
  }
 };
}
