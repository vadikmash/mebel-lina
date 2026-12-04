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

 assert.equal(placePile(0,.18,0),'Куча под ногами');
 assert.equal(floor.children.length,1);
 assert.equal(wall.children.length,0);
 assert.equal(removePile(),false);
 camera.lookAt(0,0,0);
 camera.updateMatrixWorld(true);
 assert.equal(removePile(),true);
 assert.equal(floor.children.length,0);
});
