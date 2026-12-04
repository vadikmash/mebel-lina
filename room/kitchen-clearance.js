import {Matrix4} from 'three';
import {OBB} from 'three/addons/math/OBB.js';

// Keep moving and batched furniture in the same apartment coordinate system.
export function kitchenClearance(shell,moving){
 const inverse=new Matrix4(),matrix=new Matrix4();
 function parts(root){
  const result=[];
  root.traverse(mesh=>{
   if(!mesh.userData.walkFixture)return;
   mesh.geometry.computeBoundingBox();
   const local=new OBB().fromBox3(mesh.geometry.boundingBox);
   // Allow meeting edges, hinge seams and manufacturing clearance.
   for(const axis of ['x','y','z'])local.halfSize[axis]=Math.max(.0001,local.halfSize[axis]-.001);
   result.push({mesh,local,bounds:new OBB()});
  });
  return result;
 }
 function update(list){
  for(const {mesh,local,bounds} of list){
   matrix.multiplyMatrices(inverse,mesh.matrixWorld);
   bounds.copy(local).applyMatrix4(matrix);
   bounds.center.copy(local.center).applyMatrix4(matrix);
  }
 }
 shell.updateWorldMatrix(true,true);
 moving.updateWorldMatrix(true,true);
 inverse.copy(moving.matrixWorld).invert();
 const fixed=parts(shell);
 update(fixed);
 const groups=new Map(moving.children.map(group=>[group,parts(group)]));
 return function obstruction(target){
  const active=groups.get(target);
  moving.updateWorldMatrix(true,true);
  inverse.copy(moving.matrixWorld).invert();
  for(const list of groups.values())update(list);
  for(const part of active){
   for(const other of [fixed,...groups.values()]){
    if(other===active)continue;
    const hit=other.find(candidate=>part.bounds.intersectsOBB(candidate.bounds));
    if(hit)return hit.mesh;
   }
  }
  return null;
 };
}
