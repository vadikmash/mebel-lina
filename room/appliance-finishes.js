import {localize} from './language.js';
import * as T from 'three';
import {mat,mesh,texture} from './furniture.js';

export function brushedSteel(){
 const finish=mat('Шлифованная сталь','#aeb3b5',.39,.60);
 finish.map=texture(256,512,(c,w,h)=>{
  c.fillStyle='#eeeeed';c.fillRect(0,0,w,h);
  for(let y=0;y<h;y++){
   const tone=235+((y*y*13+y*71)%7);
   c.fillStyle='rgb('+tone+','+tone+','+tone+')';c.fillRect(0,y,w,1);
  }
 });
 return finish;
}

export function facePrint(parent,name,x,y,z,width,height,paint){
 const map=texture(512,256,(ctx,w,h)=>{
  // The apartment is mirrored along its depth axis in both viewers.
  ctx.translate(w,0);ctx.scale(-1,1);paint(ctx,w,h);
 });
 const material=new T.MeshStandardMaterial({map,transparent:true,roughness:.48,depthWrite:false});
 const face=mesh(parent,name,new T.PlaneGeometry(width,height),material,x,y,z);
 face.rotation.y=Math.PI/2;face.castShadow=false;
}

export function wordmark(parent,title,x,y,z,width,height,ink){
 facePrint(parent,title,x,y,z,width,height,(ctx,w,h)=>{
  ctx.fillStyle=ink;ctx.font='bold 160px Arial';ctx.textAlign='center';
  ctx.textBaseline='middle';ctx.fillText(title,w/2,h/2,w*.95);
 });
}

export function microwaveControls(ctx,w,h){
 ctx.fillStyle='#25302f';ctx.fillRect(22,9,w-44,48);
 ctx.fillStyle='#a1dfdd';ctx.font='bold 39px monospace';ctx.textAlign='right';ctx.fillText('12:00',w-38,47);
 ctx.textAlign='center';ctx.font='bold 20px Arial';
 const keys=[localize('Power','СВЧ'),localize('Mode','Режим'),localize('Weight','Вес'),localize('Clock','Часы'),localize('10 min','10 мин'),localize('1 min','1 мин'),localize('10 sec','10 сек'),localize('Start','Старт')];
 keys.forEach((text,i)=>{
  const x=18+(i%2)*241,y=68+Math.floor(i/2)*45;
  ctx.fillStyle='#626769';ctx.fillRect(x,y,229,37);
  ctx.fillStyle='#f0ede6';ctx.fillText(text,x+114,y+25);
 });
}
