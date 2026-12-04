import * as T from 'three';
import {box,group,mat,mesh,rod,texture,walkFixture,white} from './furniture.js';
import {facePrint} from './appliance-finishes.js';

function turned(parent,name,x,y,z,profile,finish){
 return mesh(parent,name,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),36),finish,x,y,z);
}

function flower(parent,x,y,z,tilt){
 const mount=group(parent,'Магнит-сакура',x,y,z);
 mount.rotation.z=tilt;
 const outline=new T.Shape();
 outline.moveTo(0,0);
 outline.bezierCurveTo(-.010,.007,-.023,.033,-.012,.042);
 outline.quadraticCurveTo(-.005,.047,0,.039);
 outline.quadraticCurveTo(.009,.049,.016,.039);
 outline.bezierCurveTo(.022,.028,.010,.008,0,0);
 const shape=new T.ExtrudeGeometry(outline,{depth:.0025,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.0015,bevelThickness:.001});
 const pink=mat('Розовая керамика','#efb3ae',.33);
 for(let i=0;i<5;i++){
  const petal=mesh(mount,'Лепесток',shape,pink,0,0,-.004);
  petal.rotation.order='ZXY';petal.rotation.z=i*Math.PI*2/5;petal.rotation.x=-.20;
 }
 const gold=mat('Серединка цветка','#df9c32',.47);
 for(let i=0;i<7;i++){
  const angle=i*Math.PI/3,r=i===6?0:.005;
  mesh(mount,'Тычинка',new T.SphereGeometry(.0038,8,6),gold,r*Math.cos(angle),r*Math.sin(angle),-.009);
 }
}

function proteinTub(parent,x,z,r,h,accent,flavour){
 const lid=mat('Чёрный пластик','#212126',.28);
 const tub=group(parent,'Банка протеина',x,1.88,z);
 turned(tub,'Корпус',0,0,0,[[0,0],[r*.89,0],[r,.009],[r,h*.77],[r*.88,h*.84],[r*.74,h*.86],[r*.74,h*.91]],lid);
 turned(tub,'Крышка',0,h*.86,0,[[r*.79,0],[r*.81,.005],[r*.81,h*.12],[r*.77,h*.14],[0,h*.14]],lid);
 const wrap=mat('Этикетка протеина','#ffffff',.47);
 wrap.map=texture(1024,256,(c,w,t)=>{
  c.translate(w,0);c.scale(-1,1);
  c.fillStyle='#24242a';c.fillRect(0,0,w,t);
  c.fillStyle=accent;c.fillRect(0,170,w,9);
  c.textAlign='center';
  for(const cx of [170,510,850]){
   c.fillStyle='#e2d9c8';c.font='bold 17px sans-serif';c.fillText(flavour,cx,31);
   c.fillStyle='#f9f5e9';c.font='bold 56px sans-serif';c.fillText('WHEY',cx,95);c.fillText('PROTEIN',cx,151);
   c.font='bold 18px sans-serif';c.fillText('900 g   |   20 g',cx,211);
   c.fillStyle='#b7b3b0';c.fillRect(cx-62,228,124,3);
  }
 });
 turned(tub,'Обёртка',0,h*.055,0,[[r+.0005,0],[r+.0005,h*.70]],wrap);
}

