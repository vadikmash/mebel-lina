import {
 balcony,balconyCeiling,balconyDepth,bed,bookcase,couch,vacuum,deskCenters,doorLeaf,height,rackCenter,rooms,spawn,walkDoors,walls
} from './dimensions.js';

import {createGait} from './gait.js';
import {footsteps} from './footsteps.js';

const radius=.135;
export const defaultEyeLevel=1.72;
function inOutline(x,z,outline){
 let inside=false;
 for(let i=0,j=outline.length-1;i<outline.length;j=i++){
  const [ax,az]=outline[j],[bx,bz]=outline[i];
  if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside;
 }
 return inside;
}

const floorAt=(x,z)=>rooms.find(room=>inOutline(x,z,room.outline));
function wallCollider({a,b,thickness}){
 const dx=b[0]-a[0],dz=b[1]-a[1],span=Math.hypot(dx,dz);
 return {a,span,wide:thickness/2,ux:dx/span,uz:dz/span};
}
const lintels=walls.filter(wall=>wall.base>0).map(wall=>({...wallCollider(wall),head:wall.base}));
const furniture=[
 bed,bookcase,couch,vacuum,
 ...deskCenters.map(z=>({x:1.297,z,width:.55,depth:1.20})),
 {x:1.442,z:rackCenter,width:.28,depth:.708},
 ...deskCenters.map((z,i)=>({x:.715,z:z+(i===0?.184:-.184),width:.50,depth:.50}))
];
const obstacles=[
 ...furniture.map(({x,z,width,depth})=>({
  a:[x,z-depth/2],b:[x,z+depth/2],thickness:width
 })),
 ...walls.filter(wall=>wall.base===0),
 {a:[balcony.left,-balconyDepth],b:[balcony.right,-balconyDepth],thickness:.088},
 ...[balcony.left,balcony.right].map(x=>({a:[x,-balconyDepth],b:[x,-.16],thickness:.088}))
].map(wallCollider);

function doorCollider(door,angle){
 const [a,b]=doorLeaf({...door,angle});
 return wallCollider({a,b,thickness:door.leafThickness??.035});
}

function touchesWall(x,z,{a,span,wide,ux,uz}){
 const dx=x-a[0],dz=z-a[1];
 const along=dx*ux+dz*uz,across=dx*uz-dz*ux;
 const endGap=Math.max(0,-along,along-span);
 const sideGap=Math.max(0,Math.abs(across)-wide);
 return endGap**2+sideGap**2<radius**2;
}

export function createWalkCollision(){
 const leaves=new Map(walkDoors.map(door=>{
  const angle=door.closed?0:door.angle;
  return [door,{angle,wall:doorCollider(door,angle)}];
 }));

 return {
  canStand(x,z){
   if(!floorAt(x,z)||obstacles.some(wall=>touchesWall(x,z,wall)))return false;
   for(const {wall} of leaves.values())if(touchesWall(x,z,wall))return false;
   return true;
  },
  isOpen(door){return leaves.get(door).angle!==0},
  toggleDoor(door,{x,z}){
   const {angle}=leaves.get(door);
   const next=angle===0?door.angle:0;
   const nextWall=doorCollider(door,next);
   if(touchesWall(x,z,nextWall))return null;
   // Kitchen and bathroom doors change position immediately, so only their final leaf needs clearance.
   if(door.checkSweep!==false){
    const steps=Math.ceil(Math.abs(next-angle)/.035);
    for(let i=0;i<steps;i++){
     if(touchesWall(x,z,doorCollider(door,angle+(next-angle)*i/steps)))return null;
    }
   }
   leaves.set(door,{angle:next,wall:nextWall});
   return next;
  }
 };
}

const defaultCollision=createWalkCollision();
export const canStand=defaultCollision.canStand;
export function stepWalk(position,dx,dz,collision=defaultCollision){
 if(collision.canStand(position.x+dx,position.z))position.x+=dx;
 if(collision.canStand(position.x,position.z+dz))position.z+=dz;
}

