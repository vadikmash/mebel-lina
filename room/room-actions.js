import {localize} from './language.js';
import * as T from 'three';

export function roomActions(world,plan,camera,onChange,onPlaced=()=>{},openings=new Map(),proxies=null){
 const ray=new T.Raycaster(undefined,undefined,0,10);
 const center=new T.Vector2();
 const normalMatrix=new T.Matrix3();
 const up=new T.Vector3(0,1,0);
 const surfaces=world.children.filter(group=>group!==plan&&group!==proxies);
 const piles=new Set();
 const lastView=new T.Matrix4();
 let cachedAim;
 const geometry=new T.SphereGeometry(1,20,12);
 const material=new T.MeshStandardMaterial({color:'#66391e',roughness:.88});

 function target(){
  return ray.intersectObjects(surfaces,true)[0];
 }
 function surfaceBelow(x,y,z){
  ray.ray.origin.set(x,y,z);
  ray.ray.direction.set(0,-1,0);
  return target();
 }
 function addPile(hit){
  const pile=new T.Group();
  for(const [x,y,z,w,h,d] of [
   [0,.025,0,.097,.028,.074],
   [-.010,.055,-.008,.074,.032,.060],
   [.013,.083,-.008,.052,.030,.044],
   [.022,.110,.004,.026,.025,.023]
  ]){
   const piece=new T.Mesh(geometry,material);
   piece.position.set(x,y,z);
   piece.scale.set(w,h,d);
   piece.castShadow=piece.receiveShadow=true;
   pile.add(piece);
  }
  const normal=hit.normal.clone().applyNormalMatrix(normalMatrix.getNormalMatrix(hit.object.matrixWorld));
  pile.position.copy(hit.point).addScaledVector(normal,.005);
  pile.quaternion.setFromUnitVectors(up,normal);
  hit.object.attach(pile);
  piles.add(pile);
  cachedAim=undefined;
 }

 return {
  placePile(x,y,z){
   const hit=surfaceBelow(x,y,z);
   if(!hit?.normal)return localize('There is no surface underfoot','Под ногами нет поверхности');
   if(piles.has(hit.object.parent))return localize('There is already a pile here','Здесь уже есть куча');
   addPile(hit);
   onChange();
   onPlaced();
   return localize('Pile dropped at your feet','Куча под ногами');
  },
  pilePositions(){
   const point=new T.Vector3(),positions=[];
   for(const pile of piles){
    for(let parent=pile.parent;parent;parent=parent.parent){
     if(parent===world){
      positions.push(pile.getWorldPosition(point).toArray());
      break;
     }
    }
   }
   return positions;
  },
  restorePiles(positions){
   if(!Array.isArray(positions))return;
   world.updateMatrixWorld(true);
   for(const point of positions){
    if(!Array.isArray(point)||point.length!==3||!point.every(Number.isFinite))continue;
    const [x,y,z]=point;
    const hit=surfaceBelow(x,y+.03,z);
    if(hit?.normal&&y-hit.point.y<.03&&!piles.has(hit.object.parent))addPile(hit);
   }
  },
  invalidateAim(){cachedAim=undefined},
  aim(){
   if(cachedAim!==undefined&&lastView.equals(camera.matrixWorld))return cachedAim;
   lastView.copy(camera.matrixWorld);
   ray.setFromCamera(center,camera);
   let hit=target();
   const proxy=proxies&&ray.intersectObjects(proxies.children)[0];
   if(proxy&&proxy.distance<=1.5&&(!hit||proxy.distance<hit.distance-.001))hit=proxy;
   const candidate=hit&&openings.get(hit.object);
   const opening=hit&&hit.distance<=(candidate?.reach??1.5)?candidate:null;
   let id=hit?.object.userData.furnitureId;
   // Back panels are thin along their local X axis, even when folded flat.
   if(id==='sofa-back')id=Math.abs(hit.face.normal.x)>.7?'sofa':'sofa-frame';
   cachedAim=hit?{opening,pile:piles.has(hit.object.parent),id}:null;
   return cachedAim;
  },
  removePile(){
   ray.setFromCamera(center,camera);
   const pile=target()?.object.parent;
   if(!piles.delete(pile))return false;
   cachedAim=undefined;
   pile.removeFromParent();
   onChange();
   return true;
  }
 };
}
