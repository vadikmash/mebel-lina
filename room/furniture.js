import {localize} from './language.js';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {beds,chairWallOffset,bookcase,couch,sofaTravel,vacuum,deskCenters,chairSeat,rackCenter,width as roomWidth,livingRug} from './dimensions.js';
import {desks,deskCenterX} from './desks.js';
import {racks,rackFootprint} from './racks.js';
import {tvMount,motionLimits,tvWallX,tvPreviewHeight} from './television.js';
const mat=(name,color,roughness=.74,metalness=0)=>new T.MeshStandardMaterial({name,color,roughness,metalness});
const white=mat('Белый гладкий','#f7f4ed'), metal=mat('Чёрный металл','#272321',.43,.5);
const brass=mat('Латунь','#af793f',.36,.62), ceramic=mat('Керамика','#cb9b7b');
const paper=mat('Страницы','#d6c6a9'), light=mat('Тёплый рассеиватель','#ffe6ab');
light.emissive.set('#ffcc83'); light.emissiveIntensity=.9;
const foliage=['#526334','#687842','#384c2d','#7a8043'].map(c=>{const m=mat('Лист',c);m.side=T.DoubleSide;return m});
const colors=['#394943','#903e35','#6d503b','#334a56','#b08f67','#c7b698','#748073'].map(c=>mat('Переплёт',c));
let state=81619;
const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
function texture(w,h,paint) {
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 paint(canvas.getContext('2d'),w,h);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex;
}
function wood(name,base,vertical=false) {
 const map=texture(512,512,(c,w,h)=>{
  if(vertical){c.translate(w,0);c.rotate(Math.PI/2)}
  c.fillStyle=base;c.fillRect(0,0,w,h);
  for(let i=0;i<4500;i++){
   const x=random()*w-150,y=random()*h,a=random()*.10;
   c.strokeStyle=i%3?'rgba(75,41,20,'+a+')':'rgba(255,235,208,'+(a*1.6)+')';
   c.lineWidth=.25+random()*1.7;c.beginPath();c.moveTo(x,y);
   c.bezierCurveTo(x+35,y-2,x+91,y+3,x+40+random()*225,y+1);c.stroke();
  }
 });
 return new T.MeshStandardMaterial({name,map,roughness:.71});
}
const sonoma=wood('Дуб сонома, горизонталь','#c6af8e'), sonomaV=wood('Дуб сонома, вертикаль','#c6af8e',true);
const kraft=wood('Дуб крафт золотой, горизонталь','#ab7449'), kraftV=wood('Дуб крафт золотой, вертикаль','#ac7549',true);
const ash=sonoma.clone(), teal=mat('Тёмно-бирюзовый','#354f51');
ash.name='Ясень';
ash.color.set('#f5eddf');
const satinNickel=mat('Сатинированный никель','#a29b90',.36,.62);
const pearl=mat('Персидский жемчуг','#c0b9ab'), amarok=mat('Амарок','#66503b');
const floorMats=['#a27656','#a98363','#b08b6e','#ab8060','#9e7558'].map(c=>wood('Дубовый паркет',c));
const plaster=mat('Тёплая известковая штукатурка','#ddcdb8',.94);
plaster.map=texture(256,256,(c,w,h)=>{
 const image=c.createImageData(w,h);
 let seed=501;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const value=248+(seed/4294967296-.5)*8+Math.sin(x*.14+y*.17)*1.8;
  const i=(y*w+x)*4;
  image.data.set([value,value,value,255],i);
 }
 c.putImageData(image,0,0);
});
const rugEdge=mat('Бордовая кромка ковра','#762f31',.99);
const linen=mat('Льняная штора','#ccbaa2'), rattan=mat('Ротанг','#a56a39');
function group(parent,name,x=0,y=0,z=0){const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g}
function mesh(g,name,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);o.name=name;o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o}
function box(g,n,x,y,z,w,h,d,m,r=0){return mesh(g,n,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z)}
function walkFixture(mesh,landable=false){mesh.userData.walkFixture=landable?'platform':'solid';return mesh}
function lathe(g,n,x,y,z,p,m){return mesh(g,n,new T.LatheGeometry(p.map(v=>new T.Vector2(...v)),28),m,x,y,z)}
function sphere(g,n,x,y,z,w,h,d,m){const o=mesh(g,n,new T.SphereGeometry(1,20,12),m,x,y,z);o.scale.set(w,h,d);return o}
function rod(g,n,a,b,r,m){const start=new T.Vector3(...a),end=new T.Vector3(...b),dir=end.clone().sub(start); const o=mesh(g,n,new T.CylinderGeometry(r,r,dir.length(),8),m,...start.clone().lerp(end,.5).toArray());o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return o}
function curve(g,n,pts,r,m){return mesh(g,n,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),Math.max(14,pts.length*3),r,5),m)}
function alliancePull(g,x,y,z){
 const tip=.049;
 for(const side of [-1,1]){
  const end=x+side*tip;
  sphere(g,'Крепление ручки',end,y,z,.008,.005,.004,satinNickel);
  rod(g,'Стойка ручки',[end,y,z],[end,y,z+.008],.004,satinNickel);
 }
 curve(g,'Изогнутая ручка-скоба',[
  [x-tip,y,z+.007],[x-.033,y-.008,z+.018],[x,y-.015,z+.024],
  [x+.033,y-.008,z+.018],[x+tip,y,z+.007]
 ],.0038,satinNickel);
}
function originalDesk(g,side){
 const {width,depth,height}=desks.original;
 const p=side*.365, panel=.016;
 box(g,'Белая столешница',0,height-panel/2,0,width,panel,depth,white,.0017);
 box(g,'Белая торцевая опора',-side*.573,.385,0,panel,.758,.522,white,.0015);
 box(g,'Царга',-side*.216,.685,-.250,.718,.153,panel,white,.0014);
 for(const x of [p-.217,p+.217]) box(g,'Боковина тумбы',x,.387,-.014,panel,.754,.466,kraftV,.0013);
 box(g,'Задняя стенка тумбы',p,.398,-.242,.418,.73,.01,kraftV);
 box(g,'Открытая ниша · полка',p,.571,-.014,.418,panel,.466,kraft,.0012);
 box(g,'Цоколь',p,.052,.203,.418,.083,panel,kraft,.0012);
 box(g,'Белый фасад ящика',p,.446,.223,.412,.202,.016,white,.0015);
 box(g,'Дубовый фасад нижнего ящика',p,.223,.222,.412,.225,.015,kraftV,.001);
 for(let i=0;i<21;i++) box(g,'Фрезеровка',p-.195+i*.0195,.223,.230,.0024,.221,.0013,metal);
 for(const h of [.549,.339]) box(g,'Чёрная ручка',p,h,.231,.154,.010,.025,metal,.0025);
 for(const x of [p-.216,p+.216,-side*.573]) for(const z of [-.222,.205]) box(g,'Подпятник',x,.005,z,.012,.01,.024,metal,.001);
}
function alternativeDesk(g,{width,depth,height},side,id){
 const alliance=id==='alliance',saga=id==='saga',ps02=id==='ps02';
 const body=saga?teal:id==='soma123'?sonomaV:white;
 const thickness=saga?.018:.016, board=.016, underside=height-thickness;
 const pedestal=saga?.40:.36, end=width/2-.022, divider=end-pedestal;
 const center=side*(end+divider)/2;
 const front=depth/2-.026, back=-depth/2+.022, span=front-back;
 const plinth=saga?.103:.052, drawerTop=saga?underside-.054:underside-(ps02?.162:.134);
 box(g,'Столешница',0,height-thickness/2,0,width,thickness,depth,saga?ash:ps02?white:sonoma,.002);
 for(const x of [-side*end,side*end,side*divider]){
  const bottom=saga?.102:.008;
  box(g,'Вертикальная опора',x,(underside+bottom)/2,0,board,underside-bottom,span,body,.001);
  if(saga)for(const z of [back+.016,front-.016])box(g,'Ножка',x,underside/2,z,.031,underside,.034,body,.002);
 }
 box(g,'Царга',-side*pedestal/2,underside-.129,back,2*end-pedestal,.258,board,body);
 box(g,'Задняя стенка тумбы',center,(underside+plinth)/2,back,pedestal,underside-plinth,.01,body);
 box(g,'Дно тумбы',center,plinth,0,pedestal,board,span,body);
 if(!saga){
  box(g,'Полка над ящиками',center,drawerTop+board/2,0,pedestal,board,span,body);
  box(g,'Цоколь',center,plinth/2,front-.018,pedestal,plinth,board,body);
 }
 if(ps02)box(g,'Полка под столешницей',-side*pedestal/2,underside-.105,0,2*end-pedestal,board,span-.04,body);
 let bottom=plinth+.014;
 for(const share of saga?[.46,.27,.27]:[1/3,1/3,1/3]){
  const drawerHeight=(drawerTop-plinth-.014)*share;
  const y=bottom+drawerHeight/2;
  box(g,'Фасад ящика',center,y,front,pedestal-.027,drawerHeight-.006,board,alliance?sonomaV:body,.001);
  if(saga)sphere(g,'Ручка-кнопка',center,y,front+.016,.010,.010,.008,metal);
  else if(alliance)alliancePull(g,center,y,front+board/2);
  else box(g,'Ручка ящика',center,y,front+.016,.094,.011,.021,ps02?white:metal,.004);
  bottom+=drawerHeight;
 }
}
function panelDesk(g,desk,topMaterial,body,thickness=.016){
 const {width,depth,height}=desk;
 const top=height-thickness, edge=width/2-.021, panelDepth=depth-.043;
 box(g,'Столешница',0,height-thickness/2,0,width,thickness,depth,topMaterial,.002);
 for(const x of [-edge,edge])box(g,'Боковая опора',x,top/2,0,.016,top,panelDepth,body,.001);
 box(g,'Царга',0,top-.12,-panelDepth/2+.011,2*edge,.24,.016,body,.001);
}
function astiDesk(g,desk,side){
 const edge=desk.width/2-.021, front=desk.depth/2-.028, top=desk.height-.016;
 const drawerWidth=.32, shelfWidth=.19, drawerX=side*(edge-drawerWidth/2);
 const shelfX=-side*(edge-shelfWidth/2), back=-desk.depth/2+.028;
 box(g,'Столешница',0,desk.height-.008,0,desk.width,.016,desk.depth,white,.002);
 for(const x of [side*edge,side*(edge-drawerWidth),-side*(edge-shelfWidth)])
  box(g,'Боковая панель',x,top/2,0,.016,top,desk.depth-.047,white,.001);
 box(g,'Царга',side*(shelfWidth-drawerWidth)/2,top-.12,back,2*edge-drawerWidth-shelfWidth,.24,.016,white,.001);
 box(g,'Задняя стенка полок',shelfX,top/2,back,shelfWidth,top,.016,white,.001);
 for(const y of [.022,.255,.492])box(g,'Полка',shelfX,y,0,shelfWidth,.018,desk.depth-.055,white,.001);
 for(let i=0;i<4;i++)box(g,'Фасад ящика',drawerX,.123+i*.175,front,drawerWidth-.022,.166,.016,white,.002);
}
function compactDesk(g,desk){
 panelDesk(g,desk,sonoma,white,.022);
 const top=desk.height-.022, edge=desk.width/2-.021, opening=.24;
 const divider=-edge+opening;
 box(g,'Перегородка отсека системного блока',divider,top/2,0,.016,top,desk.depth-.043,white,.001);
 for(const y of [.031,.489])box(g,'Полка отсека системного блока',-edge+opening/2,y,-.021,opening,.018,desk.depth-.081,sonoma,.008);
 box(g,'Полка для клавиатуры',opening/2,top-.088,.012,2*edge-opening-.035,.018,desk.depth-.077,sonoma,.004);
}
function vinatiDesk(g,desk){
 panelDesk(g,desk,amarok,pearl,.024);
 const edge=desk.width/2-.021, top=desk.height-.024, front=desk.depth/2-.024;
 const cabinet=.36, x=edge-cabinet/2, faceWidth=cabinet-.026;
 box(g,'Перегородка тумбы',edge-cabinet,top/2,0,.016,top,desk.depth-.043,pearl,.001);
 box(g,'Цоколь',x,.029,front-.023,cabinet,.058,.018,pearl);
 for(const [name,y,h] of [['Дверца',.321,.524],['Фасад ящика',.666,.157]]){
  box(g,name,x,y,front,faceWidth,h,.016,pearl,.001);
  for(let offset=-faceWidth/2+.007;offset<faceWidth/2-.005;offset+=.010)
   box(g,'Вертикальное рифление',x+offset,y,front+.008,.005,h-.004,.003,pearl,.001);
  box(g,'Ручка',x,y+h/2-.046,front+.020,.115,.011,.021,metal,.003);
 }
}
const deskBuilders={
 alliance:alternativeDesk,
 ps02:alternativeDesk,
 saga:alternativeDesk,
 soma123:alternativeDesk,
 soma12:(g,desk)=>panelDesk(g,desk,kraft,white),
 compact:compactDesk,
 asti3:astiDesk,
 vinati:vinatiDesk
};
function deltaRack(g,{width,depth,height}){
 const board=.016,clear=(height-6*board)/5;
 for(const side of [-1,1])box(g,'Боковина',side*(width-board)/2,height/2,0,board,height,depth,sonomaV,.001);
 for(let row=0;row<6;row++)box(g,'Горизонтальная панель',0,board/2+row*(clear+board),0,width-2*board,board,depth,sonoma,.001);
 for(let row=0;row<5;row++)box(g,'Перегородка',0,board+row*(clear+board)+clear/2,0,board,clear,depth,sonomaV,.001);
}
function panelRack(g,{width,depth,height},shelfLevels,plinth){
 const board=.016,back=.003;
 for(const side of [-1,1])box(g,'Боковина',side*(width-board)/2,height/2,0,board,height,depth,white,.001);
 box(g,'Задняя стенка',0,height/2,-(depth-back)/2,width-2*board,height,back,white);
 box(g,'Цоколь',0,plinth/2,depth/2-.025,width-2*board,plinth,board,white,.001);
 for(const top of [plinth+board,...shelfLevels,height]){
  box(g,'Полка',0,top-board/2,back/2,width-2*board,board,depth-back,white,.001);
 }
}
function hyllisRack(g,{width,depth,height},shelfLevels){
 const steel=mat('Оцинкованная сталь','#a8aba7',.38,.68);
 const post=.025,gauge=.002,foot=.017;
 for(const side of [-1,1])for(const end of [-1,1]){
  const x=side*(width-gauge)/2,z=end*(depth-gauge)/2;
  box(g,'Стойка',x,(height+foot)/2,z-end*(post-gauge)/2,gauge,height-foot,post,steel);
  box(g,'Ребро стойки',x-side*(post-gauge)/2,(height+foot)/2,z,post,height-foot,gauge,steel);
  box(g,'Наконечник',side*(width-post)/2,foot/2,end*(depth-post)/2,post,foot,post,metal,.002);
 }
 for(const top of shelfLevels){
  box(g,'Лист полки',0,top-.001,0,width-2*gauge,.002,depth-2*gauge,steel);
  for(const end of [-1,1])box(g,'Кромка полки',0,top-.012,end*(depth-3*gauge)/2,width-2*gauge,.022,gauge,steel);
 }
}
function shelf(root,x,y){
 const g=group(root,'DUBOVIK · 120 × 20 × 2 см',x,y,0);
 walkFixture(box(g,'Полотно · карамельный дуб',0,-.010,.102,1.20,.020,.20,kraft,.0017));
 const brackets=group(g,'Консоли KROKSHULT',0,-.025,0);
 for(const offset of [-.48,0,.48]){
  walkFixture(box(brackets,'Крепление к стене',offset,-.12,.006,.026,.24,.008,metal));
  walkFixture(box(brackets,'Опора полки',offset,-.004,.092,.026,.008,.18,metal));
 }
 brackets.visible=false;
 g.userData.budgetKind='shelf';
 return g;
}
function upright(g,x,y,z,count,seed=0) {
 for(let i=0;i<count;i++){
  const w=.021+random()*.016,h=.131+random()*.076,d=.101+random()*.027;
  const b=group(g,'Книга',x+w/2,y,z);const m=colors[(i+seed)%colors.length];
  box(b,'Блок страниц',0,h/2,-.003,w-.003,h-.004,d-.007,paper,.001);
  for(const sx of [-1,1]) box(b,'Обложка',sx*(w/2-.001),h/2,0,.002,h,d,m,.001);
  box(b,'Корешок',0,h/2,d/2,w,h,.006,m,.001);
  const foil=i%3===0?brass:paper;
  for(const yy of [.025,h-.035,h-.042]) box(b,'Тиснение',0,yy,d/2+.0031,w*.62,.002,.001,foil);
  x+=w+.003;
 }
}
function stack(g,x,y,z,count){
 for(let i=0;i<count;i++){
  const b=group(g,'Книга плашмя',x,y+i*.023,z);b.rotation.y=(i%2-.5)*.11;
  box(b,'Страницы',0,.011,0,.165-i*.012,.016,.095,paper,.001);
  for(const yy of [.001,.020]) box(b,'Обложка',0,yy,0,.171-i*.012,.003,.101,colors[(i+2)%7],.001);
  box(b,'Корешок',0,.012,.049,.170-i*.012,.018,.004,colors[(i+2)%7],.001);
 }
}
function plant(root,x,y,z,s,trailing=false){
 const g=group(root,'Растение в кашпо',x,y,z);g.scale.setScalar(s);
 lathe(g,'Горшок',0,0,0,[[0,0],[.074,0],[.093,.018],[.107,.12],[.109,.139],[.098,.139],[.096,.124],[.08,.012]],ceramic);
 lathe(g,'Грунт',0,.123,0,[[0,0],[.094,0]],colors[2]);
 const leaf=new T.Shape();leaf.moveTo(0,0);leaf.bezierCurveTo(-.054,.05,-.038,.096,0,.12);leaf.bezierCurveTo(.047,.079,.04,.031,0,0);
 const geo=new T.ShapeGeometry(leaf,7);
 for(let i=0;i<16;i++){
  const a=i*2.399, r=.055+random()*.18, h=.18+random()*.25;
  const end=[Math.cos(a)*r,h,Math.sin(a)*r];
  curve(g,'Стебель',[[0,.127,0],[end[0]*.45,h*.91,end[2]*.4],end],.0023,foliage[i%4]);
  const l=mesh(g,'Лист',geo,foliage[i%4],...end);l.rotation.set(-.35+random()*1.2,a,random()*2-1);l.scale.setScalar(.6+random()*.75);
 }
 if(trailing) for(let j=0;j<4;j++){
  const pts=Array.from({length:9},(_,i)=>[(j-1.5)*.052+Math.sin(i*.74+j)*.04,.16-i*.079,.084+Math.min(i,3)*.035+Math.sin(i+j)*.017]);
  curve(g,'Свисающий побег',pts,.0019,foliage[j]);
  pts.slice(2).forEach((p,i)=>{const l=mesh(g,'Лист',geo,foliage[(i+j)%4],...p);l.scale.setScalar(.5+random()*.28);l.rotation.set(.25,(i%3-.9)*.55,Math.PI+(i%2-.5)*1.5)});
 }
 return g;
}
function vase(g,x,y,z,s){
 const v=lathe(g,'Керамическая ваза',x,y,z,[[0,0],[.041,0],[.053,.03],[.058,.083],[.047,.118],[.023,.147],[.025,.174],[.019,.174],[.015,.145],[0,.128]],ceramic);v.scale.setScalar(s);
}
function artwork(g,x,y,z,w,h,variant,angle=0){
 const f=group(g,'Постер в раме',x,y,z);f.rotation.x=angle;
 box(f,'Деревянная рама',0,0,0,w,h,.017,kraftV,.002);
 const map=texture(256,320,(c,w,h)=>{
  c.fillStyle='#ddc8a9';c.fillRect(0,0,w,h);c.fillStyle=variant?'#a6604c':'#49564b';c.fillRect(20,21,216,278);
  c.fillStyle=variant?'#d9b18b':'#c3ab82';c.beginPath();c.arc(170,103,34,0,6.29);c.fill();
  if(variant){
   c.lineWidth=2;c.strokeStyle='#edcfaa';c.beginPath();c.moveTo(113,260);c.bezierCurveTo(139,209,148,174,128,63);c.stroke();
   for(let i=0;i<7;i++){const y=97+i*21,x=125+Math.sin(i*.42)*10;c.beginPath();c.ellipse(x+(i%2?25:-21),y,11,30,i%2?.8:-.79,0,6.29);c.stroke()}
  }else{
   for(let i=0;i<4;i++){c.fillStyle=['#a79776','#827d64','#696d59','#414c40'][i];c.beginPath();c.moveTo(20,206+i*17);for(let j=1;j<10;j++)c.lineTo(20+j*21,181+i*23+Math.sin(j*1.71+i)*38);c.lineTo(236,299);c.lineTo(20,299);c.fill()}
  }
 });
 mesh(f,'Авторская иллюстрация',new T.PlaneGeometry(w-.016,h-.016),new T.MeshStandardMaterial({map,roughness:.82}),0,0,.009);
}
function chair(root,x,z,m,woodLegs){
 const base=.006, cushion=.105;
 const g=group(root,'Мягкое кресло',x,base,z);g.rotation.y=woodLegs?-.04:.07;
 g.userData.furnitureId='chair-'+Number(woodLegs);
 box(g,'Сиденье',0,chairSeat-base-cushion/2,0,.47,cushion,.43,m,.059);
 const back=walkFixture(box(g,'Мягкая спинка',0,.672,.203,.495,.407,.105,m,.049),true);back.rotation.x=.13;
 for(const x of [-.21,.21]) {
  const arm=walkFixture(box(g,'Подлокотник',x,.572,.087,.078,.18,.296,m,.037),true);arm.rotation.x=-.14;
 }
 if(woodLegs) for(const sx of [-1,1]) for(const sz of [-1,1]) rod(g,'Ножка',[sx*.151,.422,sz*.129],[sx*.235,.019,sz*.207],.018,kraftV);
 else {
  rod(g,'Газлифт',[0,.065,0],[0,.431,0],.024,metal);
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5,ex=Math.cos(a)*.265,ez=Math.sin(a)*.265;
   rod(g,'Луч крестовины',[0,.10,0],[ex,.035,ez],.014,metal);
   sphere(g,'Ролик',ex,.024,ez,.025,.024,.021,metal)}
 }
}
function lamp(g,x,y,z,m){
 lathe(g,'Основание лампы',x,y,z,[[0,0],[.076,0],[.074,.016],[.045,.024],[0,.025]],m);
 rod(g,'Стойка лампы',[x,y+.02,z],[x,y+.332,z],.007,m);
 lathe(g,'Плафон лампы',x,y+.292,z,[[.124,0],[.122,.017],[.113,.046],[.088,.077],[.045,.094],[.009,.100],[0,.102]],m);
 lathe(g,'Рассеиватель',x,y+.293,z,[[0,0],[.118,0],[.118,.003]],light);
 sphere(g,'Навершие',x,y+.396,z,.014,.013,.014,m);
}
function laptop(g,x,y,z){
 box(g,'Ноутбук',x,y+.01,z,.304,.018,.214,metal,.006);
 box(g,'Шов крышки',x,y+.015,z+.106,.27,.001,.002,brass,.0003);
}
function basket(g,x,y,z){
 const w=.216,d=.202,h=.145;
 box(g,'Плетёная корзина',x,y+h/2,z,w,h,d,rattan,.015);
 for(let i=0;i<11;i++) for(const side of [-1,1])
   rod(g,'Плетение',[x-w*.46,y+.012+i*.011,z+side*d*.503],[x+w*.46,y+.012+i*.011,z+side*d*.503],.0027,i%3?rattan:brass);
 box(g,'Ручка корзины',x,y+h-.037,z+d*.508,.058,.018,.002,metal,.004);
}
function makeRug(root,map){
 const {x,z,width,depth}=livingRug;
 const rug=group(root,'Ковёр',x,0,z);
 const thickness=.008, inset=.004;
 const edge=box(rug,'Кромка ковра',0,thickness/2,0,width,thickness,depth,rugEdge.clone(),.002);
 const material=new T.MeshStandardMaterial({map,roughness:.99});
 const surface=mesh(rug,'Рисунок ковра',new T.PlaneGeometry(width-inset,depth-inset),material,0,thickness+.0003,0);
 surface.rotation.x=-Math.PI/2;
 surface.castShadow=false;
 return {group:rug,surface,edge};
}
function makeFurniture(root){
 const run=group(root,'Рабочая зона у правой стены',roomWidth/2,0,rackCenter);
 run.rotation.y=-Math.PI/2;
 const slot=group(run,'Письменные столы');
 const models=Object.fromEntries(Object.entries(desks).map(([id,desk])=>[id,group(slot,desk.name)]));
 for(const side of [-1,1]){
  const index=side<0?0:1,xx=deskCenters[index]-rackCenter;
  const d=group(models.original,desks.original.name,xx,0,run.position.x-deskCenterX(desks.original));
  d.userData.furnitureId='desk-'+index;
  originalDesk(d,side);
  for(const part of d.children)part.userData.budgetKind='desk';
  stack(d,side*.365,.579,.014,3);
  shelf(run,xx,1.43);
  const upperShelf=shelf(run,xx,1.88);
  upright(run,xx-.43,1.43,.107,7,side<0?2:0);
  stack(run,xx+.15,1.43,.099,3);
  vase(run,xx+.39,1.43,.104,.72);
  const shelfPlant=plant(upperShelf,side*.426,0,.113,.62,true);
  shelfPlant.userData.shelfPlantSide=side;
  artwork(run,xx-side*.105,2.035,.069,.168,.303,side>0,-.12);
  vase(run,xx-side*.4,1.88,.109,.86);
  artwork(run,xx+side*.152,1.111,.016,side>0?.258:.218,.303,side>0);
  artwork(run,xx-side*.043,1.132,.014,.108,.142,side<0);
  const props=group(d,'Предметы на столе',0,desks.original.height);
  lamp(props,side*.412,0,-.100,side<0?metal:brass);
  laptop(props,-side*.216,0,.096);
  vase(props,-side*.409,0,-.150,.87);
  plant(props,side*.412,0,.142,.40);
  for(const [id,buildDesk] of Object.entries(deskBuilders)){
   const desk=desks[id];
   const variant=group(models[id],desk.name,xx,0,run.position.x-deskCenterX(desk));
   variant.userData.furnitureId=d.userData.furnitureId;
   buildDesk(variant,desk,side,id);
   for(const part of variant.children)part.userData.budgetKind='desk';
   const accessories=props.clone();
   accessories.position.y=desk.height;
   variant.add(accessories);
  }
  chair(run,xx-side*.184,chairWallOffset,mat('Обивка кресла',side<0?'#687052':'#d9c2a8',.95),side>0);
 }
 return {deskModels:{slot,models},rackModels:makeRacks(run)};
}