export function walkingControls({
 canvas,camera,paint,footstepSamples,collision,onDoorChange,onCrouchChange,onExit,onLockChange
}){
 const activeKeys=new Set();
 const movementKeys=new Map([
  ['KeyW','forward'],['ArrowUp','forward'],['KeyS','back'],['ArrowDown','back'],
  ['KeyA','left'],['ArrowLeft','left'],['KeyD','right'],['ArrowRight','right']
 ]);
 const gait=createGait();
 const audio=footsteps(footstepSamples);
 const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const position={x:spawn.x,z:spawn.z};
 let yaw=0,pitch=0,running=false,drag=null,frame=0,last=null;
 let eyeLevel=defaultEyeLevel,posedHeight=eyeLevel;
 let crouched=false,seatedFrom=null,target=null,blockedDoor=null;
 const crouchInputs=new Set();
 let velocityX=0,velocityZ=0,airborne=false,roll=0,animated=false,dragged=false;
 const heldTouch=new Set();
 const isLocked=()=>document.pointerLockElement===canvas;
 const has=(dir)=>heldTouch.has(dir)||[...activeKeys].some(key=>movementKeys.get(key)===dir);
 function look(){
  camera.rotation.set(pitch,yaw,roll,'YXZ');
 }
 function setCrouched(next){
  if(crouched===next)return;
  crouched=next;
  onCrouchChange(next);
 }
 function syncCrouch(){
  setCrouched(running&&!seatedFrom&&!airborne&&crouchInputs.size>0);
 }
 function holdCrouch(input,held){
  if(held)crouchInputs.add(input);
  else crouchInputs.delete(input);
  syncCrouch();
 }
 function prompt(next){
  target=next;
  if(blockedDoor!==target)blockedDoor=null;
  if(seatedFrom)return 'Встать';
  if(!target||airborne)return '';
  if(target.kind==='seat')return 'Сесть';
  if(target.kind==='glazing')return target.prompt();
  if(target===blockedDoor)return 'Отойдите от двери';
  return collision.isOpen(target)?'Закрыть дверь':'Открыть дверь';
 }
 function interact(){
  if(!running||airborne)return;
  if(seatedFrom){
   Object.assign(position,seatedFrom);
   seatedFrom=null;
  }else if(target?.kind==='seat'){
   seatedFrom={...position};
   Object.assign(position,{x:target.x,z:target.z});
   yaw=target.yaw;
   pitch=-.05;
   setCrouched(false);
  }else if(target?.kind==='glazing'){
   target.toggle();
   return;
  }else if(target){
   const angle=collision.toggleDoor(target,position);
   blockedDoor=angle===null?target:null;
   if(angle!==null){
    onDoorChange(target,angle);
    audio.playDoor(angle!==0);
   }
   paint();
   return;
  }else return;
  velocityX=velocityZ=roll=0;
  gait.reset();
  camera.position.x=position.x;
  camera.position.z=position.z;
  look();
  paint();
 }
 function reset(){
  setCrouched(false);
  seatedFrom=target=blockedDoor=null;
  posedHeight=eyeLevel;
  position.x=spawn.x;position.z=spawn.z;
  camera.position.set(position.x,eyeLevel,position.z);
  yaw=spawn.yaw;
  pitch=spawn.pitch;
  velocityX=velocityZ=roll=0;
  airborne=animated=false;
  gait.reset();
  look();
  paint();
 }
 function tick(time){
  if(!running)return;
  const dt=last===null?0:Math.min((time-last)/1000,.05);
  last=time;
  const forward=seatedFrom?0:Number(has('forward'))-Number(has('back'));
  const sideways=seatedFrom?0:Number(has('left'))-Number(has('right'));
  const sprinting=!crouched&&(activeKeys.has('ShiftLeft')||activeKeys.has('ShiftRight'));
  const speed=crouched?.68:sprinting?2.16:1.39;
  const desiredHeight=seatedFrom?eyeLevel-.53:crouched?eyeLevel-.55:eyeLevel;
  const changingHeight=Math.abs(desiredHeight-posedHeight)>.001;
  posedHeight=changingHeight&&!reducedMotion.matches
   ?posedHeight+(desiredHeight-posedHeight)*(1-Math.exp(-dt*17))
   :desiredHeight;
  const norm=Math.max(1,Math.hypot(forward,sideways));
  const sin=Math.sin(yaw),cos=Math.cos(yaw);
  const targetX=(-sin*forward+cos*sideways)*speed/norm;
  const targetZ=(-cos*forward-sin*sideways)*speed/norm;
  const smoothing=1-Math.exp(-dt*(airborne?4.8:15));
  velocityX+=(targetX-velocityX)*smoothing;
  velocityZ+=(targetZ-velocityZ)*smoothing;
  const prevX=position.x,prevZ=position.z;
  if(Math.hypot(velocityX,velocityZ)>.009){
   stepWalk(position,velocityX*dt,velocityZ*dt,collision);
  }
  const distance=Math.hypot(position.x-prevX,position.z-prevZ);
  if(distance>0)blockedDoor=null;
  const floor=floorAt(position.x,position.z);
  let ceiling=floor?.id==='balcony'?balconyCeiling:height;
  for(const lintel of lintels)
   if(touchesWall(position.x,position.z,lintel))ceiling=Math.min(ceiling,lintel.head);
  const motion=gait.tick(dt,distance,sprinting,Math.max(0,ceiling-posedHeight-.10));
  airborne=motion.airborne;
  syncCrouch();
  if(motion.impact){
   const onRug=position.x>-.44&&position.x<1.16&&position.z>.61&&position.z<2.91;
   audio.play(onRug?'carpet':floor?.finish==='tile'?'balcony':'wood',motion.impact);
  }
  const scale=reducedMotion.matches?.10:1;
  const lateral=motion.sway*scale;
  const cameraOffset=(motion.bob-motion.landing)*scale;
  const transitioning=changingHeight||distance>0||airborne||Math.abs(cameraOffset)>.00025||Math.abs(lateral)>.00025;
  if(transitioning||animated){
   const ground=position.z<-.15?-.005:0;
   camera.position.set(position.x-cos*lateral,posedHeight+ground+motion.height+cameraOffset,position.z+sin*lateral);
   roll=motion.roll*scale;
   look();
   paint();
  }
  animated=transitioning;
  frame=requestAnimationFrame(tick);
 }
 function changeLook(dx,dy){
  yaw+=dx*.0023;
  pitch=Math.max(-1.34,Math.min(1.34,pitch-dy*.0023));
  look();paint();
 }
 function jump(){
  if(!running||crouched||seatedFrom)return;
  audio.enable();
  if(gait.jump())airborne=true;
 }
 function clearKeys(){
  activeKeys.clear();
  heldTouch.clear();
  crouchInputs.clear();
  syncCrouch();
 }
 function requestLock(){
  if(!running||isLocked()||!canvas.requestPointerLock)return;
  try{
   const result=canvas.requestPointerLock();
   if(result?.catch)result.catch(()=>{});
  }catch{}
 }
 document.addEventListener('keydown',e=>{
  if(!running)return;
  const editing=e.target?.closest?.('input, textarea, select, [contenteditable=true]');
  if(e.code==='ControlLeft'||e.code==='ControlRight'){
   if(!e.repeat&&!editing&&!e.metaKey&&!e.altKey)holdCrouch(e.code,true);
   return;
  }
  if(e.metaKey||e.altKey||(e.ctrlKey&&!crouchInputs.size))return;
  if(e.code==='Escape'){
   clearKeys();
   if(isLocked())document.exitPointerLock();
   else onExit();
   return;
  }
  if(editing)return;
  if(e.code==='KeyE'){
   e.preventDefault();
   if(!e.repeat)interact();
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
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearKeys()});
 document.addEventListener('pointerlockchange',()=>{
  const locked=isLocked();
  if(!locked){clearKeys();drag=null;}
  onLockChange(locked);
 });
 document.addEventListener('mousemove',e=>{if(running&&isLocked())changeLook(e.movementX,e.movementY)});
 canvas.addEventListener('pointerdown',e=>{
  if(!running||isLocked()||e.button!==0)return;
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
  jump,
  interact,
  holdCrouch,
  prompt,
  capture:requestLock,
  setEyeLevel(next){
   camera.position.y+=next-eyeLevel;
   posedHeight+=next-eyeLevel;
   eyeLevel=next;
   if(running)paint();
  },
  setMuted:next=>audio.setMuted(next),
  start(){running=true;last=null;audio.enable();reset();frame=requestAnimationFrame(tick)},
  stop(){
   running=false;drag=null;cancelAnimationFrame(frame);clearKeys();
   if(isLocked())document.exitPointerLock();
  }
 };
}
