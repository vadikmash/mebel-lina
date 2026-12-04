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
  url:'https://www.21vek.by/office_desks/120x562080616016_mio_tesoro_9617762.html'},
 soma12:{name:'Soma СП12',finish:'дуб крафт золотой / белый',width:1.20,depth:.60,height:.75,price:10900,
  url:'https://www.21vek.by/office_desks/12_soma_7552749.html'},
 compact:{name:'Мебель-Класс Компакт',finish:'белый / дуб сонома',width:1.00,depth:.55,height:.75,price:14900,
  url:'https://www.21vek.by/office_desks/mebel_klass_0358.html'},
 asti3:{name:'Mio Tesoro Asti 3',finish:'белый',width:1.10,depth:.506,height:.75,price:19900,
  url:'https://www.21vek.by/office_desks/asti3_mio_tesoro_7363087.html'},
 soma123:{name:'Soma СП12.3',finish:'дуб сонома',width:1.20,depth:.60,height:.75,price:25900,
  url:'https://www.21vek.by/office_desks/123_soma_8749171.html'},
 vinati:{name:'Anrex Vinati 1D1S',finish:'персидский жемчуг / амарок',width:1.182,depth:.60,height:.78,price:29854,
  url:'https://www.21vek.by/office_desks/vinati1d1s_anrex_9352147.html'}
};

// Keep the rear edge of each worktop at the same distance from the wall.
export const deskCenterX=desk=>1.572-desk.depth/2;
