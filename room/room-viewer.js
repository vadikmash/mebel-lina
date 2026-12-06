import {locale,localize} from './language.js';
import {peepholeView} from './peephole.js';
import {makeStairwell} from './stairwell.js';
import {sections,leftExit,rightExit,ground} from './stair-layout.js';
import * as T from 'three';
import {Line2} from 'three/addons/lines/Line2.js';
import {LineGeometry} from 'three/addons/lines/LineGeometry.js';
import {LineMaterial} from 'three/addons/lines/LineMaterial.js';
import {OutlinePass} from 'three/addons/postprocessing/OutlinePass.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import bookSpinesUrl from './book-spines.jpg';
import coatUrl from './hall-coats.jpg';
import printUrl from './hall-print.jpg';
import tapestryUrl from './tapestry.jpg';
import {rugs,setupBudget} from './budget.js';
import {furniturePicker} from './furniture-picker.js';
import {roomModel} from './room.js';
import {makeTelevision} from './furniture.js';
import {beds,center,livingRug,onLivingRug,rooms} from './dimensions.js';
import {createDoorDisplay,doorwayTarget,openingTarget} from './interaction.js';
import {walkFixtures} from './walk-fixtures.js';
import {createWalkCollision,walkingControls} from './walk.js';
import {roomActions} from './room-actions.js';
import {footsteps} from './footsteps.js';
import {recordings} from './recordings.js';
import {windowView} from './window-view.js';

const viewport=document.getElementById('viewport');
const status=document.getElementById('scene-status');
const viewer=document.querySelector('.viewer');
const hint=document.getElementById('walk-hint');
const feedback=document.getElementById('walk-feedback');
const walkBar=document.getElementById('walk-controls');
const planLabels=document.getElementById('plan-labels');
const mode=document.getElementById('mode');
const cameraSettings=document.getElementById('camera-settings');
const eyeInput=document.getElementById('eye-level');
const fieldInput=document.getElementById('field-of-view');
const sound=document.getElementById('sound');
const canvasLabel=localize('3D apartment. Use WASD or the arrow keys to move, Space to jump, H to leave a pile, and E to interact.','Трёхмерная квартира. WASD или стрелки — движение, пробел — прыжок, H — навалить кучу, E — взаимодействие.');
const connectBudget=setupBudget();
const sceneStorageKey='mebel-lina.apartment';
let saved={};
try{
 const state=JSON.parse(localStorage.getItem(sceneStorageKey));
 if(state&&typeof state==='object'&&!Array.isArray(state))saved=state;
}catch{}

function saveState(changes){
 saved={...saved,...changes};
 try{localStorage.setItem(sceneStorageKey,JSON.stringify(saved))}catch{}
}

function batch(source,skip){
 const bins=new Map(),sampled=new T.Group();
 source.traverse(object=>{
  if(!object.isMesh)return;
  for(let parent=object.parent; parent&&parent!==source; parent=parent.parent)if(skip?.has(parent))return;
  if(skip?.has(object.parent))return;
  const {geometry,material,castShadow,receiveShadow}=object;
  const buffer=geometry.index?geometry.toNonIndexed():geometry.clone();
  buffer.applyMatrix4(object.matrixWorld);
  const kind=object.userData.budgetKind??'';
  let parent=object;
  while(parent!==source&&!parent.userData.furnitureId)parent=parent.parent;
  const furnitureId=parent.userData.furnitureId;
  const key=kind+'-'+(furnitureId??'')+material.uuid+'-'+Number(castShadow)+'-'+Number(receiveShadow);
  if(material.transparent){
   const pane=new T.Mesh(buffer,material);pane.castShadow=castShadow;pane.receiveShadow=receiveShadow;
   sampled.add(pane);return;
  }
  if(!bins.has(key))bins.set(key,{parts:[],material,castShadow,receiveShadow,kind,furnitureId});
  bins.get(key).parts.push(buffer);
 });
 for(const {parts,material,castShadow,receiveShadow,kind,furnitureId} of bins.values()){
  const combined=new T.Mesh(parts.length===1?parts[0]:mergeGeometries(parts),material);
  combined.userData.budgetKind=kind;
  combined.userData.furnitureId=furnitureId;
  combined.castShadow=castShadow;combined.receiveShadow=receiveShadow;
  if(parts.length>1)parts.forEach(part=>part.dispose());
  sampled.add(combined);
 }
 return sampled;
}

function createRugOutline(){
 const {width,depth}=livingRug;
 const x=width/2,z=depth/2;
 const geometry=new LineGeometry();
 geometry.setPositions([-x,0,-z,x,0,-z,x,0,z,-x,0,z,-x,0,-z]);
 const border=new T.Group();
 border.position.y=.012;
 for(const [color,linewidth] of [['#69431c',6],['#ffdb71',3]]){
  const material=new LineMaterial({color,linewidth,side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false});
  const line=new Line2(geometry,material);
  line.renderOrder=100+border.children.length;
  border.add(line);
 }
 border.visible=false;
 return border;
}

