import {box,mat} from './furniture.js';
import {balcony,balconyBack,balconyFront} from './dimensions.js';

const enamel=mat('Бордовый профлист','#963f43');
const fold=mat('Сгиб профлиста','#7b3438');
export const streetBalconyWidth=balcony.right-balcony.left;
export const streetBalconyCenter=(balcony.right+balcony.left)/2;

// Exterior skin around the insulated parapet. The inner face stays accessible.
export function cladStreetBalcony(group,x,y){
 const w=streetBalconyWidth+.112,front=balconyFront-.056,back=balconyBack;
 box(group,'Экран уличного балкона',x,y+.44,front,w,.88,.018,enamel);
 for(const side of [-1,1])
  box(group,'Боковина уличного балкона',x+side*(w-.018)/2,y+.44,(front+back)/2,.018,.88,back-front,enamel);
 for(let i=1;i<=6;i++)
  box(group,'Горизонтальный сгиб',x,y+i*.125,front-.014,w,.023,.014,fold);
}
