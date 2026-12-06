import {localize} from './language.js';
import * as T from 'three';
import {box,group,mat,mesh,rod,walkFixture,texture} from './furniture.js';

const wire=mat('Полированный хром','#bec8c8',.22,.85);
const lacquer=mat('Белый лак','#ede8df',.45);
const amber=mat('Янтарное стекло','#844627',.24);
const jade=mat('Зелёный флакон','#287f6b',.26);
const graphite=mat('Тёмная керамика','#343532',.45);
const paper=mat('Бумажная этикетка','#ece5cd',.75);
const stem=mat('Сухие соцветия','#9a7954',.89);

function bottle(g,x,y,z,h,r,finish){
 const profile=[[0,0],[r*.89,0],[r,.04*h],[r,.71*h],[r*.47,.79*h],[r*.46,.96*h],[0,.96*h]];
 mesh(g,'Флакон',new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),16),finish,x,y,z);
 mesh(g,'Этикетка',new T.CylinderGeometry(r*1.01,r*1.01,h*.28,16),paper,x,y+h*.39,z);
 mesh(g,'Колпачок',new T.CylinderGeometry(r*.55,r*.55,h*.14,16),graphite,x,y+h*.96,z);
}
function textiles(color){
 const map=texture(32,32,(c,w,h)=>{
  c.fillStyle=color;c.fillRect(0,0,w,h);
  c.fillStyle='rgba(255,255,255,.23)';c.fillRect(1,0,3,h);c.fillRect(0,1,w,3);
  c.fillStyle='rgba(0,0,0,.12)';c.fillRect(5,4,3,h-4);c.fillRect(4,5,w-4,3);
 });
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(28,48);
 const m=new T.MeshStandardMaterial({name:'Вафельное полотенце',map,roughness:.96,side:T.DoubleSide});
 return m;
}
function hangingTowel(parent,x,y,z,width,height,material){
 const cloth=new T.PlaneGeometry(width,height,24,10);
 const p=cloth.attributes.position;
 for(let i=0;i<p.count;i++){
  const u=p.getX(i)/width+.5,v=.5-p.getY(i)/height;
  p.setXYZ(i,.018*Math.sin(u*Math.PI*5)*(.45+v),-v*height+.016*Math.cos(u*7)*v,(u-.5)*width*(.72+.28*v));
 }
 cloth.computeVertexNormals();mesh(parent,'Висящее полотенце',cloth,material,x,y,z);
}
export function addBathroomDetails(root,controls){
 const caddy=group(root,'Угловые полки над ванной',-4.165,0,2.565);
 for(const y of [.98,1.26]){
  for(let i=0;i<8;i++){
   const x=.017+i*.029;
   rod(caddy,'Решётка',[x,y,.013],[x,y,.258-x*.66],.004,wire);
  }
  for(const h of [y,y+.045]){
   rod(caddy,'Борт',[.013,h,.255],[.238,h,.10],.005,wire);
   rod(caddy,'Борт',[.238,h,.10],[.238,h,.01],.005,wire);
  }
  bottle(caddy,.054,y+.006,.14,.133,.026,y>1?graphite:jade);
  bottle(caddy,.13,y+.006,.055,.16,.031,y>1?lacquer:amber);
 }
 for(const [x,z] of [[.013,.255],[.238,.01]])rod(caddy,'Стойка',[x,.975,z],[x,1.31,z],.005,wire);

 const basket=group(root,'Корзина для белья',-2.85,0,3.335);
 walkFixture(box(basket,'Дно корзины',0,.011,0,.273,.022,.303,lacquer,.01));
 for(const side of [-1,1]){
  box(basket,'Стенка корзины',side*.13,.235,0,.012,.46,.302,lacquer,.006);
  box(basket,'Стенка корзины',0,.235,side*.145,.26,.46,.012,lacquer,.006);
 }
 for(let i=0;i<16;i++){
  const z=(i-7.5)*.017;
  box(basket,'Плетение стенки',-.138,.239,z,.004,.377,.007,paper,.002);
 }
 const lid=group(root,'Крышка корзины',-2.718,.468,3.335);
 box(lid,'Крышка',-.134,0,0,.28,.022,.312,lacquer,.01);
 for(let i=0;i<18;i++)box(lid,'Плетение крышки',-.132,.012,(i-8.5)*.015,.237,.002,.006,paper);
 const lining=mat('Подкладка корзины','#756d62',.96);
 box(basket,'Подкладка',0,.026,0,.245,.003,.271,lining,.001);
 controls.push({object:lid,off:localize('Open the laundry basket','Открыть корзину'),on:localize('Close the laundry basket','Закрыть корзину'),apply(open){lid.rotation.z=open?-1.35:0}});

 const towels=group(root,'Настенная вешалка для полотенец',-2.715,0,3.35);
 for(const z of [-.143,.143]){
  rod(towels,'Опора',[-.118,1.39,z],[-.118,1.98,z],.008,lacquer);
  for(const y of [1.40,1.97])rod(towels,'Кронштейн',[0,y,z],[-.118,y,z],.008,lacquer);
 }
 const sage=textiles('#8bada1'),pink=textiles('#c58879'),cream=textiles('#cfc0a4');
 for(const y of [1.42,1.96])box(towels,'Полка',-.064,y,0,.13,.012,.31,lacquer);
 for(const [i,m] of [cream,sage,cream].entries())box(towels,'Сложенное полотенце',-.065,1.448+i*.036,0,.13,.036,.276,m,.012);
 for(const [i,m] of [sage,pink,cream].entries()){
  const z=(i-1)*.095;
  rod(towels,'Крючок',[-.11,1.40,z],[-.147,1.42,z],.006,wire);
  hangingTowel(towels,-.145,1.425,z,.102,.47-i*.045,m);
 }
 box(root,'Коврик для ванной',-3.39,.006,3.46,.58,.012,.31,cream,.005);
}

