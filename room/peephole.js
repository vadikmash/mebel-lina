import * as T from 'three';
import {box,group,mat,rod} from './furniture.js';

// A small landing seen from the exterior end of the door viewer.
export function peepholeView(scene,entrance){
 const landing=new T.Group();
 const x=(entrance.a[0]+entrance.b[0])/2,z=-entrance.a[1]-entrance.thickness/2;
 landing.position.set(x,0,z);
 scene.add(landing);
 const camera=new T.PerspectiveCamera(104,1,.025,12);
 camera.position.set(x,1.55,z-.002);
 camera.lookAt(x,1.37,z-2.5);
 const plaster=mat('Штукатурка подъезда','#d3cbbb');
 const paint=mat('Окрашенная панель','#859688');
 const stone=mat('Керамогранит','#a49a87');
 const joint=mat('Затирка','#68665c');
 const metal=mat('Сталь','#514e47');
 const oak=mat('Дверь на площадке','#705344');
 box(landing,'Основание',0,-.045,-1.8,4.2,.06,3.6,joint);
 for(let i=0;i<7;i++)for(let j=0;j<6;j++)
  box(landing,'Плитка',-1.8+i*.60,-.012,-.30-j*.60,.596,.023,.596,stone);
 for(const [x,z,r,w] of [[0,-3.35,0,4.2],[-2.08,-1.60,Math.PI/2,3.5],[2.08,-1.60,-Math.PI/2,3.5]]){
  const wall=group(landing,'Стена площадки',x,0,z);
  wall.rotation.y=r;
  box(wall,'Штукатурка',0,1.98,0,w,1.26,.08,plaster);
  box(wall,'Панель',0,.675,0,w,1.35,.08,paint);
  box(wall,'Плинтус',0,.056,.046,w,.112,.016,metal);
 }
 const door=group(landing,'Соседняя дверь',-.35,0,-3.285);
 box(door,'Коробка',0,1.06,0,1.02,2.12,.06,metal);
 box(door,'Полотно',0,1.04,.042,.90,2.025,.034,oak);
 for(const y of [.51,1.50])box(door,'Филёнка',0,y,.064,.67,.76,.020,oak,.016);
 rod(door,'Ручка',[.29,1.00,.102],[.38,1.01,.102],.012,metal);
 box(landing,'Электрощит',1.28,1.54,-3.25,.48,.68,.12,mat('Эмаль','#a6aaa1'),.012);
 box(landing,'Замок щита',1.46,1.53,-3.18,.023,.045,.02,metal);
 box(landing,'Потолок',0,2.63,-1.6,4.2,.07,3.6,plaster);
 const shade=mat('Плафон','#fff4d8');shade.emissive.setHex(0xffebbd);
 box(landing,'Светильник',.62,2.54,-2.04,.56,.07,.21,shade,.03);
 const lamp=new T.PointLight('#ffe3af',30,8,2);
 lamp.position.set(.62,2.38,-2.04);landing.add(lamp);
 return {landing,render(renderer,w,h){
  camera.aspect=w/h;
  camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.tan(T.MathUtils.degToRad(52))*h/Math.min(w,h)));
  camera.updateProjectionMatrix();
  renderer.render(scene,camera);
 }};
}
