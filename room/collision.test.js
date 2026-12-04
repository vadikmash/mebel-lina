import assert from 'node:assert/strict';
import test from 'node:test';
import {Box3,Group,Texture,Vector3} from 'three';
import {balconyDoor,beds,bookcase,couch} from './dimensions.js';
import {televisions,televisionPlacement} from './television.js';
import {createWalkCollision,stepWalk} from './walk.js';
import {kitchenClearance} from './kitchen-clearance.js';
import {walkFixtures} from './walk-fixtures.js';

const context=new Proxy({createRadialGradient:()=>({addColorStop(){}}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{
 get:(target,key)=>target[key]??(()=>{})
});

async function buildRoom(t){
 const original=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>context})};
 t.after(()=>{globalThis.document=original});
 const {roomModel}=await import('./room.js');
 const model=roomModel(new Texture(),new Texture(),new Texture());
 model.root.updateMatrixWorld(true);
 return model;
}

test('rack plants stay inside the rack footprint',async t=>{
 const {root}=await buildRoom(t);
 const rack=root.getObjectByName('Кортекс-мебель Дельта-10');
 const panels=new Box3();
 for(const child of rack.children){
  if(child.userData.budgetKind==='rack')panels.union(new Box3().setFromObject(child,true));
 }
 const contents=new Box3().setFromObject(rack,true);
 assert(contents.min.x>=panels.min.x-1e-6,'Rack contents extend into the aisle');
 assert(contents.min.z>=panels.min.z-1e-6&&contents.max.z<=panels.max.z+1e-6);
 const bedside=new Box3().setFromObject(root.getObjectByName('Белый стеллаж у изножья'),true);
 assert(bedside.min.z>=bookcase.z-bookcase.depth/2-1e-6);
});

test('the balcony curtain clears both bed models throughout its travel',async t=>{
 const {root,curtains,bedModels}=await buildRoom(t);
 for(const {panel,setClosed} of curtains.halves){
  for(const closed of [false,true]){
   setClosed(closed);
   root.updateMatrixWorld(true);
   const curtain=new Box3().setFromObject(panel,true);
   for(const bed of Object.values(bedModels.models)){
    assert(!curtain.intersectsBox(new Box3().setFromObject(bed,true)),bed.name);
   }
  }
 }
});

test('rendered sofa and wardrobe block the player at their exposed edges',async t=>{
 const {root,sleeper}=await buildRoom(t);
 const collision=createWalkCollision();
 collision.setFixtures(walkFixtures(root));
 assert(collision.canStand(.95,4.73));
 assert(!collision.canStand(.95,4.79));
 assert(collision.canStand(1,couch.z,couch.top));
 assert(!collision.canStand(1.43,couch.z,couch.top));
 assert(collision.platformAt(1.43,couch.z).top>.9);
 assert(collision.toggleSofa({x:.4,z:couch.z},0));
 sleeper.setUnfolded(true);
 collision.setFixtures(walkFixtures(root));
 assert(collision.canStand(1.25,couch.z,couch.top));
 assert(!collision.canStand(1.49,couch.z,couch.top));
});

test('both bed layouts leave a route past the rendered work chairs to the balcony',async t=>{
 const {root}=await buildRoom(t);
 const collision=createWalkCollision();
 collision.setFixtures(walkFixtures(root));
 for(const id of Object.keys(beds)){
  collision.setBed(id);
  const walker={x:.49,z:3.26};
  for(let i=0;i<148;i++)stepWalk(walker,0,-.02,0,collision);
  assert(walker.z<.38,id);
  for(let i=0;i<9;i++)stepWalk(walker,.02,0,0,collision);
  assert(walker.x>balconyDoor.left+.30,id);
  for(let i=0;i<40;i++)stepWalk(walker,0,-.02,0,collision);
  assert(walker.z<-.40,id);
 }
});

