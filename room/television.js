import {width as roomWidth,closetFront,closetFaceThickness,deskCenters,beds} from './dimensions.js';

export const televisions=[
 {id:'65p6k',name:'TCL 65P6K',diagonal:65,width:1.445,height:0.838,depth:0.073,weight:12.2,vesa:'200 × 200',price:198900,
  description:'4K, 60 Гц · Google TV',url:'https://justmobile.by/tv/tcl/65p6k'},
 {id:'l43mbapru',name:'Xiaomi TV A Pro 43 2026',diagonal:43,width:0.957,height:0.563,depth:0.072,weight:5.9,vesa:'100 × 200',price:104276,
  description:'4K, 60 Гц · Google TV',url:'https://justmobile.by/tv/xiaomi/l43mbapru'},
 {id:'l50mbaru',name:'Xiaomi TV A 50 2026',diagonal:50,width:1.111,height:0.643,depth:0.073,weight:7.3,vesa:'100 × 200',price:108721,
  description:'4K, 60 Гц · Google TV',url:'https://justmobile.by/tv/xiaomi/l50mbaru'},
 {id:'l55mbaru',name:'Xiaomi TV A 55 2026',diagonal:55,width:1.226,height:0.711,depth:0.076,weight:9.1,vesa:'200 × 300',price:127257,
  description:'4K, 60 Гц · Google TV',url:'https://justmobile.by/tv/xiaomi/l55mbaru'},
 {id:'50e7s',name:'Hisense 50E7S',diagonal:50,width:1.111,height:0.65,depth:0.071,weight:8,vesa:'200 × 400',price:132975,
  description:'4K, 60 Гц · Dolby Vision',url:'https://justmobile.by/tv/hisense/50e7s'},
 {id:'55p6k',name:'TCL 55P6K',diagonal:55,width:1.226,height:0.711,depth:0.072,weight:9,vesa:'200 × 200',price:143700,
  description:'4K, 60 Гц · Google TV',url:'https://justmobile.by/tv/tcl/55p6k'},
 {id:'65e7s',name:'Hisense 65E7S',diagonal:65,width:1.445,height:0.837,depth:0.07,weight:12.6,vesa:'400 × 200',price:211185,
  description:'4K, 60 Гц · Dolby Vision',url:'https://justmobile.by/tv/hisense/65e7s'},
 {id:'samsung-70',name:'Samsung UE70U8000HUXPY',diagonal:70,width:1.5672,height:.8755,depth:.0772,weight:19,vesa:'400 × 300',price:283790,
  description:'LED, 4K, 60 Гц',
  url:'https://www.cybermarket.by/tv/samsung/ue70u8000huxpy',
  specs:'https://www.samsung.com/ru/tvs/uhd-4k-tv/u8000h-70-inch-crystal-uhd-4k-smart-tv-ue70u8000huxpy/'},
 {id:'hisense-65',name:'Hisense 65U7Q',diagonal:65,width:1.446,height:.837,depth:.075,weight:19.5,vesa:'400 × 400',price:303641,
  description:'Mini LED, 4K, 144 Гц · Dolby Vision',
  url:'https://time-shop.by/tv/hisense/hs65u7q',specs:'https://ru.hisense.com/catalog/tvs-archive/65U7Q/'},
 {id:'lg-65',name:'LG OLED65C5RLA',diagonal:65,width:1.441,height:.826,depth:.0451,weight:16.6,vesa:'300 × 200',price:645000,
  description:'OLED, 4K · глубокий чёрный и широкие углы обзора',
  url:'https://buytech.by/tv/lg/oled65c5rla',specs:'https://www.lg.com/ru/televisions/lg-oled65c5rla'}
];

export const tvMount={
 id:'m7l',down:12,maxDiagonal:90,patterns:['200 × 200','200 × 300','200 × 400','300 × 200','400 × 200','400 × 300','400 × 400'],name:'ONKRON M7L · версия 42–90″',price:25861,load:65,foldedReach:.086,maxReach:1.086,ean:'4262392443537',
 url:'https://ozon.by/product/onkron-kronshteyn-dlya-televizora-42-90-naklonno-povorotnyy-chernyy-m7l-147581182/?at=1iis1QEyGA5lU5Ua0FN6_QfDSTfKlbTe',
 specs:'https://onkron.com/data_sheet_new/files/M7L-B-uk.pdf#page=1'
};

