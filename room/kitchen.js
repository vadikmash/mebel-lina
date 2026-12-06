import {localize} from './language.js';
import {furnishFridgeExterior} from './fridge-accessories.js';
import {brushedSteel,facePrint,microwaveControls,wordmark} from './appliance-finishes.js';
import {kitchenClearance} from './kitchen-clearance.js';
import * as T from 'three';
import {stockFridge,stockKitchenShelves,stockFridgeDoor} from './kitchen-groceries.js';
import {box,group,mat,mesh,rod,walkFixture,white,floorMats,texture} from './furniture.js';
import {kitchenWindow,kitchenChairs,rooms} from './dimensions.js';

export function furnishKitchen(root,roof){
 const shell=group(root,'Кухонная мебель');
 const moving=group(root,'Подвижные части кухни');
 const actions=[];
 const [wallX]=rooms.find(room=>room.id==='kitchen').outline[0];
 const run=group(shell,'Рабочая линия',wallX+.015,0,.06);
 const ivory=mat('Кремовая эмаль','#e2dbce',.48);
 const counter=mat('Серая столешница','#a8a39c',.48);
 const steel=mat('Матовая сталь','#a5aaad',.32,.68);
 const graphite=mat('Графит','#484d50',.38,.46);
 const black=mat('Чёрное стекло','#20262a',.19,.28);
 const stripe=mat('Ткань штор','#999a96',.92);
 const tile=mat('Кухонный фартук','#dbdcd4',.32);
 const wood=floorMats[1],inox=brushedSteel();
 function solid(...args){return walkFixture(box(...args))}
 function disc(parent,name,x,y,z,r,depth,material){
  const disc=mesh(parent,name,new T.CylinderGeometry(r,r,depth,32),material,x,y,z);
  disc.rotation.z=Math.PI/2;
  return disc;
 }
 function control(target,labels,change,button){
  moving.attach(target);
  if(button)moving.attach(button);
  let on=false;
  actions.push({target,button,prompt:()=>'E — '+labels[Number(on)],toggle(){
   on=!on;
   change(on);
  }});
 }
 // Keep the pivot in the module's local axes when the front is detached for rendering.
 function door(parent,name,englishName,x,y,z,width,height,finish,handleY=height*.34,button){
  // Signed span describes the latch position relative to the hinge.
  const hinge=group(parent,name,x,y,z);
  const span=Math.abs(width);
  solid(hinge,name,0,0,width/2,.024,height,span-.006,finish,handleY===null?.009:0);
  if(handleY!==null)solid(hinge,'Ручка',.032,handleY,width*.68,.034,.018,Math.min(.18,span*.50),steel,.005);
  const rest=parent.getWorldQuaternion(new T.Quaternion());
  const axis=new T.Vector3(0,1,0);
  control(hinge,[localize('open '+englishName,'открыть '+name),localize('close '+englishName,'закрыть '+name)],open=>{
   hinge.quaternion.copy(rest);
   if(open)hinge.rotateOnAxis(axis,Math.sign(width)*Math.PI*.49);
  },button);
  return hinge;
 }
 function cabinet(z,w,y,h,d,name,englishName,front){
  for(const end of [z+.01,z+w-.01])solid(run,'Боковина',d/2,y+h/2,end,d,h,.02,ivory);
  const levels=[y+.012];
  if(front!=='sink')levels.push(y+h*.51,y+h-.012);
  for(const level of levels)solid(run,'Полка',d/2,level,z+w/2,d,.024,w,ivory);
  box(run,'Задняя стенка',.012,y+h/2,z+w/2,.02,h,w,ivory);
  const x=d+.014;
  if(front==='lift'){
   const flap=group(run,name,x,y+h,z+w/2);
   solid(flap,'Откидной фасад',0,-h/2,0,.024,h,w-.006,ivory);
   box(flap,'Ручка',.03,-h+.035,0,.035,.015,.17,steel);
   control(flap,[localize('lift the cabinet door above the hood','поднять фасад над вытяжкой'),localize('lower the cabinet door above the hood','опустить фасад над вытяжкой')],up=>{flap.rotation.z=up?Math.PI/2:0});
   return;
  }
  if(front==='drawer'){
   const drawer=group(run,'Выдвижной ящик',x,y+h-.085,z+w/2);
   solid(drawer,'Фасад ящика',0,0,0,.024,.164,w-.006,ivory);
   box(drawer,'Ручка',.035,0,0,.04,.018,.20,steel);
   solid(drawer,'Дно ящика',-.222,-.064,0,.42,.015,w-.065,ivory);
   for(const side of [-1,1])solid(drawer,'Стенка ящика',-.22,-.015,side*(w/2-.035),.42,.105,.012,ivory);
   box(drawer,'Задняя стенка',-.426,-.015,0,.012,.105,w-.065,ivory);
   for(const offset of [-.10,0,.10])rod(drawer,'Кухонная ложка',[-.31,-.049,offset],[-.12,-.047,offset],.007,steel);
   const closedX=drawer.getWorldPosition(new T.Vector3()).x;
   control(drawer,[localize('open the drawer','выдвинуть ящик'),localize('close the drawer','задвинуть ящик')],open=>{drawer.position.x=closedX+(open?.35:0)});
   h-=.17;
  }
  if(front==='right'||front==='left'){
   const right=front==='right';
   door(run,name,'the '+englishName,x,y+h/2,z+(right?w:0),right?-w:w,h,ivory,-h*.40);
  }else{
   door(run,'левую дверцу · '+name,'the left door of the '+englishName,x,y+h/2,z,w/2,h,ivory,y>1?-h*.40:h*.39);
   door(run,'правую дверцу · '+name,'the right door of the '+englishName,x,y+h/2,z+w,-w/2,h,ivory,y>1?-h*.40:h*.39);
  }
 }
 for(let row=0;row<5;row++){
  const h=.14;
  for(let col=-1;col<6;col++){
   const start=Math.max(0,(col+(row%2)/2)*.46);
   const end=Math.min(2.36,(col+1+(row%2)/2)*.46);
   if(end>start)box(run,'Плитка',.009,.86+(row+.5)*h,(start+end)/2,.016,h-.003,end-start-.003,tile);
  }
 }
 cabinet(0,.56,.08,.75,.53,'тумба','base cabinet','drawer');
 solid(run,'Столешница',.29,.854,.28,.58,.048,.56,counter);
 // Microwave, freestanding range, washing machine and sink follow the window-to-door order.
 const micro=group(run,'Микроволновка',.08,.88,.04);
 for(const y of [.012,.278])solid(micro,'Стенка камеры',.16,y,.24,.32,.024,.48,steel);
 for(const z of [.012,.426])solid(micro,'Корпус',.16,.145,z,.32,.246,z<.02?.024:.108,inox);
 box(micro,'Задняя стенка',.01,.145,.197,.02,.245,.35,steel);
 mesh(micro,'Поворотный стол',new T.CylinderGeometry(.13,.13,.009,32),ivory,.167,.030,.199);
 const release=group(micro,'Кнопка открывания Samsung',.331,.032,.429);
 box(release,'Клавиша',0,0,0,.022,.044,.08,inox,.005);
 const microDoor=door(micro,'микроволновку','the microwave',.337,.145,.012,.37,.25,inox,null,release);
 box(microDoor,'Тонированное окно',.013,.018,.185,.006,.180,.345,black,.006);
 facePrint(microDoor,'Сетка за стеклом',.017,.018,.185,.292,.143,(c,w,h)=>{
  c.fillStyle='#41494b';c.fillRect(0,0,w,h);c.fillStyle='#20272a';
  for(let y=0;y<h;y+=7)for(let x=0;x<w;x+=7)c.fillRect(x+(y%2)*3,y,4,4);
 });
 wordmark(microDoor,'SAMSUNG',.013,-.092,.185,.073,.018,'#25282a');
 box(micro,'Панель управления',.324,.168,.429,.016,.208,.087,inox);
 facePrint(micro,'Дисплей и клавиатура',.333,.168,.429,.081,.192,microwaveControls);

 const stove=group(run,'Газовая плита',0,0,.57);
 for(const z of [.015,.545])solid(stove,'Боковина плиты',.275,.43,z,.55,.86,.025,steel);
 solid(stove,'Задняя стенка',.02,.43,.28,.04,.86,.55,black);
 for(const [y,h] of [[.06,.12],[.735,.25]])solid(stove,'Корпус плиты',.275,y,.28,.55,h,.55,graphite);
 for(let i=0;i<9;i++)rod(stove,'Полка духовки',[.055,.33,.06+i*.055],[.51,.33,.06+i*.055],.004,steel);
 const oven=group(stove,'Дверца духовки',.567,.12,.28);
 for(const z of [-.235,.235])solid(oven,'Стойка дверцы',0,.245,z,.028,.49,.038,inox);
 for(const y of [.026,.459])solid(oven,'Обвязка дверцы',0,y,0,.028,.056,.44,inox);
 const smoked=mat('Дымчатое стекло духовки','#302924',.18,.16);smoked.transparent=true;smoked.opacity=.83;
 solid(oven,'Окно духовки',.009,.244,0,.010,.38,.432,smoked);
 for(const z of [-.191,.191])box(oven,'Опора ручки',.031,.454,z,.05,.024,.027,black,.004);
 solid(oven,'Ручка духовки',.057,.454,0,.025,.026,.419,inox,.01);
 wordmark(oven,'Hansa',.016,.031,0,.086,.025,'#292a2b');
 control(oven,[localize('open the oven','открыть духовку'),localize('close the oven','закрыть духовку')],open=>{oven.rotation.z=open?-1.35:0});
 box(stove,'Стальная панель Hansa',.554,.742,.28,.015,.136,.546,inox,.005);
 for(const z of [.183,.377])disc(stove,'Регулятор духовки',.579,.738,z,.026,.029,black);
 box(stove,'Таймер',.564,.755,.28,.010,.044,.10,black,.003);
 wordmark(stove,'12:00',.570,.755,.28,.070,.031,'#ed795b');
 box(stove,'Варочная поверхность',.275,.86,.28,.55,.013,.55,inox,.006);
 for(const z of [.146,.412]){
  for(const side of [-1,1])box(stove,'Продольная рейка решётки',.28,.884,z+side*.126,.494,.018,.012,graphite);
  for(const x of [.039,.519])box(stove,'Поперечина решётки',x,.884,z,.014,.018,.256,graphite);
 }

 const flame=mat('Газовое пламя','#70b8ff');flame.emissive.set('#227dda');
 for(const [x,z,knobZ] of [[.15,.15,.043],[.41,.15,.111],[.41,.41,.449],[.15,.41,.517]]){
  const knob=group(stove,'Ручка конфорки',.580,.738,knobZ);
  disc(knob,'Ручка',0,0,0,.027,.024,black);
  const mark=box(knob,'Метка',.014,.016,0,.004,.012,.003,white);
  const radius=x===.41?(z===.15?.050:.078):.065;
  const ring=mesh(stove,'Кольцо пламени',new T.TorusGeometry(radius,.006,8,32),flame,x,.884,z);
  ring.rotation.x=Math.PI/2;ring.visible=false;
  moving.attach(ring);
  control(knob,[localize('light the burner','зажечь конфорку'),localize('turn off the burner','погасить конфорку')],on=>{
   ring.visible=on;mark.rotation.x=on?Math.PI/2:0;
   mark.position.set(.014,on?0:.016,on?.016:0);
  });
  mesh(stove,'Конфорка',new T.CylinderGeometry(radius,radius,.018,24),black,x,.872,z);
  for(const side of [-1,1]){
   const inner=z+side*.029,outer=z+side*.126;
   box(stove,'Опора посуды',x,.892,(inner+outer)/2,.013,.020,Math.abs(outer-inner),graphite);
  }
  const end=x<.28?.039:.519,tip=x+Math.sign(end-x)*.031;
  box(stove,'Опора посуды',(tip+end)/2,.892,z,Math.abs(end-tip),.020,.013,graphite);
 }
 const washer=group(run,'Стиральная машина',0,0,1.14);
 // Leave an actual recess for the detergent drawer throughout its travel.
 solid(washer,'Корпус',.27,.344,.276,.54,.688,.552,white,.009);
 solid(washer,'Верх',.27,.819,.276,.54,.022,.552,white,.004);
 solid(washer,'Панель',.27,.748,.392,.54,.12,.32,white);
 solid(washer,'Край панели',.27,.748,.012,.54,.12,.024,white);
 disc(washer,'Барабан',.544,.39,.276,.192,.014,black);
 const hatch=group(washer,'Люк',.57,.39,.066);
 walkFixture(disc(hatch,'Обод люка',0,0,.210,.207,.04,steel));
 disc(hatch,'Стекло люка',.024,0,.210,.162,.022,black);
 control(hatch,[localize('open the washer door','открыть люк'),localize('close the washer door','закрыть люк')],open=>{hatch.rotation.y=open?1.55:0});
 const soap=group(washer,'Лоток',.55,.745,.13);
 solid(soap,'Ручка лотка',0,0,0,.018,.095,.20,ivory);
 solid(soap,'Дно дозатора',-.090,-.038,0,.174,.008,.18,white);
 for(const z of [-.088,0,.088])box(soap,'Камера дозатора',-.09,-.019,z,.174,.042,.005,white);
 const rest=soap.getWorldPosition(new T.Vector3());
 control(soap,[localize('open the detergent drawer','выдвинуть лоток'),localize('close the detergent drawer','задвинуть лоток')],open=>{soap.position.x=rest.x+(open?.15:0)});
 disc(washer,'Селектор',.56,.745,.41,.045,.026,steel);
 solid(run,'Столешница',.29,.854,1.42,.58,.048,.56,counter);

 cabinet(1.71,.65,.08,.73,.53,'шкаф под мойкой','sink cabinet','sink');
 rod(run,'Слив мойки',[.28,.73,2.035],[.28,.49,2.035],.023,white);
 rod(run,'Отвод',[.28,.49,2.035],[.03,.49,2.035],.023,white);
 const sink=group(run,'Мойка',.30,.86,2.035);
 for(const x of [-.24,.24])solid(sink,'Край столешницы',x,0,0,.10,.045,.65,counter);
 for(const z of [-.278,.278])solid(sink,'Край столешницы',0,0,z,.38,.045,.094,counter);
 for(const x of [-.184,.184])solid(sink,'Чаша',x,-.058,0,.012,.145,.465,steel);
 for(const z of [-.225,.225])solid(sink,'Чаша',0,-.058,z,.37,.145,.012,steel);
 solid(sink,'Дно мойки',0,-.132,0,.37,.014,.46,steel);
 const faucet=group(sink,'Смеситель',-.23,.02,0);
 const arc=new T.CatmullRomCurve3([[0,0],[0,.18],[.035,.25],[.13,.25],[.165,.18]].map(([x,y])=>new T.Vector3(x,y,0)));
 mesh(faucet,'Излив',new T.TubeGeometry(arc,16,.012,9,false),steel,0,0,0);
 rod(faucet,'Рычаг',[0,.06,0],[.035,.12,.04],.012,steel);
 const water=rod(faucet,'Вода',[.165,.175,0],[.165,-.144,0],.006,mat('Вода','#91c9ce'));
 water.visible=false;
 control(faucet,[localize('turn on the tap','включить воду'),localize('turn off the tap','выключить воду')],on=>{water.visible=on});

 cabinet(0,.56,1.55,.65,.31,'шкаф у окна','cabinet by the window','left');
 cabinet(1.14,.60,1.55,.65,.31,'навесной шкаф','wall cabinet','right');
 cabinet(1.75,.61,1.55,.65,.31,'сушилка','drying cabinet','pair');
 cabinet(.57,.55,1.80,.40,.31,'шкаф над вытяжкой','hood cabinet','lift');
 const hood=group(run,'Вытяжка',0,1.66,.845);
 solid(hood,'Корпус вытяжки',.225,0,0,.45,.095,.55,ivory,.012);
 box(hood,'Фильтр',.24,-.05,0,.28,.007,.41,steel);
 const lamp=mat('Подсветка','#faf0d4');
 box(hood,'Светильник',.40,-.05,0,.032,.01,.42,lamp);
 const light=new T.PointLight('#ffefd0',0,2,2);
 light.position.set(.39,-.08,0);hood.add(light);
 control(hood,[localize('turn on the hood light','включить подсветку'),localize('turn off the hood light','выключить подсветку')],on=>{
  lamp.emissive.set(on?'#fff1c8':'#000000');light.intensity=on?1.6:0;
 });

 const dining=group(shell,'Обеденная сторона',-1.66,0,0);
 dining.rotation.y=Math.PI;
 const fridge=group(shell,'Холодильник',-1.68,0,.90);
 fridge.rotation.y=Math.PI;
 for(const z of [.012,.598])solid(fridge,'Стенка',.28,.94,z,.56,1.88,.024,steel,.004);
 solid(fridge,'Спинка',.016,.94,.305,.032,1.88,.61,ivory);
 for(const z of [.026,.584])box(fridge,'Внутренняя обшивка',.28,.94,z,.55,1.85,.004,white);
 const divider=.755;
 for(const y of [.055,divider,1.055,1.30,1.61,1.86]){
  const depth=y===.055||y===divider||y===1.86?.55:.44;
  solid(fridge,'Полка',depth/2,y,.305,depth,.026,.58,ivory);
 }
 furnishFridgeExterior(fridge,steel);
 for(const [bottom,top,name,englishName] of [[.04,divider-.011,'морозилку','the freezer'],[divider+.015,1.865,'холодильник','the fridge']]){
  const h=top-bottom,y=(top+bottom)/2;
  const leaf=door(fridge,name,englishName,.578,y,.61,-.61,h,inox,null);
  const upper=name==='холодильник';
  box(leaf,'Утопленный захват',.012,(upper?-1:1)*(h/2-.012),-.305,.005,.021,.51,black,.002);
  if(upper){
   stockFridgeDoor(leaf,h);
   wordmark(leaf,'LG',.013,h/2-.081,-.511,.052,.025,'#33373b');
   box(leaf,'Вертикальный дисплей',.014,.263,-.305,.006,.16,.047,black,.004);
   wordmark(leaf,'3°',.018,.304,-.305,.026,.020,'#deeceb');
   wordmark(leaf,'−18°',.018,.248,-.305,.035,.017,'#deeceb');
  }
 }
 const interior=group(fridge,'Продукты',-.075,0,0);
 stockFridge(interior,divider+.013);
 const table=group(dining,'Обеденный стол',0,0,-1.375);
 walkFixture(box(table,'Белая столешница',.32,.75,0,.62,.045,.85,white,.012),true);
 for(const x of [.065,.575])for(const z of [-.37,.37])solid(table,'Ножка',x,.366,z,.035,.732,.035,black);
 for(const seat of kitchenChairs){
  const chair=group(shell,'Чёрный стул',seat.x,0,seat.z);
  chair.rotation.y=seat.restYaw;
  chair.userData.furnitureId=seat.id;
  walkFixture(box(chair,'Сиденье',0,seat.top-.0185,0,seat.width,.037,seat.depth,black,.015),true);
  for(const x of [-.146,.146])for(const side of [-1,1]){
   const h=side===1?.86:.425;
   solid(chair,'Стойка',x,h/2,side*.146,.018,h,.018,graphite);
  }
  for(const y of [.62,.71,.80,.85])walkFixture(rod(chair,'Спинка',[-.146,y,.146],[.146,y,.146],.009,black));
 }
 const shelves=[[-1.41,1.72],[-1.55,1.98]].map(([z,y])=>{
  const shelf=group(dining,'Открытая полка',0,y,z);
  shelf.scale.set(.72,.80,.72);
  solid(shelf,'Дубовая доска',.094,0,0,.188,.024,1.12,wood,.007);
  return shelf;
 });
 stockKitchenShelves(shelves,run);
 const {left,right,sill,head}=kitchenWindow;
 const middle=(left+right)/2;
 const radiator=group(shell,'Экран радиатора',middle+.29,.025,.018);
 const screen=mat('Белая перфорированная панель','#f4f0e6');
 // One repeat has a central diamond and four curved perforations.
 function grille(w,h){
  const map=texture(64,64,c=>{
   c.fillStyle='#fff';c.fillRect(0,0,64,64);
   c.globalCompositeOperation='destination-out';
   c.translate(32,32);
   for(let i=0;i<4;i++){
    c.rotate(Math.PI/2);c.beginPath();c.moveTo(4,4);
    c.quadraticCurveTo(26,3,28,26);c.quadraticCurveTo(8,24,4,4);c.fill();
   }
   c.rotate(Math.PI/4);c.fillRect(-6,-6,12,12);
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(w/.027,h/.027);
  const finish=screen.clone();finish.map=map;finish.alphaTest=.5;
  return finish;
 }
 solid(radiator,'Секции радиатора',0,.35,.075,.65,.61,.09,mat('Тень за экраном','#796f63'));
 for(const x of [-.36,.36])solid(radiator,'Стойка экрана',x,.36,.10,.045,.72,.20,white,.003);
 for(const y of [.023,.697])solid(radiator,'Обвязка',0,y,.19,.68,.046,.026,white);
 walkFixture(mesh(radiator,'Ажурная передняя панель',new T.PlaneGeometry(.678,.628),grille(.678,.628),0,.36,.196));
 for(const z of [.014,.185])solid(radiator,'Рамка крышки',0,.708,z,.68,.024,.028,white);
 mesh(radiator,'Вентиляция крышки',new T.PlaneGeometry(.678,.145),grille(.678,.145),0,.716,.10).rotation.x=-Math.PI/2;
 for(const y of [.10,.57])rod(radiator,'Подводка отопления',[.27,y,.05],[1.04,y,.05],.014,white);
 const pendant=group(roof,'Кухонный подвес',-2.85,2.50,1.32);
 const enamel=mat('Графитовая эмаль','#26303b',.36);
 const opal=mat('Матовое стекло','#fff8e6',.36);opal.emissive.set('#fff2d6');opal.emissiveIntensity=.7;
 function cylinder(name,top,bottom,h,y,finish,open=false){
  return mesh(pendant,name,new T.CylinderGeometry(top,bottom,h,48,1,open),finish,0,y,0);
 }
 cylinder('Потолочная чашка',.055,.052,.04,-.020,enamel);
 rod(pendant,'Шнур',[0,-.24,0],[0,-.04,0],.0035,black);
 cylinder('Патрон',.022,.032,.044,-.255,enamel);
 walkFixture(cylinder('Стеклянный цилиндр',.034,.052,.147,-.337,opal));
 walkFixture(cylinder('Абажур',.166,.185,.064,-.337,enamel,true));
 const lining=white.clone();lining.side=T.BackSide;
 cylinder('Белая эмаль внутри',.164,.183,.063,-.337,lining,true);
 const crown=mesh(pendant,'Верх абажура',new T.RingGeometry(.035,.166,48),enamel,0,-.305,0);
 crown.rotation.x=-Math.PI/2;
 for(const [a,b] of [[left,middle],[middle,right]]){
  const blind=group(shell,'Рулонная штора',(a+b)/2,head-.028,.054);
  const w=b-a-.038,drop=head-sill-.085;
  box(blind,'Кассета',0,0,0,w+.012,.05,.043,white,.008);
  const fabric=group(blind,'Полотно');
  const sheer=new T.MeshStandardMaterial({color:'#b8b8b4',transparent:true,opacity:.86,depthWrite:false});
  box(fabric,'Сетка',0,-drop/2,0,w,drop,.003,sheer);
  for(let i=0;i<12;i++)box(fabric,'Полоса',0,-drop*(i+.33)/12,.006,w,drop*.66/12,.003,stripe);
  const rail=box(blind,'Утяжелитель',0,-drop,.006,w,.018,.021,ivory);
  control(blind,[localize('raise the blind','поднять штору'),localize('lower the blind','опустить штору')],up=>{
   fabric.scale.y=up?.055:1;rail.position.y=-drop*fabric.scale.y;
  });
 }
 return {shell,moving,actions,obstruction:kitchenClearance(shell,moving)};
}
