import test from 'node:test';
import assert from 'node:assert/strict';
import {televisions,mounts,supportsTV,televisionPlacement,motionLimits} from './television.js';
import {beds} from './dimensions.js';

test('Samsung parks ahead of wide shelves and folds against the wall beside short shelves',()=>{
 const samsung=televisions.find(tv=>tv.id==='samsung-70');
 assert.equal(televisionPlacement(samsung,120,20).shelfOffset,.28);
 assert.equal(televisionPlacement(samsung,100,20).shelfOffset,0);
});

test('each TV has a supported mount and reachable bed-view pose for every shelf size',()=>{
 for(const tv of televisions){
  const compatible=mounts.filter(m=>supportsTV(m,tv));
  assert.ok(compatible.length,tv.name);
  for(const [width,depth] of [[120,20],[110,26],[100,20]]){
   const placement=televisionPlacement(tv,width,depth);
   assert.ok(placement.closetGap>=.1,tv.name);
   for(const m of compatible)for(const bed of Object.values(beds)){
    const {reach,parked,tilt,angle}=motionLimits(tv,m,placement,bed);
    assert.ok(parked>=m.foldedReach&&parked<=reach&&reach<=m.maxReach,m.name);
    assert.ok(tilt>0&&tilt<=m.down&&angle>0,tv.name+' / '+m.name);
   }
  }
 }
});

test('mount choices respect screen size and the orientation of rectangular VESA patterns',()=>{
 const compatible=id=>mounts.filter(m=>supportsTV(m,televisions.find(tv=>tv.id===id))).map(m=>m.id);
 assert.deepEqual(compatible('samsung-70'),['m7l','m6l']);
 assert.deepEqual(compatible('l50mbaru'),['mb02','mb03']);
 assert.equal(compatible('l55mbaru').length,5);
 assert.ok(compatible('65e7s').includes('m6l'));
});
