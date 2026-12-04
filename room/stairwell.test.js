import test from 'node:test';
import assert from 'node:assert/strict';
import {doors,spawn} from './dimensions.js';
import {createWalkCollision,stepWalk} from './walk.js';
import {entryDoor,ground,storey,axis,farWall,levels,sections,sideWalk} from './stair-layout.js';

test('walk from apartment 24 to the street and return through both doors',()=>{
 const collision=createWalkCollision(),p={...spawn};
 function walkTo(x,z){
  const count=Math.ceil(Math.hypot(x-p.x,z-p.z)/.025);
  const dx=(x-p.x)/count,dz=(z-p.z)/count;
  for(let i=0;i<count;i++)stepWalk(p,dx,dz,0,collision);
  assert(Math.hypot(x-p.x,z-p.z)<.001,'Blocked on the way to '+[x,z]);
 }
 collision.toggleDoor(doors[0],p);
 const left=axis-.7,right=axis+.7,landing=6.67,turn=10.25;
 walkTo(p.x,landing);
 assert.equal(p.elevation,0);
 walkTo(left,landing);walkTo(left,turn);
 assert.equal(p.elevation,-storey/2);
 assert(!collision.canStand(axis,8.48,0,1.8,-storey/4),'The central railing blocks crossing between flights');
 assert(!collision.canStand(axis,farWall,0,1.8,p.elevation),'The intermediate window is solid');
 walkTo(right,turn);walkTo(right,landing);
 assert.equal(p.elevation,-storey);
 walkTo(left,landing);walkTo(left,turn);walkTo(axis,turn);
 assert.equal(p.elevation,ground);
 assert(!collision.canStand(axis,farWall,0,1.8,ground));
 collision.toggleDoor(entryDoor,p);
 walkTo(axis,farWall+1.6);
 assert.equal(collision.toggleDoor(entryDoor,p),0);
 assert(!collision.canStand(axis,farWall,0,1.8,ground));
 assert.equal(collision.toggleDoor(entryDoor,p),entryDoor.angle);
 walkTo(axis,turn);walkTo(left,turn);walkTo(left,landing);
 walkTo(right,landing);walkTo(right,turn);walkTo(left,turn);walkTo(left,landing);
 assert.equal(p.elevation,0);
 for(const level of levels.slice(2)){
  walkTo(right,landing);walkTo(right,turn);walkTo(left,turn);walkTo(left,landing);
  assert.equal(p.elevation,level);
 }
 for(let i=0;i<2;i++){
  walkTo(left,turn);walkTo(right,turn);walkTo(right,landing);walkTo(left,landing);
 }
 walkTo(spawn.x,landing);walkTo(spawn.x,spawn.z);
});

test('all three intercom doors lead to separate stairwells from the shared courtyard',()=>{
 const collision=createWalkCollision();
 for(const {door,offset} of sections){
  const x=axis+offset;
  const p={x,z:farWall+1.75,elevation:ground};
  assert(!collision.canStand(x,farWall,0,1.8,ground));
  assert.equal(collision.toggleDoor(door,p),door.angle);
  for(let i=0;i<100;i++)stepWalk(p,0,-.025,0,collision);
  assert(p.z<farWall-.7);
  assert.equal(p.elevation,ground);
  for(let i=0;i<120;i++)stepWalk(p,0,.025,0,collision);
  assert(p.z>farWall+2);
  assert.equal(collision.toggleDoor(door,p),0);
 }
 for(let x=-sideWalk;x<=sideWalk;x+=.12)
  assert(collision.canStand(x,13.2,0,1.8,ground));
});
