import {localize} from './language.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {roomActions} from './room-actions.js';

test('H uses the surface below even when aiming at a wall',()=>{
 const world=new T.Group();
 const floor=new T.Mesh(new T.PlaneGeometry(3,3),new T.MeshBasicMaterial());
 floor.rotation.x=-Math.PI/2;
 const wall=new T.Mesh(new T.BoxGeometry(2,3,.1),new T.MeshBasicMaterial());
 wall.position.y=1.5;
 world.scale.z=-1;
 wall.position.z=1;
 world.add(floor,wall);
 const camera=new T.PerspectiveCamera();
 camera.position.y=1.72;
 camera.updateMatrixWorld(true);
 world.updateMatrixWorld(true);
 const {placePile,removePile}=roomActions(world,null,camera,()=>world.updateMatrixWorld(true));

 assert.equal(placePile(0,.18,0),localize('Pile dropped at your feet','Куча под ногами'));
 assert.equal(floor.children.length,1);
 assert.equal(wall.children.length,0);
 assert.equal(removePile(),false);
 camera.lookAt(0,0,0);
 camera.updateMatrixWorld(true);
 assert.equal(removePile(),true);
 assert.equal(floor.children.length,0);
});

test('piles return to their saved surfaces after a reload and can still be removed',()=>{
 function createRoom(){
  const world=new T.Group();
  world.scale.z=-1;
  const floor=new T.Mesh(new T.PlaneGeometry(3,3),new T.MeshBasicMaterial());
  floor.rotation.x=-Math.PI/2;
  world.add(floor);
  const camera=new T.PerspectiveCamera();
  camera.position.y=1.72;
  camera.lookAt(.2,0,.4);
  camera.updateMatrixWorld(true);
  world.updateMatrixWorld(true);
  let sounds=0;
  const actions=roomActions(world,null,camera,()=>world.updateMatrixWorld(true),()=>{sounds++});
  return {actions,floor,sounds:()=>sounds};
 }
 const first=createRoom();
 first.actions.placePile(.2,.18,.4);
 assert.equal(first.sounds(),1);
 const positions=JSON.parse(JSON.stringify(first.actions.pilePositions()));
 const reloaded=createRoom();
 reloaded.actions.restorePiles(positions);
 assert.deepEqual(reloaded.actions.pilePositions(),positions);
 assert.equal(reloaded.sounds(),0);
 assert.equal(reloaded.floor.children.length,1);
 assert.equal(reloaded.actions.removePile(),true);
 assert.deepEqual(reloaded.actions.pilePositions(),[]);
});
