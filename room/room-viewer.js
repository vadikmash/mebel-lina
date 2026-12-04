import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {roomModel} from './room.js';
import {length} from './dimensions.js';
import {walkingControls} from './walk.js';
import {recordings} from './recordings.js';

const viewport=document.getElementById('viewport');
const status=document.getElementById('scene-status');
const viewer=document.querySelector('.viewer');
const hint=document.getElementById('walk-hint');
const walkBar=document.getElementById('walk-controls');
const planLabels=document.getElementById('plan-labels');
const mode=document.getElementById('mode');
const cameraSettings=document.getElementById('camera-settings');
const eyeInput=document.getElementById('eye-level');
const fieldInput=document.getElementById('field-of-view');
const sound=document.getElementById('sound');
const canvasLabel='Трёхмерная комната. В режиме прогулки используйте WASD или стрелки.';

function batch(source,skip){
 const bins=new Map(),sampled=new T.Group();
 source.traverse(object=>{
  if(!object.isMesh)return;
  for(let parent=object.parent; parent&&parent!==source; parent=parent.parent)if(skip?.has(parent))return;
  if(skip?.has(object.parent))return;
  const {geometry,material,castShadow,receiveShadow}=object;
  const buffer=geometry.index?geometry.toNonIndexed():geometry.clone();
  buffer.applyMatrix4(object.matrixWorld);
  const key=material.uuid+'-'+Number(castShadow)+'-'+Number(receiveShadow);
  if(material.transparent){
   const pane=new T.Mesh(buffer,material);pane.castShadow=castShadow;pane.receiveShadow=receiveShadow;
   sampled.add(pane);return;
  }
  if(!bins.has(key))bins.set(key,{parts:[],material,castShadow,receiveShadow});
  bins.get(key).parts.push(buffer);
 });
 for(const {parts,material,castShadow,receiveShadow} of bins.values()){
  const combined=new T.Mesh(parts.length===1?parts[0]:mergeGeometries(parts),material);
  combined.castShadow=castShadow;combined.receiveShadow=receiveShadow;
  if(parts.length>1)parts.forEach(part=>part.dispose());
  sampled.add(combined);
 }
 return sampled;
}

function floorContact() {
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=96;
 const ctx=canvas.getContext('2d');
 const falloff=ctx.createRadialGradient(48,48,1,48,48,48);
 falloff.addColorStop(0,'rgba(49,33,26,.36)');
 falloff.addColorStop(.52,'rgba(49,33,26,.22)');
 falloff.addColorStop(1,'rgba(49,33,26,0)');
 ctx.fillStyle=falloff;
 ctx.fillRect(0,0,96,96);
 const map=new T.CanvasTexture(canvas);
 map.colorSpace=T.SRGBColorSpace;
 const material=new T.MeshBasicMaterial({map,transparent:true,opacity:.76,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,toneMapped:false});
 const group=new T.Group();
 for(const [x,z,width,depth] of [[.72,.97,.72,.69],[.72,2.55,.72,.69],[1.35,.78,.70,1.31],[1.35,2.74,.70,1.31],[1.43,1.76,.49,.79]]){
  const patch=new T.Mesh(new T.PlaneGeometry(width,depth),material);
  patch.rotation.x=-Math.PI/2;
  patch.position.set(x,.0071,z);
  group.add(patch);
 }
 return group;
}

