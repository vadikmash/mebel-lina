import * as T from 'three';

// A small landing seen from the exterior end of the door viewer.
export function peepholeView(scene,entrance){
 const x=(entrance.a[0]+entrance.b[0])/2,z=-entrance.a[1]-entrance.thickness/2;
 const camera=new T.PerspectiveCamera(104,1,.025,12);
 camera.position.set(x,1.55,z-.002);
 camera.lookAt(x,1.37,z-2.5);
 return {render(renderer,w,h){
  camera.aspect=w/h;
  camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.tan(T.MathUtils.degToRad(52))*h/Math.min(w,h)));
  camera.updateProjectionMatrix();
  renderer.render(scene,camera);
 }};
}