function makeRacks(run){
 const slot=group(run,'Стеллаж между столами');
 const models=Object.fromEntries(Object.entries(racks).map(([id,rack])=>[
  id,group(slot,rack.name,0,0,run.position.x-rackFootprint(rack).x)
 ]));
 const {original:r,billy,baggebo,hyllis}=models;
 const hyllisLevels=[.084,.514,.944,1.394];
 deltaRack(r,racks.original);
 panelRack(billy,racks.billy,[.41,.73],.07);
 panelRack(baggebo,racks.baggebo,[.343,.653,.963,1.273],.017);
 hyllisRack(hyllis,racks.hyllis,hyllisLevels);
 for(const model of Object.values(models)){
  for(const part of model.children)part.userData.budgetKind='rack';
 }
 for(let row=0;row<5;row++){
  const y=.016+row*(racks.original.height-.016)/5;
  if(row!==1)upright(r,-.305,y,.018,row===4?5:6,row);
  else plant(r,-.165,y,0,.42);
  if(row===0)basket(r,.169,y,.013);
  if(row===1){stack(r,.17,y,.036,2);sphere(r,'Шар-светильник',.171,y+.108,.034,.060,.060,.06,light)}
  if(row===2){stack(r,.167,y,.036,3);vase(r,.166,y+.069,.035,.68)}
  if(row===3)plant(r,.163,y,0,.42);
  if(row===4){stack(r,.176,y,.028,2);vase(r,.17,y+.046,.021,.64)}
 }
 plant(r,.147,racks.original.height,-.044,.55);
 vase(r,-.145,racks.original.height,.026,1.04);
 upright(billy,-.15,.086,-.035,5,0);
 stack(billy,.04,.41,-.015,3);
 plant(billy,.06,1.06,-.02,.40);
 upright(baggebo,-.18,.343,-.03,7,2);
 basket(baggebo,.025,.033,0);
 vase(baggebo,.065,.963,0,.68);
 plant(baggebo,-.07,1.273,-.01,.36);
 basket(hyllis,-.11,hyllisLevels[0],0);
 stack(hyllis,.10,hyllisLevels[1],0,3);
 plant(hyllis,-.11,hyllisLevels[2],0,.44);
 vase(hyllis,.12,hyllisLevels[3],0,.79);
 return {slot,models};
}

