import {rackCenter,width as roomWidth} from './dimensions.js';

export const racks={
 original:{name:'Кортекс-мебель Дельта-10',finish:'дуб сонома',width:.708,depth:.28,height:1.746,price:14800,
  url:'https://socket.by/product/stellazh-korteks-mebel-delta-10-71x175-dub-sonoma-146f2909ce'},
 delta8:{name:'Кортекс-мебель Дельта-8',finish:'дуб сонома',width:.708,depth:.28,height:1.40,price:14450,
  url:'https://ultraprice.by/product/stellazh-korteks-mebel-delta-8-71x140-dub-sonoma'},
 km33:{name:'Кортекс-мебель КМ-33',finish:'дуб сонома',width:.708,depth:.28,height:1.054,price:13116,
  url:'https://ultraprice.by/product/stellazh-korteks-mebel-km-33-6-sekcij-dub-sonoma'},
 stiggi:{name:'D SKY Стигги 7',finish:'белый',width:.64,depth:.19,height:1.35,price:14970,
  url:'https://ozon.by/product/1480414855/'},
 anveg:{name:'D SKY Анвег',finish:'дуб сонома',width:.50,depth:.25,height:1.95,price:18436,
  url:'https://ozon.by/product/1758117096/'}
};

// The rack faces the aisle. Its catalogue width runs along room Z.
export function rackFootprint(rack){
 return {x:roomWidth/2-.018-rack.depth/2,z:rackCenter,width:rack.depth,depth:rack.width};
}
