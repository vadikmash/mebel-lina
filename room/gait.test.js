import assert from 'node:assert/strict';
import test from 'node:test';
import {createGait} from './gait.js';
import {canStand,createWalkCollision,stepWalk} from './walk.js';
import {balconyFront,balconyDoor,balconyDoorLeaf,beds,chairSeat,deskTop,doors,length,spawn,width} from './dimensions.js';

test('footfalls follow walked distance and quiet down when standing still',()=>{
  const gait=createGait();
  const frames=Array.from({length:60},()=>gait.tick(1/60,.025,false));
  assert.equal(frames.filter(frame=>frame.impact==='step').length,2);
  assert(frames.some(frame=>frame.bob<-.01));
  assert(frames.some(frame=>frame.bob>.01));
  const idle=Array.from({length:60},()=>gait.tick(1/60,0,false));
  assert(idle.every(frame=>frame.impact===null));
  assert(Math.abs(idle.at(-1).bob)<.001);
});

test('jump rises, lands once and can be repeated after landing',()=>{
  const gait=createGait();
  assert(gait.jump());
  assert(gait.tick(0,0,false).airborne);
  assert(!gait.jump());
  const frames=Array.from({length:120},()=>gait.tick(1/120,.016,false));
  const peak=Math.max(...frames.map(frame=>frame.height));
  assert(peak>1.05&&peak<1.07);
  // Away from contacts the same acceleration applies on both sides of the apex.
  for(let i=1;i<frames.length-1&&frames[i+1].airborne;i++){
    const acceleration=(frames[i+1].height-2*frames[i].height+frames[i-1].height)*120**2;
    assert(Math.abs(acceleration+24)<1e-8);
  }
  assert.equal(frames.filter(frame=>frame.impact==='land').length,1);
  assert(frames.every(frame=>frame.height>=0));
  assert(frames.filter(frame=>frame.airborne).every(frame=>frame.impact===null));
  assert(gait.jump());
  gait.reset();
  assert.equal(gait.tick(1/60,0,false).height,0);
});

test('an overhead obstacle limits the jump and the player still lands',()=>{
  const gait=createGait();
  assert(gait.jump());
  const frames=Array.from({length:75},()=>gait.tick(1/120,0,false,.12));
  assert.equal(Math.max(...frames.map(frame=>frame.height)),.12);
  assert.equal(frames.filter(frame=>frame.impact==='land').length,1);
});

function walk(position,dx,dz,steps){
  for(let i=0;i<steps;i++)stepWalk(position,dx,dz);
}

for(const id of Object.keys(beds))test('the living room connects the corridor and balcony with '+id,()=>{
  const collision=createWalkCollision();
  collision.setBed(id);
  const {canStand}=collision;
  function walk(position,dx,dz,steps){
    for(let i=0;i<steps;i++)stepWalk(position,dx,dz,0,collision);
  }
  assert.equal(canStand(.38,1.32),id==='original');
  assert(canStand(spawn.x,spawn.z));
  const entry={x:-2.50,z:4.32};
  walk(entry,.025,0,70);
  assert(entry.x>-.8);
  assert(!canStand(1.43,1.1));
  assert(!canStand(.90,.90));
  assert(canStand(.48,.90));
  assert(!canStand(-.83,1.32));
  assert(!canStand(-.83,2.52));
  assert(!canStand(1.16,4.08));

  const x=(balconyDoor.left+balconyDoor.right)/2;
  walk(entry,(.48-entry.x)/40,0,40);
  walk(entry,0,-.025,160);
  assert(entry.z<.35);
  walk(entry,(x-entry.x)/25,0,25);
  assert(Math.abs(entry.x-x)<.001);
  walk(entry,0,-.029,60);
  assert(entry.z<balconyFront+.25&&entry.z>balconyFront+.16);
  walk(entry,0,.029,55);
  assert(entry.z>.30);
  assert(!canStand(0,-.015));
});

test('the kitchen and bathroom are reachable through their doors',()=>{
  const kitchen={x:-2.28,z:3.52};
  walk(kitchen,0,-.025,50);
  walk(kitchen,-.025,0,32);
  walk(kitchen,0,-.025,32);
  assert(kitchen.z<1.6);

  const bathroom={x:-3.18,z:4.25};
  walk(bathroom,0,-.025,32);
  assert(bathroom.z<3.6);
});

test('walking stops at partitions, closet fronts, glazing and the entrance',()=>{
  assert(!canStand(width/2+.055,4.3));
  assert(!canStand(0,length));
  assert(!canStand(0,4.99));
  assert(!canStand(-1.60,5.1));
  assert(!canStand(-2.2,-.01));
  assert(!canStand(-3.2,2.50));
  assert(!canStand(spawn.x,length+.04));

  const living={x:-.9,z:3.26};
  walk(living,-.025,0,80);
  assert(living.x>-1.45);
});