test('the turned TV blocks standing movement and allows crouching underneath',async t=>{
 const {root}=await buildRoom(t);
 const {makeTelevision}=await import('./furniture.js');
 const television=makeTelevision();
 root.add(television.root);
 const tv=televisions[0],placement=televisionPlacement(tv,120);
 const collision=createWalkCollision();
 television.update(tv,placement,true);
 collision.setFixtures(walkFixtures(root));
 const {x,z}=television.panel.localToWorld(new Vector3(-.03,0,.22));
 assert(!collision.canStand(x,z));
 assert(collision.canStand(x,z,0,1.25));
 const frame=television.panel.getObjectByName('Панель с окантовкой');
 const underside=new Box3().setFromObject(frame).min.y;
 assert(television.panel.rotation.z>0);
 assert(Math.abs(collision.ceilingAt(x,z,0)-underside)<1e-6);
 television.update(tv,{...placement,fits:false},true);
 collision.setFixtures(walkFixtures(root));
 assert(collision.canStand(x,z));
});

test('the furnished kitchen leaves a walking route to both blinds',async t=>{
 const {root,kitchen}=await buildRoom(t);
 const collision=createWalkCollision();
 collision.setFixtures(walkFixtures(root));
 const walker={x:-2.28,z:3.52};
 for(const [dx,dz,count] of [[0,-.025,50],[-.025,0,26],[0,-.025,72]]){
  for(let i=0;i<count;i++)stepWalk(walker,dx,dz,0,collision);
 }
 assert(walker.x< -2.91&&walker.z<.55,JSON.stringify(walker));
 const blinds=kitchen.actions.filter(action=>action.target.name==='Рулонная штора');
 assert.equal(blinds.length,2);
 blinds[0].toggle();
 assert(blinds[0].target.getObjectByName('Полотно').scale.y<.1);
 assert.equal(blinds[1].target.getObjectByName('Полотно').scale.y,1);
 blinds[0].toggle();
 assert.equal(blinds[0].target.getObjectByName('Полотно').scale.y,1);
});

test('kitchen fronts slide, lift and swing on their photographed hinges',async t=>{
 const {kitchen}=await buildRoom(t);
 function travel(name,localPoint){
  const action=kitchen.actions.find(({target})=>target.name===name);
  const position=()=>action.target.localToWorld(localPoint.clone());
  const closed=position();
  action.toggle();
  const travel=position().sub(closed);
  action.toggle();
  assert(position().distanceTo(closed)<1e-8,name);
  return travel;
 }
 const drawer=travel('Выдвижной ящик',new Vector3());
 assert(drawer.x>.3&&Math.abs(drawer.z)<1e-8);
 const flap=travel('шкаф над вытяжкой',new Vector3(0,-.39,0));
 assert(flap.x>.38&&flap.y>.38);
 const left=travel('левую дверцу · шкаф под мойкой',new Vector3(0,0,.32));
 const right=travel('правую дверцу · шкаф под мойкой',new Vector3(0,0,-.32));
 assert(left.x>.30&&right.x>.30&&left.z<0&&right.z>0);
 const fridge=travel('холодильник',new Vector3(0,0,-.60));
 assert(fridge.x<-.55&&fridge.z<-.55);
});

test('each kitchen front has clearance through its entire travel with neighbours closed',async t=>{
 const {kitchen}=await buildRoom(t);
 const hits=[];
 for(const action of kitchen.actions){
  const target=action.target;
  const start=target.position.clone(),orientation=target.quaternion.clone();
  action.toggle();
  const end=target.position.clone(),rotation=target.quaternion.clone();
  if(!start.equals(end)||!orientation.equals(rotation)){
   for(let i=0;i<=40;i++){
    target.position.lerpVectors(start,end,i/40);
    target.quaternion.slerpQuaternions(orientation,rotation,i/40);
    const hit=kitchen.obstruction(target);
    if(hit){hits.push([target.name,hit.parent.name,hit.name,i]);break}
   }
  }
  action.toggle();
 }
 assert.deepEqual(hits,[]);
});

test('overlapping cupboard doors require closing the neighbour first',async t=>{
 const {kitchen}=await buildRoom(t);
 const cupboard=kitchen.actions.find(a=>a.target.name==='навесной шкаф');
 const rack=kitchen.actions.find(a=>a.target.name==='левую дверцу · сушилка');
 cupboard.toggle();rack.toggle();
 assert(kitchen.obstruction(rack.target));
 cupboard.toggle();
 assert.equal(kitchen.obstruction(rack.target),null);
});