function bedsideBookcase(root,spinesMap){
 const {x,z,width,depth}=bookcase;
 // Shelf offsets are measured from the aisle edge towards the wall (negative room X).
 const g=group(root,'Белый стеллаж у изножья',x+width/2,0,z);
 const board=.018,height=1.86;
 function shelfAt(y,left,right){
  box(g,'Полка',-(left+right)/2,y-board/2,0,right-left,board,depth,white);
 }
 function dividerAt(x,base,top){
  box(g,'Вертикальная панель',-x,(base+top)/2,0,board,top-base,depth,white);
 }
 for(const edge of [board/2,width-board/2])dividerAt(edge,0,height);
 const left=board,right=width-board;
 for(const y of [.028,.31,.89,height])shelfAt(y,left,right);
 shelfAt(.60,left,.69);
 shelfAt(1.21,.34,right);
 shelfAt(1.54,left,.69);
 dividerAt(.50,.028,.31-board);
 dividerAt(.34,.31,.60-board);
 dividerAt(.69,.31,.60);
 dividerAt(.50,.60,.89-board);
 dividerAt(.50,.89,1.21-board);
 dividerAt(.34,1.21-board,1.54-board);
 dividerAt(.69,1.21,1.54);
 dividerAt(.50,1.54,height-board);

 const printed=new T.MeshStandardMaterial({map:spinesMap,roughness:.83});
 function volumes(start,base,span,count,h,prints){
  const pitch=span/count;
  for(let i=0;i<count;i++){
   const w=pitch-.0014,bh=h*(.96+.04*Math.sin(i*1.7)),d=.16+.016*Math.cos(i);
   const cx=-(start+(i+.5)*pitch),cy=base+bh/2,front=.123+.004*Math.sin(i);
   box(g,'Том',cx,cy,front-d/2,w,bh,d,paper);
   const cover=new T.PlaneGeometry(w,bh),uv=cover.attributes.uv;
   const tile=prints[i%prints.length];
   for(let j=0;j<uv.count;j++)uv.setX(j,(tile+.985-uv.getX(j)*.97)/10);
   mesh(g,'Печатный корешок',cover,printed,cx,cy,front+.0003);
  }
 }
 volumes(.026,1.54,.107,3,.285,[0,1,2]);
 volumes(.136,1.54,.34,13,.235,[3,3,7,3]);
 volumes(.518,1.54,.145,5,.217,[4]);
 volumes(.355,1.21,.204,13,.172,[5]);
 volumes(.561,1.21,.11,5,.19,[6,6,8]);
 volumes(.864,1.21,.087,3,.32,[3,4]);
 volumes(.031,.89,.45,14,.245,[7,3,8,2]);
 volumes(.523,.89,.42,14,.237,[8,6,7,8]);
 volumes(.030,.60,.26,9,.201,[9]);
 volumes(.292,.60,.18,11,.199,[5,3]);
 volumes(.36,.31,.30,9,.226,[7,6,8]);
 for(const [x,y,n] of [[.17,1.135,7],[.453,1.382,3],[.605,.60,6]]){
  const pile=group(g,'Стопка книг',-x,y,.028);
  pile.scale.set(1.15,1.14,1.45);
  stack(pile,0,0,0,n);
 }
 box(g,'Короб для хранения',-.22,.15,.018,.34,.244,.25,kraft);
 basket(g,-.65,.028,.015);
 plant(g,-.37,height,.005,.43);
 const consoleBody=mat('Корпус консоли','#292830');
 box(g,'Игровая консоль в доке',-.73,height+.072,-.02,.155,.14,.026,consoleBody,.008);
 box(g,'Док-станция',-.73,height+.040,.005,.14,.08,.048,metal,.006);
 for(const side of [-1,1])box(g,'Контроллер',-.73+side*.083,height+.073,-.02,.023,.14,.027,colors[3],.009);
}

