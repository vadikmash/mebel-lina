import * as T from 'three';
import {group,lathe,mat,mesh,rod,sphere} from './furniture.js';

export function plantWindowsill(sill){
 const soil=mat('Земля','#48372a'),stem=mat('Молодой стебель','#86a75b');
 const green=mat('Молодые листья','#78a64f'),bronze=mat('Молодые листья манго','#b57a54');
 const violetLeaf=mat('Листья фиалки','#537547'),petal=mat('Лепестки фиалки','#aa69b7');
 const pollen=mat('Пыльца','#eab952'),seed=mat('Оболочка семени','#b38b62');
 for(const m of [green,bronze,violetLeaf])m.side=T.DoubleSide;

 // A folded blade with a raised midrib, tapered tip and a gently dipping end.
 const blade=new T.BufferGeometry();
 blade.setAttribute('position',new T.Float32BufferAttribute([
  0,0,0, -.5,.13,.43, 0,.22,.46, .5,.13,.43, -.31,.07,.78, .31,.07,.78, 0,-.07,1
 ],3));
 blade.setIndex([0,1,2,0,2,3,1,4,2,2,4,6,2,6,5,2,5,3]);
 blade.computeVertexNormals();
 function leaf(plant,x,y,z,angle,tilt,width,length,material){
  const node=mesh(plant,'Лист',blade,material,x,y,z);
  node.rotation.set(tilt,angle,0,'YXZ');
  node.scale.set(width,length,length);
 }
 function pot(name,x,z,r,h,color){
  const plant=group(sill,name,x,.0185,z);
  lathe(plant,'Горшок',0,0,0,[[0,0],[r*.75,0],[r*.94,h*.83],[r,h*.85],[r,h],[r*.88,h],[r*.87,h*.87]],mat(name+' · керамика',color));
  lathe(plant,'Земля',0,h*.89,0,[[r*.88,0],[0,0]],soil);
  return group(plant,'Растение',0,h*.89,0);
 }
 const violet=pot('Цветущая фиалка',-.34,.012,.075,.088,'#b87559');
 for(let i=0;i<10;i++)
  leaf(violet,0,.022,0,i*2.40,-.12,.052,.096+(i%3)*.008,violetLeaf);
 for(const [x,y,z] of [[-.037,.118,0],[.034,.137,.013],[.003,.104,.047],[.012,.115,-.034]]){
  rod(violet,'Цветонос',[0,0,0],[x,y,z],.0022,stem);
  for(let i=0;i<5;i++){
   const a=i*Math.PI*2/5;
   const pet=sphere(violet,'Лепесток',x+.014*Math.sin(a),y+.009*Math.cos(a),z+.009*Math.cos(a),.012,.006,.014,petal);
   pet.rotation.set(-.65,a,0);
  }
  sphere(violet,'Серединка',x,y+.004,z-.003,.005,.005,.005,pollen);
 }

 const mango=pot('Проросток манго',.012,-.015,.058,.079,'#ded1b2');
 sphere(mango,'Раскрытая косточка',0,.002,0,.035,.015,.018,seed).rotation.y=.43;
 rod(mango,'Побег',[.018,.006,0],[.011,.132,.007],.0032,stem);
 for(const [i,angle] of [.42,2.1,3.55,5.1].entries())
  leaf(mango,.011,.13-i*.009,.007,angle,.30+i*.075,.022,.085-i*.006,i<2?bronze:green);

 const jackfruit=pot('Проросток джекфрута',.34,.024,.052,.071,'#839c94');
 sphere(jackfruit,'Семя',0,.004,0,.018,.012,.013,seed);
 rod(jackfruit,'Побег',[0,0,0],[-.007,.09,.003],.0028,stem);
 leaf(jackfruit,-.005,.064,.002,1.15,-.29,.033,.059,green);
 leaf(jackfruit,-.007,.081,.003,4.14,-.38,.030,.052,green);
 leaf(jackfruit,-.007,.089,.003,.20,-.94,.014,.028,green);
}