test('both dining chairs can be approached from the aisle and cleared on foot',async t=>{
 const {root}=await buildRoom(t);
 const collision=createWalkCollision();
 collision.setFixtures(walkFixtures(root));
 for(const [z,nearX] of [[1.38,-2.91],[1.98,-2.31]]){
  const walker={x:-3.10,z};
  for(let i=0;i<60;i++)stepWalk(walker,.02,0,0,collision);
  assert(Math.abs(walker.x-nearX)<.055,JSON.stringify(walker));
  for(let i=0;i<48;i++)stepWalk(walker,-.02,0,0,collision);
  assert(walker.x< -3.1);
 }
});

test('the kitchen entry door and both handles clear the dining furniture throughout the swing',async t=>{
 const {kitchen,doorModels}=await buildRoom(t);
 const {door,leaf,rotate}=doorModels.find(model=>model.door.glazed);
 const moving=new Group(),probe=leaf.clone();
 moving.add(probe);
 probe.traverse(part=>{if(part.isMesh)part.userData.walkFixture='solid'});
 const obstruction=kitchenClearance(kitchen.shell,moving);
 const shelves=kitchen.shell.getObjectsByProperty('name','Открытая полка');
 assert.equal(shelves.length,2);
 const boards=shelves.map(shelf=>new Box3().setFromObject(shelf.getObjectByName('Дубовая доска'),true));
 const fridge=new Box3().setFromObject(kitchen.shell.getObjectByName('Верхняя крышка корпуса'),true);
 assert(Math.max(...boards.map(board=>board.min.y))>fridge.max.y+.08);
 const shelfEdge=Math.max(...shelves.map(shelf=>new Box3().setFromObject(shelf,true).max.z));
 for(let i=0;i<=60;i++){
  rotate(i*door.angle/60);
  probe.quaternion.copy(leaf.quaternion);
  const gap=new Box3().setFromObject(probe,true).min.z-shelfEdge;
  assert(gap>=.25,'Недостаточный зазор между дверью и полками: '+gap);
  const hit=obstruction(probe);
  assert(!hit,hit?.parent.name+' / '+hit?.name);
 }
});

test('the furnished bathroom has a clear entrance and solid fixtures',async t=>{
 const {root}=await buildRoom(t);
 const collision=createWalkCollision();
 collision.setFixtures(walkFixtures(root));
 const walker={x:-3.18,z:4.25};
 for(let i=0;i<32;i++)stepWalk(walker,0,-.025,0,collision);
 assert(walker.z<3.6,'Bathroom entrance is blocked');
 for(const [x,z] of [[-3.44,2.88],[-3.96,3.44],[-3.86,3.945]]){
  assert(!collision.canStand(x,z),'Player can walk through a fixture');
 }
});

test('the tub has a jumpable rim and a lower landing inside the bowl',async t=>{
 const {root}=await buildRoom(t);
 const collision=createWalkCollision();
 collision.setFixtures(walkFixtures(root));
 const x=-3.44;
 const rim=collision.platformAt(x,3.15).top;
 const bottom=collision.platformAt(x,2.865).top;
 assert(rim>.51&&rim<.53);
 assert(Math.abs(bottom-.185)<.001);
 assert(!collision.canStand(x,3.15,bottom));
 assert(collision.canStand(x,3.15,rim));
 assert(collision.canStand(x,2.865,bottom));
});

test('cabinet and both swinging doors clear the heated towel rail',async t=>{
 const {root,fixtureControls}=await buildRoom(t);
 const rail=new Box3().setFromObject(root.getObjectByName('Полотенцесушитель'),true);
 assert(!rail.intersectsBox(new Box3().setFromObject(root.getObjectByName('Шкаф над унитазом'),true)));
 const doors=fixtureControls.filter(c=>c.object.name==='Дверца шкафа');
 assert.equal(doors.length,2);
 for(const door of doors){
  door.apply(true);
  const end=door.object.rotation.y;
  for(let i=0;i<=16;i++){
   door.object.rotation.y=end*i/16;
   assert(!rail.intersectsBox(new Box3().setFromObject(door.object,true)));
  }
 }
});
