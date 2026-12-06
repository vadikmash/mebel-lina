import {localize} from './language.js';
import * as T from 'three';
import {box,group,mat,mesh,rod,texture,walkFixture} from './furniture.js';

const cream=mat('Сливочная керамика','#faf0d7',.36);
const blue=mat('Синяя глазурь','#39566a',.26);
const tin=mat('Жестяная крышка','#b9ac8a',.31,.45);
const berry=mat('Брусничная эмаль','#8f363e',.38);
const green=mat('Зелёное стекло','#647448',.24);
const paper=mat('Картон','#d1b28a',.92);

function turned(parent,name,x,y,z,profile,finish){
 return mesh(parent,name,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),24),finish,x,y,z);
}

function label(parent,x,y,z,w,h,title,detail,ink){
 const map=texture(384,192,(c,width,height)=>{
  // Apartment depth is mirrored by the viewer and the GLB export.
  c.translate(width,0);c.scale(-1,1);
  c.fillStyle='#fff7e2';c.fillRect(0,0,width,height);
  c.fillStyle=ink;c.fillRect(0,0,width,26);c.fillRect(0,height-20,width,20);
  c.fillStyle='#fff7e2';
  for(let i=8;i<width;i+=22){
   c.beginPath();c.moveTo(i,5);c.lineTo(i+7,13);c.lineTo(i,21);c.lineTo(i-7,13);c.fill();
  }
  c.textAlign='center';c.fillStyle=ink;c.font='bold 54px Georgia';
  c.fillText(title,width/2,104,width-24);
  c.font='bold 24px sans-serif';c.fillText(detail,width/2,147,width-24);
 });
 const front=mesh(parent,title,new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.72}),x,y,z);
 front.rotation.y=Math.PI/2;
}

function pack(parent,x,y,z,w,h,d,title,detail,color){
 const finish=mat(title,color,.62);
 box(parent,title,x,y+h/2,z,d,h,w,finish,.003);
 label(parent,x+d/2+.0005,y+h*.51,z,w*.94,Math.min(h*.84,w*.86),title,detail,color);
 return finish;
}

function jar(parent,x,y,z,r,h,finish,title,detail,color){
 turned(parent,title,x,y,z,[[0,0],[r*.89,0],[r,.009],[r,h*.8],[r*.84,h*.88],[r*.84,h]],finish);
 turned(parent,'Крышка',x,y+h-.006,z,[[r*.9,0],[r*.91,.012],[0,.012]],tin);
 label(parent,x+r+.0005,y+h*.49,z,r*1.52,h*.46,title,detail,color);
}

function mug(parent,x,y,z,finish){
 turned(parent,'Кружка',x,y,z,[[0,0],[.036,0],[.045,.085],[.041,.086],[.033,.007],[0,.007]],finish);
 const handle=mesh(parent,'Ушко',new T.TorusGeometry(.025,.006,8,24),finish,x,y+.05,z+.046);
 handle.rotation.y=Math.PI/2;
}

function plates(parent,x,y,z,count){
 for(let i=0;i<count;i++)turned(parent,'Тарелка',x,y+i*.009,z,
  [[0,0],[.065,0],[.103,.013],[.103,.017],[.075,.008],[0,.008]],i%3===0?blue:cream);
}