async function initialize(){
status.textContent=localize('Loading the 3D apartment…','Загружается 3D-квартира…');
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
 const loader=new T.TextureLoader();
 const [tapestryMap,spinesMap,coatMap,printMap,...rugMaps]=await Promise.all([tapestryUrl,bookSpinesUrl,coatUrl,printUrl,...rugs.map(rug=>rug.image)].map(url=>loader.loadAsync(url)));
 for(const map of [tapestryMap,spinesMap,coatMap,printMap,...rugMaps])map.colorSpace=T.SRGBColorSpace;
 for(const map of rugMaps)map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const model=roomModel(tapestryMap,spinesMap,rugMaps[0],coatMap,printMap);
 model.root.updateMatrixWorld(true);
 const separate=['partitions','exterior','openings','roof','plan','balconyGroup'];
 const leaves=new Set(model.doorModels.map(({leaf,outline})=>[leaf,outline]).flat());
 const visual=Object.fromEntries(separate.filter(key=>key!=='balconyGroup').map(key=>[key,batch(model[key],leaves)]));
 const movingPanels=new Set(model.sliders.map(({panel})=>panel));
 visual.balconyGroup=batch(model.balconyGroup,movingPanels);
 const sliders=model.sliders.map(slider=>({...slider,visual:batch(slider.panel)}));
 for(const slider of sliders)visual.balconyGroup.add(slider.visual);
 const world=new T.Group();
 world.scale.z=-1;
 const shelfGroups=[];
 model.root.traverse(object=>{if(object.userData.budgetKind==='shelf')shelfGroups.push(object)});
 const shelfDisplays=shelfGroups.map(group=>{
  const display=group.clone();
  group.matrixWorld.decompose(display.position,display.quaternion,display.scale);
  const brackets=display.children[1];
  brackets.raycast=()=>brackets.visible;
  world.add(display);
  return display;
 });
 const shelfMaterial=shelfGroups[0].children[0].material.clone();
 const grain=shelfMaterial.map;
 const {slot,models}=model.bedModels;
 const bedDisplays=Object.fromEntries(Object.entries(models).map(([id,bed])=>[id,batch(bed)]));
 const bedDisplay=new T.Group();
 let selectedBed='original',committedBed=selectedBed;
 slot.clear();
 slot.add(models[selectedBed]);
 bedDisplay.add(bedDisplays[selectedBed]);
 const {slot:deskSlot,models:deskModels}=model.deskModels;
 const deskDisplays=Object.fromEntries(Object.entries(deskModels).map(([id,desk])=>[id,batch(desk)]));
 const deskDisplay=new T.Group();
 let selectedDesk='original';
 deskSlot.clear();
 deskSlot.add(deskModels[selectedDesk]);
 deskDisplay.add(deskDisplays[selectedDesk]);
 const {slot:rackSlot,models:rackModels}=model.rackModels;
 const rackDisplays=Object.fromEntries(Object.entries(rackModels).map(([id,rack])=>[id,batch(rack)]));
 const rackDisplay=new T.Group();
 let selectedRack='original';
 rackSlot.clear();
 rackSlot.add(rackModels[selectedRack]);
 rackDisplay.add(rackDisplays[selectedRack]);
 const fixtureObjects=model.fixtureControls.map(control=>control.object);
 const interior=batch(model.root,new Set([...separate.map(key=>model[key]),...shelfGroups,...fixtureObjects,model.kitchen.moving,model.rug.group,model.sleeper.group,model.curtains.group,slot,deskSlot,rackSlot]));
 const rugDisplay=model.rug.group.clone();
 const television=makeTelevision(()=>{updateWalkFixtures();renderer.shadowMap.needsUpdate=true;actions.invalidateAim();paint()});
 const movingFixtures=model.fixtureControls.filter(control=>control.movingFixture).map(control=>control.object);
 const fixedFixtures=walkFixtures(model.root,[model.root],new Set([...movingFixtures,...shelfGroups,slot,model.kitchen.moving,model.sleeper.group]));
 world.add(interior,model.kitchen.moving,...fixtureObjects,rugDisplay,bedDisplay,deskDisplay,rackDisplay,television.root,model.sleeper.group,model.curtains.group,...Object.values(visual));
 const rugOutline=createRugOutline();
 rugOutline.raycast=()=>false; // The selection overlay is never a walking interaction target.
 rugDisplay.add(rugOutline);
 const purchaseObjects={
  desk:[deskDisplay],
  rack:[rackDisplay],
  shelf:shelfDisplays,
  bed:[bedDisplay],
  tv:[television.panel],
  mount:[television.mount]
 };
 for(const display of shelfDisplays)display.children[0].material=shelfMaterial;
 let listKind,outline,picker;
 function highlightPurchase(kind){
  listKind=kind;
  paint();
 }
 let selectedRug=rugs[0];
 const outside=windowView(batch);
 function createMirror({face,range}){
  const {depth,height,width}=face.geometry.parameters;
  const mirror=new Reflector(new T.PlaneGeometry(depth,height),{
   color:0xf1f5f4,textureWidth:512,textureHeight:768,clipBias:.001
  });
  const renderReflection=mirror.onBeforeRender;
  mirror.onBeforeRender=function(renderer,scene,camera,...args){
   if(camera===walkCamera)renderReflection.call(this,renderer,scene,camera,...args);
  };
  scene.add(mirror);
  return {face,mirror,range,offset:width/2+.001};
 }
 const mirrors=model.mirrors.map(createMirror);
 const reflectiveNormal=new T.Vector3();
 scene.add(world,outside.scene);
 const doors={...saved.doors,entrance:false},curtains={};
 const collision=createWalkCollision({doors,sofaOpen:saved.sofaOpen===true});
 model.sleeper.setUnfolded(collision.sofaIsOpen());
 function measureWalkFixtures(){
  collision.setFixtures([...fixedFixtures,...walkFixtures(world,[...movingFixtures,model.kitchen.moving,...shelfDisplays,model.sleeper.group,television.root])]);
 }
 function updateWalkFixtures(){
  measureWalkFixtures();
  movement.refreshCollision();
 }
 const targets=new Map();
 function registerTarget(group,target){
  group.traverse(object=>{if(object.isMesh)targets.set(object,target)});
 }
 for(const action of model.kitchen.actions){
  const target=action.target;
  let frame=0;
  const interaction={prompt:action.prompt,toggle(){
   cancelAnimationFrame(frame);
   const from=target.position.clone(),orientation=target.quaternion.clone();
   action.toggle();
   const to=target.position.clone(),rotation=target.quaternion.clone();
   function renderChange(){
    measureWalkFixtures();
    actions.invalidateAim();
    renderer.shadowMap.needsUpdate=true;
    paint();
   }
   if(from.equals(to)&&orientation.equals(rotation)){renderChange();return}
   function pose(t){
    target.position.lerpVectors(from,to,t);
    target.quaternion.slerpQuaternions(orientation,rotation,t);
   }
   // Check the sweep as well as the final position before accepting an opening.
   function clearBetween(start,end){
    const steps=Math.max(1,Math.ceil(Math.abs(end-start)*40));
    for(let i=1;i<=steps;i++){
     pose(start+(end-start)*i/steps);
     if(!movement.clearsFixtures(walkFixtures(world,[target]))||model.kitchen.obstruction(target))return false;
    }
    return true;
   }
   if(!clearBetween(0,1)){
    action.toggle();
    pose(0);
    renderChange();
    return;
   }
   if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){renderChange();return}
   pose(0);
   const start=performance.now();
   let last=0;
   function advance(now){
    const t=Math.min(1,(now-start)/280);
    const progress=t*t*(3-2*t);
    if(!clearBetween(last,progress)){pose(last);renderChange();return}
    last=progress;
    renderChange();
    if(t<1)frame=requestAnimationFrame(advance);
   }
   frame=requestAnimationFrame(advance);
  }};
  registerTarget(target,interaction);
  if(action.button)registerTarget(action.button,interaction);
 }
 for(const control of model.fixtureControls){
  if(control.action==='enterTub'){
   registerTarget(control.object,{
    reach:1.9, // The bottom of the tub is beneath the standing player's eye level.
    prompt:()=>movement.inTub()?localize('E — climb out of the tub','E — выйти из ванны'):localize('E — climb into the tub','E — залезть в ванну'),
    toggle:()=>movement.crossTubRim()
   });
   continue;
  }
  let active=false;
  control.apply(control.duration?0:active);
  let flushing=false;
  const label=()=>active?control.on:control.off;
  const toggle=()=>{
   if(control.duration){
    if(flushing)return;
    flushing=true;
    audio.playFlush();
    const start=performance.now();
    const animate=now=>{
     const progress=Math.min(1,(now-start)/(1000*control.duration));
     control.apply(progress);
     paint();
     if(progress<1)requestAnimationFrame(animate);
     else flushing=false;
    };
    requestAnimationFrame(animate);
    return;
   }
   active=!active;
   control.apply(active);
   if(control.movingFixture){
    measureWalkFixtures();
    if(!movement.hasClearance()){
     active=!active;
     control.apply(active);
     measureWalkFixtures();
     return;
    }
   }
   if(control.sound==='tap')audio.setTap(control.object,active);
   actions.invalidateAim();
   renderer.shadowMap.needsUpdate=true;
   paint();
  };
  registerTarget(control.object,{prompt:()=>'E — '+label().toLowerCase(),toggle});
 }

 const tvTurn=document.getElementById('tv-turn');
 const televisionAction={
  prompt:()=>tvTurn.getAttribute('aria-pressed')==='true'?localize('E — fold the mount','E — сложить кронштейн'):localize('E — turn the TV toward the bed','E — повернуть телевизор к кровати'),
  toggle:()=>tvTurn.click()
 };
 registerTarget(television.root,televisionAction);
 const glazingAction={
  prompt:()=>glazingOpen?localize('E — close the balcony panels','E — закрыть створки балкона'):localize('E — open the balcony panels','E — открыть створки балкона'),
  toggle:toggleGlazing
 };
 const proxies=new T.Group();
 world.add(proxies);
 for(const {panel,x,width,bottom,top,visual:display} of sliders){
  const z=panel.position.z;
  const opening=openingTarget([x,z],[x+width,z],bottom,top);
  proxies.add(opening);
  targets.set(opening,glazingAction);
  registerTarget(display,glazingAction);

 }

 for(const {side,label,panel,setClosed} of model.curtains.halves){
  let closed=saved.curtains?.[side]===true;
  const actionLabel=()=>`${closed?localize('Open','Открыть'):localize('Close','Закрыть')} ${label}`;
  function apply(){
   curtains[side]=closed;
   setClosed(closed);
  }
  function toggle(){
   closed=!closed;
   apply();
   saveObjects({curtains});
   redrawScene();
  }
  apply();
  targets.set(panel,{prompt:()=>`E — ${actionLabel().toLowerCase()}`,toggle});
 }

 const stairwells=new T.Group();
 world.add(stairwells);
 const doorVisuals=new Map();
 const exitPeephole=document.getElementById('peephole-exit');
 const entrance=model.doorModels.find(({door})=>door.id==='entrance').door;
 let peeking=false,landing;
 function setPeeking(value,{resumeWalk=true}={}){
  peeking=value;
  movement.pause(value);
  if(!value&&resumeWalk)canvas.focus({preventScroll:true});
  viewport.classList.toggle('is-peeking',value);
  exitPeephole.hidden=!value;
  if(value)exitPeephole.textContent=document.pointerLockElement===canvas?localize('Step away · E or click','Отойти · E или щелчок'):localize('Step away from the peephole · E','Отойти от глазка · E');
  actions.invalidateAim();
  paint();
 }
 exitPeephole.onclick=()=>setPeeking(false);
 canvas.addEventListener('click',event=>{
  if(peeking&&event.button===0&&document.pointerLockElement===canvas)setPeeking(false);
 });
 document.addEventListener('keydown',event=>{
  if(!peeking||!['KeyE','Escape'].includes(event.code))return;
  event.preventDefault();event.stopImmediatePropagation();
  if(!event.repeat)setPeeking(false);
 },true);

 for(const section of sections){
  const stairwell=makeStairwell(batch,section);
  stairwells.add(stairwell.display);
  const {door}=section;
  registerTarget(stairwell.leaf,door);
  registerTarget(stairwell.panel,{door,unlockFrom:'outside',prompt:()=>localize('E — tap the key','E — приложить ключ')});
  registerTarget(stairwell.exitButton,{door,unlockFrom:'inside',prompt:()=>localize('E — press the exit button','E — нажать кнопку выхода')});
  const opening=doorwayTarget(door);
  opening.position.y+=ground;
  proxies.add(opening);
  targets.set(opening,door);
  stairwell.rotate(collision.isOpen(door)?door.angle:0);
  doorVisuals.set(door,{update:stairwell.rotate});
 }
 for(const doorModel of model.doorModels){
  const {door}=doorModel;
  const display=createDoorDisplay(doorModel);
  display.update(collision.isOpen(door)?door.angle:0);
  const {displayLeaf,displayOutline}=display;
  visual.openings.add(displayLeaf);
  if(door.mirrored)mirrors.push(createMirror({face:displayLeaf.getObjectByName('Зеркало шкафа'),range:5}));
  visual.plan.add(displayOutline);
  registerTarget(displayLeaf,door);
  if(door.id==='entrance'){
   const lens=displayLeaf.children.find(mesh=>mesh.name==='Линза'&&mesh.position.z<0);
   // Give the tiny lens a finger-sized aiming area on the apartment side.
   const hit=new T.Mesh(new T.CircleGeometry(.051,24),new T.MeshBasicMaterial({side:T.DoubleSide}));
   hit.position.set(lens.position.x,lens.position.y,-.030);
   hit.visible=false;
   displayLeaf.add(hit);
   const target={prompt:()=>localize('E — look through the peephole','E — посмотреть в глазок'),toggle:()=>setPeeking(true)};
   display.setPeepholeOpen=open=>{targets.set(hit,open?door:target)};
   display.setPeepholeOpen(false);
  }
  if(door.targetOpening){
   const opening=doorwayTarget(door);
   proxies.add(opening);
   targets.set(opening,door);

  }
  doorVisuals.set(door,display);
 }

 const hemisphere=new T.HemisphereLight('#fff1dd','#a67f61',1.14);
 scene.add(hemisphere);
 const sunlight=new T.DirectionalLight('#fff0d6',2.52);
 sunlight.position.set(-4,5,4);sunlight.target.position.set(center.x,.1,-center.z);
 sunlight.castShadow=true;sunlight.shadow.mapSize.set(2048,2048);
 Object.assign(sunlight.shadow.camera,{left:-5.5,right:5.5,top:5.5,bottom:-5.5,near:.1,far:22});
 sunlight.shadow.normalBias=.007;sunlight.shadow.bias=-.0002;sunlight.shadow.radius=2.7;
 scene.add(sunlight,sunlight.target);
 const fills=rooms.filter(room=>room.id!=='balcony').map(({id,label:[x,z]})=>{
  if(id==='hall')return model.hallLight;
  const light=new T.PointLight('#fff0dd',5.4,4,2);
  light.position.set(x,2.24,-z);scene.add(light);
  return light;
 });
 const labels=rooms.map(({id,name,area,label:[x,z]})=>{
  const item=document.createElement('span');
  item.className=id==='niche'||id==='closet'?'plan-room plan-room-small':'plan-room';
  item.textContent=area?name+' · '+area.toLocaleString(locale)+localize(' m²',' м²'):name;
  planLabels.append(item);
  return {item,point:new T.Vector3(x,0,-z)};
 });
 const camera=new T.PerspectiveCamera(42,1,.025,40);
 const walkCamera=new T.PerspectiveCamera(Number(fieldInput.value),1,.023,180);
 const walkPose=new T.Object3D();
 const walkDirection=new T.Vector3();
 const ortho=new T.OrthographicCamera(-1,1,1,-1,.025,30);
 const orbit=new OrbitControls(camera,canvas);
 orbit.minDistance=2.2;orbit.maxDistance=20;orbit.maxPolarAngle=Math.PI*.48;orbit.enablePan=false;
 let view='overview',evening=saved.evening===true,initialized=false,sceneReady=false,leavingFullscreen=false;
 function setVisibility(){
  const newState={
   exterior:view!=='plan',
   partitions:view!=='plan',
   openings:view!=='plan',
   balconyGroup:view!=='plan',
   roof:view==='walk',
   plan:view==='plan'
  };
  if(Object.keys(newState).some(key=>visual[key].visible!==newState[key])){
   for(const key of Object.keys(newState))visual[key].visible=newState[key];
   renderer.shadowMap.needsUpdate=true;
  }
 }
 const courtyardBounds=new T.Box3(new T.Vector3(leftExit-3,ground-.25,-45),new T.Vector3(rightExit+3,ground+2,24));
 const walkFrustum=new T.Frustum(),projectionView=new T.Matrix4();
 let courtyardInView=false;
 function paint(){
  if(peeking){
   landing??=peepholeView(scene,entrance);
   landing.render(renderer,viewport.clientWidth,viewport.clientHeight);
   return;
  }
  setVisibility();
  if(view==='walk'){
   walkCamera.position.set(walkPose.position.x,walkPose.position.y,-walkPose.position.z);
   walkDirection.set(0,0,-1).applyQuaternion(walkPose.quaternion);walkDirection.z*=-1;
   walkCamera.lookAt(walkDirection.add(walkCamera.position));
   walkCamera.rotateZ(walkPose.rotation.z);
   walkCamera.updateMatrixWorld();
   walkFrustum.setFromProjectionMatrix(projectionView.multiplyMatrices(walkCamera.projectionMatrix,walkCamera.matrixWorldInverse));
   courtyardInView=walkFrustum.intersectsBox(courtyardBounds);
   if(courtyardInView)outside.update(performance.now()/1000);
  }
  const activeCamera=view==='walk'?walkCamera:view==='plan'?ortho:camera;
  for(const {face,mirror,range,offset} of mirrors){
   mirror.visible=false;
   if(view!=='walk')continue;
   mirror.position.set(offset,0,0);
   face.localToWorld(mirror.position);
   reflectiveNormal.set(1,0,0).transformDirection(face.matrixWorld);
   mirror.rotation.y=Math.atan2(reflectiveNormal.x,reflectiveNormal.z);
   mirror.visible=walkCamera.position.distanceToSquared(mirror.position)<range*range;
  }
  let sceneKind;
  if(view==='walk'&&picker){
   walkCamera.updateMatrixWorld();
   world.updateMatrixWorld(true);
   sceneKind=picker.refresh();
  }
  const highlightedKind=sceneKind??listKind;
  rugOutline.visible=highlightedKind==='rug';
  if(rugOutline.visible){
   for(const line of rugOutline.children)line.material.depthTest=view==='walk';
  }
  renderer.render(scene,activeCamera);
  if(purchaseObjects[highlightedKind]&&(!['tv','mount'].includes(highlightedKind)||television.root.visible)){
   // OutlinePass compiles its depth comparison for one camera projection.
   if(!outline||outline.renderCamera.isPerspectiveCamera!==activeCamera.isPerspectiveCamera){
    outline?.dispose();
    outline=new OutlinePass(new T.Vector2(canvas.width,canvas.height),scene,activeCamera);
    outline.visibleEdgeColor.set('#ffd075');
    outline.hiddenEdgeColor.set(0);
    outline.edgeStrength=3.4;
    outline.edgeThickness=1.5;
    outline.edgeGlow=.32;
   }
   outline.renderCamera=activeCamera;
   outline.selectedObjects=purchaseObjects[highlightedKind];
   // Composite only the silhouette over the already rendered canvas.
   outline.render(renderer,null,null);
  }
 }
 const crouchButton=document.getElementById('crouch');
 const audio=footsteps(recordings);
 function redrawScene(){
  actions.invalidateAim();
  renderer.shadowMap.needsUpdate=true;
  paint();
 }
 function saveObjects(changes){
  if(sceneReady)saveState({...changes,piles:actions.pilePositions()});
 }
 const actions=roomActions(world,visual.plan,walkCamera,()=>{
  saveObjects();
  redrawScene();
 },audio.playPile,targets,proxies);
 const movement=walkingControls({
  canvas,camera:walkPose,paint,audio,collision,ambientVisible:()=>courtyardInView,
  isOnRug:position=>onLivingRug(position,selectedRug.width/100,selectedRug.length/100),
  onCrouchChange(crouched){
   crouchButton.setAttribute('aria-pressed',String(crouched));
  },
  onSofaChange(open){
   model.sleeper.setUnfolded(open);
   updateWalkFixtures();
   saveObjects({sofaOpen:open});
   redrawScene();
  },
  onDoorMotion(door,angle){
   doorVisuals.get(door).update(angle);
   actions.invalidateAim();
  },
  onDoorChange(door,angle){
   const display=doorVisuals.get(door);
   display.update(angle);
   display.setPeepholeOpen?.(angle!==0);
   doors[door.id]=angle!==0;
   saveObjects({doors});
   redrawScene();
  },
  placePile(x,y,z){
   feedback.textContent=actions.placePile(x,y,z);
  },
  aim:actions.aim,
  removePile(){
   const removed=actions.removePile();
   feedback.textContent=removed?localize('Pile removed','Куча убрана'):'';
   return removed;
  },
  onHint(message){if(hint.textContent!==message)hint.textContent=message},
  onExit:()=>{
   setView('overview');
   leaveFullscreen();
  },
  onLockChange(locked){
   const wasLocked=viewport.classList.contains('is-locked');
   viewport.classList.toggle('is-locked',locked);
   if(wasLocked&&!locked){
    if(peeking)setPeeking(false);
    else if(!picker?.open)leaveFullscreen();
   }
  }
 });
 function fitOverview(position){
  const aspect=viewport.clientWidth/viewport.clientHeight;
  const factor=Math.max(1,1.16/aspect);
  if(Array.isArray(position)&&position.length===3&&position.every(Number.isFinite))camera.position.fromArray(position);
  else camera.position.set(center.x-4.2*factor,.48+10.7*factor,-center.z+5.9*factor);
  orbit.target.set(center.x,.48,-center.z);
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
  outside.scene.visible=firstPerson;
  stairwells.visible=firstPerson;
  outside.setLighting(evening);
  scene.background.set(evening?'#555963':'#ded1bf');
  fills.forEach(light=>light.intensity=evening?4.7:5.4);
 }
 function resize(){
  const w=viewport.clientWidth,h=viewport.clientHeight,aspect=w/h;
  renderer.setSize(w,h,false);
  outline?.setSize(canvas.width,canvas.height);
  for(const cam of [camera,walkCamera]){
   cam.aspect=aspect;
   cam.updateProjectionMatrix();
  }
  fitWalk();
  const vertical=Math.max(3.55,3.93/aspect), horizontal=vertical*aspect;
  Object.assign(ortho,{left:-horizontal,right:horizontal,top:vertical,bottom:-vertical});
  ortho.position.set(center.x,9,-center.z);
  ortho.up.set(0,0,-1);
  ortho.lookAt(center.x,0,-center.z);
  ortho.updateProjectionMatrix();
  ortho.updateMatrixWorld();
  for(const {item,point} of labels){
   const projected=point.clone().project(ortho);
   item.style.left=(projected.x+1)*50+'%';
   item.style.top=(1-projected.y)*50+'%';
  }
  if(!initialized){fitOverview(saved.overviewCamera);initialized=true}
  paint();
 }
 function setView(next,{restoring=false}={}){
  if(peeking)setPeeking(false,{resumeWalk:false});
  const previous=view;
  if(previous==='walk')movement.stop();
  view=next;
  if(view!=='walk')picker?.refresh();
  feedback.textContent='';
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
  if(view==='walk'){
   if(!restoring)canvas.focus({preventScroll:true});
   movement.start({enableAudio:!restoring});
  }
  if(view==='overview'&&previous==='overview'&&!restoring){
   fitOverview();
   saveState({overviewCamera:camera.position.toArray()});
  }
  if(!restoring)saveState({view});
  renderer.shadowMap.needsUpdate=true;
  paint();
 }
 orbit.addEventListener('change',()=>{if(view==='overview'&&initialized)paint()});
 orbit.addEventListener('end',()=>{if(view==='overview')saveState({overviewCamera:camera.position.toArray()})});
 function desktopActivation(event){
  return event.pointerType!=='touch'&&window.matchMedia('(any-pointer: fine)').matches;
 }
 document.querySelectorAll('[data-view]').forEach(button=>button.onclick=event=>{
  setView(button.dataset.view);
  if(view==='walk'&&desktopActivation(event))movement.capture();
 });
 document.getElementById('bathroom').onclick=event=>{
  if(view!=='walk')setView('walk');
  feedback.textContent='';
  if(peeking)setPeeking(false,{resumeWalk:false});
  movement.visitBathroom();
  if(desktopActivation(event))movement.capture();
  canvas.focus({preventScroll:true});
 };
 document.getElementById('reset').onclick=()=>{
  feedback.textContent='';
  if(peeking)setPeeking(false);
  movement.reset();
  canvas.focus({preventScroll:true});
 };
 document.getElementById('jump').onclick=()=>{
  canvas.focus({preventScroll:true});
  movement.jump();
 };
 document.getElementById('place-pile').onclick=()=>{
  canvas.focus({preventScroll:true});
  movement.place();
 };
 document.getElementById('interact').onclick=()=>{
  canvas.focus({preventScroll:true});
  if(peeking)setPeeking(false);
  else movement.interact();
 };
 crouchButton.onpointerdown=e=>{
  if(e.button!==0)return;
  e.preventDefault();
  crouchButton.setPointerCapture(e.pointerId);
  movement.holdCrouch(e.pointerId,true);
 };
 crouchButton.onlostpointercapture=e=>movement.holdCrouch(e.pointerId,false);
 crouchButton.onkeydown=e=>{
  if(e.code==='Space'||e.code==='Enter'){e.preventDefault();movement.holdCrouch('button',true)}
 };
 crouchButton.onkeyup=e=>{
  if(e.code==='Space'||e.code==='Enter')movement.holdCrouch('button',false);
 };
 crouchButton.onblur=()=>movement.holdCrouch('button',false);
 function applyEyeLevel(){
  movement.setEyeLevel(Number(eyeInput.value)/100);
  document.getElementById('eye-value').value=eyeInput.value+localize(' cm',' см');
 }
 eyeInput.oninput=()=>{applyEyeLevel();saveState({eyeLevel:Number(eyeInput.value)})};
 fieldInput.oninput=()=>{fitWalk();saveState({fieldOfView:Number(fieldInput.value)});paint()};
 function setSound(playing){
  sound.setAttribute('aria-pressed',String(playing));
  movement.setMuted(!playing);
 }
 sound.onclick=()=>{
  const playing=sound.getAttribute('aria-pressed')!=='true';
  setSound(playing);
  saveState({muted:!playing});
 };
 mode.onclick=()=>{
  evening=!evening;
  lightPreset();
  mode.setAttribute('aria-pressed',String(evening));
  saveState({evening});
  renderer.shadowMap.needsUpdate=true;
  paint();
 };
 let glazingOpen=false;
 function setGlazing(open){
  glazingOpen=open;
  for(const {panel,visual,x,travel} of sliders){
   visual.position.x=open?travel:0;
   panel.position.x=x+visual.position.x;
  }
 }
 function toggleGlazing(){
  const open=!glazingOpen;
  setGlazing(open);
  saveObjects({glazingOpen:open});
  audio.playGlazing(open);
  redrawScene();
 }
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
  catch{document.getElementById('export-status').textContent=localize('Full screen is unavailable.','Полноэкранный режим недоступен.')}
 }
 fullscreen.onclick=toggleFullscreen;
 document.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||picker?.open||document.fullscreenElement!==viewport)return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if(!event.repeat)leaveFullscreen();
 },true);
 document.addEventListener('keydown',event=>{
  if(event.code!=='KeyF'||event.repeat||event.ctrlKey||event.metaKey||event.altKey||
     event.target?.closest?.('input:not([type=range]), textarea, select, [contenteditable=true]'))return;
  event.preventDefault();
  toggleFullscreen(event);
 });
 document.addEventListener('fullscreenchange',()=>{
  if(document.fullscreenElement===viewport){
   navigator.keyboard?.lock?.(['Escape']).catch(()=>{});
  }else{
   navigator.keyboard?.unlock?.();
  }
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
   exportRoot.add(model.kitchen.moving.clone(true),...fixtureObjects.map(object=>object.clone(true)),model.sleeper.group.clone(true),television.root.clone(true),model.curtains.group.clone(true));
   exportRoot.scale.z=-1;
   const outlines=exportRoot.getObjectByName(model.plan.name);
   outlines?.removeFromParent();
   const data=await new GLTFExporter().parseAsync(exportRoot,{binary:true,maxTextureSize:1536});
   const url=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}));
   const link=document.createElement('a');link.href=url;link.download='furniture-42.glb';link.click();
   setTimeout(()=>URL.revokeObjectURL(url),2000);
   message.textContent=localize('Model saved.','Модель сохранена.');
  }catch(error){message.textContent=localize('Export failed.','Экспорт не удался.');console.error(error)}
  finally{save.disabled=false}
 };
 if(Number.isFinite(saved.eyeLevel))eyeInput.value=saved.eyeLevel;
 if(Number.isFinite(saved.fieldOfView))fieldInput.value=saved.fieldOfView;
 applyEyeLevel();
 setSound(saved.muted!==true);
 mode.setAttribute('aria-pressed',String(evening));
 setGlazing(saved.glazingOpen===true);
 resize();
 const budget=connectBudget(({rug,rugIndex,shelf,deskId,rackId,bedId,tv,mount,placement,turned,preview})=>{
  selectedRug=rug;
  const {group,surface,edge}=model.rug;
  group.name='Ковёр '+rug.name;
  group.scale.set(rug.width/100/livingRug.width,1,rug.length/100/livingRug.depth);
  rugDisplay.scale.copy(group.scale);
  surface.material.name=rug.name;
  surface.material.map=rugMaps[rugIndex];
  edge.material.color.set(rug.edge);
  shelfMaterial.name=shelf.name;
  shelfMaterial.map=shelf.wood?grain:null;
  shelfMaterial.color.set(shelf.color);
  shelfMaterial.needsUpdate=true;
  for(const [index,group] of shelfGroups.entries()){
   const display=shelfDisplays[index];
   group.name=shelf.name;
   group.children[0].name='Полотно полки';
   group.children[0].material=shelfMaterial;
   for(const shelfGroup of [group,display]){
    const [board,brackets,plant]=shelfGroup.children;
    board.scale.set(shelf.width/120,shelf.height/2,shelf.depth/20);
    board.position.set(0,-shelf.height/200,.002+shelf.depth/200);
    brackets.visible=Boolean(shelf.brackets);
    if(plant)plant.position.x=plant.userData.shelfPlantSide*Math.min(.426,shelf.width/200-.19);
   }
  }
  const bedChanged=bedId!==selectedBed;
  if(bedChanged){
   selectedBed=bedId;
   slot.clear();
   slot.add(models[bedId]);
   bedDisplay.clear();
   bedDisplay.add(bedDisplays[bedId]);
  }
  if(deskId!==selectedDesk){
   selectedDesk=deskId;
   deskSlot.clear();
   deskSlot.add(deskModels[deskId]);
   deskDisplay.clear();
   deskDisplay.add(deskDisplays[deskId]);
  }
  if(rackId!==selectedRack){
   selectedRack=rackId;
   rackSlot.clear();
   rackSlot.add(rackModels[rackId]);
   rackDisplay.clear();
   rackDisplay.add(rackDisplays[rackId]);
  }
  television.update(tv,placement,turned,mount,beds[bedId]);
  registerTarget(television.panel,televisionAction);
  renderer.shadowMap.needsUpdate=true;
  actions.invalidateAim();
  if(!preview&&committedBed!==bedId){
   committedBed=bedId;
   movement.selectBed(bedId);
  }
  if(!preview){
   collision.setDesk(deskId);
   collision.setRack(rackId);
   updateWalkFixtures();
   saveObjects();
  }
  if(preview)paint();
 },highlightPurchase);
 picker=furniturePicker({canvas,world,camera:walkCamera,objects:{...purchaseObjects,rug:[rugDisplay]},budget,
  isWalking:()=>view==='walk'&&!peeking,onChange:paint,onOpen:()=>movement.pause(true),
  onClose:()=>movement.pause(false)
 });
 actions.restorePiles(saved.piles);
 const initialView=['overview','plan','walk'].includes(saved.view)?saved.view:'overview';
 setView(initialView,{restoring:true});
 sceneReady=true;
 new ResizeObserver(resize).observe(viewport);
}catch(error){status.hidden=false;status.textContent=localize('This apartment requires a browser with WebGL.','Для просмотра квартиры нужен браузер с WebGL.');console.error(error)}
}
initialize();