export function furnishFridgeExterior(fridge,steel){
 const tray=mat('Белый металл органайзера','#f3eeeb',.48);
 const dark=mat('Магнитное основание','#35383a',.57);
 const mustard=mat('Баночка специй','#ad8254',.36);
 const green=mat('Зелёный колпачок','#315c4d',.32);
 function basket(x,y,w){
  const rack=group(fridge,'Магнитная корзинка',x,y,0);
  box(rack,'Магнитная планка',0,.055,-.005,w*.74,.085,.008,dark,.003);
  walkFixture(box(rack,'Спинка корзинки',0,.055,-.012,w,.111,.008,tray,.004));
  walkFixture(box(rack,'Дно корзинки',0,0,-.060,w,.008,.102,tray,.004));
  walkFixture(box(rack,'Передний бортик',0,.025,-.111,w,.054,.008,tray,.004));
  for(const side of [-1,1])box(rack,'Боковой бортик',side*(w/2-.004),.025,-.060,.008,.054,.102,tray,.003);
  return rack;
 }
 const top=basket(.218,1.607,.352),lower=basket(.302,1.405,.388);
 for(const [x,r,h,cap] of [[-.115,.032,.113,green],[-.040,.033,.128,steel]]){
  turned(top,'Банка приправы',x,.004,-.060,[[0,0],[r,0],[r,h*.72],[r*.74,h*.81],[r*.74,h]],mustard);
  turned(top,'Колпачок',x,h-.010,-.060,[[r*.87,0],[r*.89,.027],[0,.027]],cap);
 }
 const blue=mat('Синий орнамент','#647b9a');
 box(top,'Пачка салфеток',.071,.068,-.061,.117,.127,.062,white,.004);
 for(const x of [.039,.076,.109])box(top,'Узор',x,.084,-.093,.012,.056,.001,blue,.002).rotation.z=.46;
 const tissue=mat('Бумажные салфетки','#ede6d7',.96);
 for(let i=0;i<4;i++)box(lower,'Сложенная салфетка',-.117+i*.032,.046,-.06,.078,.073,.018,tissue,.006).rotation.z=.18*(i-1);
 turned(lower,'Флакон',.115,.004,-.060,[[0,0],[.024,0],[.024,.070],[.016,.083],[.016,.097],[0,.097]],dark);
 flower(top,.17,.045,-.118,-.18);
 flower(lower,-.18,.041,-.118,.55);

 const card=group(fridge,'Сувенирный магнит',.462,1.65,-.004);
 card.rotation.y=Math.PI/2;card.rotation.x=.1;
 box(card,'Основа магнита',0,0,0,.005,.112,.076,green,.002);
 facePrint(card,'Открытка',.003,0,0,.073,.109,(c,w,h)=>{
  c.fillStyle='#efe4c5';c.fillRect(0,0,w,h);c.fillStyle='#994b39';
  c.font='bold 28px serif';c.textAlign='center';c.fillText('VIỆT NAM',w/2,36);
  for(const [x,y,r,color] of [[80,190,126,'#657c63'],[340,184,114,'#a4a880'],[221,227,106,'#386557']]){
   c.fillStyle=color;c.beginPath();c.arc(x,y,r,Math.PI,0);c.fill();c.fillRect(x-r,y,r*2,h-y);
  }
 });
 const hook=group(fridge,'Магнитный крючок',.497,1.416,-.005);
 const base=mesh(hook,'Диск',new T.CylinderGeometry(.025,.025,.009,20),dark,0,0,-.004);
 base.rotation.x=Math.PI/2;
 const bend=new T.CatmullRomCurve3([[0,0,-.008],[0,-.032,-.018],[0,-.038,-.029],[0,-.029,-.035]].map(p=>new T.Vector3(...p)));
 mesh(hook,'Крючок',new T.TubeGeometry(bend,12,.004,8,false),dark,0,0,0);
 for(const x of [.166,.434])box(fridge,'Щека держателя',x,1.337,-.055,.012,.082,.084,tray,.006);
 const roll=mesh(fridge,'Бумажное полотенце',new T.CylinderGeometry(.047,.047,.258,36),tissue,.30,1.309,-.063);
 roll.rotation.z=Math.PI/2;
 rod(fridge,'Ось рулона',[.157,1.309,-.063],[.443,1.309,-.063],.014,steel);
 box(fridge,'Свободный край полотенца',.30,1.260,-.109,.252,.098,.002,tissue,.002);

 box(fridge,'Верхняя крышка корпуса',.28,1.875,.305,.556,.010,.600,steel,.004);
 proteinTub(fridge,.403,.108,.073,.253,'#bca26a','VANILLA');
 proteinTub(fridge,.384,.288,.069,.235,'#cb8f62','CARAMEL');
 proteinTub(fridge,.400,.464,.062,.211,'#979993','CLASSIC');
 box(fridge,'Коробка витаминов',.235,1.939,.077,.096,.118,.083,tissue,.002);
 box(fridge,'Полоса на упаковке',.235,1.99,.077,.097,.012,.084,blue);
 const pouch=group(fridge,'Пакет с застёжкой',.254,1.88,.448);
 box(pouch,'Пакет',0,.10,0,.053,.20,.138,tissue,.011).rotation.z=-.055;
 box(pouch,'Застёжка',.006,.199,0,.035,.01,.139,white,.002);
}