export const mounts=[tvMount,{
 id:'mb02',down:15,name:'Weissgauff WG-MB02-B',load:35,maxDiagonal:55,foldedReach:.070,maxReach:.450,price:4617,
 patterns:['100 × 200','200 × 200','200 × 300','200 × 400','400 × 300'],
 url:'https://ozon.by/product/6229379726/',
 specs:'https://www.weissgauff.ru/goods_186040/kronshtejn_naklonnopovorotnyj_dlya_televizora_2655_weissgauff_wgmb02b.html'
},{
 id:'m6l',down:8,name:'ONKRON M6L',load:45,maxDiagonal:70,foldedReach:.054,maxReach:.500,price:28300,
 patterns:['200 × 200','300 × 200','300 × 300','400 × 300','400 × 400'],
 url:'https://m-sell.by/wallmount/onkron/onkronm6l',
 specs:'https://uni.by/shop/w/Item/onkron_m6l_black_40%60-75%60_45kg/'
},{
 id:'mb03',name:'Weissgauff WG-MB03-B',down:8,load:35,maxDiagonal:65,foldedReach:.047,maxReach:.46,price:5998,
 patterns:['100 × 200','200 × 200','200 × 300','200 × 400','300 × 200','400 × 200','400 × 300','400 × 400'],
 url:'https://ozon.by/product/6229381099/',specs:'https://www.weissgauff.ru/goods_186044/kronshtejn_naklonnopovorotnyj_dlya_televizora_3265_weissgauff_wgmb03b.html'
},{
 id:'optima407',name:'Kromax OPTIMA-407',down:15,load:45,maxDiagonal:65,foldedReach:.055,maxReach:.47,price:14901,
 patterns:['200 × 200','300 × 200','400 × 200','400 × 300','400 × 400'],
 url:'https://justmobile.by/wallmount/kromax/optima407gr',specs:'https://www.kromax.ru/produce/pan_tilt/4465/'
}];
export function supportsTV(m,tv){
 return tv.diagonal<=m.maxDiagonal&&tv.weight<=m.load&&m.patterns.includes(tv.vesa);
}
export function motionLimits(tv,m,placement,bed=beds.original){
 const reach=Math.min(.82,m.maxReach-.03);
 const distance=Math.hypot(tvWallX-reach-bed.x,placement.z-(bed.z-.66));
 const sightAngle=Math.atan2(tvPreviewHeight-(bed.top+.17),distance)*180/Math.PI;
 const tilt=Math.min(8,m.down,Math.round(sightAngle));
 const obstruction=placement.shelfOffset;
 const parked=Math.max(m.foldedReach,obstruction);
 const clearance=reach-obstruction-.025-tv.height/2*Math.sin(tilt*Math.PI/180);
 const angle=Math.min(65,Math.floor(Math.asin(Math.max(0,Math.min(1,clearance/(tv.width/2))))*180/Math.PI),m.id==='mb02'?45:65);
 return {reach,angle,tilt,parked};
}

export const tvWallX=roomWidth/2;
export const tvPreviewHeight=1.70;
export const closetClearance=.10;
const shelfClearance=.025;

export function televisionPlacement(tv,shelfWidth,shelfDepth=26){
 const shelfEdge=deskCenters.at(-1)+shelfWidth/200;
 const closetEdge=closetFront-closetFaceThickness/2;
 const gap=closetEdge-shelfEdge;
 const sweepRadius=Math.hypot(tv.width/2,tv.depth+tv.height/2*Math.sin(8*Math.PI/180));
 const z=Math.min((shelfEdge+closetEdge)/2,closetEdge-closetClearance-sweepRadius);
 const shelfOffset=z-sweepRadius<shelfEdge+shelfClearance?shelfDepth/100+.08:0;
 return {gap,z,closetGap:closetEdge-z-tv.width/2,shelfOffset};
}