function sleeperChair(root){
 const sofa=group(root,'Кресло-диван в сложенном виде',couch.x,0,couch.z);
 sofa.userData.furnitureId=couch.id;
 const cloth=mat('Обивка из велюра','#ab9085',.98);
 const nap=texture(256,256,(ctx,w,h)=>{
  const pixels=ctx.createImageData(w,h);
  for(let i=0;i<w*h;i++){
   const tone=230+Math.round(random()*25);
   pixels.data.set([tone,tone,tone,255],4*i);
  }
  ctx.putImageData(pixels,0,0);
 });
 cloth.map=nap;
 const blue=mat('Сине-графитовый велюр','#35454b',.98);
 blue.map=nap;
 const seam=mat('Шов обивки','#8b7167',.96);
 const arm=.082,inside=couch.depth-2*arm;
 box(sofa,'Нижняя секция',-.01,.138,0,.745,.235,inside,cloth,.016);
 const seat=box(sofa,'Цельное сиденье',-.047,couch.top-.205/2,0,.706,.205,inside,cloth,.043);
 for(const side of [-1,1]){
  walkFixture(box(sofa,'Подлокотник до пола',0,.315,side*(couch.depth-arm)/2,couch.width,.60,arm,cloth,.021),true);
 }
 const back=group(sofa,'Складная спинка',.275,.676,0);
 back.rotation.z=-.105;
 const rear=walkFixture(box(back,'Задняя складка',.067,.012,0,.046,.53,inside-.02,cloth,.014),true);
 const face=walkFixture(box(back,'Лицевая секция',0,0,0,.119,.56,inside,cloth,.027),true);
 const stitch=rod(back,'Поперечная строчка',[-.060,.064,-inside/2+.018],[-.060,.064,inside/2-.018],.0018,seam);
 for(const side of [-1,1]){
  const edge=side*inside/2;
  curve(back,'Тканевая петля',[[.024,.207,edge],[.029,.245,edge+side*.037],[.035,.225,edge+side*.065],[.032,.193,edge+side*.045],[.025,.180,edge]],.007,cloth);
  // Two quilted faces meet along a thin, softly scalloped perimeter.
  const pillow=new T.BoxGeometry(1,1,1,1,28,24);
  const pos=pillow.attributes.position;
  for(let i=0;i<pos.count;i++){
   const u=pos.getZ(i)*2,v=pos.getY(i)*2;
   const loft=Math.pow(Math.max(0,(1-u*u)*(1-v*v)),.60);
   const crease=.005*Math.cos(14*u+4*v)*Math.pow(Math.abs(v),5);
   pos.setXYZ(i,pos.getX(i)*(.012+.146*loft),
    v*(.183+.012*u*u)+crease,u*(.156+.009*v*v));
  }
  pillow.computeVertexNormals();
  const cushion=mesh(sofa,'Декоративная подушка',pillow,blue,.11,.603,side*.327);
  cushion.rotation.set(side*.28,side*.19,-.37);
 }
 const extension=group(sofa,'Выдвижная секция',-.047-sofaTravel+.706,0,0);
 const middle=box(extension,'Средняя подушка',0,couch.top-.1025,0,.706,.205,inside,cloth,.035);
 box(extension,'Выдвижное основание',-.32,.125,0,1.35,.245,inside-.05,cloth,.015);
 const lowBack=walkFixture(box(sofa,'Низкая задняя спинка',couch.width/2-.05,couch.top+.10,0,.10,.34,inside,cloth,.026),true);
 sofa.traverse(part=>{if(part.isMesh)part.userData.furnitureId='sofa-frame'});
 for(const panel of [rear,face,lowBack])panel.userData.furnitureId='sofa-back';
 for(const surface of [seat,middle,stitch])surface.userData.furnitureId=couch.id;
 sofa.remove(extension,lowBack);
 return {group:sofa,setUnfolded(open){
  if(open)sofa.add(extension,lowBack);
  else sofa.remove(extension,lowBack);
  seat.position.x=-.047-(open?sofaTravel:0);
  // The folded back becomes part of the existing sleeping surface.
  for(const panel of [rear,face])panel.userData.walkFixture=open?undefined:'platform';
  back.position.set(open?.026:.275,open?couch.top-.0595:.676,0);
  back.rotation.z=open?-Math.PI/2:-.105;
  sofa.name=open?'Кресло-диван в разложенном виде':'Кресло-диван в сложенном виде';
 }};

}

