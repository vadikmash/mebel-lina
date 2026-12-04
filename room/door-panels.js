import * as T from 'three';
import {box,curve,mat,rod,texture} from './furniture.js';
import {woodDoorHandle} from './dimensions.js';

const walnut=mat('Тёмный орех','#44342f',.58);
const ash=mat('Беленый ясень','#d7cabe',.63);
const grain=texture(128,256,(ctx,w,h)=>{
 ctx.fillStyle='#f9f8f6';ctx.fillRect(0,0,w,h);
 for(let i=0;i<180;i++){
  const x=(i*59)%w,y=(i*101)%h;
  ctx.strokeStyle=i%3?'rgba(75,52,40,.027)':'rgba(75,52,40,.045)';
  ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+.9,y+29,x-.3,y+77);ctx.stroke();
 }
});
ash.map=walnut.map=grain;
const shadow=mat('Углубления фрезеровки','#332b29');
const nickel=mat('Сатинированная сталь','#c7c7c3',.28,.75);
const gunmetal=mat('Графитовая ручка','#3d3632',.35,.67);
const frost=new T.MeshPhysicalMaterial({
 name:'Матовое стекло',color:'#b8d0ca',roughness:.43,transmission:.49,ior:1.5,thickness:.008
});

export function frameFinish(door){return door.id==='entrance'?walnut:ash}

function glazedLeaf(leaf,span,top,kitchen){
 const left=kitchen?.105:span*.49,right=kitchen?span-.117:left+.135;
 const sill=kitchen?.22:.18,head=top-(kitchen?.16:.215);
 // The rails and glazing occupy an actual opening through the door.
 for(const [a,b,y0,y1] of [[0,left,.013,top],[right,span,.013,top],[left,right,.013,sill],[left,right,head,top]]){
  box(leaf,'Обвязка полотна',(a+b)/2,(y0+y1)/2,0,b-a,y1-y0,.035,ash,.0011);
 }
 const w=right-left,cx=(left+right)/2;
 const divisions=kitchen?[.78,1.34]:[.67,1.13];
 const rail=.021,bead=.010;
 for(const x of [left+bead/2,right-bead/2])
  box(leaf,'Штапик',x,(sill+head)/2,0,bead,head-sill,.024,ash,.0016);
 for(const [y,h] of [[sill+bead/2,bead],...divisions.map(y=>[y,rail]),[head-bead/2,bead]])
  box(leaf,'Переплёт',cx,y,0,w-2*bead,h,.024,ash,.0014);
 const edges=[sill+bead,...divisions.map(y=>y+rail/2)];
 const ends=[...divisions.map(y=>y-rail/2),head-bead];
 for(const [i,low] of edges.entries()){
  const high=ends[i];
  const pane=box(leaf,'Матовое стекло',cx,(high+low)/2,0,w-2*bead,high-low,.008,frost);
  pane.castShadow=false;
 }
}

function entranceLeaf(leaf,span,top){
 const bottom=.013,edge=.052;
 box(leaf,'Основа стальной двери',span/2,(bottom+top)/2,0,span,top-bottom,.030,shadow);
 for(const side of [-1,1]){
  const z=side*.018;
  for(const x of [edge/2,span-edge/2])
   box(leaf,'Вертикальная накладка',x,(top+bottom)/2,z,edge,top-bottom,.006,walnut,.001);
  const cuts=[bottom,.33,.615,.91,1.215,1.70,top];
  for(let i=1;i<cuts.length;i++){
   const low=cuts[i-1],high=cuts[i];
   box(leaf,'Фрезерованная панель',span/2,(low+high)/2,z,span-2*edge-.005,high-low-.006,.006,walnut,.001);
  }
  rod(leaf,'Оправа глазка',[span/2,1.55,side*.021],[span/2,1.55,side*.026],.014,nickel);
  rod(leaf,'Линза',[span/2,1.55,side*.026],[span/2,1.55,side*.028],.008,gunmetal);
 }
}

export function furnishPassageDoor(leaf,door,span){
 const top=door.head-.043,entrance=door.id==='entrance';
 if(entrance)entranceLeaf(leaf,span,top);
 else glazedLeaf(leaf,span,top,door.id==='kitchen');
 const x=span*woodDoorHandle.position+.037,h=1.02;
 const surface=door.leafThickness/2;
 for(const side of [-1,1]){
  const metal=entrance?gunmetal:nickel;
  rod(leaf,'Розетка ручки',[x,h,side*surface],[x,h,side*(surface+.007)],.025,metal);
  curve(leaf,'Нажимная ручка',[[x,h,side*(surface+.007)],[x,h+.003,side*.047],
   [x-.024,h+.008,side*.054],[x-.094,h+.019,side*.054]],.008,metal);
  if(entrance||door.id==='bathroom'){
   const y=entrance?.875:.936;
   rod(leaf,'Накладка замка',[x,y,side*surface],[x,y,side*(surface+.005)],.018,nickel);
   box(leaf,entrance?'Замочная скважина':'Фиксатор',x,y,side*(surface+.007),entrance?.005:.022,.012,.004,metal,.001);
  }
 }
}
