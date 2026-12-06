import {localize} from './language.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {Box3,Group,Raycaster,Texture,Vector3} from 'three';
import {OBB} from 'three/addons/math/OBB.js';
import {balconyDoor,beds,bookcase,couch,spawn} from './dimensions.js';
import {apartmentsPerFloor,firstApartmentByEntrance,playableApartmentNumber} from './apartment-numbers.js';
import {desks} from './desks.js';
import {racks,rackFootprint} from './racks.js';
import {televisions,televisionPlacement} from './television.js';
import {createWalkCollision,stepWalk} from './walk.js';
import {kitchenClearance} from './kitchen-clearance.js';
import {walkFixtures} from './walk-fixtures.js';

const context=new Proxy({createRadialGradient:()=>({addColorStop(){}}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{
 get:(target,key)=>target[key]??(()=>{})
});

function mockCanvas(t,fillText=()=>{}){
 const original=globalThis.document;
 const drawingContext=Object.create(context,{fillText:{value:fillText}});
 globalThis.document={createElement:()=>({getContext:()=>drawingContext})};
 t.after(()=>{globalThis.document=original});
}

async function buildRoom(t){
 mockCanvas(t);
 const {roomModel}=await import('./room.js');
 const model=roomModel(new Texture(),new Texture(),new Texture());
 model.root.updateMatrixWorld(true);
 return model;
}

test('all rack models and their contents fit between every pair of desks',async t=>{
 const {root,rackModels,deskModels}=await buildRoom(t);
 const deskBounds=Object.entries(deskModels.models).map(([id,desks])=>[
  id,desks.children.map(desk=>new Box3().setFromObject(desk,true))
 ]);
 const original=racks.original;
 for(const [id,rack] of Object.entries(racks)){
  assert(rack.width<=original.width&&rack.depth<=original.depth&&rack.height<=original.height,id);
  const model=rackModels.models[id],body=new Box3();
  for(const part of model.children){
   if(part.userData.budgetKind==='rack')body.union(new Box3().setFromObject(part,true));
  }
  const footprint=rackFootprint(rack);
  assert(body.getCenter(new Vector3()).distanceTo(new Vector3(footprint.x,rack.height/2,footprint.z))<1e-6,id);
  assert(body.getSize(new Vector3()).distanceTo(new Vector3(rack.depth,rack.height,rack.width))<1e-6,id);
  const contents=new Box3().setFromObject(model,true);
  assert(contents.min.x>=body.min.x-1e-6&&contents.max.x<=body.max.x+1e-6,id);
  assert(contents.min.z>=body.min.z-1e-6&&contents.max.z<=body.max.z+1e-6,id);
  for(const [deskId,[left,right]] of deskBounds){
   assert(left.max.z<contents.min.z&&contents.max.z<right.min.z,`${deskId} / ${id}`);
  }
 }
 const bedside=new Box3().setFromObject(root.getObjectByName('Белый стеллаж у изножья'),true);
 assert(bedside.min.z>=bookcase.z-bookcase.depth/2-1e-6);
});

test('the balcony frame is recessed behind the living room wall and the slab retains its depth',async t=>{
 const {root,doorModels}=await buildRoom(t);
 const {leaf}=doorModels.find(({door})=>door.id==='balcony');
 const frontWall=root.getObjectByName('Фасад жилой комнаты');
 const masonry=new Box3().setFromObject(frontWall);
 const threshold=new Box3().setFromObject(root.getObjectByName('Балконный блок').getObjectByName('Порог балкона'));
 const slab=new Box3().setFromObject(root.getObjectByName('Плита балкона'));
 const close=(actual,expected)=>assert(Math.abs(actual-expected)<.001);
 close(masonry.max.z,0);
 close(masonry.min.z,-.51);
 close(threshold.getCenter(new Vector3()).z,-.38);
 close(leaf.position.z,-.358);
 close(slab.max.z,masonry.min.z);
 close(slab.max.z-slab.min.z,.80);
});

test('windowsill plants sit on the sill and clear the closed curtains and blind',async t=>{
 const {root,curtains,fixtureControls}=await buildRoom(t);
 for(const half of curtains.halves)half.setClosed(true);
 const blind=fixtureControls.find(control=>control.object.name==='Жалюзи в комнате');
 blind.apply(true);
 root.updateMatrixWorld(true);
 const sill=root.getObjectByName('Балконный блок').getObjectByName('Подоконник');
 sill.geometry.computeBoundingBox();
 const surface=sill.geometry.boundingBox.clone().applyMatrix4(sill.matrixWorld);
 const screens=[blind.object,...curtains.halves.map(half=>half.panel)].map(node=>new Box3().setFromObject(node,true));
 for(const name of ['Цветущая фиалка','Проросток манго','Проросток джекфрута']){
  const box=new Box3().setFromObject(sill.getObjectByName(name),true);
  assert(Math.abs(box.min.y-surface.max.y)<.001,name);
  assert(box.min.x>surface.min.x&&box.max.x<surface.max.x&&box.min.z>surface.min.z&&box.max.z<surface.max.z,name);
  assert(screens.every(screen=>!screen.intersectsBox(box)),name);
 }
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

test('every rack, desk and bed combination leaves a route past the work chairs to the balcony',async t=>{
 const {root}=await buildRoom(t);
 const collision=createWalkCollision();
 collision.setFixtures(walkFixtures(root));
 for(const id of Object.keys(beds)){
  collision.setBed(id);
  for(const deskId of Object.keys(desks)){
   collision.setDesk(deskId);
   for(const rackId of Object.keys(racks)){
    collision.setRack(rackId);
    const combination=`${id} / ${deskId} / ${rackId}`;
    const walker={x:.49,z:3.26};
    for(let i=0;i<148;i++)stepWalk(walker,0,-.02,0,collision);
    assert(walker.z<.38,combination);
    for(let i=0;i<9;i++)stepWalk(walker,.02,0,0,collision);
    assert(walker.x>balconyDoor.left+.30,combination);
    for(let i=0;i<40;i++)stepWalk(walker,0,-.02,0,collision);
    assert(walker.z<-.40,combination);
   }
  }
 }
});

test('switching racks moves the walking obstacle to the selected front edge',()=>{
 const collision=createWalkCollision();
 for(const [id,rack] of Object.entries(racks)){
  collision.setRack(id);
  const {x,z,width}=rackFootprint(rack);
  const front=x-width/2;
  assert(collision.canStand(front-.140,z),id);
  assert(!collision.canStand(front-.130,z),id);
 }
});

test('switching desks updates both walking platforms to match the rendered worktops',async t=>{
 const {deskModels}=await buildRoom(t);
 const collision=createWalkCollision();
 for(const [id,desk] of Object.entries(desks)){
  collision.setDesk(id);
  for(const model of deskModels.models[id].children){
   const worktop=model.children[0];
   const {min,max}=new Box3().setFromObject(worktop,true);
   const platform=collision.platformFor(model.userData.furnitureId);
   assert.equal(platform.top,desk.height,id);
   assert(Math.abs(platform.top-max.y)<1e-6,id);
   assert(Math.abs(platform.x-platform.width/2-min.x)<1e-6,id);
   assert(Math.abs(platform.z-platform.depth/2-min.z)<1e-6,id);
   assert.equal(collision.platformAt(platform.x,platform.z),platform,id);
   assert(!collision.canStand(platform.x,platform.z),id);
  }
 }
});

test('Saga workstations have drawer units on opposite sides',async t=>{
 const {deskModels}=await buildRoom(t);
 const [left,right]=deskModels.models.saga.children;
 const drawerOffset=desk=>desk.getObjectByName('Фасад ящика').position.x;
 assert(drawerOffset(left)<0);
 assert.equal(drawerOffset(left),-drawerOffset(right));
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
  if(mesh.isMesh&&['Дверная коробка','Верх дверной коробки','Боковой наличник','Притвор двери','Верхний наличник','Верхний фасад ниши'].includes(mesh.name))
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


for(const id of ['bathroom','entrance'])test('closed '+id+' door blocks sightlines through both side reveals',async t=>{
 const {doorModels}=await buildRoom(t);
 const {door,leaf,rotate}=doorModels.find(({door})=>door.id===id);
 rotate(0);
 leaf.parent.updateWorldMatrix(true,true);
 const casing=leaf.parent.getObjectByName('Наличники');
 const width=Math.hypot(door.b[0]-door.a[0],door.b[1]-door.a[1]);
 for(const x of [.015,.027,.037,width-.015,width-.027,width-.037]){
  const seam=casing.localToWorld(new Vector3(x,1.02,door.hingeOffset??0));
  for(const angle of [-55,0,55]){
   const dir=new Vector3(Math.tan(angle*Math.PI/180),0,-1).transformDirection(casing.matrixWorld);
   const ray=new Raycaster(seam.clone().addScaledVector(dir,-.3),dir,0,.60);
   assert(ray.intersectObject(leaf.parent,true).length>0,'Visible gap at '+x+' from '+angle+' degrees');
  }
 }
});

test('the exterior building ends below the apartment floor finish',async t=>{
 mockCanvas(t);
 const {windowView}=await import('./window-view.js');
 const {scene}=windowView(group=>group);
 scene.updateMatrixWorld(true);
 const ray=new Raycaster(new Vector3(.3,.15,-2.8),new Vector3(0,-1,0));
 const surfaces=[];
 scene.traverse(object=>{if(object.isMesh)surfaces.push(object)});
 const [hit]=ray.intersectObjects(surfaces,false);
 assert(hit&&hit.point.y<-.07,'Exterior geometry meets the parquet at '+hit?.point.y);
});

test('the playable apartment is the second door from the left when facing the landing',async t=>{
 mockCanvas(t);
 const {makeStairwell}=await import('./stairwell.js');
 const {sections,levels}=await import('./stair-layout.js');
 const {doors}=await import('./dimensions.js');
 const {display}=makeStairwell(shell=>shell,sections.find(section=>section.number===2));
 const entrance=doors.find(door=>door.id==='entrance');
 const entranceX=(entrance.a[0]+entrance.b[0])/2;
 const landingDoors=display.children.filter(node=>/^Квартира \d+$/.test(node.name)&&node.position.y===levels[1]);
 const positions=[entranceX,...landingDoors.map(door=>door.position.x)].sort((a,b)=>b-a);
 assert.equal(positions.length,apartmentsPerFloor);
 assert.equal(positions[1],entranceX);
});

test('balconies start on floor two and use separate courtyard and street finishes',async t=>{
 const {balconyGroup}=await buildRoom(t);
 const playerScreen=balconyGroup.getObjectByName('Экран уличного балкона');
 const {makeStairwell}=await import('./stairwell.js');
 const {sections,levels}=await import('./stair-layout.js');
 for(const section of sections){
  const {display}=makeStairwell(shell=>shell,section);
  const courtyard=display.getObjectsByProperty('name','Экран балкона');
  assert.equal(Math.min(...courtyard.map(screen=>screen.position.y)),.52);
  for(const screen of courtyard)assert.match(screen.material.name,/эмаль/i);
  const street=display.getObjectsByProperty('name',playerScreen.name);
  if(section.number===2)street.push(playerScreen);
  const stack=street.filter(screen=>screen.position.x===playerScreen.position.x);
  assert.deepEqual(stack.map(screen=>screen.position.y).sort((a,b)=>a-b),levels.slice(1).map(y=>y+playerScreen.position.y));
  for(const screen of street){
   assert.equal(screen.position.z,playerScreen.position.z);
   assert.equal(screen.material,playerScreen.material);
  }
 }
});

test('fictional apartment numbers agree across all landings, mailboxes and entrance signs',async t=>{
 const labels=[];
 mockCanvas(t,label=>labels.push(label));
 const {makeStairwell}=await import('./stairwell.js');
 const {sections,levels}=await import('./stair-layout.js');
 const apartmentCount=levels.length*apartmentsPerFloor;
 const numbers=new Set();
 for(const section of sections){
  labels.length=0;
  const {display}=makeStairwell(shell=>shell,section);
  const first=firstApartmentByEntrance[section.number-1];
  const expected=Array.from({length:apartmentCount},(_,i)=>first+i);
  const numberedLabels=labels.filter(label=>/^\d{2,}$/.test(label)).map(Number).sort((a,b)=>a-b);
  assert.deepEqual(numberedLabels,expected.flatMap(number=>[number,number]));
  assert(labels.includes(localize('APTS. ','КВ. ')+first+'–'+expected.at(-1)));
  assert.equal(display.getObjectsByProperty('name','Почтовый ящик').length,apartmentCount);
  const topDoors=display.children.filter(node=>/^Квартира \d+$/.test(node.name)&&node.position.y===levels.at(-1));
  assert.equal(topDoors.length,apartmentsPerFloor);
  for(const number of expected){
   assert(number>=100&&number<=999);
   assert(!numbers.has(number));
   numbers.add(number);
  }
  assert.equal(expected.includes(playableApartmentNumber),section.number===2);
 }
});