function ceilingLamp(ceiling){
 const lamp=group(ceiling,'Четырёхсекционный потолочный светильник',0,2.50,2.55);
 const frame=mat('Тёмная бронза','#352e29',.42,.48);
 const diffuser=mat('Матовый рассеиватель','#fff9ec',.64);
 diffuser.emissive.set('#fff2d6');
 diffuser.emissiveIntensity=.33;
 box(lamp,'Потолочное основание',0,-.021,0,.235,.042,.235,frame,.008);

 // One corner of each opening sweeps around the mounting point.
 function contour(path,half,r,innerCorner){
  path.moveTo(-half+r,-half);
  path.lineTo(half-r,-half);path.quadraticCurveTo(half,-half,half,-half+r);
  path.lineTo(half,half-r);path.quadraticCurveTo(half,half,half-r,half);
  path.lineTo(-half+innerCorner,half);path.quadraticCurveTo(-half,half,-half,half-innerCorner);
  path.lineTo(-half,-half+r);path.quadraticCurveTo(-half,-half,-half+r,-half);
  path.closePath();
 }
 function ring(leaf,label,half,band,corner,depth,y,material){
  const shape=new T.Shape(),opening=new T.Path();
  contour(shape,half,.024,corner);
  contour(opening,half-band,.014,corner+.009);
  shape.holes.push(opening);
  const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:12});
  geo.rotateX(Math.PI/2);
  mesh(leaf,label,geo,material,0,y,0);
 }
 for(let i=0;i<4;i++){
  const half=i%2?.103:.145;
  const quadrant=group(lamp,'Секция');
  quadrant.rotation.y=i*Math.PI/2;
  const leaf=group(quadrant,'Квадратная рамка',half+.007,-.072,-half-.007);
  rod(quadrant,'Дистанционная стойка',[.031,-.039,-.031],[.031,-.075,-.031],.011,frame);
  ring(leaf,'Металлический корпус',half,.034,.058,.015,0,frame);
  ring(leaf,'Световой контур',half-.007,.023,.054,.002,-.015,diffuser);
 }
}

