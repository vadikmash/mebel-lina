import {deskTop} from './dimensions.js';

export const desks={
 original:{name:'СТИЛЬ Ивис СП-001',width:1.20,depth:.55,height:deskTop,price:24600,
  url:'https://www.21vek.by/office_desks/001_styl_10566912.html',
  priceSource:'https://mebio.by/katalog/detskaya/pismennyie-stolyi/stol-pismennyij-ivis-sp-001-dub-kraft-zolotoj-belyij-gladkij-mk-stil.html'},
 alliance:{name:'Мебель-Класс Альянс МКД-218',finish:'белый / дуб сонома',width:1.20,depth:.60,height:.75,price:20200,
  url:'https://www.21vek.by/office_desks/218_mebel_klass_01.html'},
 ps02:{name:'Mio Tesoro ПС-02',finish:'белый текстурный',width:1.10,depth:.60,height:.75,price:16904,
  url:'https://www.21vek.by/office_desks/02_mio_tesoro_01.html'},
 saga:{name:'Mio Tesoro Сага 2.08.06.160.16',finish:'тёмно-бирюзовый / ясень',width:1.20,depth:.56,height:.767,price:33900,
  url:'https://www.21vek.by/office_desks/120x562080616016_mio_tesoro_9617762.html'}
};

// Keep the rear edge of each worktop at the same distance from the wall.
export const deskCenterX=desk=>1.572-desk.depth/2;
