import {localize} from './language.js';
import {rackCenter,width as roomWidth} from './dimensions.js';

const ikeaDelivery=localize('Delivery to the warehouse is charged separately.','Комиссия за доставку до склада считается отдельно.');

export const racks={
 original:{name:localize('Korteks-Mebel Delta-10','Кортекс-мебель Дельта-10'),width:.708,depth:.28,height:1.746,price:16000,
  url:'https://www.21vek.by/storage_systems/1071x175_korteks_mebel.html'},
 billy:{name:'IKEA BILLY',finish:localize('white','белый'),width:.40,depth:.28,height:1.06,price:8450,note:ikeaDelivery,
  url:'https://ikeamania.by/catalog/product/10313109'},
 baggebo:{name:'IKEA BAGGEBO',finish:localize('white','белый'),width:.50,depth:.25,height:1.60,price:9995,note:ikeaDelivery,
  url:'https://ikeamania.by/catalog/product/90483881'},
 hyllis:{name:'IKEA HYLLIS',finish:localize('galvanized steel','оцинкованная сталь'),width:.60,depth:.27,height:1.40,price:6995,note:ikeaDelivery,
  url:'https://ikeamania.by/catalog/product/20378746'}
};

// The rack faces the aisle. Its catalogue width runs along room Z.
export function rackFootprint(rack){
 return {x:roomWidth/2-.018-rack.depth/2,z:rackCenter,width:rack.depth,depth:rack.width};
}
