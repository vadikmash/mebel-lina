import test from 'node:test';
import assert from 'node:assert/strict';
import {Object3D} from 'three';
import {beds,spawn} from './dimensions.js';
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
 function createWalk(){
  const camera=new Object3D(),canvas=new EventTarget();
  doc.pointerLockElement=canvas;
  doc.exitPointerLock=()=>{doc.pointerLockElement=null};
  const walk=walkingControls({canvas,camera,collision:createWalkCollision(),audio:{enable(){},play(){}},
   aim(){},paint(){},onHint(){}});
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
 walk.stop();
 assert(camera.position.x>spawn.x+.20);
 assert(camera.rotation.y>spawn.yaw);
 const key=[...storage.keys()][0];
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

 storage.set(key,JSON.stringify({...spawn,x:1000}));
 const blocked=createWalk();
 blocked.walk.start();
 assert.deepEqual(pose(blocked.camera),entrance);
});
