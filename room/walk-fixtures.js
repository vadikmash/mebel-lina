import {Matrix4,Vector3} from 'three';

// Measure marked meshes in apartment coordinates, including their parent transforms.
export function walkFixtures(space,roots=[space],skip=new Set()){
 space.updateWorldMatrix(true,false);
 const inverse=new Matrix4().copy(space.matrixWorld).invert();
 const transform=new Matrix4(),point=new Vector3(),axis=new Vector3();
 const fixtures=[];
 function visit(mesh){
  if(!mesh.visible||skip.has(mesh))return;
  if(mesh.userData.walkFixture){
   if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
   const {min,max}=mesh.geometry.boundingBox;
   transform.multiplyMatrices(inverse,mesh.matrixWorld);
   axis.setFromMatrixColumn(transform,0);
   if(Math.hypot(axis.x,axis.z)<1e-6)axis.setFromMatrixColumn(transform,2);
   const span=Math.hypot(axis.x,axis.z),ux=axis.x/span,uz=axis.z/span;
   let start=Infinity,end=-Infinity,left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity;
   for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
    point.set(x,y,z).applyMatrix4(transform);
    const along=point.x*ux+point.z*uz,across=point.z*ux-point.x*uz;
    start=Math.min(start,along);end=Math.max(end,along);
    left=Math.min(left,across);right=Math.max(right,across);
    bottom=Math.min(bottom,point.y);top=Math.max(top,point.y);
   }
   const center=(left+right)/2;
   fixtures.push({a:[start*ux-center*uz,start*uz+center*ux],b:[end*ux-center*uz,end*uz+center*ux],
    thickness:right-left,bottom,top,landable:mesh.userData.walkFixture==='platform'});
  }
  mesh.children.forEach(visit);
 }
 for(const root of roots){root.updateWorldMatrix(true,true);visit(root)}
 return fixtures;
}
