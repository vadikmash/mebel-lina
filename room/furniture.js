import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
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
const linen=mat('Льняная штора','#ccbaa2'), rattan=mat('Ротанг','#a56a39');
function group(parent,name,x=0,y=0,z=0){const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g}
function mesh(g,name,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);o.name=name;o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o}
function box(g,n,x,y,z,w,h,d,m,r=0){return mesh(g,n,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z)}
function lathe(g,n,x,y,z,p,m){return mesh(g,n,new T.LatheGeometry(p.map(v=>new T.Vector2(...v)),28),m,x,y,z)}
function sphere(g,n,x,y,z,w,h,d,m){const o=mesh(g,n,new T.SphereGeometry(1,20,12),m,x,y,z);o.scale.set(w,h,d);return o}
function rod(g,n,a,b,r,m){const start=new T.Vector3(...a),end=new T.Vector3(...b),dir=end.clone().sub(start); const o=mesh(g,n,new T.CylinderGeometry(r,r,dir.length(),8),m,...start.clone().lerp(end,.5).toArray());o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return o}
function curve(g,n,pts,r,m){return mesh(g,n,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),Math.max(14,pts.length*3),r,5),m)}
function desk(root,side){
 const g=group(root,'СТИЛЬ Ивис СП-001 · '+(side<0?'левый':'правый'),side*.974,0,.303);
 const p=side*.365, panel=.016;
 box(g,'Белая столешница',0,.772,0,1.20,panel,.55,white,.0017);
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
 return g;
}
function rack(root){
 const g=group(root,'Кортекс-мебель Дельта-10',0,0,.158);
 const clear=(1.746-6*.016)/5;
 for(const x of [-.346,.346]) box(g,'Боковина',x,.873,0,.016,1.746,.28,sonomaV,.001);
 for(let row=0;row<6;row++) box(g,'Горизонтальная панель',0,.008+row*(clear+.016),0,.676,.016,.28,sonoma,.001);
 for(let row=0;row<5;row++) box(g,'Перегородка',0,.016+row*(clear+.016)+clear/2,0,.016,clear,.28,sonomaV,.001);
 return g;
}
function shelf(root,x,y){
 const g=group(root,'DUBOVIK · 120 × 20 × 2 см',x,y,0);
 box(g,'Полотно · карамельный дуб',0,-.010,.102,1.20,.020,.20,kraft,.0017);
 for(const xx of [-.42,.42]){
  rod(g,'Вертикаль крепления',[xx,-.13,.013],[xx,-.017,.013],.006,metal);
  rod(g,'Опора полки',[xx,-.022,.013],[xx,-.022,.171],.006,metal);
  rod(g,'Раскос',[xx,-.124,.013],[xx,-.022,.150],.0045,metal);
 }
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
 const g=group(root,'Мягкое кресло',x,.006,z);g.rotation.y=woodLegs?-.13:.17;
 const seat=box(g,'Сиденье',0,.46,0,.47,.105,.43,m,.059);
 const back=box(g,'Мягкая спинка',0,.672,.203,.495,.407,.105,m,.049);back.rotation.x=.13;
 for(const x of [-.21,.21]) {
  const arm=box(g,'Подлокотник',x,.572,.087,.078,.18,.296,m,.037);arm.rotation.x=-.14;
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
function pendant(g){
 const y=2.28,z=.57;
 rod(g,'Подвес',[0,y+.275,z],[0,2.77,z],.007,metal);
 for(let j=0;j<8;j++){
  const r=.255-.04*(j/7),points=Array.from({length:49},(_,i)=>{const a=i*Math.PI*2/48;return [Math.cos(a)*r,y+j*.033,z+Math.sin(a)*r]});
  curve(g,'Ротанговое кольцо',points,j%7?.0035:.007,rattan);
 }
 for(let j=0;j<48;j++){
  const a=j*Math.PI*2/48,points=Array.from({length:9},(_,i)=>{const t=i/8,r=.255-.04*t;return [Math.cos(a+t*.17)*r,y+t*.232,z+Math.sin(a+t*.17)*r]});
  curve(g,'Лоза абажура',points,.0032,rattan);
 }
 sphere(g,'Лампа под абажуром',0,y+.153,z,.055,.064,.055,light);
}
function rug(root){
 const map=texture(1150,800,(c,w,h)=>{
  const ink='#342f35', rose='#8b4540', pale='#c6a07a', sand='#c3ae93', grey='#687171';
  c.fillStyle=ink;c.fillRect(0,0,w,h);
  function diamond(x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.moveTo(x-rx,y);c.lineTo(x,y-ry);c.lineTo(x+rx,y);c.lineTo(x,y+ry);c.fill()}
  function flower(x,y,r,petal,core){
   c.fillStyle=petal;
   for(let i=0;i<8;i++){const a=i*Math.PI/4;c.beginPath();c.ellipse(x+Math.cos(a)*r*.60,y+Math.sin(a)*r*.6,r*.41,r*.19,a,0,Math.PI*2);c.fill()}
   diamond(x,y,r*.25,r*.25,core);
  }
  c.fillStyle=rose;c.fillRect(74,74,w-148,h-148);
  for(const [inset,thick,color] of [[5,3,sand],[13,3,rose],[22,4,pale],[31,2,grey],[69,4,sand],[77,3,ink],[84,3,pale]]){
   c.strokeStyle=color;c.lineWidth=thick;c.strokeRect(inset,inset,w-2*inset,h-2*inset);
  }
  for(let x=45;x<w-30;x+=32) for(const y of [49,h-49]){flower(x,y,12,pale,rose);diamond(x+16,y,5,8,grey)}
  for(let y=81;y<h-63;y+=32) for(const x of [49,w-49]){flower(x,y,12,pale,rose);diamond(x,y+16,8,5,grey)}
  for(let y=113;y<h-88;y+=41)for(let x=109;x<w-90;x+=40){
   const fromCenter=Math.abs(x-w/2)/219+Math.abs(y-h/2)/184;
   if(fromCenter<.94)continue;
   flower(x,y,8,((x+y)%3)?pale:grey,ink);
   diamond(x+16,y+18,5,7,sand);
  }
  for(let j=0;j<20;j++){
   const a=j*Math.PI/10,x=w/2+Math.cos(a)*163,y=h/2+Math.sin(a)*121;
   flower(x,y,25,pale,rose);
  }
  for(const [rx,ry,col] of [[202,163,sand],[190,150,ink],[166,130,pale],[151,118,grey],[125,97,rose],[88,67,ink],[71,50,pale],[53,35,rose]])diamond(w/2,h/2,rx,ry,col);
  flower(w/2,h/2,27,sand,grey);
  const pixels=c.getImageData(0,0,w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const o=(y*w+x)*4, v=(random()-.5)*53+(y%3===0?11:-5)+(Math.sin(x*1.35)*5);
   for(let chan=0;chan<3;chan++)pixels.data[o+chan]+=v;
  }
  c.putImageData(pixels,0,0);
 });
 box(root,'Кромка бордового ковра',0,.003,1.43,2.30,.006,1.6,colors[1],.002);
 const surface=mesh(root,'Винтажный орнамент · визуальный аналог',new T.PlaneGeometry(2.296,1.596),new T.MeshStandardMaterial({name:'Ткань ковра',map,roughness:.99}),0,.0063,1.43);
 surface.rotation.x=-Math.PI/2;surface.castShadow=false;
}
export function makeFurniture(root){
 const run=group(root,'Рабочая зона у правой стены',1.60,0,1.76);
 run.rotation.y=-Math.PI/2;
 for(const side of [-1,1]){
  const d=desk(run,side);
  stack(d,side*.365,.579,.014,3);
  const xx=side*.974;
  shelf(run,xx,1.43);shelf(run,xx,1.88);
  upright(run,xx-.43,1.43,.107,7,side<0?2:0);
  stack(run,xx+.15,1.43,.099,3);
  vase(run,xx+.39,1.43,.104,.72);
  plant(run,xx+side*.426,1.88,.113,.62,true);
  artwork(run,xx-side*.105,2.035,.069,.168,.303,side>0,-.12);
  vase(run,xx-side*.4,1.88,.109,.86);
  artwork(run,xx+side*.152,1.111,.016,side>0?.258:.218,.303,side>0);
  artwork(run,xx-side*.043,1.132,.014,.108,.142,side<0);
  lamp(run,xx+side*.412,.78,.203,side<0?metal:brass);
  laptop(run,xx-side*.216,.78,.399);
  vase(run,xx-side*.409,.78,.153,.87);
  plant(run,xx+side*.412,.78,.445,.40);
  chair(run,xx-side*.184,.885,mat('Обивка кресла',side<0?'#687052':'#d9c2a8',.95),side>0);
 }
 const r=rack(run);
 for(let row=0;row<5;row++){
  const y=.016+row*.346;
  if(row!==1)upright(r,-.305,y,.018,row===4?5:6,row);
  else plant(r,-.165,y,.024,.52);
  if(row===0)basket(r,.169,y,.013);
  if(row===1){stack(r,.17,y,.036,2);sphere(r,'Шар-светильник',.171,y+.108,.034,.060,.060,.06,light)}
  if(row===2){stack(r,.167,y,.036,3);vase(r,.166,y+.069,.035,.68)}
  if(row===3)plant(r,.163,y,.027,.53);
  if(row===4){stack(r,.176,y,.028,2);vase(r,.17,y+.046,.021,.64)}
 }
 plant(r,.147,1.746,.028,.76,true);
 vase(r,-.145,1.746,.026,1.04);
 const textile=group(run,'Ковёр',0,0,-.19);
 rug(textile);
 const luminaire=group(run,'Подвесной светильник',0,-.26,.17);
 pendant(luminaire);
 return {luminaire,run};
}

export {box,group,mat,mesh,floorMats,plaster,white,linen,rod,texture};
