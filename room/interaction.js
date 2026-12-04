import {DoubleSide,Mesh,MeshBasicMaterial,PlaneGeometry} from 'three';
import {doorLeaf} from './dimensions.js';

const doorwayMaterial=new MeshBasicMaterial({side:DoubleSide});

// The leaf swings away from the crosshair. The opening stays available on both sides.
export function doorwayTarget(door){
 const [[ax,az],[bx,bz]]=doorLeaf({...door,angle:0});
 const target=new Mesh(new PlaneGeometry(Math.hypot(bx-ax,bz-az),door.head),doorwayMaterial);
 target.position.set((ax+bx)/2,door.head/2,(az+bz)/2);
 target.rotation.y=-Math.atan2(bz-az,bx-ax);
 target.visible=false;
 return target;
}

export function visibleTarget(ray,interactive,blockers,range){
 ray.far=range;
 const [hit]=ray.intersectObjects(interactive);
 if(!hit)return null;
 ray.far=hit.distance-.001;
 return ray.intersectObjects(blockers).length?null:hit.object;
}