export function stockKitchenShelves([lower,upper],run){
 const glass=new T.MeshStandardMaterial({color:'#aebeb0',transparent:true,opacity:.36,roughness:.18,depthWrite:false});
 const wire=mat('Проволока бугельного замка','#847e70',.30,.65);
 const grainMap=texture(128,128,(c,w,h)=>{
  c.fillStyle='#efe6d5';c.fillRect(0,0,w,h);
  let seed=127;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  for(let i=0;i<2000;i++){
   c.fillStyle=i%3?'#d6bf96':'#977e5f';
   c.fillRect(random()*w,random()*h,2.4,1.3);
  }
 });
 for(const shelf of [lower,upper]){
  for(const [i,z] of [-.47,-.335,-.20,-.065].entries()){
   const h=[.183,.145,.186,.146][i],r=.060;
   const vessel=group(shelf,'Бугельная банка',.092,.012,z);
   const grain=mat('Крупа',['#9f7753','#64452e','#dbcfac','#e0c799'][(i+(shelf===upper?1:0))%4]);grain.map=grainMap;
   turned(vessel,'Крупа',0,0,0,[[0,.003],[r-.006,.003],[r-.006,h*(i%2?.74:.61)],[0,h*(i%2?.74:.61)]],grain);
   turned(vessel,'Стекло',0,0,0,[[0,0],[r,0],[r,h-.024],[r*.89,h-.013],[r*.89,h]],glass);
   turned(vessel,'Крышка',0,h-.006,0,[[r*.93,0],[r*.95,.009],[0,.009]],glass);
   turned(vessel,'Обод',0,h-.023,0,[[r,-.002],[r,.002]],wire);
   for(const side of [-1,1])rod(vessel,'Скоба',[r,h-.019,side*.012],[r+.003,h-.052,side*.009],.0018,wire);
   rod(vessel,'Замок',[r+.003,h-.052,-.009],[r+.003,h-.052,.009],.002,wire);
  }
  for(let i=0;i<3;i++){
   box(shelf,'Контейнер',.096,.037+i*.049,.077,.13,.048,.12,i===1?paper:blue,.005);
   box(shelf,'Крышка',.096,.062+i*.049,.077,.135,.006,.125,tin,.002);
  }
 }
 for(const [z,color,h] of [[.20,'#899956',.14],[.29,'#c7af91',.17],[.39,'#9b7955',.19]])
  box(upper,'Пакет',.09,.012+h/2,z,.085,h,.081,mat('Бумага пакета',color),.009).rotation.x=.045;
 turned(upper,'Бутылка',.09,.012,.49,[[0,0],[.035,0],[.035,.13],[.015,.17],[.015,.208],[0,.208]],green);
 pack(lower,.09,.012,.188,.078,.131,.079,localize('Tea','Чай'),localize('HERBAL','ТРАВЯНЫ'),'#718449');
 const oak=mat('Дерево чайной подставки','#a67746');
 for(const z of [.266,.348,.43])box(lower,'Стенка подставки',.095,.110,z,.12,.196,.011,oak);
 box(lower,'Крышка подставки',.095,.208,.348,.12,.014,.177,oak);
 for(let i=0;i<11;i++)for(const z of [.305,.389])box(lower,'Пакетик чая',.095,.025+i*.013,z,.10,.009,.064,i%2?green:paper);
 turned(lower,'Ваза',.078,.012,.492,[[0,0],[.031,0],[.032,.073],[.013,.11],[.012,.154]],glass);
 for(let i=0;i<7;i++){
  const end=[.077+Math.sin(i*2)*.033,.274+.019*Math.cos(i),.492+Math.cos(i*2)*.032];
  rod(lower,'Сухоцвет',[.078,.061,.492],end,.0018,oak);
  mesh(lower,'Соцветие',new T.IcosahedronGeometry(.009,0),paper,...end);
 }
 pack(run,.15,1.824,.70,.13,.146,.11,localize('Filters','Фільтры'),localize('FOR COFFEE','ДЛЯ КАВЫ'),'#9f785c');
 for(const z of [.87,1.01])
  turned(run,'Бутылка масла',.17,1.824,z,[[0,0],[.04,0],[.04,.10],[.017,.13],[.017,.155],[0,.155]],green);
 const pot=turned(run,'Кастрюля',.26,.4865,.27,[[0,0],[.106,0],[.113,.095],[.111,.098],[.105,.093],[.099,.006],[0,.006]],tin);
 for(const side of [-1,1])box(pot,'Ручка кастрюли',0,.080,side*.119,.07,.015,.033,tin,.004);
 turned(run,'Ведро под мойкой',.27,.104,2.18,[[0,0],[.094,0],[.12,.27],[.114,.27],[.09,.01],[0,.01]],blue);
 for(const z of [.16,.40,1.31,1.55])plates(run,.16,1.574,z,4);
 for(const z of [.12,.29,.45,1.27,1.46,1.65,1.90,2.09,2.26])mug(run,.15,1.8935,z,blue);
 for(let i=0;i<12;i++){
  const z=1.80+i*.045;
  rod(run,'Прут сушилки',[.045,1.59,z],[.274,1.59,z],.0025,tin);
  rod(run,'Держатель тарелки',[.245,1.59,z],[.245,1.66,z-.014],.0025,tin);
  if(i%2===0){
   const plate=group(run,'Тарелка в сушилке',.15,1.69,z);
   plate.rotation.x=1.43;plates(plate,0,0,0,1);
  }
 }
}

