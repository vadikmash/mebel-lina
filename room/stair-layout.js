// Plan coordinates in metres. Heights are relative to apartment 24 on floor two.
export const storey=2.70,ground=-1.5*storey,streetLift=ground+7.87;
export const nearWall=5.78,landingEnd=7.36,risers=8,tread=.28;
export const turnStart=landingEnd+risers*tread,farWall=turnStart+1.32;
export const leftEnd=-5.74,rightEnd=-2.83,axis=(leftEnd+rightEnd)/2;
export const levels=[-storey,0,storey,2*storey];
export const entryDoor={id:'street',name:'Дверь подъезда',a:[axis-.60,farWall],b:[axis+.60,farWall],
 head:2.08,angle:Math.PI*.49,closed:true,leafThickness:.065};
const indoors={id:'stairs',finish:'tile'},outdoors={id:'outside',finish:'tile'};
export function sharedFloor(x,z){
 if(x>=leftEnd&&x<=rightEnd&&z>=nearWall-.00001&&z<=farWall)return indoors;
 if((z>=farWall&&z<=13.8&&Math.abs(x)<=12.32)||
    (Math.abs(Math.abs(x)-11.3)<=1.03&&z>=-5.55&&z<=12)||
    (z>=-6.33&&z<=-4.77&&Math.abs(x)<=12.32))return outdoors;
}
// Select the connected surface using the previous height: several landings share X/Z.
export function floorElevation(x,z,previous=0){
 const floor=sharedFloor(x,z);
 if(floor===outdoors)return ground;
 if(floor!==indoors)return 0;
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
 if(!inside){
  if(z>=farWall&&z<farWall+.51+radius&&x>-10-radius&&x<9.85+radius)
   return x>entryDoor.a[0]+radius&&x<entryDoor.b[0]-radius;
  return true;
 }
 if(x-leftEnd<radius+.06||rightEnd-x<radius+.06)return false;
 if(z-nearWall<radius+.06&&(Math.abs(previous)>.3||x<-5.34+radius||x> -4.47-radius))return false;
 if(farWall-z<radius+.06&&(Math.abs(previous-ground)>.3||x<entryDoor.a[0]+radius||x>entryDoor.b[0]-radius))return false;
 if(z>landingEnd-radius&&z<turnStart+radius&&Math.abs(x-axis)<radius+.055)return false;
 return true;
}
