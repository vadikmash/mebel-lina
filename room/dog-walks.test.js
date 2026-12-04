import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {courtyardResidents} from './courtyard.js';

test('dogs stop to sniff the ground, take turns greeting, then resume their own walks',()=>{
 const scene=new T.Group();
 const update=courtyardResidents(scene,()=>new T.MeshBasicMaterial());
 const [,near,far]=scene.children;
 function nose(dog){
  const head=dog.children[0].children.find(part=>part.isGroup);
  return head.localToWorld(new T.Vector3(.46,.15,0));
 }
 const rump=dog=>dog.localToWorld(new T.Vector3(-.4,.46,0));
 for(const loop of [0,60]){
  update(loop+8.6);
  const a=near.position.clone(),b=far.position.clone();
  update(loop+9);
  for(const [dog,stoppedAt] of [[near,a],[far,b]]){
   assert.ok(dog.position.distanceTo(stoppedAt)<1e-6);
   assert.ok(nose(dog).y-dog.position.y<.10);
  }
  assert.ok(b.z>22&&a.z<5);
  for(const [time,sniffer,other] of [[26,far,near],[32,near,far]]){
   update(loop+time);
   assert.ok(nose(sniffer).distanceTo(rump(other))<.20);
   assert.ok(near.position.distanceTo(far.position)>.85);
  }
  update(loop+50);
  assert.ok(far.position.z>22&&near.position.z<5);
 }
 let previous;
 for(let tick=0;tick<=60*60;tick++){
  update(tick/60);
  const positions=[near.position.clone(),far.position.clone()];
  if(previous)positions.forEach((p,i)=>assert.ok(p.distanceTo(previous[i])<.20));
  previous=positions;
 }
});
