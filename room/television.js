import {width as roomWidth,closetFront,closetFaceThickness,deskCenters} from './dimensions.js';

export const televisions=[
 {id:'65p6k',name:'TCL 65P6K',diagonal:65,width:1.445,height:0.838,depth:0.073,weight:12.2,vesa:'200 × 200',price:198900,
  description:'4K, 60 Гц · Google TV',url:'https://justmobile.by/tv/tcl/65p6k'},
 {id:'50e7s',name:'Hisense 50E7S',diagonal:50,width:1.111,height:0.65,depth:0.071,weight:8,vesa:'200 × 400',price:132975,
  description:'4K, 60 Гц · Dolby Vision',url:'https://justmobile.by/tv/hisense/50e7s'},
 {id:'55p6k',name:'TCL 55P6K',diagonal:55,width:1.226,height:0.711,depth:0.072,weight:9,vesa:'200 × 200',price:143700,
  description:'4K, 60 Гц · Google TV',url:'https://justmobile.by/tv/tcl/55p6k'},
 {id:'hs55a6q',name:'Hisense 55A6Q',diagonal:55,width:1.234,height:0.716,depth:0.081,weight:10.9,vesa:'200 × 400',price:161910,
  description:'4K, 60 Гц · VIDAA',url:'https://justmobile.by/tv/hisense/hs55a6q'},
 {id:'50e7spro',name:'Hisense 50E7S PRO',diagonal:50,width:1.11,height:0.648,depth:0.059,weight:10.1,vesa:'400 × 300',price:167470,
  description:'4K, 144 Гц · для игр',url:'https://justmobile.by/tv/hisense/50e7spro'},
 {id:'65e7s',name:'Hisense 65E7S',diagonal:65,width:1.445,height:0.837,depth:0.07,weight:12.6,vesa:'400 × 200',price:211185,
  description:'4K, 60 Гц · Dolby Vision',url:'https://justmobile.by/tv/hisense/65e7s'},
 {id:'samsung-70',name:'Samsung UE70U8000HUXPY',diagonal:70,width:1.5672,height:.8755,depth:.0772,weight:19,vesa:'400 × 300',price:283790,
  description:'LED, 4K, 60 Гц',
  url:'https://www.cybermarket.by/tv/samsung/ue70u8000huxpy',
  specs:'https://www.samsung.com/ru/tvs/uhd-4k-tv/u8000h-70-inch-crystal-uhd-4k-smart-tv-ue70u8000huxpy/'},
 {id:'tcl-75',name:'TCL 75C6K',diagonal:75,width:1.670,height:.960,depth:.0567,weight:23,vesa:'300 × 300',price:395100,
  description:'QD-Mini LED, 4K, 144 Гц',
  url:'https://justmobile.by/tv/tcl/tcl75c6k',
  specs:'https://static-obg.tcl.com/content/dam/brandsite/region/nz/product/tvs/c-series/c6k/75C6K_Product_Specification_NZ.pdf#page=2'},
 {id:'hisense-65',name:'Hisense 65U7Q',diagonal:65,width:1.446,height:.837,depth:.075,weight:19.5,vesa:'400 × 400',price:303641,
  description:'Mini LED, 4K, 144 Гц · Dolby Vision',
  url:'https://time-shop.by/tv/hisense/hs65u7q',specs:'https://ru.hisense.com/catalog/tvs-archive/65U7Q/'},
 {id:'lg-65',name:'LG OLED65C5RLA',diagonal:65,width:1.441,height:.826,depth:.0451,weight:16.6,vesa:'300 × 200',price:645000,
  description:'OLED, 4K · глубокий чёрный и широкие углы обзора',
  url:'https://buytech.by/tv/lg/oled65c5rla',specs:'https://www.lg.com/ru/televisions/lg-oled65c5rla'}
];

export const tvMount={
 name:'ONKRON M7L · версия 42–90″',price:25861,load:65,foldedReach:.086,maxReach:1.086,ean:'4262392443537',
 url:'https://ozon.by/product/onkron-kronshteyn-dlya-televizora-42-90-naklonno-povorotnyy-chernyy-m7l-147581182/?at=1iis1QEyGA5lU5Ua0FN6_QfDSTfKlbTe',
 specs:'https://onkron.com/data_sheet_new/files/M7L-B-uk.pdf#page=1'
};

export const tvWallX=roomWidth/2;
export const tvPreviewAngle=65;
export const tvPreviewReach=.82;
export const tvPreviewHeight=1.70;
export const closetClearance=.10;
const shelfClearance=.025;

export function televisionPlacement(tv,shelfWidth){
 const shelfEdge=deskCenters.at(-1)+shelfWidth/200;
 const closetEdge=closetFront-closetFaceThickness/2;
 const gap=closetEdge-shelfEdge;
 const sweepRadius=Math.hypot(tv.width/2,tv.depth);
 const z=Math.min((shelfEdge+closetEdge)/2,closetEdge-closetClearance-sweepRadius);
 return {gap,z,closetGap:closetEdge-z-tv.width/2,fits:z-sweepRadius>=shelfEdge+shelfClearance};
}
