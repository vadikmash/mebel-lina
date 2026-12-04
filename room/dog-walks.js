import * as T from 'three';

// Both walks use the same clock. A dog can arrive first and wait while the
// other finishes its run, even if the player looks away during the approach.
function walk(seconds,...points){
 const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)));
 return {seconds,curve,length:curve.getLength()};
}
const wait=(seconds,activity='watch')=>({seconds,activity});
const nearStart=[-3.5,4.15],farStart=[-5,22.55];
const meetingX=1.65,spacing=.90,meetingZ=4;
function greeting(x,first){
 // A short parallel U-turn exchanges who is following whom.
 return [wait(4,first?'greet':'watch'),
  walk(2,[x,meetingZ],[x+.26,meetingZ],[x+.40,meetingZ+.25],
   [x+.26,meetingZ+.50],[x,meetingZ+.50]),
  wait(4,first?'watch':'greet')];
}
const near=[
 walk(7,nearStart,[-1.4,4.18],[1.2,3.8],[3.5,4.05],[5.1,3.2],[5.9,2.7]),
 wait(4,'ground'),
 walk(9,[5.9,2.7],[6.5,2.25],[5.4,1.7],[1.2,2.1],[-.4,3.48],[.5,4],[meetingX,meetingZ]),
 wait(4,'ground'),
 ...greeting(meetingX,false),
 wait(2),
 walk(9,[meetingX,4.50],[.6,4.63],[-2.8,4.3],[-5.7,4.1],[-7.6,3.6],[-8.9,3.3]),
 wait(5,'ground'),
 walk(10,[-8.9,3.3],[-9.8,3],[-9.7,1.6],[-6.3,1.55],[-5.6,3.4],[-4.8,4.1],nearStart)
];
const followerX=meetingX-spacing;
const far=[
 walk(8,farStart,[-2.3,22.58],[1.2,22.35],[4.3,22.60],[6.1,22.83]),
 wait(4,'ground'),
 // Cross the lot through the empty parking bay, then the gap between cars.
 walk(12,[6.1,22.83],[6.7,22.74],[6,22.43],[.2,22.52],[-3.65,22.45],
  [-3.85,21.4],[-3.85,18],[-3.1,14],[-2.84,10],[-2.84,7.8],
  [-2.7,6.1],[-2,4.45],[-.6,4],[followerX,meetingZ]),
 ...greeting(followerX,true),
 walk(12,[followerX,4.50],[-.8,4.50],[-2.8,5.7],[-2.84,7.8],[-2.84,10],
  [-3.1,14],[-3.85,18],[-3.85,21.3],[-4.1,22.35],[-5.6,22.55]),
 wait(4),
 walk(6,[-5.6,22.55],[-7.2,22.7],[-8.2,22.8],[-8.5,22.35],[-7.35,22.34]),
 wait(2,'ground'),
 walk(2,[-7.35,22.34],[-6.4,22.48],farStart)
];

function groundHeight(z){
 if(z>=22.05)return -7.85;
 if(z>=7.6)return -7.95;
 if(z>6.5||z<4.6)return -8.01;
 return -7.87;
}

export function followDogWalk(dog,index){
 const track=index===0?near:far;
 let lastPath;
 const paths=track.map(segment=>{
  if(segment.curve)lastPath=segment;
  return lastPath;
 });
 const period=track.reduce((sum,segment)=>sum+segment.seconds,0);
 const pos=new T.Vector3(),forward=new T.Vector3();
 return function update(t){
  let elapsed=t%period,segmentIndex=0;
  while(elapsed>=track[segmentIndex].seconds){
   elapsed-=track[segmentIndex++].seconds;
  }
  const segment=track[segmentIndex],moving=Boolean(segment.curve);
  // Holds inherit the exact end position and heading of the previous run.
  const path=paths[segmentIndex];
  const u=elapsed/segment.seconds;
  const fraction=moving?u*u*(3-2*u):1;
  path.curve.getPointAt(fraction,pos);
  path.curve.getTangentAt(fraction,forward);
  dog.root.position.set(pos.x,groundHeight(pos.z),pos.z);
  dog.root.rotation.y=Math.atan2(-forward.z,forward.x);
  const speed=moving?6*u*(1-u)*path.length/segment.seconds:0;
  const stride=path.length*fraction*6.8;
  const gait=Math.min(speed,1);
  dog.body.position.y=.045*gait*Math.abs(Math.sin(stride));
  for(const {leg,phase} of dog.legs)leg.rotation.z=gait*phase*.64*Math.sin(stride);
  const sniff=segment.activity==='ground'||segment.activity==='greet';
  const blend=sniff?T.MathUtils.smoothstep(Math.min(elapsed,segment.seconds-elapsed),0,.45):0;
  const greetingTilt=index===0?.68:.27;
  const depth=segment.activity==='ground'?1.68:greetingTilt;
  dog.head.rotation.z=-blend*(depth+.06*Math.sin(t*9));
  dog.head.rotation.y=blend*.16*Math.sin(t*4);
  dog.tail.rotation.x=(moving?.28:.46)*Math.sin(t*(sniff?9:6)+index);
 };
}
