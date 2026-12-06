import {localize} from './language.js';
import {ground,streetLift,businessCenter,yardTrees,sections,axis,farWall} from './stair-layout.js';
import * as T from 'three';
import {texture} from './furniture.js';
import {courtyardResidents} from './courtyard.js';
import {addStreetLayout} from './street.js';

export function windowView(batch){
 const street=new T.Group();
 const exterior=new T.Group();
 exterior.visible=false;
 exterior.position.y=streetLift;
 const building=new T.Group();
 const palettes=[];
 function finish(day,night){
  const material=new T.MeshBasicMaterial({color:day,toneMapped:false});
  palettes.push({material,day,night});
  return material;
 }
 const cube=new T.BoxGeometry();
 function box(material,x,y,z,width,height,depth,parent=building){
  const mesh=new T.Mesh(cube,material);
  mesh.position.set(x,y,z);
  mesh.scale.set(width,height,depth);
  parent.add(mesh);
 }

 const white=finish('#ece9df','#56657c');
 const side=finish('#d4d7d1','#434e67');
 const seams=finish('#d9d8d0','#505e73');
 const yellow=finish('#d7ba45','#78623e');
 const frame=finish('#263743','#1c2537');
 const glass=[
  finish('#54768d','#28364c'),
  finish('#66899c','#354761'),
  finish('#476479','#202d42'),
  finish('#6d8795','#b89560'),
  finish('#587487','#e0bc79')
 ];
 const lawn=finish('#829472','#2e4544');
 box(lawn,0,-8.25,8,140,.4,106,street);
 // Lower floors beneath the player's apartment occlude the rear walkway.
 const slabBottom=-.09;
 box(side,-1.85,(ground+slabBottom)/2-streetLift,-2.84,7.8,slabBottom-ground,5.68,street);
 addStreetLayout(street,box,finish);

 // Looking toward the Kupriyanova Street facade, with its yellow portal and glass bays.
 building.position.z=businessCenter.z;
 building.rotation.y=businessCenter.angle;
 street.add(building);
 box(side,-1.5,-1.45,4.4,19,13.1,8.8);
 box(white,-1.5,-1.45,-.012,19,13.1,.02);
 box(yellow,-1.5,4.35,-.05,19,.49,.18);
 box(yellow,-1.5,-5.58,-.07,15.8,4.4,.22);
 box(frame,-2.05,-5.63,-.23,6,4.25,.25);
 box(yellow,-4.93,-5.68,-.90,.33,4.52,1.55);
 box(yellow,.76,-5.68,-.90,.33,4.52,1.55);
 box(frame,-1.5,5.48,1.55,9.5,.75,2.7);
 box(side,7.3,-2.25,7.25,6,11.5,6);
 box(yellow,8.04,3.8,4.4,.12,.48,8.8);
 for(let y=-3.1;y<4.2;y+=.43){
  box(seams,-1.5,y,-.028,18.98,.017,.015);
 }

 function pane(x,y,z,width,height,index,sideWall=false){
  const depth=.07;
  if(sideWall){
   box(frame,x,y,z,depth,height+.16,width+.16);
   box(glass[index],x+depth/2,y,z,depth,height,width);
  }else{
   box(frame,x,y,z,width+.16,height+.16,depth);
   box(glass[index],x,y,z-depth/2,width,height,depth);
  }
 }
 for(let floor=0;floor<5;floor++){
  const y=-6.66+floor*2.24;
  for(let column=0;column<10;column++){
   if(column===1||column===7||(floor<2&&column>=3&&column<=5))continue;
   pane(-9.85+1.83*column,y,-.05,.60,1.44,(column*7+floor*3)%glass.length);
  }
  for(let column=0;column<4;column++){
   pane(8.04,y,1.12+column*1.72,.65,1.42,(column+floor*2)%glass.length,true);
  }
  for(let column=0;column<2;column++){
   pane(10.34,y,5.23+column*2.12,.60,1.42,(floor+column*2)%glass.length,true);
   pane(8.67+column*.98,y,4.20,.54,1.36,(floor*2+column)%glass.length);
  }
 }
 for(const x of [-8.35,2.23]){
  box(frame,x,-1.14,-.16,1.46,10.45,.15);
  for(let row=0;row<12;row++)pane(x,-5.85+row*.86,-.26,1.22,.66,(row*3)%glass.length);
 }
 box(frame,-1.5,3.57,-.13,18.75,.95,.1);
 for(let bay=0;bay<19;bay++)pane(-10.31+bay*.98,3.57,-.21,.84,.73,bay%3);
 for(let row=0;row<4;row++){
  for(let column=0;column<6;column++)pane(-4.3+column*.89,-7.2+row*.92,-.39,.76,.76,(row+column)%glass.length);
 }

 const trunk=finish('#6b6253','#3d3b3c');
 const leaves=[finish('#6c8958','#344a47'),finish('#879b63','#3c5350'),finish('#59734e','#293e40')];
 const crown=new T.IcosahedronGeometry(1,1);
 for(const [x,z,size] of [[-8,2.4,.84],[-4.8,7.00,.60],[-1.8,3.05,.74],[2.5,3.15,.55],[6.8,6.95,.71],[10,2.6,.69]]){
  for(const [i,offset] of [-.62,0,.54].entries()){
   const foliage=new T.Mesh(crown,leaves[i]);
   foliage.position.set(x+offset*size,-8.01+size*.31,z+.1*i);
   foliage.scale.set(size*.64,size*(i===1?.71:.48),size*.55);
   foliage.rotation.y=x+i;
   street.add(foliage);
  }
 }

 // Cluster low flowering plants and shrubs between the entrance paths.
 const soil=finish('#695744','#3a3530');
 const petals=['#dc9851','#ddd6a2','#ac6471'].map(c=>finish(c,'#615254'));
 function clump(material,x,y,z,w,h,d){
  const plant=new T.Mesh(crown,material);
  plant.position.set(x,y,-z);
  plant.scale.set(w,h,d);
  plant.rotation.y=x*3;
  street.add(plant);
 }
 for(const {offset,index} of sections){
  const pathX=axis+offset,z=farWall+2.25;
  box(soil,pathX+4,-7.87,-z,4.7,.09,1.5,street);
  for(let i=0;i<30;i++){
   const x=pathX+1.92+(i%10)*.46,az=z+(Math.floor(i/10)-1)*.43;
   clump(leaves[i%3],x,-7.72,az,.23,.17,.22);
   for(let j=0;j<3;j++){
    const angle=i+j*2.1;
    clump(petals[(i+index+4)%3],x+.12*Math.cos(angle),-7.55,az+.11*Math.sin(angle),.078,.06,.073);
   }
  }
  for(const [dx,dz,size] of [[-2.8,.4,.66],[-1.85,.22,.52],[8.2,0,.8],[9.4,.4,.65]]){
   for(let i=0;i<3;i++)clump(leaves[i],pathX+dx+(i-1)*.28,-7.89+size*.51,z+dz+.12*Math.sin(i),size*.69,size*.67,size*.76);
  }
 }
 for(const [x,z,height] of yardTrees){
  const base=ground-streetLift;
  box(trunk,x,base+height*.31,-z,.25,height*.64,.25,street);
  for(let i=0;i<5;i++){
   const angle=i*2.39;
   const foliage=new T.Mesh(crown,leaves[i%3]);
   foliage.position.set(x+Math.cos(angle)*height*.15,base+height*(.61+i*.066),-z+Math.sin(angle)*height*.15);
   foliage.scale.set(height*.25,height*.28,height*.25);street.add(foliage);
  }
 }

 for(const [x,z,height] of [[-13,19,4.9],[12,21,5.5],[17,28,5.7],[-18,23,5.4],[-22,26,6.1],[20,35,6.1]]){
  box(trunk,x,-8+height*.3,z,.29,height*.6,.29,street);
  for(let lobe=0;lobe<3;lobe++){
   const foliage=new T.Mesh(crown,leaves[lobe]);
   foliage.position.set(x+(lobe-1)*height*.22,-8+height*(lobe===1?.79:.67),z);
   foliage.scale.set(height*.28,height*.31,height*.29);
   street.add(foliage);
  }
 }

 for(let i=0;i<32;i++){
  const foliage=new T.Mesh(crown,leaves[i%3]);
  const height=2.4+(i*17%11)*.19;
  foliage.position.set(-58+i*3.7,-8+height*.56,49+(i*13%9));
  foliage.scale.set(2.7,height,2.4);
  street.add(foliage);
 }

 const signMap=texture(768,80,(ctx,w,h)=>{
  ctx.clearRect(0,0,w,h);
  ctx.fillStyle='#ffdc63';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.font='bold 59px sans-serif';
  ctx.fillText(localize('ALMAZ BUSINESS CENTER','БИЗНЕС-ЦЕНТР АЛМАЗ'),w/2,h/2+2);
 });
 const sign=new T.Mesh(new T.PlaneGeometry(9.1,.63),
  new T.MeshBasicMaterial({map:signMap,transparent:true,toneMapped:false}));
 sign.position.set(-1.5,5.48,.195);
 sign.rotation.y=Math.PI;
 building.add(sign);
 street.updateMatrixWorld(true);
 exterior.add(batch(street));

 const skyMaterial=new T.ShaderMaterial({
  side:T.BackSide,
  depthWrite:false,
  uniforms:{horizon:{value:new T.Color()},zenith:{value:new T.Color()}},
  vertexShader:`
   varying vec3 skyDirection;
   void main(){
    skyDirection=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
   }`,
  fragmentShader:`
   varying vec3 skyDirection;
   uniform vec3 horizon;
   uniform vec3 zenith;
   void main(){
    float altitude=smoothstep(-0.08,0.65,normalize(skyDirection).y);
    gl_FragColor=vec4(mix(horizon,zenith,altitude),1.0);
    #include <colorspace_fragment>
   }`
 });
 const sky=new T.Mesh(new T.SphereGeometry(82,32,16),skyMaterial);
 sky.renderOrder=-1;
 exterior.add(sky);

 function orb(isMoon){
  const map=texture(256,256,(ctx,w,h)=>{
   const center=w/2;
   const glow=ctx.createRadialGradient(center,center,26,center,center,center);
   glow.addColorStop(0,isMoon?'rgba(181,208,255,.35)':'rgba(255,235,171,.70)');
   glow.addColorStop(.38,isMoon?'rgba(181,208,255,.10)':'rgba(255,223,142,.22)');
   glow.addColorStop(1,'rgba(255,232,174,0)');
   ctx.fillStyle=glow;
   ctx.fillRect(0,0,w,h);
   ctx.beginPath();
   ctx.arc(center,center,32,0,Math.PI*2);
   ctx.fillStyle=isMoon?'#e7effc':'#fff4c8';
   ctx.fill();
   if(isMoon){
    ctx.clip();
    ctx.fillStyle='#b9c9e2';
    for(const [x,y,rx,ry] of [[121,116,8,7],[135,132,10,7],[118,144,6,5],[141,112,5,4]]){
     ctx.beginPath();
     ctx.ellipse(x,y,rx,ry,-.35,0,Math.PI*2);
     ctx.fill();
    }
   }
  });
  const sprite=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false,toneMapped:false}));
  sprite.position.set(isMoon?-10:-11,isMoon?15.7:15.2,48);
  sprite.scale.setScalar(isMoon?5.5:7);
  exterior.add(sprite);
  return sprite;
 }
 const sun=orb(false);
 const moon=orb(true);

 return {
  scene:exterior,
  update:courtyardResidents(exterior,finish),
  setLighting(evening){
   for(const {material,night,day} of palettes)material.color.set(evening?night:day);
   skyMaterial.uniforms.horizon.value.set(evening?'#526789':'#d0e3ef');
   skyMaterial.uniforms.zenith.value.set(evening?'#182b4b':'#6aa8d8');
   sun.visible=!evening;
   moon.visible=evening;
  }
 };
}