export function stockFridgeDoor(leaf,height){
 const clear=new T.MeshStandardMaterial({color:'#c6d9df',transparent:true,opacity:.36,roughness:.15,depthWrite:false});
 box(leaf,'Внутренняя обшивка',-.017,0,-.305,.016,height-.06,.57,cream,.008);
 for(const [i,y] of [-height/2+.102,-.10,.25].entries()){
  walkFixture(box(leaf,'Дно балкона',-.078,y,-.305,.103,.012,.53,cream));
  walkFixture(box(leaf,'Прозрачный бортик',-.13,y+.047,-.305,.006,.093,.53,clear));
  for(const z of [-.568,-.042])box(leaf,'Торец балкона',-.078,y+.047,z,.105,.093,.006,clear);
  for(const z of [-.46,-.34,-.21]){
   const h=i===0?.19:i===1?.13:.084;
   turned(leaf,'Приправы',-.077,y+.006,z,[[0,0],[.031,0],[.032,h*.70],[.016,h*.83],[.016,h],[0,h]],i===1?berry:green);
   turned(leaf,'Пробка',-.077,y+h,z,[[.018,0],[.018,.012],[0,.012]],tin);
  }
 }
}

export function stockFridge(fridge,bottomShelf){
 for(const [z,title,detail,color] of [[.13,localize('Milk','Малако'),localize('3.2%','3,2 %'),'#305a88'],[.27,localize('Kefir','Кефір'),localize('2.5%','2,5 %'),'#387553'],[.425,localize('Baked milk','Ражанка'),'4 %','#a56038']]){
  const finish=pack(fridge,.42,1.313,z,.105,.211,.098,title,detail,color);
  const fold=new T.Shape();
  fold.moveTo(-.049,0);fold.lineTo(0,.032);fold.lineTo(.049,0);fold.closePath();
  mesh(fridge,'Складка пакета',new T.ExtrudeGeometry(fold,{depth:.105,bevelEnabled:false}),finish,.42,1.524,z-.0525);
  box(fridge,'Шов пакета',.42,1.558,z,.007,.008,.105,cream);

 }
 for(const [z,title,detail,color] of [[.14,localize('Sour cream','Смятана'),'20 %','#356a91'],[.35,localize('Curd cheese','Тварог'),'9 %','#963e48']]){
  turned(fridge,title,.407,1.623,z,[[0,0],[.058,0],[.071,.098],[0,.098]],cream);
  turned(fridge,'Крышка',.407,1.721,z,[[.073,0],[.073,.008],[0,.008]],mat(title,color));
  label(fridge,.475,1.671,z,.104,.065,title,detail,color);
 }
 pack(fridge,.42,1.068,.135,.17,.072,.118,localize('Butter','Масла'),localize('SWEET CREAM','СМЕТАНКОВАЕ'),'#9c731e');
 pack(fridge,.415,1.140,.135,.162,.065,.115,localize('Cheese','Сыр'),localize('BELARUSIAN','БЕЛАРУСКІ'),'#a05a2e');
 const tray=group(fridge,'Латок з яйкамі',.40,1.068,.403);
 box(tray,'Латок',0,.014,0,.146,.028,.197,paper,.01);
 for(const x of [-.034,.034])for(const z of [-.061,0,.061]){
  const egg=mesh(tray,'Яйка',new T.SphereGeometry(1,14,10),cream,x,.042,z);
  egg.scale.set(.026,.037,.026);
 }
 jar(fridge,.40,bottomShelf,.13,.062,.157,green,localize('Cucumbers','Агуркі'),localize('PICKLED','САЛЁНЫЯ'),'#48663e');
 jar(fridge,.40,bottomShelf,.30,.064,.145,berry,localize('Lingonberries','Брусніцы'),localize('PURÉED','ПРАЦЁРТЫЯ'),'#893b4e');
 const kvass=mat('Бутылочное стекло','#694020',.24);
 turned(fridge,'Хлебны квас',.41,bottomShelf,.474,[[0,0],[.042,0],[.047,.012],[.047,.156],[.021,.193],[.018,.22],[0,.22]],kvass);
 turned(fridge,'Пробка',.41,bottomShelf+.219,.474,[[.021,0],[.021,.016],[0,.016]],tin);
 label(fridge,.458,bottomShelf+.092,.474,.074,.071,localize('Kvass','Квас'),localize('BREAD KVASS','ХЛЕБНЫ'),'#70432c');
 pack(fridge,.38,.068,.17,.23,.09,.19,localize('Dumplings','Пельмені'),localize('MEAT FILLING','З МЯСАМ'),'#8b4936');
 pack(fridge,.38,.068,.44,.20,.10,.18,localize('Ice cream','Марозіва'),localize('PLOMBIR','ПЛАМБІР'),'#53798c');
}
