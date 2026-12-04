import {balcony,balconyDepth,balconyDoor,height,length,width} from './dimensions.js';

import {createGait} from './gait.js';
import {footsteps} from './footsteps.js';

const radius=.135;
export const defaultEyeLevel=1.72;
const half=width/2;

function overlapsRectangle(x,z,rect){
 const [left,right,bottom,top]=rect;
 const dx=x-Math.max(left,Math.min(x,right));
 const dz=z-Math.max(bottom,Math.min(z,top));
 return dx*dx+dz*dz<radius*radius;
}

export function canStand(x,z,notch,obstacles){
 if(z>length-radius || z< -balconyDepth+radius)return false;
 if(z>=0&&(x< -half+radius||x>half-radius))return false;
 if(z<0&&(x<balcony.left+radius||x>balcony.right-radius))return false;
 if(z>-.15-radius&&z<radius&&(x<balconyDoor.left+radius||x>balconyDoor.right-radius))return false;
 if(overlapsRectangle(x,z,[-half,notch.right,notch.start,length]))return false;
 return !obstacles.some(rect=>overlapsRectangle(x,z,rect));
}

export function stepWalk(position,dx,dz,notch,obstacles){
 if(canStand(position.x+dx,position.z,notch,obstacles))position.x+=dx;
 if(canStand(position.x,position.z+dz,notch,obstacles))position.z+=dz;
}

export function walkingControls({canvas,camera,paint,notch,collision,footstepSamples,onExit,onLockChange}){
 const activeKeys=new Set();
 const movementKeys=new Map([
  ['KeyW','forward'],['ArrowUp','forward'],['KeyS','back'],['ArrowDown','back'],
  ['KeyA','left'],['ArrowLeft','left'],['KeyD','right'],['ArrowRight','right']
 ]);
 const gait=createGait();
 const audio=footsteps(footstepSamples);
 const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const position={x:-.98,z:4.13};
 let yaw=0,pitch=0,running=false,drag=null,frame=0,last=null;
 let eyeLevel=defaultEyeLevel;
 let velocityX=0,velocityZ=0,airborne=false,roll=0,animated=false,dragged=false;
 const heldTouch=new Set();
 const isLocked=()=>document.pointerLockElement===canvas;
 const has=(dir)=>heldTouch.has(dir)||[...activeKeys].some(key=>movementKeys.get(key)===dir);
 function look(){
  camera.rotation.set(pitch,yaw,roll,'YXZ');
 }
 function reset(){
  position.x=-.98;position.z=4.13;
  camera.position.set(position.x,eyeLevel,position.z);
  yaw=-.71;
  pitch=-.08;
  velocityX=velocityZ=roll=0;
  airborne=animated=false;
  gait.reset();
  look();
  paint();
 }
 function surface(){
  if(position.z<-.10)return 'balcony';
  if(position.x>-.44&&position.x<1.16&&position.z>.61&&position.z<2.91)return 'carpet';
  return 'wood';
 }
 function tick(time){
  if(!running)return;
  const dt=last===null?0:Math.min((time-last)/1000,.05);
  last=time;
  const forward=Number(has('forward'))-Number(has('back'));
  const sideways=Number(has('left'))-Number(has('right'));
  const sprinting=activeKeys.has('ShiftLeft')||activeKeys.has('ShiftRight');
  const speed=sprinting?2.16:1.39;
  const norm=Math.max(1,Math.hypot(forward,sideways));
  const sin=Math.sin(yaw),cos=Math.cos(yaw);
  const targetX=(-sin*forward+cos*sideways)*speed/norm;
  const targetZ=(-cos*forward-sin*sideways)*speed/norm;
  const smoothing=1-Math.exp(-dt*(airborne?4.8:15));
  velocityX+=(targetX-velocityX)*smoothing;
  velocityZ+=(targetZ-velocityZ)*smoothing;
  const prevX=position.x,prevZ=position.z;
  if(Math.hypot(velocityX,velocityZ)>.009){
   stepWalk(position,velocityX*dt,velocityZ*dt,notch,collision);
  }
  const distance=Math.hypot(position.x-prevX,position.z-prevZ);
  let ceiling=height;
  if(position.z>-.15&&position.z<.065)ceiling=2.14;
  if(Math.hypot(position.x-.86,position.z-1.76)<.31)ceiling=2.02;
  const motion=gait.tick(dt,distance,sprinting,Math.max(0,ceiling-eyeLevel-.10));
  airborne=motion.airborne;
  if(motion.impact)audio.play(surface(),motion.impact);
  const scale=reducedMotion.matches?.10:1;
  const lateral=motion.sway*scale;
  const cameraOffset=(motion.bob-motion.landing)*scale;
  const transitioning=distance>0||airborne||Math.abs(cameraOffset)>.00025||Math.abs(lateral)>.00025;
  if(transitioning||animated){
   const ground=position.z<-.15?-.005:0;
   camera.position.set(position.x-cos*lateral,eyeLevel+ground+motion.height+cameraOffset,position.z+sin*lateral);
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
  if(!running)return;
  audio.enable();
  if(gait.jump())airborne=true;
 }
 function clearKeys(){activeKeys.clear();heldTouch.clear()}
 function requestLock(){
  if(!running||isLocked()||!canvas.requestPointerLock)return;
  try{
   const result=canvas.requestPointerLock();
   if(result?.catch)result.catch(()=>{});
  }catch{}
 }
 document.addEventListener('keydown',e=>{
  if(!running||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.code==='Escape'){
   clearKeys();
   if(isLocked())document.exitPointerLock();
   else onExit();
   return;
  }
  if(e.target?.closest?.('input, textarea, select, [contenteditable=true]'))return;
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
 document.addEventListener('keyup',e=>activeKeys.delete(e.code));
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
  capture:requestLock,
  setEyeLevel(next){
   camera.position.y+=next-eyeLevel;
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
