import * as T from 'three';
import {box,group,mat,mesh,texture} from './furniture.js';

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

export function stockKitchenShelves(dining,run){
 const lower=1.5155,upper=1.8555;
 for(const [z,r,h,name,color] of [
  [-1.79,.070,.19,'Грэчка','#8c654a'],[-1.60,.064,.16,'Проса','#b89a48'],
  [-1.43,.059,.17,'Рыс','#cebf9e'],[-1.27,.056,.14,'Чай','#5e5840']
 ]){
  const grain=mat(name,color,.5);
  grain.map=texture(96,96,(ctx,w,h)=>{
   ctx.fillStyle='#fffbef';ctx.fillRect(0,0,w,h);
   for(let i=0;i<680;i++){
    ctx.fillStyle=i%3?'#dacaa9':'#b49d7d';
    ctx.fillRect((i*37+i*i*3)%w,(i*17+Math.floor(i/11)*13)%h,2,1.5);
   }
  });
  jar(dining,.105,lower,z,r,h,grain,name,'КРУПЫ І ГАРБАТА','#574631');
 }
 mug(dining,.10,lower,-1.06,cream);
 mug(dining,.10,lower,-.92,blue);
 plates(dining,.108,upper,-1.77,5);
 for(const [z,title,detail,color] of [[-1.54,'Кава','МОЛАТАЯ','#5d3828'],[-1.37,'Чай','ТРАВЯНЫ','#4f7055']])
  pack(dining,.10,upper,z,.132,.17,.10,title,detail,color);
 turned(dining,'Кувшин',.10,upper,-1.15,[[0,0],[.057,0],[.068,.085],[.044,.15],[.046,.185],[.040,.185],[.039,.16]],cream);
 mug(dining,.10,upper,-.94,berry);
 for(const z of [.16,.40,1.31,1.55,1.93,2.18])plates(run,.16,1.574,z,4);
 for(const z of [.12,.29,.45,1.27,1.46,1.65,1.90,2.09,2.26])mug(run,.15,1.8935,z,blue);
}

export function stockFridge(fridge){
 for(const [z,title,detail,color] of [[.13,'Малако','3,2 %','#305a88'],[.27,'Кефір','2,5 %','#387553'],[.425,'Ражанка','4 %','#a56038']]){
  const finish=pack(fridge,.42,1.313,z,.105,.211,.098,title,detail,color);
  const fold=new T.Shape();
  fold.moveTo(-.049,0);fold.lineTo(0,.032);fold.lineTo(.049,0);fold.closePath();
  mesh(fridge,'Складка пакета',new T.ExtrudeGeometry(fold,{depth:.105,bevelEnabled:false}),finish,.42,1.524,z-.0525);
  box(fridge,'Шов пакета',.42,1.558,z,.007,.008,.105,cream);

 }
 for(const [z,title,detail,color] of [[.14,'Смятана','20 %','#356a91'],[.35,'Тварог','9 %','#963e48']]){
  turned(fridge,title,.407,1.623,z,[[0,0],[.058,0],[.071,.098],[0,.098]],cream);
  turned(fridge,'Крышка',.407,1.721,z,[[.073,0],[.073,.008],[0,.008]],mat(title,color));
  label(fridge,.475,1.671,z,.104,.065,title,detail,color);
 }
 pack(fridge,.42,.963,.135,.17,.072,.118,'Масла','СМЕТАНКОВАЕ','#9c731e');
 pack(fridge,.415,1.035,.135,.162,.065,.115,'Сыр','БЕЛАРУСКІ','#a05a2e');
 const tray=group(fridge,'Латок з яйкамі',.40,.963,.403);
 box(tray,'Латок',0,.014,0,.146,.028,.197,paper,.01);
 for(const x of [-.034,.034])for(const z of [-.061,0,.061]){
  const egg=mesh(tray,'Яйка',new T.SphereGeometry(1,14,10),cream,x,.042,z);
  egg.scale.set(.026,.037,.026);
 }
 jar(fridge,.40,.603,.13,.062,.157,green,'Агуркі','САЛЁНЫЯ','#48663e');
 jar(fridge,.40,.603,.30,.064,.145,berry,'Брусніцы','ПРАЦЁРТЫЯ','#893b4e');
 const kvass=mat('Бутылочное стекло','#694020',.24);
 turned(fridge,'Хлебны квас',.41,.603,.474,[[0,0],[.042,0],[.047,.012],[.047,.156],[.021,.193],[.018,.22],[0,.22]],kvass);
 turned(fridge,'Пробка',.41,.822,.474,[[.021,0],[.021,.016],[0,.016]],tin);
 label(fridge,.458,.695,.474,.074,.071,'Квас','ХЛЕБНЫ','#70432c');
 pack(fridge,.38,.068,.17,.23,.09,.19,'Пельмені','З МЯСАМ','#8b4936');
 pack(fridge,.38,.068,.44,.20,.10,.18,'Марозіва','ПЛАМБІР','#53798c');
}
