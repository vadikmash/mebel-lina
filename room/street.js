import {leftWalk,rightWalk,rearWalk,sections,axis,farWall,laneZ,laneWidth,leftExit,rightExit,turnRadius,bayWidth,bayDepth,parkingPockets,yardCars} from './stair-layout.js';
import * as T from 'three';

export function addStreetLayout(street,box,finish){
 const roadSurface=-7.95;
 const roadNear=7.6,roadFar=15.8;
 const asphalt=finish('#777d80','#30394a');
 const parking=finish('#85898a','#353f50');
 const paving=finish('#c1bdb1','#555969');
 const curb=finish('#ceccc1','#717483');
 const verge=finish('#8f9f76','#354e49');
 const roadMark=finish('#e2dfd3','#858998');
 const parkingMark=finish('#e8e5d7','#92959c');

 function strip(material,x,z,width,depth,top,height=.15){
  box(material,x,top-height/2,z,width,height,depth,street);
 }
 function curbAlong(x1,x2,z){
  strip(curb,(x1+x2)/2,z,x2-x1,.17,roadSurface+.16);
 }

 // The sidewalk has a grass verge on each side before the curb.
 const frontageLeft=leftExit+laneWidth/2,frontageRight=rightExit-laneWidth/2;
 const frontageCenter=(frontageLeft+frontageRight)/2,frontageWidth=frontageRight-frontageLeft;
 strip(verge,frontageCenter,2.7,frontageWidth,3.8,-8.01);
 strip(paving,frontageCenter,5.55,frontageWidth,1.9,-7.87);
 strip(verge,frontageCenter,7.05,frontageWidth,1.1,-8.01);
 for(let x=frontageLeft+.65;x<frontageRight;x+=1.3)strip(curb,x,5.55,.026,1.9,-7.864,.01);

 // Side and rear walks connect the frontage around the apartment block.
 const bendZ=laneZ-turnRadius;
 const inner=turnRadius-laneWidth/2,outer=turnRadius+laneWidth/2;
 const midX=(leftWalk+rightWalk)/2,span=rightWalk-leftWalk;
 const yardTop=-7.86;
 strip(verge,midX,-(farWall+45)/2,span+4,45-farWall,-7.90);
 for(const x of [leftWalk,rightWalk])strip(paving,x,(5.55-rearWalk)/2,1.3,rearWalk+5.55,-7.87);
 strip(paving,midX,-rearWalk,span+1.3,1.3,-7.87);
 for(const {offset} of sections){
  strip(paving,axis+offset,-(farWall+rearWalk)/2,1.46,rearWalk-farWall,-7.875);
 }

 // Mirror the same quarter-circle so each end joins the outer road.
 const straightWidth=rightExit-leftExit-2*turnRadius;
 strip(asphalt,(rightExit+leftExit)/2,-laneZ,straightWidth,laneWidth,yardTop);
 const bend=new T.Shape();
 bend.absarc(0,0,outer,0,Math.PI/2,false);
 bend.absarc(0,0,inner,Math.PI/2,0,true);
 bend.closePath();
 const turn=new T.ShapeGeometry(bend,32);
 for(const [exit,side] of [[leftExit,-1],[rightExit,1]]){
  const curve=new T.Mesh(turn,asphalt);
  curve.rotation.x=-Math.PI/2;
  if(side<0)curve.rotateZ(Math.PI/2);
  curve.position.set(exit-side*turnRadius,yardTop,-bendZ);
  street.add(curve);
  strip(asphalt,exit,(roadNear-bendZ)/2,laneWidth,bendZ+roadNear,yardTop);
 }

 const pocketFront=laneZ+laneWidth/2;
 for(const {left,spaces} of parkingPockets){
  const width=spaces*bayWidth,z=-(pocketFront+bayDepth/2);
  strip(parking,left+width/2,z,width,bayDepth,yardTop);
  for(let i=0;i<=spaces;i++)strip(parkingMark,left+i*bayWidth,z,.10,bayDepth-.14,yardTop+.005,.008);
  strip(curb,left+width/2,-pocketFront-bayDepth,width,.14,yardTop+.08,.11);
 }
 strip(asphalt,0,(roadNear+roadFar)/2,140,roadFar-roadNear,roadSurface);
 curbAlong(-69,leftExit-laneWidth/2,roadNear);
 curbAlong(frontageLeft,frontageRight,roadNear);
 curbAlong(rightExit+laneWidth/2,69,roadNear);
 for(let x=-66;x<=66;x+=5){
  strip(roadMark,x,12.55,2.25,.095,roadSurface+.006,.01);
 }

 // Perpendicular parking bays face the business center, with an aisle along the road.
 const lotLeft=-10.6,lotRight=8.3,lotBack=22.05;
 strip(parking,(lotLeft+lotRight)/2,(roadFar+lotBack)/2,
  lotRight-lotLeft,lotBack-roadFar,roadSurface);
 strip(paving,-.9,22.55,17.4,1.0,roadSurface+.10);
 curbAlong(-69,lotLeft,roadFar);
 curbAlong(-6.9,4.6,roadFar);
 curbAlong(lotRight,69,roadFar);
 curbAlong(lotLeft,lotRight,lotBack);
 for(let slot=0;slot<=7;slot++){
  strip(parkingMark,lotLeft+slot*2.7,20.05,.085,3.85,roadSurface+.008,.01);
 }

 const carShadow=finish('#62696c','#273040');
 const trim=finish('#35404a','#222d39');
 const bumper=finish('#6b7680','#3d4a5b');
 const windscreen=finish('#7d9cae','#40556b');
 const sideGlass=finish('#567589','#314659');
 const rubber=finish('#30353a','#19212a');
 const hubs=finish('#a7adb3','#65707e');
 const headlamps=finish('#edf0db','#8c9aaa');
 const tailLights=finish('#a63830','#793639');
 const paint=[
  [finish('#be5550','#754346'),finish('#d06961','#875458')],
  [finish('#557b99','#3a5872'),finish('#729ab3','#4f6e86')],
  [finish('#d9d8cb','#878f9e'),finish('#efebdd','#9ea7b0')],
  [finish('#516b64','#354c4f'),finish('#6e8378','#4b5e60')],
  [finish('#a18a69','#6f655e'),finish('#bfa785','#8a796b')],
  [finish('#696d79','#414a60'),finish('#878a96','#536075')]
 ];

 function taperedFaces(topWidth,topLength,faceGroups){
  const geometry=new T.BoxGeometry();
  const vertices=geometry.attributes.position;
  for(let i=0;i<vertices.count;i++){
   if(vertices.getY(i)>0){
    vertices.setX(i,vertices.getX(i)*topWidth);
    vertices.setZ(i,vertices.getZ(i)*topLength);
   }
  }
  geometry.computeVertexNormals();
  const parts=faceGroups.map(faces=>{
   const part=geometry.clone();
   part.clearGroups();
   part.setIndex(faces.flatMap(face=>{
    const {start,count}=geometry.groups[face];
    return Array.from(geometry.index.array.slice(start,start+count));
   }));
   return part;
  });
  geometry.dispose();
  return parts;
 }
 // BoxGeometry face order is right, left, roof, underside, front, rear.
 const bodyFaces=taperedFaces(.93,.93,[[0,1,4,5],[2],[3]]);
 const cabinFaces=taperedFaces(.77,.61,[[0,1],[2],[3],[4,5]]);
 const shadow=new T.CircleGeometry(1,16);
 const tire=new T.CylinderGeometry(.31,.31,.20,12);
 const hub=new T.CylinderGeometry(.155,.155,.025,12);

 function car(x,z,heading,color,utility=false,surface=roadSurface){
  const [body,roof]=paint[color];
  const model=new T.Group();
  model.position.set(x,surface,z);
  model.rotation.y=heading;
  street.add(model);
  const length=utility?4.5:4.15;
  function part(geometry,material,x,y,z,width,height,depth){
   const mesh=new T.Mesh(geometry,material);
   mesh.position.set(x,y,z);
   mesh.scale.set(width,height,depth);
   model.add(mesh);
   return mesh;
  }
  part(shadow,carShadow,0,.012,0,.94,length*.52,1).rotation.x=-Math.PI/2;
  bodyFaces.forEach((face,i)=>part(face,[body,roof,trim][i],0,.61,0,1.78,.53,length));
  const cabinHeight=utility?.69:.52;
  cabinFaces.forEach((face,i)=>part(face,[sideGlass,roof,trim,windscreen][i],
   0,.875+cabinHeight/2,-.18,1.60,cabinHeight,utility?2.75:2.40));
  for(const side of [-1,1]){
   for(const axle of [-.31,.31]){
    part(tire,rubber,side*.835,.32,axle*length,1,1,1).rotation.z=Math.PI/2;
    part(hub,hubs,side*.942,.32,axle*length,1,1,1).rotation.z=Math.PI/2;
   }
   box(trim,side*.895,.90,.70,.19,.09,.19,model);
   box(headlamps,side*.61,.70,length/2-.014,.34,.12,.064,model);
   box(tailLights,side*.64,.68,-length/2+.018,.30,.13,.06,model);
  }
  for(const end of [-1,1])box(bumper,0,.47,end*length/2,1.63,.105,.10,model);
 }

 for(const [i,{x,z,parallel}] of yardCars.entries())car(x,-z,parallel?Math.PI/2:(i%2)*Math.PI,i%paint.length,false,yardTop);
 for(const [index,x] of [-16.8,-11.2,-5.7,0,5.65,11.3,17].entries()){
  car(x,8.75,Math.PI/2,index%paint.length,index===2||index===6);
 }
 for(const [slot,color,heading,utility] of [[0,2,0,false],[1,1,Math.PI,true],[3,0,0,false],[4,5,Math.PI,false],[6,4,0,true]]){
  car(lotLeft+(slot+.5)*2.7,19.65,heading,color,utility);
 }
}
