import assert from 'node:assert/strict';
import test from 'node:test';
import {BoxGeometry,Group,Mesh,PerspectiveCamera,Vector3} from 'three';
import {roomActions} from './room-actions.js';
import {doors,doorLeaf} from './dimensions.js';
import {createDoorDisplay,doorwayTarget} from './interaction.js';
import {createWalkCollision,stepWalk} from './walk.js';

const interiorDoors=doors.filter(door=>door.targetOpening&&!door.exterior);
assert.equal(interiorDoors.length,2);

function doorwayPoints({a:[ax,az],b:[bx,bz]}){
 const span=Math.hypot(ax-bx,az-bz);
 const cx=(ax+bx)/2,cz=(az+bz)/2;
 const nx=(az-bz)/span,nz=(bx-ax)/span;
 return {cx,cz,nx,nz,at(distance){return {x:cx+nx*distance,z:cz+nz*distance}}};
}

for(const door of interiorDoors){
 test(`${door.name} can be aimed at through the opening from either side`,()=>{
  const {cx,cz,at}=doorwayPoints(door);
  const target=doorwayTarget(door);
  const world=new Group();
  world.scale.z=-1;
  const proxies=new Group();
  world.add(proxies);
  proxies.add(target);
  const blocker=new Mesh(new BoxGeometry(.1,.2,.1));
  world.add(blocker);
  const camera=new PerspectiveCamera();
  const actions=roomActions(world,null,camera,()=>{},undefined,new Map([[target,door]]),proxies);
  const aim=new Vector3(cx,1.72,-cz);

  for(const distance of [-.55,1.05]){
   const {x,z}=at(distance);
   const origin=new Vector3(x,1.72,-z);
   camera.position.copy(origin);camera.lookAt(aim);camera.updateMatrixWorld(true);
   const between=at(distance/2);
   blocker.position.set(between.x,1.72,between.z);
   world.updateMatrixWorld(true);
   assert.equal(actions.aim()?.opening,undefined);
   blocker.position.y=-2;world.updateMatrixWorld(true);actions.invalidateAim();
   assert.equal(actions.aim().opening,door);
  }
 });

 test(`${door.name} blocks the passage when closed and clears it when open`,()=>{
  const {at,cx,cz,nx,nz}=doorwayPoints(door);
  const collision=createWalkCollision();
  const side=({x,z})=>(x-cx)*nx+(z-cz)*nz;

  function crossFrom(direction){
   const walker=at(direction*.55);
   for(let i=0;i<55;i++)stepWalk(walker,-direction*nx*.025,-direction*nz*.025,0,collision);
   return side(walker)*direction;
  }

  assert(collision.isOpen(door));
  assert.equal(collision.toggleDoor(door,at(0)),null);
  const fromHall=at(-.55);
  for(let i=0;i<44;i++)stepWalk(fromHall,nx*.025,nz*.025,0,collision);
  assert(side(fromHall)>.4);
  if(door.glazed)assert.equal(collision.toggleDoor(door,fromHall),null);
  const clear=at(-.55);
  assert.equal(collision.toggleDoor(door,clear),0);
  assert(crossFrom(-1)>0);
  assert(crossFrom(1)>0);
  assert.equal(collision.toggleDoor(door,clear),door.angle);
  assert(crossFrom(-1)<-.3);
  assert(crossFrom(1)<-.3);
 });
}


for(const door of doors.filter(door=>door.targetOpening)){
 test(`${door.name} returns to its jamb on every close, in the scene and on the plan`,()=>{
  const [hinge,jamb]=doorLeaf({...door,angle:0});
  const dx=jamb[0]-hinge[0],dz=jamb[1]-hinge[1];
  const bearing=Math.atan2(dz,dx),span=Math.hypot(dx,dz);
  const leaf=new Group(),outline=new Group();
  for(const group of [leaf,outline])group.position.set(hinge[0],0,hinge[1]);
  const rotate=angle=>{leaf.rotation.y=outline.rotation.y=-bearing-angle};
  rotate(door.angle);
  const display=createDoorDisplay({leaf,outline,rotate});
  for(const angle of [0,door.angle,0,door.angle,0]){
   display.update(angle);
   const [,end]=doorLeaf({...door,angle});
   for(const group of [display.displayLeaf,display.displayOutline]){
    const tip=group.localToWorld(new Vector3(span,0,0));
    assert(tip.distanceTo(new Vector3(end[0],0,end[1]))<1e-8);
   }
  }
 });
}