test('furniture blocks movement below its top and supports landing and stepping off',()=>{
  for(const [x,z,dx,top,bedId='original'] of [
    [.25,beds.original.z,-.015,beds.original.top],
    [.48,beds.kassiopeya.z,-.015,beds.kassiopeya.top,'kassiopeya'],
    [.51,.97,.015,chairSeat],
    [.51,2.55,.015,chairSeat],
    [.88,.37,.015,deskTop],
    [.88,3.18,.015,deskTop]
  ]){
    const collision=createWalkCollision({doors:{balcony:false}});
    collision.setBed(bedId);
    const {canStand}=collision;
    const position={x,z};
    for(let i=0;i<20;i++)stepWalk(position,dx,0,0,collision);
    assert(Math.abs(position.x-x)<.05);
    const gait=createGait();
    assert(gait.jump());
    let feet=0;
    for(let i=0;i<80;i++){
      if(Math.abs(position.x-x)<.32)stepWalk(position,dx,0,feet,collision);
      const support=canStand(position.x,z)?0:top;
      feet=gait.tick(1/90,Math.abs(dx),false,1.9,support).height;
    }
    assert.equal(feet,top);
    assert(canStand(position.x,z,feet));
    assert(!canStand(position.x,z));
    for(let i=0;i<60&&!canStand(position.x,z);i++)stepWalk(position,-dx,0,feet,collision);
    assert(canStand(position.x,z));
    const fall=gait.tick(1/90,0,false,1.9,0);
    assert(fall.airborne&&fall.height<top);
    assert(!gait.jump());
    const landing=Array.from({length:60},()=>gait.tick(1/90,0,false));
    assert.equal(landing.filter(frame=>frame.impact==='land').length,1);
    assert.equal(landing.at(-1).height,0);
  }
  assert(!canStand(1.63,1.1,deskTop));
});

test('the balcony door swings into the living room and leaves a passage in both directions',()=>{
  const collision=createWalkCollision();
  const x=balconyDoor.left+.21;
  assert(balconyDoorLeaf.a[0]>x&&balconyDoorLeaf.b[0]<x);
  const walker={x,z:1};
  assert(collision.isOpen(balconyDoorLeaf));
  assert.equal(collision.toggleDoor(balconyDoorLeaf,{x:x+.15,z:.35}),null);
  assert(collision.isOpen(balconyDoorLeaf));
  assert.equal(collision.toggleDoor(balconyDoorLeaf,walker),0);
  for(let i=0;i<60;i++)stepWalk(walker,0,-.025,0,collision);
  assert(walker.z>balconyDoorLeaf.a[1]+.13&&walker.z<0);
  // Step out of the inward swing before pulling the leaf open.
  for(let i=0;i<32;i++)stepWalk(walker,0,.025,0,collision);
  assert.equal(collision.toggleDoor(balconyDoorLeaf,walker),balconyDoorLeaf.angle);
  for(let i=0;i<64;i++)stepWalk(walker,0,-.025,0,collision);
  assert(walker.z<-.4);
  for(let i=0;i<88;i++)stepWalk(walker,0,.025,0,collision);
  assert(walker.z>.8);
});

test('the apartment door opens onto the second-floor landing',()=>{
  const collision=createWalkCollision();
  const entrance=doors[0];
  assert(!collision.canStand(spawn.x,length));
  assert.equal(collision.toggleDoor(entrance,spawn),entrance.angle);
  const walker={x:spawn.x,z:spawn.z};
  for(let i=0;i<46;i++)stepWalk(walker,0,.02,0,collision);
  assert.equal(collision.toggleDoor(entrance,walker),null,'The door cannot close onto the player');
  for(let i=0;i<80&&walker.z>spawn.z;i++)stepWalk(walker,0,-.02,0,collision);
  assert.equal(collision.toggleDoor(entrance,walker),0);
});

test('both bed headboards stay solid at mattress height',()=>{
  const collision=createWalkCollision();
  for(const [id,bed] of Object.entries(beds)){
    collision.setBed(id);
    const walker={x:bed.x,z:bed.z};
    for(let i=0;i<80;i++)stepWalk(walker,0,-.02,bed.top,collision);
    assert(walker.z>=bed.z-bed.depth/2+bed.headDepth+.13);
    assert(walker.z<bed.z-.4);
  }
});

test('unfolding the sleeper extends the walkable surface and clears space for the player',()=>{
 const collision=createWalkCollision();
 const player={x:.4,z:3.97};
 assert(collision.canStand(player.x,player.z));
 assert(collision.toggleSofa(player,0));
 assert(collision.canStand(player.x,player.z));
 assert(!collision.canStand(.4,3.97));
 assert.equal(collision.platformAt(.4,3.97)?.id,'sofa');
 // Within reach of both surfaces, the taller desktop still blocks a walker on the sofa.
 assert.equal(collision.platformAt(1.25,3.30)?.top,deskTop);
 assert(!collision.canStand(1.25,3.30,collision.platformAt(.4,3.97).top));
 assert(collision.toggleSofa(player,0));
 assert(collision.canStand(.4,3.97));
});
