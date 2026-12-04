import {DoubleSide,Mesh,MeshBasicMaterial,PlaneGeometry} from 'three';
import {doorLeaf} from './dimensions.js';

const openingMaterial=new MeshBasicMaterial({side:DoubleSide});

// Keep the opening available after the leaf or panel moves away.
export function openingTarget([ax,az],[bx,bz],bottom,top){
 const target=new Mesh(new PlaneGeometry(Math.hypot(bx-ax,bz-az),top-bottom),openingMaterial);
 target.position.set((ax+bx)/2,(top+bottom)/2,(az+bz)/2);
 target.rotation.y=-Math.atan2(bz-az,bx-ax);
 target.visible=false;
 return target;
}

export function doorwayTarget(door){
 const [a,b]=doorLeaf({...door,angle:0});
 return openingTarget(a,b,0,door.head);
}

export function visibleTarget(ray,interactive,blockers,range){
 ray.far=range;
 const [hit]=ray.intersectObjects(interactive);
 if(!hit)return null;
 ray.far=hit.distance-.001;
 return ray.intersectObjects(blockers).length?null:hit.object;
}

export function createDoorDisplay({leaf,outline,rotate}){
 const displayLeaf=leaf.clone(),displayOutline=outline.clone();
 return {displayLeaf,displayOutline,update(angle){
  rotate(angle);
  displayLeaf.quaternion.copy(leaf.quaternion);
  displayOutline.quaternion.copy(outline.quaternion);
 }};
}