export function makeBeds(root){
 const slot=group(root,'Кровать');
 const blush=mat('Покрывало','#bba39a',.96);
 const cotton=mat('Хлопок','#e4dfd1',.98);
 const grey=mat('Светло-серое покрывало','#b3b6b8',.96);
 const drawerGap=mat('Зазоры ящиков','#bdbaaf',.88);
 const models=Object.fromEntries(Object.entries(beds).map(([id,bed])=>{
  const original=id==='original';
  const {mattressWidth,mattressDepth,headDepth}=bed;
  const g=group(slot,bed.name,bed.x,0,bed.z);
  g.userData.furnitureId=bed.id;
  const foot=bed.depth/2,head=-foot;
  const mattressZ=foot-.02-mattressDepth/2;
  if(original){
   box(g,'Белое основание',0,.17,0,bed.width,.28,bed.depth,white,.035);
   box(g,'Изголовье',0,.38,head+headDepth/2,bed.width,bed.height,headDepth,white,.014);
  }else{
   const unitDepth=headDepth;
   const unitZ=head+unitDepth/2;
   box(g,'Корпус с ящиками',0,.207,(foot+head+unitDepth)/2,bed.width-.024,.414,bed.depth-unitDepth,drawerGap);
   box(g,'Панель изножья',0,.26,foot-.01,bed.width,.52,.02,white,.005);
   box(g,'Боковина у стены',-bed.width/2+.009,.215,mattressZ,.018,.43,2.01,white);
   for(let i=0;i<3;i++)
    box(g,'Фасад выдвижного ящика',bed.width/2-.009,.207,mattressZ+(i-1)*.668,.018,.399,.663,white,.003);
   box(g,'Задняя стенка изголовья',0,.60,head+.009,bed.width,bed.height,.018,white);
   box(g,'Панель под полками',0,.397,head+unitDepth-.009,bed.width,.794,.018,white);
   for(const y of [.794,bed.height-.011])box(g,'Полка изголовья',0,y,unitZ,bed.width,.022,unitDepth,white);
   for(const x of [-bed.width/2+.009,-bed.width/6,bed.width/6,bed.width/2-.009])
    box(g,'Перегородка ниши',x,.992,unitZ,.018,.374,unitDepth,white);
  }
  const mattressTop=bed.top;
  box(g,'Матрас '+Math.round(mattressWidth*100)+' × 200 см',0,mattressTop-.10,mattressZ,mattressWidth,.20,mattressDepth,original?blush:cotton,.065);
  for(const x of [-.36,.36])box(g,'Подушка',x,mattressTop+.045,mattressZ-.73,.64,.13,.37,cotton,.061);
  box(g,'Покрывало',0,mattressTop+.016,mattressZ+(original?.58:.19),mattressWidth-.03,.045,original?.48:1.53,original?cotton:grey,.021);
  return [id,g];
 }));
 return {slot,models};
}

