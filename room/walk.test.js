import test from 'node:test';
import assert from 'node:assert/strict';
import {Object3D} from 'three';
import {balconyDoorLeaf,beds,couch,doorLeaf,openCouch,spawn} from './dimensions.js';
import {createWalkCollision,defaultEyeLevel,walkingControls} from './walk.js';

test('walking resumes after changing views and reloading, with an explicit reset to the entrance',t=>{
 const browser=new EventTarget(),doc=new EventTarget();
 const storage=new Map();
 browser.matchMedia=()=>({matches:true});
 browser.localStorage={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)};
 doc.querySelectorAll=()=>[];
 let frame;
 const globals={window:browser,document:doc,requestAnimationFrame:callback=>{frame=callback;return 1},cancelAnimationFrame(){}};
 for(const [name,value] of Object.entries(globals)){
  const previous=Object.getOwnPropertyDescriptor(globalThis,name);
  Object.defineProperty(globalThis,name,{value,configurable:true});
  t.after(()=>previous?Object.defineProperty(globalThis,name,previous):delete globalThis[name]);
 }
 function createWalk(collision=createWalkCollision(),aim=()=>null){
  const camera=new Object3D(),canvas=new EventTarget();
  doc.pointerLockElement=canvas;
  doc.exitPointerLock=()=>{doc.pointerLockElement=null};
  const walk=walkingControls({canvas,camera,collision,audio:{enable(){},play(){}},
   aim,paint(){},onHint(){},removePile:()=>false});
  return {walk,camera,canvas};
 }
 const {walk,camera,canvas}=createWalk();
 const pose=camera=>[camera.position.x,camera.position.y,camera.position.z,camera.rotation.x,camera.rotation.y];
 const entrance=[spawn.x,defaultEyeLevel,spawn.z,spawn.pitch,spawn.yaw];
 walk.start();
 assert.deepEqual(pose(camera),entrance);
 doc.dispatchEvent(Object.assign(new Event('keydown'),{code:'KeyW'}));
 for(let i=0;i<=24;i++)frame(i*1000/120);
 doc.dispatchEvent(Object.assign(new Event('keyup'),{code:'KeyW'}));
 doc.dispatchEvent(Object.assign(new Event('mousemove'),{movementX:70,movementY:25}));
 const key=[...storage.keys()][0];
 for(let i=25;i<=72;i++)frame(i*1000/120);
 const checkpoint=JSON.parse(storage.get(key));
 assert(checkpoint.x>spawn.x+.20,'Walking progress is saved before leaving the view');
 assert.equal(checkpoint.yaw,spawn.yaw+70*.0023);
 walk.stop();
 assert(camera.position.x>spawn.x+.20);
 assert(camera.rotation.y>spawn.yaw);
 const saved=JSON.parse(storage.get(key));
 walk.start();
 const resumed=pose(camera);
 assert.deepEqual(resumed,[saved.x,defaultEyeLevel,saved.z,saved.pitch,saved.yaw]);

 doc.pointerLockElement=canvas;
 doc.dispatchEvent(Object.assign(new Event('mousemove'),{movementX:-35,movementY:-30}));
 doc.dispatchEvent(Object.assign(new Event('keydown'),{code:'KeyW'}));
 for(let i=0;i<=24;i++)frame(i*1000/120);
 browser.dispatchEvent(new Event('pagehide'));
 const latest=JSON.parse(storage.get(key));
 assert(latest.x>saved.x+.20);
 assert.equal(latest.yaw,saved.yaw-35*.0023);
 const reloaded=createWalk();
 reloaded.walk.start();
 assert.deepEqual(pose(reloaded.camera),[latest.x,defaultEyeLevel,latest.z,latest.pitch,latest.yaw]);
 reloaded.walk.reset();
 assert.deepEqual(pose(reloaded.camera),entrance);
 assert.deepEqual(JSON.parse(storage.get(key)),spawn);

 const {x,z}=beds.original;
 storage.set(key,JSON.stringify({...spawn,x,z}));
 const onBed=createWalk();
 onBed.walk.start();
 const bedPose=pose(onBed.camera);
 assert.deepEqual([bedPose[0],bedPose[2]],[x,z]);
 assert(bedPose[1]>defaultEyeLevel);
 frame(0);
 assert.deepEqual(pose(onBed.camera),bedPose);

 const [a,b]=doorLeaf(balconyDoorLeaf);
 const doorway={x:(a[0]+b[0])/2-.10,z:(a[1]+b[1])/2,yaw:.45,pitch:-.12};
 const collision=createWalkCollision();
 assert(!collision.canStand(doorway.x,doorway.z));
 assert.equal(collision.toggleDoor(balconyDoorLeaf,spawn),0);
 assert(collision.canStand(doorway.x,doorway.z));
 storage.set(key,JSON.stringify(doorway));
 const nearDoor=createWalk();
 nearDoor.walk.start();
 const restored=nearDoor.camera.position;
 assert(Math.hypot(restored.x-doorway.x,restored.z-doorway.z)<.5,'Restores nearby if a door blocks the saved spot');
 assert(createWalkCollision().canStand(restored.x,restored.z));
 assert.deepEqual(pose(nearDoor.camera).slice(3),[doorway.pitch,doorway.yaw]);

 storage.set(key,JSON.stringify(doorway));
 const closedDoor=createWalk(createWalkCollision({doors:{balcony:false}}));
 closedDoor.walk.start();
 assert.deepEqual([closedDoor.camera.position.x,closedDoor.camera.position.z],[doorway.x,doorway.z]);

 const sofaPose={...spawn,x:.45,z:couch.z+couch.depth/2+.2};
 storage.set(key,JSON.stringify(sofaPose));
 const sofaCollision=createWalkCollision({sofaOpen:true});
 assert.equal(sofaCollision.platformFor(couch.id),openCouch);
 const onSofa=createWalk(sofaCollision,()=>({id:couch.id}));
 onSofa.walk.start();
 onSofa.walk.interact();
 doc.dispatchEvent(Object.assign(new Event('mousemove'),{movementX:16,movementY:-9}));
 onSofa.walk.stop();
 const reloadedSofa=createWalk(createWalkCollision({sofaOpen:true}));
 reloadedSofa.walk.start();
 assert.deepEqual(pose(reloadedSofa.camera),pose(onSofa.camera));
 assert.equal(reloadedSofa.camera.position.y,couch.top+.17);
 reloadedSofa.walk.interact();
 assert.deepEqual(pose(reloadedSofa.camera),[sofaPose.x,defaultEyeLevel,sofaPose.z,sofaPose.pitch,sofaPose.yaw]);

 storage.set(key,JSON.stringify({...spawn,x:1000}));
 const blocked=createWalk();
 blocked.walk.start();
 assert.deepEqual(pose(blocked.camera),entrance);

 // Exercise the real key handlers with an unobstructed stretch of pavement.
 storage.set(key,JSON.stringify({x:8,z:35,elevation:-4.05,yaw:Math.PI/2,pitch:0}));
 const runner=createWalk();
 runner.walk.start();
 const press=(type,code)=>doc.dispatchEvent(Object.assign(new Event(type),{code}));
 let tick=0;
 function travel(){
  for(let i=0;i<25;i++)frame(++tick*1000/60);
  const x=runner.camera.position.x;
  for(let i=0;i<60;i++)frame(++tick*1000/60);
  return x-runner.camera.position.x;
 }
 press('keydown','KeyW');
 const walking=travel();
 press('keydown','ShiftRight');
 const running=travel();
 press('keyup','ShiftRight');
 const released=travel();
 assert(Math.abs(walking-2.55)<.04);
 assert(Math.abs(running-4.60)<.04);
 assert(Math.abs(released-walking)<.04);
 press('keyup','KeyW');
 runner.walk.stop();
});
