import assert from 'node:assert/strict';
import test from 'node:test';
import {createGait} from './gait.js';
import {canStand,stepWalk} from './walk.js';
import {balconyDoor,collision,length,notch,width} from './dimensions.js';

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
  const frames=Array.from({length:90},()=>gait.tick(1/120,.016,false));
  const peak=Math.max(...frames.map(frame=>frame.height));
  assert(peak>.33&&peak<.35);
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

test('room collision preserves the balcony route and stops at furniture and railings',()=>{
  assert(canStand(-.98,4.13,notch,collision));
  assert(!canStand(1.43,1.1,notch,collision));
  assert(!canStand(.72,.90,notch,collision));
  assert(!canStand(width/2,4.3,notch,collision));
  assert(!canStand(0,length,notch,collision));
  assert(!canStand(0,-.015,notch,collision));

  const x=(balconyDoor.left+balconyDoor.right)/2;
  const walker={x,z:.38};
  for(let i=0;i<60;i++)stepWalk(walker,0,-.029,notch,collision);
  assert(walker.z<-.55&&walker.z>-.67);
  for(let i=0;i<36;i++)stepWalk(walker,0,.029,notch,collision);
  assert(walker.z>.30);
});