// Approximate cabinet profiles. Dimensions and VESA spacing come from the catalog.
const cabinetProfiles={
 '65p6k':[.79,.67,.011,.015,'#353638'],
 '55p6k':[.80,.65,.012,.014,'#353638'],
 '50e7s':[.82,.64,.010,.014,'#383c40'],
 '65e7s':[.84,.62,.010,.015,'#383c40'],
 'samsung-70':[.91,.73,.014,.010,'#333537'],
 'hisense-65':[.75,.69,.012,.019,'#505356'],
 'lg-65':[.68,.46,.005,.009,'#494b50'],
 l43mbapru:[.77,.57,.010,.013,'#585856'],
 l50mbaru:[.83,.64,.013,.018,'#323334'],
 l55mbaru:[.85,.61,.013,.018,'#323334']
};

function televisionCabinet(tv){
 const g=new T.Group();
 g.name=tv.name;
 const [backWidth,backHeight,thin,chin,color]=cabinetProfiles[tv.id];
 const trim=mat('Рамка '+tv.name,color,.45,.28);
 const back=mat('Задняя крышка','#27292b',.85);
 const front=-tv.depth;
 const backY=-(1-backHeight)*tv.height*.27;
 walkFixture(box(g,'Панель с окантовкой',front+thin/2,0,0,thin,tv.height,tv.width,trim,.002));
 walkFixture(box(g,'Кожух электроники',front/2+thin/2,backY,0,tv.depth-thin,tv.height*backHeight,tv.width*backWidth,back,.009));
 box(g,'Стекло',front-.001,chin/2,0,.002,tv.height-chin-.006,tv.width-.009,mat('Экран','#11151b',.52),.0008);
 const brand=tv.name.split(' ')[0];
 const badge=texture(256,48,(c,w,h)=>{
  c.fillStyle=color;c.fillRect(0,0,w,h);c.fillStyle='#cecfd0';c.font='bold 34px sans-serif';c.textAlign='center';c.fillText(brand,w/2,36);
 });
 const mark=mesh(g,'Маркировка '+brand,new T.PlaneGeometry(chin*3.7,chin*.72),new T.MeshStandardMaterial({map:badge}),front-.0015,-tv.height/2+chin*.48,brand==='Samsung'?tv.width*.39:0);
 mark.rotation.y=-Math.PI/2;
 const receiverZ=brand==='Samsung'?tv.width*.39:0;
 box(g,'Приёмник пульта',front+.006,-tv.height/2+.001,receiverZ,.012,.007,brand==='Xiaomi'?.055:.025,back,.002);
 if(tv.id==='hisense-65'){
  const grille=mesh(g,'Задняя решётка сабвуфера',new T.CylinderGeometry(.065,.065,.003,32),trim,.001,backY+.06,-tv.width*.23);
  grille.rotation.z=Math.PI/2;
  for(let i=-4;i<=4;i++)box(g,'Прорезь динамика',.003,backY+.06+i*.010,-tv.width*.23,.001,.004,.088,back);
 }
 if(brand==='Samsung'){
  for(let i=0;i<5;i++)box(g,'Канавка для кабеля',.001,backY-.10-i*.014,-tv.width*.22,.002,.003,tv.width*.33,trim);
 }
 const vent=mat('Отверстия вентиляции','#101112',.95);
 for(let i=-9;i<=9;i++)
  box(g,'Вентиляционная решётка',.0006,backY+tv.height*backHeight*.40,i*.022,.001,.025,.006,vent);
 box(g,'Ниша разъёмов',.0008,backY-.015,tv.width*backWidth*.39,.002,.095,.044,vent,.001);
 return g;
}

export function makeTelevision(redraw){
 const root=new T.Group();
 root.visible=false;
 const mount=group(root,'Кронштейн'),panel=group(root,'Телевизор');
 const wrist=group(mount,'Поворотная головка');
 // Metres. ONKRON rail and wall dimensions follow the front/side drawings on
 // page 2 of each linked manual. Unspecified hardware sections are approximations.
 const profiles={
  m7l:{wallW:.668,wallH:.226,railW:.879,railH:.420,crossGap:.215,fork:.065},
  m6l:{wallW:.473,wallH:.390,railW:.644,railH:.420,crossGap:.248,fork:.1},
  mb02:{wallW:.082,wallH:.165,spokes:true,fork:.052},
  mb03:{wallW:.064,wallH:.258,spokes:true,fork:.077},
  optima407:{wallW:.12,wallH:.22,spokes:true,fork:.034}
 };
 const wallBars=[-1,1].map(()=>box(mount,'Настенная планка',-.009,0,0,.018,.036,1,metal));
 const wallEnds=[-1,1].map(()=>box(mount,'Боковина основания',-.009,0,0,.018,1,.026,metal));
 const wallSpine=box(mount,'Основание шарнира',-.009,0,0,.018,1,1,metal);
 const railMaterial=mat('Анодированная сталь','#46494b',.48,.65);
 const rails=[-1,1].map(()=>box(wrist,'Вертикальная шина VESA',.004,0,0,.008,1,.032,railMaterial));
 const crosses=[-1,1].map(()=>box(wrist,'Поперечина',.016,0,0,.016,.035,1,metal));
 const hub=box(wrist,'Монтажная пластина',.016,0,0,.018,.21,.15,metal);
 const spokes=Array.from({length:4},()=>box(wrist,'Монтажный луч',.005,0,0,.009,1,.03,railMaterial));
 const pins=Array.from({length:3},()=>mesh(mount,'Ось шарнира',new T.CylinderGeometry(.014,.014,1,20),railMaterial));
 const arms=Array.from({length:3},()=>box(mount,'Стальное плечо',0,0,0,1,.04,.021,metal));
 const bolts=[-1,1].flatMap(()=>[-1,1].map(()=>box(wrist,'Винт VESA',.010,0,0,.005,.014,.014,railMaterial,.002)));
 mount.traverse(part=>{if(part.isMesh)walkFixture(part)});
 const cabinets=new Map();
 let product,bracket,limits,progress=0,goal=0,frame=0,last;
 function pose(){
  const {reach,angle,tilt,parked}=limits;
  const smooth=x=>x*x*(3-2*x);
  const extension=smooth(Math.min(1,progress/.70));
  const rotation=smooth(Math.max(0,(progress-.65)/.35))*angle*Math.PI/180;
  const distance=parked+(reach-parked)*extension;
  panel.rotation.y=wrist.rotation.y=-rotation;
  panel.rotation.z=wrist.rotation.z=smooth(Math.max(0,(progress-.65)/.35))*tilt*Math.PI/180;
  panel.position.x=wrist.position.x=-distance;
  const standOff=bracket.foldedReach<=.055?.028:.038;
  const start=new T.Vector2(-.018,0);
  const end=new T.Vector2(-distance+standOff*Math.cos(rotation),standOff*Math.sin(rotation));
  const span=end.clone().sub(start);
  const length=(bracket.maxReach+start.x-standOff)/2;
  const height=Math.sqrt(Math.max(0,length**2-span.lengthSq()/4));
  const normal=new T.Vector2(span.y,-span.x).normalize();
  const elbow=start.clone().lerp(end,.5).addScaledVector(normal,height);
  const joints=[start,elbow,end];
  const fork=profiles[bracket.id].fork;
  pins.forEach((pin,i)=>{
   pin.position.set(joints[i].x,0,joints[i].y);
   pin.scale.y=i===2?.055:2*(fork||.025)+.04;
  });
  arms.forEach((arm,i)=>{
   const segment=i===2?0:i;
   const a=joints[segment],b=joints[segment+1];
   arm.visible=i!==2||Boolean(fork);
   arm.position.set((a.x+b.x)/2,fork?[fork,0,-fork][i]:i===0?.025:-.025,(a.y+b.y)/2);
   arm.scale.x=a.distanceTo(b);
   arm.rotation.y=Math.atan2(a.y-b.y,b.x-a.x);
  });
 }
 function animate(now){
  const step=Math.min((now-last)/1250,.1);
  last=now;
  progress+=Math.sign(goal-progress)*Math.min(step,Math.abs(goal-progress));
  pose();redraw();
  frame=progress===goal?0:requestAnimationFrame(animate);
 }
 return {root,mount,panel,update(tv,placement,turned,m=tvMount,bed){
  if(tv!==product){
   if(!cabinets.has(tv))cabinets.set(tv,televisionCabinet(tv));
   panel.clear();panel.add(cabinets.get(tv));panel.name=tv.name;
  }
  product=tv;bracket=m;mount.name=m.name;
  limits=motionLimits(tv,m,placement,bed);
  const shape=profiles[m.id];
  wallSpine.scale.set(1,shape.wallH,shape.crossGap ? .050 : shape.wallW);
  wallEnds.forEach((side,i)=>{
   side.visible=m.id==='m7l';
   side.scale.y=shape.wallH;
   side.position.z=(i-.5)*(shape.wallW-.026);
  });
  wallBars.forEach((bar,i)=>{
   bar.scale.z=shape.wallW;
   bar.position.y=(i-.5)*(shape.wallH-.036);
  });
  const [horizontal,vertical]=tv.vesa.split(' × ').map(mm=>Number(mm)/1000);
  rails.forEach((rail,i)=>{
   rail.visible=!shape.spokes;
   rail.position.z=(i-.5)*horizontal;
   rail.scale.y=shape.railH||1;
  });
  crosses.forEach((bar,i)=>{
   bar.visible=!shape.spokes;
   bar.position.y=(i-.5)*(shape.crossGap||.15);
   bar.scale.z=shape.railW||1;
  });
  hub.scale.set(1,shape.crossGap?(shape.crossGap+.035)/.21:1,shape.spokes?1.4:1);
  // Compact VESA patterns bolt directly to the centre plate. On larger
  // patterns four slotted adapters pivot from its corners.
  const adapters=shape.spokes&&Math.max(horizontal,vertical)>.2;
  bolts.forEach((bolt,i)=>{
   const y=(i%2-.5)*vertical,z=(Math.floor(i/2)-.5)*horizontal;
   bolt.position.set(.010,y,z);
   const spoke=spokes[i];
   spoke.visible=Boolean(adapters);
   if(!adapters)return;
   const baseY=Math.sign(y)*.085,baseZ=Math.sign(z)*.085;
   const dy=y-baseY,dz=z-baseZ;
   const length=.18,distance=Math.hypot(dy,dz);
   spoke.position.set(.005,baseY+dy/distance*length/2,baseZ+dz/distance*length/2);
   spoke.rotation.x=Math.atan2(dz,dy);
   spoke.scale.y=length;
  });
  root.visible=placement.fits!==false;
  root.position.set(tvWallX,tvPreviewHeight,placement.z);
  goal=turned?1:0;
  if(!redraw||matchMedia('(prefers-reduced-motion: reduce)').matches)progress=goal;
  pose();
  if(progress!==goal&&!frame){last=performance.now();frame=requestAnimationFrame(animate)}
 }};
}

