import {leftWalk,rightWalk,rearWalk} from './stair-layout.js';
import * as T from 'three';
import {followDogWalk} from './dog-walks.js';

// Models face local +X. Pivoting at the hips and shoulders keeps the feet
// moving independently of the cart and its cargo.
export function courtyardResidents(exterior,finish){
 const cube=new T.BoxGeometry(),round=new T.IcosahedronGeometry(1,1);
 // The exterior uses unlit materials. Bake a little directional shading
 // into rounded surfaces so the silhouettes retain volume in both palettes.
 const normals=round.attributes.normal,shades=[];
 for(let i=0;i<normals.count;i++){
  const shade=.79+.13*normals.getY(i)-.065*normals.getX(i)-.055*normals.getZ(i);
  shades.push(shade,shade,shade);
 }
 round.setAttribute('color',new T.Float32BufferAttribute(shades,3));
 const wheel=new T.CylinderGeometry(1,1,1,10);
 for(const geometry of [cube,wheel]){
  const white=new Float32Array(geometry.attributes.position.count*3).fill(1);
  geometry.setAttribute('color',new T.BufferAttribute(white,3));
 }
 function group(parent,x=0,y=0,z=0){
  const node=new T.Group();
  node.position.set(x,y,z);
  parent.add(node);
  return node;
 }
 function part(parent,shape,material,x,y,z,w,h,d){
  if(shape===round)material.vertexColors=true;
  const mesh=new T.Mesh(shape,material);
  mesh.position.set(x,y,z);
  mesh.scale.set(w,h,d);
  parent.add(mesh);
  return mesh;
 }
 const coat=finish('#77704c','#474738'),denim=finish('#424c5e','#303647');
 const boots=finish('#382e29','#29252a'),skin=finish('#bb9076','#77615c');
 const wool=finish('#8b493b','#593539'),beard=finish('#67584c','#453d39');
 const steel=finish('#99a7a7','#606b78'),bag=finish('#b38152','#725539');
 const greenGlass=finish('#437248','#334d40');
 const walker=group(exterior),person=group(walker,-.40,0);
 const hips=[];
 for(const side of [-1,1]){
  const hip=group(person,0,.81,.11*side);
  hips.push(hip);
  part(hip,cube,denim,0,-.35,0,.15,.70,.16);
  part(hip,round,boots,.04,-.73,0,.14,.08,.105);
  part(person,round,coat,.20,1.14,.224*side,.135,.29,.12).rotation.z=.62;
  part(person,round,skin,.39,.99,.224*side,.09,.078,.073);
 }
 part(person,round,coat,.025,1.04,0,.23,.39,.29).rotation.z=-.20;
 part(person,round,wool,.08,1.36,0,.18,.10,.19);
 part(person,round,skin,.10,1.55,0,.154,.19,.15);
 part(person,round,beard,.14,1.47,0,.14,.105,.15);
 part(person,round,wool,.075,1.69,0,.17,.105,.16);

 const cart=group(walker,.42,0);
 part(cart,cube,steel,-.39,.99,0,.05,.05,.57);
 part(cart,cube,steel,0,.37,0,.78,.05,.51);
 for(const side of [-1,1]){
  const z=.25*side;
  for(const x of [-.30,.30]){
   part(cart,wheel,boots,x,.115,z,.115,.065,.115).rotation.x=Math.PI/2;
   part(cart,cube,steel,x,.46,z,.035,.68,.035);
  }
  part(cart,cube,steel,-.34,.87,z,.04,.26,.04).rotation.z=.30;
  for(const y of [.51,.65,.79]){
   part(cart,cube,steel,0,y,z,.72,.027,.027);
   part(cart,cube,steel,side*.35,y,0,.027,.027,.5);
  }
 }
 part(cart,round,bag,.14,.60,0,.21,.23,.22);
 part(cart,round,denim,-.13,.53,-.05,.17,.16,.17);
 part(cart,cube,greenGlass,-.18,.69,.14,.085,.23,.085);
 part(cart,cube,greenGlass,-.18,.83,.14,.045,.09,.045);

 function dog(fur,mark,size){
  const root=group(exterior),body=group(root);
  root.scale.setScalar(size);
  part(body,round,fur,0,.46,0,.40,.20,.16);
  const head=group(body,.15,.50);
  part(head,round,fur,.18,.18,0,.19,.19,.145);
  part(head,round,mark,.34,.13,0,.15,.08,.10);
  part(head,round,boots,.46,.15,0,.045,.045,.065);
  const tail=part(body,round,fur,-.42,.59,0,.08,.23,.065);
  tail.rotation.z=.82;
  const legs=[];
  for(const side of [-1,1]){
   part(head,round,mark,.12,.26,.12*side,.075,.13,.055);
   for(const end of [-1,1]){
    const leg=group(body,end*.24,.37,side*.095);
    part(leg,round,fur,0,-.17,0,.065,.19,.058);
    legs.push({leg,phase:side*end});
   }
  }
  return {root,body,head,legs,tail};
 }
 const tan=finish('#c18b50','#836349'),cream=finish('#e1ceaa','#958a7d');
 const dogWalks=[dog(tan,boots,1.03),dog(denim,cream,.81)].map(followDogWalk);
 // Each half follows the front pavement, rounds one end of the house
 // and makes a U-turn on the rear path before retracing that side.
 const route=new T.Path();
 route.moveTo(0,5.25);
 for(const side of [1,-1]){
  const sideWalk=side===1?rightWalk:-leftWalk;
  const lane=side*.30;
  const front=5.55-lane,back=-rearWalk+lane;
  const returnFront=5.55+lane,returnBack=-rearWalk-lane;
  route.lineTo(side*(sideWalk-1.30),front);
  route.quadraticCurveTo(side*(sideWalk-.30),front,side*(sideWalk-.30),front-1);
  route.lineTo(side*(sideWalk-.30),back+1);
  route.quadraticCurveTo(side*(sideWalk-.30),back,side*(sideWalk-1.30),back);
  route.lineTo(side,back);
  route.absarc(side,-rearWalk,.30,side*Math.PI/2,side*Math.PI/2+Math.PI,false);
  route.lineTo(side*(sideWalk-1.30),returnBack);
  route.quadraticCurveTo(side*(sideWalk+.30),returnBack,side*(sideWalk+.30),returnBack+1.6);
  route.lineTo(side*(sideWalk+.30),returnFront-1.6);
  route.quadraticCurveTo(side*(sideWalk+.30),returnFront,side*(sideWalk-1.30),returnFront);
  route.lineTo(0,returnFront);
 }
 const routeLength=route.getLength(),position=new T.Vector2(),ahead=new T.Vector2();
 return function update(t){
  const distance=t*.48;
  route.getPoint(distance%routeLength/routeLength,position);
  route.getPoint((distance+.02)%routeLength/routeLength,ahead);
  walker.position.set(position.x,-7.87,position.y);
  walker.rotation.y=Math.atan2(position.y-ahead.y,ahead.x-position.x);
  const step=Math.sin(t*3.1);
  hips[0].rotation.z=.31*step;
  hips[1].rotation.z=-.31*step;
  person.rotation.x=.042*Math.sin(t*1.55);
  for(const walk of dogWalks)walk(t);
 };
}