export function cabinetContents(cabinet){
 for(const [row,y] of [1.102,1.373,1.645].entries()){
  for(const [i,m] of [amber,lacquer,jade].entries()){
   bottle(cabinet,.01,y,(i-1)*.121+(row%2)*.018,.099+((i+row)%3)*.035,.023+i*.004,m);
  }
 }
 const vent=group(cabinet,'Вытяжная решётка',-.063,2.285,-.011);
 box(vent,'Рамка',0,0,0,.014,.134,.142,lacquer,.006);
 for(let i=0;i<8;i++)box(vent,'Ламель',.008,(i-3.5)*.012,0,.005,.004,.098,graphite);
 const y=1.974;
 const figurine=group(cabinet,'Фарфоровая фигурка',.008,y,-.069);
 for(const [h,rx,ry] of [[.013,.028,.011],[.032,.021,.022],[.061,.014,.015],[.078,.007,.008]]){
  mesh(figurine,'Фарфор',new T.SphereGeometry(1,16,10),lacquer,0,h,0).scale.set(rx,ry,rx);
 }
 bottle(cabinet,.002,y,-.169,.087,.033,graphite);
 const vase=mesh(cabinet,'Ваза',new T.LatheGeometry([[0,0],[.035,0],[.038,.052],[.012,.107],[.013,.122]].map(p=>new T.Vector2(...p)),24),mat('Стекло вазы','#c6d5ca',.12,.15),0,y,.045);
 for(let i=0;i<9;i++){
  const a=i*2.39,end=[.055*Math.cos(a),.25+.045*Math.sin(i),.060*Math.sin(a)];
  rod(vase,'Сухой стебель',[0,.03,0],end,.0018,stem);
  for(let j=0;j<3;j++){
   const seed=mesh(vase,'Колос',new T.SphereGeometry(1,6,6),stem,end[0]+j*.002,end[1]-j*.012,end[2]);
   seed.scale.set(.005,.011,.004);
  }
 }
 box(cabinet,'Оранжевая упаковка',0,y+.078,.161,.058,.156,.064,mat('Картон','#d57636'));
}

export function cabinetOrganizer(cabinet){
 const tray=group(cabinet,'Органайзер',.025,1.425,-.103);
 const taupe=mat('Пластик органайзера','#93867a',.58);
 box(tray,'Дно',0,.006,0,.16,.012,.208,taupe,.004);
 for(const side of [-1,1]){
  box(tray,'Боковина',0,.052,side*.101,.16,.104,.007,taupe);
  for(let i=0;i<5;i++)box(tray,'Плетение',side*.078,.012+i*.021,0,.006,.010,.202,taupe);
  for(let i=0;i<12;i++)box(tray,'Перемычка',side*.078,.053,(i-5.5)*.017,.006,.101,.006,taupe);
 }
 bottle(cabinet,.016,1.425,.079,.173,.027,jade);
 bottle(cabinet,.018,1.425,.174,.159,.031,graphite);
}