try{
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 const canvas=renderer.domElement;
 canvas.tabIndex=0;
 canvas.setAttribute('aria-label',canvasLabel);
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.7));
 renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFShadowMap;
 renderer.shadowMap.autoUpdate=false;
 renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=.99;
 viewport.append(canvas);
 const scene=new T.Scene();
 scene.background=new T.Color('#ded1bf');
 const pmrem=new T.PMREMGenerator(renderer);
 const roomEnvironment=new RoomEnvironment();
 const environmentMap=pmrem.fromScene(roomEnvironment,.08);
 scene.environment=environmentMap.texture;
 scene.environmentIntensity=.38;
 roomEnvironment.dispose();pmrem.dispose();
 const model=roomModel();
 model.root.updateMatrixWorld(true);
 const separate=['leftWall','rightWall','entranceEnd','balconyWall','roof','plan','luminaire'];
 const visual=Object.fromEntries(separate.map(key=>[key,batch(model[key])]));
 const world=new T.Group();
 world.scale.z=-1;
 const contacts=floorContact();
 world.add(batch(model.root,new Set(separate.map(key=>model[key]))),...Object.values(visual),contacts);
 scene.add(world);
 const hemisphere=new T.HemisphereLight('#fff1dd','#a67f61',1.14);
 scene.add(hemisphere);
 const sunlight=new T.DirectionalLight('#fff0d6',2.52);
 sunlight.position.set(-1.32,2.88,3.15);sunlight.target.position.set(.66,.62,-1.45);
 sunlight.castShadow=true;sunlight.shadow.mapSize.set(2048,2048);
 Object.assign(sunlight.shadow.camera,{left:-3.6,right:3.6,top:3.6,bottom:-3.6,near:.1,far:15});
 sunlight.shadow.normalBias=.007;sunlight.shadow.bias=-.0002;sunlight.shadow.radius=2.7;
 scene.add(sunlight,sunlight.target);
 const roomFill=new T.PointLight('#fff0dd',5.4,7,2);roomFill.position.set(-.31,2.29,-3.54);scene.add(roomFill);
 const glowing=[];
 function localLamp(x,y,z,power,color){
  const light=new T.PointLight(color,power,2.4,2);
  light.position.copy(model.run.localToWorld(new T.Vector3(x,y,z)));
  light.position.z*=-1;
  scene.add(light);glowing.push([light,power]);
 }
 localLamp(-1.386,1.052,.203,4.0,'#ffd3a0');
 localLamp(1.386,1.052,.203,4.6,'#ffc079');
 localLamp(.171,.466,.194,1.65,'#ffc58e');
 localLamp(0,2.125,.74,8.0,'#ffb96e');
 const camera=new T.PerspectiveCamera(42,1,.025,40);
 const walkCamera=new T.PerspectiveCamera(Number(fieldInput.value),1,.023,35);
 const walkPose=new T.Object3D();
 const walkDirection=new T.Vector3();
 const ortho=new T.OrthographicCamera(-1,1,1,-1,.025,30);
 const orbit=new OrbitControls(camera,canvas);
 orbit.minDistance=2.2;orbit.maxDistance=20;orbit.maxPolarAngle=Math.PI*.48;orbit.enablePan=false;
 let view='overview',evening=false,initialized=false,leavingFullscreen=false;
 function setVisibility(){
  const v=visual,c=camera.position;
  const newState={
   leftWall:view==='walk'||view==='overview'&&c.x>=-1.6,
   rightWall:view==='walk'||view==='overview'&&c.x<=1.6,
   entranceEnd:view==='walk'||view==='overview'&&-c.z<=length,
   balconyWall:view==='walk'||view==='overview'&&-c.z>=0,
   roof:view==='walk',
   plan:view==='plan',
   luminaire:view!=='plan'
  };
  if(Object.keys(newState).some(key=>v[key].visible!==newState[key])){
   for(const key of Object.keys(newState))v[key].visible=newState[key];
   renderer.shadowMap.needsUpdate=true;
  }
 }
 function paint(){
  setVisibility();
  contacts.visible=view!=='plan';
  if(view==='walk'){
   walkCamera.position.set(walkPose.position.x,walkPose.position.y,-walkPose.position.z);
   walkDirection.set(0,0,-1).applyQuaternion(walkPose.quaternion);walkDirection.z*=-1;
   walkCamera.lookAt(walkDirection.add(walkCamera.position));
   walkCamera.rotateZ(walkPose.rotation.z);
  }
  renderer.render(scene,view==='walk'?walkCamera:view==='plan'?ortho:camera);
 }
 const movement=walkingControls({
  canvas,camera:walkPose,paint,notch:model.notch,collision:model.collision,footstepSamples:recordings,
  onExit:()=>{
   setView('overview');
   leaveFullscreen();
  },
  onLockChange(locked){
   const wasLocked=viewport.classList.contains('is-locked');
   hint.textContent=locked?'WASD · пробел — прыжок · Esc — выход':'Клик — обзор мышью · пробел — прыжок';
   viewport.classList.toggle('is-locked',locked);
   if(wasLocked&&!locked)leaveFullscreen();
  }
 });
 function fitOverview(){
  const aspect=viewport.clientWidth/viewport.clientHeight;
  const factor=1.15*Math.max(1,1.16/aspect);
  camera.position.set(-3.9*factor,4.65*factor,-2.36-4.92*factor);
  orbit.target.set(0,.41,-2.38);
  orbit.update();
 }
 function fitWalk(){
  walkCamera.fov=Number(fieldInput.value);
  document.getElementById('fov-value').value=walkCamera.fov+'°';
  walkCamera.updateProjectionMatrix();
 }
 function lightPreset(){
  const firstPerson=view==='walk';
  renderer.toneMappingExposure=firstPerson?1.06:.99;
  sunlight.intensity=evening?.12:firstPerson?1.76:2.52;
  sunlight.color.set(evening?'#a1b7df':firstPerson?'#fff5e7':'#fff0d6');
  hemisphere.intensity=evening?.49:firstPerson?1.21:1.14;
  scene.environmentIntensity=evening?.16:firstPerson?.46:.38;
  scene.background.set(firstPerson?(evening?'#3e4c62':'#c6def0'):(evening?'#555963':'#ded1bf'));
  roomFill.intensity=evening?3.3:5.4;
  glowing.forEach(([light,power])=>light.intensity=power*(evening?1.8:firstPerson?.56:1));
 }
 function resize(){
  const w=viewport.clientWidth,h=viewport.clientHeight,aspect=w/h;
  renderer.setSize(w,h,false);
  for(const cam of [camera,walkCamera]){
   cam.aspect=aspect;
   cam.updateProjectionMatrix();
  }
  fitWalk();
  const vertical=Math.max(3.43,1.93/aspect), horizontal=vertical*aspect;
  Object.assign(ortho,{left:-horizontal,right:horizontal,top:vertical,bottom:-vertical});
  ortho.position.set(0,9,-2.39);
  ortho.up.set(0,0,-1);
  ortho.lookAt(0,0,-2.39);
  ortho.updateProjectionMatrix();
  if(!initialized){initialized=true;fitOverview();}
  paint();
 }
 function setView(next){
  const previous=view;
  if(previous==='walk')movement.stop();
  view=next;
  orbit.enabled=view==='overview';
  viewport.classList.toggle('is-walking',view==='walk');
  viewport.classList.toggle('is-plan',view==='plan');
  walkBar.hidden=view!=='walk';
  cameraSettings.hidden=view!=='walk';
  lightPreset();
  hint.hidden=view!=='walk';
  planLabels.hidden=view!=='plan';
  status.hidden=true;
  for(const button of document.querySelectorAll('[data-view]'))button.setAttribute('aria-pressed',String(button.dataset.view===view));
  if(view==='walk'){canvas.focus({preventScroll:true});movement.start()}
  if(view==='overview'&&previous==='overview')fitOverview();
  renderer.shadowMap.needsUpdate=true;
  paint();
 }
 orbit.addEventListener('change',()=>{if(view==='overview'&&initialized)paint()});
 function desktopActivation(event){
  return event.pointerType!=='touch'&&window.matchMedia('(any-pointer: fine)').matches;
 }
 document.querySelectorAll('[data-view]').forEach(button=>button.onclick=event=>{
  setView(button.dataset.view);
  if(view==='walk'&&desktopActivation(event))movement.capture();
 });
 document.getElementById('reset').onclick=()=>{
  movement.reset();
  canvas.focus({preventScroll:true});
 };
 document.getElementById('jump').onclick=()=>{
  canvas.focus({preventScroll:true});
  movement.jump();
 };
 eyeInput.oninput=()=>{
  movement.setEyeLevel(Number(eyeInput.value)/100);
  document.getElementById('eye-value').value=eyeInput.value+' см';
 };
 fieldInput.oninput=()=>{fitWalk();paint()};
 sound.onclick=()=>{
  const playing=sound.getAttribute('aria-pressed')!=='true';
  sound.setAttribute('aria-pressed',String(playing));
  movement.setMuted(!playing);
 };
 mode.onclick=()=>{
  evening=!evening;
  lightPreset();
  mode.setAttribute('aria-pressed',String(evening));
  renderer.shadowMap.needsUpdate=true;
  paint();
 };
 const fullscreen=document.getElementById('fullscreen');
 if(!viewport.requestFullscreen)fullscreen.hidden=true;
 async function leaveFullscreen(){
  if(document.fullscreenElement!==viewport||leavingFullscreen)return;
  leavingFullscreen=true;
  try{await document.exitFullscreen()}
  catch{}
  finally{leavingFullscreen=false}
 }
 async function toggleFullscreen(event){
  if(document.fullscreenElement===viewport){
   await leaveFullscreen();
   return;
  }
  if(!viewport.requestFullscreen)return;
  if(view!=='walk')setView('walk');
  canvas.focus({preventScroll:true});
  // Fullscreen consumes the gesture, so capture the mouse first.
  if(desktopActivation(event))movement.capture();
  try{await viewport.requestFullscreen()}
  catch{document.getElementById('export-status').textContent='Полноэкранный режим недоступен.'}
 }
 fullscreen.onclick=toggleFullscreen;
 document.addEventListener('keydown',event=>{
  if(event.code!=='KeyF'||event.repeat||event.ctrlKey||event.metaKey||event.altKey||
     event.target?.closest?.('input:not([type=range]), textarea, select, [contenteditable=true]'))return;
  event.preventDefault();
  toggleFullscreen(event);
 });
 document.addEventListener('fullscreenchange',()=>{
  if(document.fullscreenElement!==viewport&&document.pointerLockElement===canvas){
   document.exitPointerLock();
  }
  resize();
 });
 const save=document.getElementById('save');
 save.onclick=async()=>{
  save.disabled=true;
  const message=document.getElementById('export-status');
  try{
   const exportRoot=model.root.clone(true);
   exportRoot.scale.z=-1;
   const outlines=exportRoot.getObjectByName(model.plan.name);
   outlines?.removeFromParent();
   const data=await new GLTFExporter().parseAsync(exportRoot,{binary:true,maxTextureSize:1536});
   const url=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}));
   const link=document.createElement('a');link.href=url;link.download='komnata-u-balkona.glb';link.click();
   setTimeout(()=>URL.revokeObjectURL(url),2000);
   message.textContent='Модель сохранена.';
  }catch(error){message.textContent='Экспорт не удался.';console.error(error)}
  finally{save.disabled=false}
 };
 new ResizeObserver(resize).observe(viewport);
 renderer.shadowMap.needsUpdate=true;
 resize();setView('overview');
}catch(error){status.hidden=false;status.textContent='Для просмотра комнаты нужен браузер с WebGL.';console.error(error)}
