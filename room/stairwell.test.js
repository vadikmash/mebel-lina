import test from 'node:test';
import assert from 'node:assert/strict';
import {doors,spawn} from './dimensions.js';
import {createWalkCollision,stepWalk} from './walk.js';
import {entryDoor,ground,storey,axis,farWall,levels,sections,leftWalk,rightWalk,rearWalk,laneZ,laneWidth,leftExit,rightExit,turnRadius,bayWidth,bayDepth,parkingPockets,yardCars} from './stair-layout.js';

test('walk from the playable apartment to the street and return through both doors',()=>{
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
 assert.equal(levels.length,5);
 for(const level of levels.slice(2)){
  walkTo(right,landing);walkTo(right,turn);walkTo(left,turn);walkTo(left,landing);
  assert.equal(p.elevation,level);
 }
 for(let i=2;i<levels.length;i++){
  walkTo(left,turn);walkTo(right,turn);walkTo(right,landing);walkTo(left,landing);
 }
 walkTo(spawn.x,landing);walkTo(spawn.x,spawn.z);
});

test('all four intercom doors lead to separate stairwells from the shared courtyard',()=>{
 const collision=createWalkCollision();
 const fromCourtyard=[...sections].sort((a,b)=>b.offset-a.offset);
 assert.deepEqual(fromCourtyard.map(section=>section.number),[1,2,3,4]);
 assert.equal(fromCourtyard[1].door,entryDoor);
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
 for(let x=leftWalk;x<=rightWalk;x+=.12)
  assert(collision.canStand(x,rearWalk,0,1.8,ground));
});

test('the closer holds the doorway clear and gradually latches after passage',()=>{
 const collision=createWalkCollision();
 const p={x:axis,z:farWall-.75,elevation:ground},angles=[];
 const tick=()=>collision.advanceClosers(1/60,p,(door,angle)=>{
  assert.equal(door,entryDoor);
  angles.push(angle);
 });
 collision.toggleDoor(entryDoor,p);
 for(let i=0;i<120;i++)tick();
 assert.equal(angles.length,0);
 p.z=farWall;
 for(let i=0;i<180;i++)tick();
 assert.equal(angles.length,0);
 p.z=farWall+1.6;
 for(let i=0;i<50;i++)tick();
 assert(angles.length>1&&angles.at(-1)>0);
 // A second unlock restores the open angle and starts a fresh delay.
 collision.toggleDoor(entryDoor,p,entryDoor.angle);
 angles.length=0;
 for(let i=0;i<360;i++)tick();
 assert(angles.length>60);
 assert(angles.every((angle,i)=>i===0||angle<angles[i-1]));
 assert(angles[1]-angles[0]<angles.at(-1)-angles.at(-2));
 assert.equal(angles.at(-1),0);
 assert(!collision.canStand(axis,farWall,0,1.8,ground));
});

test('the moving leaf stops at the player and resumes when the swing is clear',()=>{
 const collision=createWalkCollision({doors:{street:true}});
 const p={x:axis+.05,z:farWall+.48,elevation:ground};
 let angle;
 const tick=()=>collision.advanceClosers(1/60,p,(_,next)=>{angle=next});
 for(let i=0;i<420;i++)tick();
 assert(angle>0&&angle<entryDoor.angle);
 const stopped=angle;
 for(let i=0;i<60;i++)tick();
 assert.equal(angle,stopped);
 assert(collision.canStand(p.x,p.z,0,1.8,p.elevation));
 p.z+=2;
 for(let i=0;i<240;i++)tick();
 assert.equal(angle,0);
});

test('walk across the lawn, the parking island and both bends leading to the outer road',()=>{
 const collision=createWalkCollision();
 const clear=(x,z)=>collision.canStand(x,z,0,1.8,ground);
 const [first,second]=parkingPockets;
 assert.deepEqual(parkingPockets.map(pocket=>pocket.spaces),[4,3]);
 assert(yardCars.every(car=>car.z-.98>laneZ));
 for(const car of yardCars.filter(car=>car.parallel)){
  assert(!clear(car.x,car.z));
  assert(clear(car.x,laneZ-1));
 }
 const island=(first.left+first.spaces*bayWidth+second.left)/2;
 for(let z=farWall+1;z<33;z+=.2)assert(clear(island,z));
 const parked=laneZ+laneWidth/2+bayDepth/2;
 for(const {left,spaces} of parkingPockets){
  for(let i=0;i<spaces;i++)assert(!clear(left+(i+.5)*bayWidth,parked));
 }
 for(const [exit,side] of [[leftExit,-1],[rightExit,1]]){
  for(let a=0;a<=Math.PI/2;a+=.03){
   assert(clear(exit+side*turnRadius*(Math.cos(a)-1),laneZ-turnRadius+turnRadius*Math.sin(a)));
  }
  for(let z=laneZ-turnRadius;z>=-12;z-=.25)assert(clear(exit,z));
 }
});

test('cross the outer road on foot and reach the business center entrance',()=>{
 const collision=createWalkCollision(),p={x:rightWalk,z:rearWalk,elevation:ground};
 function walk(x,z){
  const steps=Math.ceil(Math.hypot(x-p.x,z-p.z)/.04);
  const dx=(x-p.x)/steps,dz=(z-p.z)/steps;
  for(let i=0;i<steps;i++)stepWalk(p,dx,dz,0,collision);
  assert(Math.hypot(p.x-x,p.z-z)<.001,'Blocked on route to '+[x,z]);
 }
 walk(rightWalk,-5.55);walk(-2.8,-5.55);walk(-2.8,-16);
 walk(-4,-16);walk(-4,-22);walk(-2.35,-24.64);
 assert(!collision.canStand(-2.1,-25.5,0,1.8,ground));
 assert(!collision.canStand(0,-8.75,0,1.8,ground));
});
