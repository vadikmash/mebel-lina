import {localize} from './language.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Object3D} from 'three';
import {createWalkCollision,walkingControls} from './walk.js';
import {beds,couch,kitchenChairs,hallChair,hallBench,chairSeat,deskCenters,spawn} from './dimensions.js';

test('E rests on nearby targeted furniture from the floor and restores the standing pose',t=>{
 const originalSpawn={...spawn};
 const browser=new EventTarget();
 browser.matchMedia=()=>({matches:false});
 const doc=new EventTarget();
 doc.querySelectorAll=()=>[];
 let frame;
 const globals={window:browser,document:doc,requestAnimationFrame:callback=>{frame=callback;return 1},cancelAnimationFrame:()=>{}};
 for(const [name,value] of Object.entries(globals)){
  const previous=Object.getOwnPropertyDescriptor(globalThis,name);
  Object.defineProperty(globalThis,name,{value,configurable:true});
  t.after(()=>previous?Object.defineProperty(globalThis,name,previous):delete globalThis[name]);
 }
 t.after(()=>Object.assign(spawn,originalSpawn));
 for(const [id,x,z,height,bedId='original'] of [
  ['bed',.25,beds.original.z,beds.original.top+.17],
  ['bed',.48,beds.kassiopeya.z,beds.kassiopeya.top+.17,'kassiopeya'],
  ['sofa',.45,couch.z+couch.depth/2+.2,couch.top+.76],
  [hallChair.id,hallChair.x,5.14,hallChair.top+.76],
  [hallBench.id,hallBench.x,5.14,hallBench.top+.76],
  ...kitchenChairs.map(seat=>[seat.id,seat.x-.42,seat.z,seat.top+.76]),
  ['chair-0',.18,deskCenters[0]+.184,chairSeat+.76],
  ['chair-1',.18,deskCenters[1]-.184,chairSeat+.76]
 ]){
  Object.assign(spawn,{x,z});
  const camera=new Object3D();
  const collision=createWalkCollision();
  collision.setBed(bedId);
  let target=id,hint;
  const walk=walkingControls({camera,collision,canvas:new EventTarget(),audio:{enable(){}},paint(){},
   onHint:text=>{hint=text},aim:()=>({id:target}),removePile:()=>false,onSofaChange(){}});
  walk.start();
  const before=camera.position.clone();
  walk.interact();
  assert.equal(camera.position.y,height,id);
  walk.interact();
  assert.deepEqual(camera.position,before,id);
  if(id==='sofa'){
   target='sofa-frame';
   walk.interact();
   target='sofa';
   frame(0);
   assert.equal(hint,localize('E — lie on the sofa','E — лечь на диван'));
   const standing=camera.position.clone();
   walk.interact();
   frame(120);
   assert.equal(hint,localize('E — stand up','E — встать'));
   assert.equal(camera.position.y,couch.top+.17);
   assert(camera.position.x>couch.x && camera.rotation.x>0);
   walk.interact();
   assert.deepEqual(camera.position,standing);
   target='sofa-frame';
   walk.interact();
   target='sofa';
   frame(240);
   assert.equal(hint,localize('E — sit on the sofa','E — сесть на диван'));
  }
  walk.stop();
 }
});
