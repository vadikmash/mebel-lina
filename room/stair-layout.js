// Plan coordinates in metres. Heights are relative to the playable apartment on floor two.
export const streetWallDepth=.51;
export const storey=2.70,ground=-1.5*storey,streetLift=ground+7.87;
export const nearWall=5.78,landingEnd=7.36,risers=8,tread=.28;
export const turnStart=landingEnd+risers*tread,farWall=turnStart+1.32;
export const leftEnd=-7.125,rightEnd=-4.215,axis=(leftEnd+rightEnd)/2;
export const levels=[-storey,0,storey,2*storey,3*storey];
export const entryDoor={id:'street',name:'Дверь подъезда',a:[axis-.60,farWall],b:[axis+.60,farWall],
 head:2.08,angle:Math.PI*.49,closed:true,leafThickness:.065};
export const sectionWidth=19.85,houseLeft=-10-2*sectionWidth,houseRight=9.85+sectionWidth;
export const leftWalk=houseLeft-1.5,rightWalk=houseRight+1.5,rearWalk=16.5;
export const laneZ=19.65,laneWidth=4.8,leftExit=leftWalk-4.4,rightExit=rightWalk+4.4,turnRadius=5;
export const bayWidth=2.55,bayDepth=5.1;
export const parkingPockets=[{left:-10,spaces:4},{left:4,spaces:3}];
const parkedZ=laneZ+laneWidth/2+bayDepth/2;
export const yardTrees=[[-27,14.4,5.4],[-44,14.8,4.8],[5.3,14.2,5.7],[24.8,14.5,5.4],[-14,14.2,4.8],[-22,31,5.8],[29,34,6.1]];
// Cars in the lane park parallel to the kerb. Pocket spaces face the lane.
export const yardCars=[
 ...[-42,-23,22].map(x=>({x,z:laneZ+laneWidth/2-.98,parallel:true})),
 ...parkingPockets.flatMap(({left,spaces})=>Array.from({length:spaces},(_,i)=>
  ({x:left+(i+.5)*bayWidth,z:parkedZ,parallel:false})))
];
export const businessCenter={z:25,angle:.23};
export const roadsideCars=[-16.8,-11.2,-5.7,0,5.65,11.3,17].map((x,i)=>({
 x,z:-8.75,parallel:true,color:i%6,utility:i===2||i===6
}));
export const officeCars=[[0,2,0],[1,1,1],[3,0,0],[4,5,1],[6,4,0]].map(([slot,color,reverse])=>({
 x:-10.6+(slot+.5)*2.7,z:-19.65,color,reverse,utility:slot===1||slot===6
}));
const parkedCars=[...yardCars,...roadsideCars,...officeCars];
function touchesBusinessCenter(x,z,radius){
 const dz=-z-businessCenter.z,c=Math.cos(businessCenter.angle),s=Math.sin(businessCenter.angle);
 const localX=c*x-s*dz,localZ=s*x+c*dz;
 const inBox=(left,right,front,back)=>localX>left-radius&&localX<right+radius&&localZ>front-radius&&localZ<back+radius;
 return inBox(-11,8,-.4,8.8)||inBox(4.3,10.3,4.2,10.3)||
  inBox(-5.1,-4.76,-1.68,0)||inBox(.59,.93,-1.68,0);
}
export const sections=[-2,-1,0,1].map((index)=>{
 // From the courtyard, increasing plan X runs to the viewer’s left.
 const number=2-index;
 const offset=index*sectionWidth;
 const door=index===0?entryDoor:{...entryDoor,id:'street-'+number,
  a:[entryDoor.a[0]+offset,farWall],b:[entryDoor.b[0]+offset,farWall]};
 return {index,number,offset,door};
});
export const streetDoors=sections.map(section=>section.door);
function localX(x){return x-sectionWidth*Math.round((x-axis)/sectionWidth)}

const indoors={id:'stairs',finish:'tile'},outdoors={id:'outside',finish:'tile'};
export function sharedFloor(x,z){
 const local=localX(x);
 if(x>=houseLeft&&x<=houseRight&&local>=leftEnd&&local<=rightEnd&&z>=nearWall-.00001&&z<=farWall)return indoors;
 // The entire lawn is walkable, including the green island between the pockets.
 if(x>=leftExit-laneWidth/2-1&&x<=rightExit+laneWidth/2+1&&z>=-39&&z<=45&&
    (z>=farWall||x<houseLeft-.18||x>houseRight+.18||z< -streetWallDepth-1.2))return outdoors;
}
// Select the connected surface using the previous height: several landings share X/Z.
export function floorElevation(x,z,previous=0){
 const floor=sharedFloor(x,z);
 if(floor===outdoors)return ground;
 if(floor!==indoors)return 0;
 x=localX(x);
 const t=Math.max(0,Math.min(1,(z-landingEnd)/(turnStart-landingEnd)));
 const offset=(x<axis?-1:1)*storey*t/2;
 let nearest=Infinity;
 for(const level of levels){
  if(x>=axis&&level===levels.at(-1)&&t>0)continue;
  const y=level+offset;
  if(Math.abs(y-previous)<Math.abs(nearest-previous))nearest=y;
 }
 if(z>=turnStart&&Math.abs(ground-previous)<Math.abs(nearest-previous))return ground;
 return nearest;
}
export function fitsStairwell(x,z,previous,radius){
 const inside=sharedFloor(x,z)===indoors;
 const local=localX(x);
 if(!inside){
  if(z< -21&&touchesBusinessCenter(x,z,radius))return false;
  if((z< -6||z>laneZ-2.2)&&parkedCars.some(car=>{
   const halfLength=car.utility?2.25:2.08;
   return Math.abs(x-car.x)<(car.parallel?halfLength:.98)+radius&&Math.abs(z-car.z)<(car.parallel?.98:halfLength)+radius;
  }))return false;
  if(x>houseRight&&x<houseRight+.91+radius&&Math.abs(z-5.45)<1.18+radius)return false;
  if(yardTrees.some(([tx,tz])=>Math.hypot(x-tx,z-tz)<.14+radius))return false;
  if(z>=farWall&&z<farWall+.51+radius&&x>houseLeft-radius&&x<houseRight+radius)
   return local>entryDoor.a[0]+radius&&local<entryDoor.b[0]-radius;
  return true;
 }
 if(z-nearWall<radius+.06&&Math.abs(local-x)>.01)return false;
 x=local;
 if(x-leftEnd<radius+.06||rightEnd-x<radius+.06)return false;
 if(z-nearWall<radius+.06&&(Math.abs(previous)>.3||x<-5.34+radius||x> -4.47-radius))return false;
 if(farWall-z<radius+.06&&(Math.abs(previous-ground)>.3||x<entryDoor.a[0]+radius||x>entryDoor.b[0]-radius))return false;
 if(z>landingEnd-radius&&z<turnStart+radius&&Math.abs(x-axis)<radius+.055)return false;
 return true;
}
