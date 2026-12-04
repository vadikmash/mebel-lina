import test from 'node:test';
import assert from 'node:assert/strict';
import {Object3D} from 'three';
import {createWalkCollision,walkingControls} from './walk.js';
import {beds,couch,chairSeat,deskCenters,spawn} from './dimensions.js';

test('E rests on nearby targeted furniture from the floor and restores the standing pose',t=>{
 const originalSpawn={...spawn};
 const browser=new EventTarget();
 browser.matchMedia=()=>({matches:false});
 const doc=new EventTarget();
 doc.querySelectorAll=()=>[];
 const globals={window:browser,document:doc,requestAnimationFrame:()=>1,cancelAnimationFrame:()=>{}};
 for(const [name,value] of Object.entries(globals)){
  const previous=Object.getOwnPropertyDescriptor(globalThis,name);
  Object.defineProperty(globalThis,name,{value,configurable:true});
  t.after(()=>previous?Object.defineProperty(globalThis,name,previous):delete globalThis[name]);
 }
 t.after(()=>Object.assign(spawn,originalSpawn));
 for(const [id,x,z,height,bedId='original'] of [
  ['bed',.25,beds.original.z,beds.original.top+.17],
  ['bed',.48,beds.kassiopeya.z,beds.kassiopeya.top+.17,'kassiopeya'],
  ['sofa',.45,couch.z,couch.top+.76],
  ['chair-0',.18,deskCenters[0]+.184,chairSeat+.76],
  ['chair-1',.18,deskCenters[1]-.184,chairSeat+.76]
 ]){
  Object.assign(spawn,{x,z});
  const camera=new Object3D();
  const collision=createWalkCollision();
  collision.setBed(bedId);
  const walk=walkingControls({camera,collision,canvas:new EventTarget(),audio:{enable(){}},paint(){},
   onHint(){},aim:()=>({id}),removePile:()=>false});
  walk.start();
  const before=camera.position.clone();
  walk.interact();
  assert.equal(camera.position.y,height,id);
  walk.interact();
  assert.deepEqual(camera.position,before,id);
  walk.stop();
 }
});