function livingRoomCurtains(root){
 const textile=mat('Тёмно-синие портьеры','#393948',.97);
 textile.side=T.DoubleSide;
 const railZ=.135;
 rod(root,'Карниз',[-1.49,2.40,railZ],[1.48,2.40,railZ],.014,metal);
 const panels=group(root,'Шторы у балкона');
 // Left and right are relative to someone facing the balcony from the living room.
 const halves=[
  {side:'left',name:'Левая штора',label:localize('the left curtain','левую штору'),edge:1.48,openEdge:1.10,closedEdge:.002},
  {side:'right',name:'Правая штора',label:localize('the right curtain','правую штору'),edge:-1.49,openEdge:-.92,closedEdge:-.002}
 ].map(({side,name,label,edge,openEdge,closedEdge})=>{
  const fabric=new T.PlaneGeometry(1,2.30,80,6);
  const vertices=fabric.attributes.position;
  for(let i=0;i<vertices.count;i++){
   const t=vertices.getX(i)+.5;
   const drape=.026-.010*vertices.getY(i);
   vertices.setZ(i,drape*Math.cos(t*Math.PI*16));
  }
  fabric.computeVertexNormals();
  const panel=mesh(panels,name,fabric,textile,0,1.24,railZ);
  function setClosed(closed){
   const inner=closed?closedEdge:openEdge;
   panel.position.x=(edge+inner)/2;
   panel.scale.x=Math.abs(edge-inner);
  }
  setClosed(false);
  return {side,label,panel,setClosed};
 });
 return {group:panels,halves};
}

export function furnishLivingRoom(root,ceiling,tapestryMap,spinesMap,rugMap){
 const {deskModels,rackModels}=makeFurniture(root);
 const rug=makeRug(root,rugMap);
 const sleeper=sleeperChair(root);

 const cleaner=group(root,'Вертикальный пылесос на станции',vacuum.x,0,vacuum.z);
 const graphite=mat('Графитовый пластик','#29292c',.48);
 const bin=mat('Дымчатый пылесборник','#565354',.28);
 box(cleaner,'Основание станции',0,.025,0,vacuum.width,.05,vacuum.depth,graphite,.014);
 box(cleaner,'Напольная щётка',-.045,.075,0,.16,.065,.23,graphite,.026);
 rod(cleaner,'Штанга',[-.035,.10,0],[.055,.91,0],.014,metal);
 rod(cleaner,'Моторный блок',[.055,.86,0],[.055,1.10,0],.041,graphite);
 rod(cleaner,'Пылесборник',[-.013,.84,0],[-.013,.995,0],.043,bin);
 box(cleaner,'Крышка фильтра',.008,1.005,0,.11,.045,.086,graphite,.016);
 curve(cleaner,'Рукоятка',[[.055,1.08,0],[.05,1.17,0],[-.047,1.15,0],[-.053,1.08,0],[-.015,1.02,0]],.016,graphite);
 rod(cleaner,'Держатель станции',[.125,.05,0],[.125,.56,0],.025,graphite);

 bedsideBookcase(root,spinesMap);
 const curtains=livingRoomCurtains(root);
 const hanging=mesh(root,'Гобелен с солнцем и луной',new T.PlaneGeometry(1.47,1.03),
  new T.MeshStandardMaterial({map:tapestryMap,roughness:1}),-1.542,1.53,beds.original.z);
 hanging.rotation.y=Math.PI/2;

 ceilingLamp(ceiling);
 return {rug,sleeper,curtains,deskModels,rackModels};
}

export {kraft,lathe,curve,sphere,box,group,mat,mesh,floorMats,plaster,white,linen,rod,texture,walkFixture};
