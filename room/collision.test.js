import assert from 'node:assert/strict';
import test from 'node:test';
import {Box3,Raycaster,Texture,Vector3} from 'three';
import {OBB} from 'three/addons/math/OBB.js';
import {balconyDoor,beds,bookcase,couch,spawn} from './dimensions.js';
import {televisions,televisionPlacement} from './television.js';
import {createWalkCollision,stepWalk} from './walk.js';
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

test('the furnished entrance has a walking route around the open bathroom door',async t=>{
 const {root}=await buildRoom(t);
 const collision=createWalkCollision();
 collision.setFixtures(walkFixtures(root));
 const walker={x:spawn.x,z:spawn.z};
 assert(collision.canStand(walker.x,walker.z));
 for(const [x,z] of [[-4.90,5.05],[-3.67,5.05],[-3.48,5.16],[-2.85,5.16],[-2.50,4.35],[-1.40,4.35]]){
  const steps=Math.ceil(Math.hypot(x-walker.x,z-walker.z)/.02);
  const dx=(x-walker.x)/steps,dz=(z-walker.z)/steps;
  for(let i=0;i<steps;i++)stepWalk(walker,dx,dz,0,collision);
  assert(Math.hypot(x-walker.x,z-walker.z)<.001,'Blocked on the way to '+[x,z]);
 }
});

test('both end cupboard mirrors face the entrance and swing clear of each other',async t=>{
 const {doorModels}=await buildRoom(t);
 const leaves=doorModels.filter(({door})=>door.mirrored);
 assert.equal(leaves.length,2);
 for(const {door,leaf,rotate} of leaves){
  const face=leaf.getObjectByName('Зеркало шкафа');
  const closed=face.getWorldPosition(new Vector3());
  face.updateWorldMatrix(true,false);
  assert(new Vector3(1,0,0).transformDirection(face.matrixWorld).x<-.99);
  rotate(door.angle);
  assert(face.getWorldPosition(new Vector3()).x<closed.x-.18);
 }
 const boxes=leaves.map(({leaf})=>new Box3().setFromObject(leaf,true));
 assert(!boxes[0].intersectsBox(boxes[1]));
});

test('corridor door leaves and hardware clear the walls, frames and furniture throughout their swing',async t=>{
 const {root,partitions,exterior,doorModels}=await buildRoom(t);
 function bounds(mesh){
  mesh.geometry.computeBoundingBox();
  const box=new OBB().fromBox3(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
  mesh.geometry.boundingBox.getCenter(box.center).applyMatrix4(mesh.matrixWorld);
  return box;
 }
 const obstacles=[];
 for(const node of [partitions,exterior,...['Стеллаж с нижней тумбой','Стул с гнутой спинкой','Обувница со скамьёй','Антресоль над дверью кухни'].map(name=>root.getObjectByName(name))]){
  node.traverse(mesh=>{if(mesh.isMesh)obstacles.push([mesh.name,bounds(mesh)])});
 }
 root.traverse(mesh=>{
  if(mesh.isMesh&&['Дверная коробка','Верх дверной коробки','Боковой наличник','Притвор санузла','Верхний наличник','Верхний фасад ниши'].includes(mesh.name))
   obstacles.push([mesh.name,bounds(mesh)]);
 });
 for(const {door,leaf,rotate} of doorModels.filter(model=>model.door.id!=='balcony')){
  const steps=Math.ceil(Math.abs(door.angle)*180/Math.PI);
  for(let i=0;i<=steps;i++){
   rotate(door.angle*i/steps);
   leaf.updateWorldMatrix(true,true);
   leaf.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const part=bounds(mesh);
    for(const [name,obstacle] of obstacles){
     assert(!part.intersectsOBB(obstacle),door.name+' / '+mesh.name+' intersects '+name+' at step '+i);
    }
   });
  }
 }
});

test('door faces have no overlapping front surfaces at the same depth',async t=>{
 const {doorModels}=await buildRoom(t);
 for(const {door,leaf} of doorModels.filter(({door})=>['entrance','kitchen','bathroom'].includes(door.id))){
  const panels=leaf.children.filter(mesh=>['BoxGeometry','RoundedBoxGeometry'].includes(mesh.geometry.type));
  const bounds=panels.map(mesh=>{
   mesh.geometry.computeBoundingBox();
   return mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrix);
  });
  for(let i=0;i<bounds.length;i++)for(let j=i+1;j<bounds.length;j++){
   const a=bounds[i],b=bounds[j];
   const overlap=axis=>Math.min(a.max[axis],b.max[axis])-Math.max(a.min[axis],b.min[axis]);
   if(overlap('x')<.0001||overlap('y')<.0001)continue;
   for(const side of ['min','max']){
    assert(Math.abs(a[side].z-b[side].z)>.0005,door.name+' / '+panels[i].name+' overlaps '+panels[j].name);
   }
  }
 }
});


test('the closed bathroom door blocks sightlines through both side reveals',async t=>{
 const {doorModels}=await buildRoom(t);
 const {door,leaf,rotate}=doorModels.find(({door})=>door.id==='bathroom');
 rotate(0);
 leaf.parent.updateWorldMatrix(true,true);
 const casing=leaf.parent.getObjectByName('Наличники');
 const width=Math.hypot(door.b[0]-door.a[0],door.b[1]-door.a[1]);
 for(const x of [.015,.027,.037,width-.015,width-.027,width-.037]){
  const seam=casing.localToWorld(new Vector3(x,1.02,door.hingeOffset));
  for(const angle of [-55,0,55]){
   const dir=new Vector3(Math.tan(angle*Math.PI/180),0,-1).transformDirection(casing.matrixWorld);
   const ray=new Raycaster(seam.clone().addScaledVector(dir,-.3),dir,0,.60);
   assert(ray.intersectObject(leaf.parent,true).length>0,'Visible gap at '+x+' from '+angle+' degrees');
  }
 }
});
