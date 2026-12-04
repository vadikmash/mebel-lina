import {Raycaster,Vector2} from 'three';

export function furniturePicker({canvas,world,camera,objects,budget,isWalking,onChange,onOpen,onClose}){
 const card=document.querySelector('#item-card');
 const menu=document.querySelector('#item-menu');
 const choices=menu.querySelector('#item-options');
 const pointer=new Vector2(),center=new Vector2();
 const ray=new Raycaster(undefined,undefined,0,2.4);
 const meshes=[];
 const kinds=new Map();
 for(const [kind,roots] of Object.entries(objects)){
  for(const root of roots)kinds.set(root,kind);
 }
 let inside=false,hovered,opened,restoreLock=false,frame=0;
 let previewValue,anchor;
 function describe(panel,kind){
  const item=budget.describe(kind);
  for(const [selector,text] of [['.item-kind',item.kind],['.item-name',item.name],['.item-detail',item.details]]){
   panel.querySelector(selector).textContent=text;
  }
  return item;
 }
 function pick(){
  const locked=document.pointerLockElement===canvas;
  if(!isWalking()||(!inside&&!locked))return;
  ray.setFromCamera(locked?center:pointer,camera);
  meshes.length=0;
  world.traverseVisible(obj=>{if(obj.isMesh&&!obj.isLine2)meshes.push(obj)});
  let obj=ray.intersectObjects(meshes,false)[0]?.object;
  while(obj){
   if(kinds.has(obj))return kinds.get(obj);
   obj=obj.parent;
  }
 }
 function refresh(){
  if(opened)return opened;
  const kind=pick();
  if(kind!==hovered){
   hovered=kind;
   card.hidden=!kind;
   if(kind){
    describe(card,kind);
    const count=budget.selector(kind)?.options.length??1;
    card.querySelector('.item-shortcut').textContent=count>1?'ПКМ · Выбрать из '+count+' вариантов':'Единственный вариант';
   }
  }
  return kind;
 }
 function locate(event){
  const rect=canvas.getBoundingClientRect();
  pointer.set(2*(event.clientX-rect.left)/rect.width-1,1-2*(event.clientY-rect.top)/rect.height);
  inside=true;
 }
 function schedule(){
  if(!isWalking()||opened||frame)return;
  frame=requestAnimationFrame(()=>{
   frame=0;
   const previous=hovered;
   if(refresh()!==previous)onChange();
  });
 }
 canvas.addEventListener('pointermove',event=>{
  if(document.pointerLockElement===canvas||event.pointerType==='touch')return;
  locate(event);schedule();
 });
 canvas.addEventListener('pointerleave',()=>{inside=false;schedule()});
 document.addEventListener('pointerlockchange',()=>{inside=false;schedule()});
 function preview(value){
  if(value===previewValue)return;
  previewValue=value;
  budget.preview(opened,value);
 }
 function positionMenu(){
  if(!opened)return;
  const bounds=canvas.getBoundingClientRect();
  const x=anchor.x*bounds.width,y=anchor.y*bounds.height;
  function fit(point,size,limit){
   const after=point+10,before=point-size-10;
   return Math.max(6,Math.min(after+size<=limit-6?after:before,limit-size-6));
  }
  menu.style.left=fit(x,menu.offsetWidth,bounds.width)+'px';
  menu.style.top=fit(y,menu.offsetHeight,bounds.height)+'px';
 }
 new ResizeObserver(positionMenu).observe(canvas);
 function close(){
  if(!opened)return;
  preview(budget.selector(opened).value);
  opened=hovered=undefined;
  menu.hidden=card.hidden=true;
  canvas.focus({preventScroll:true});
  onClose(restoreLock);
  onChange();
 }
 function open(event){
  if(!isWalking())return;
  event.preventDefault();
  if(opened)return;
  locate(event);
  const kind=refresh();
  const select=budget.selector(kind);
  if(!select||select.options.length<2)return;
  opened=kind;
  restoreLock=document.pointerLockElement===canvas;
  anchor=restoreLock?{x:.5,y:.5}:{x:(pointer.x+1)/2,y:(1-pointer.y)/2};
  previewValue=select.value;
  onOpen();
  if(restoreLock)document.exitPointerLock();
  card.hidden=true;
  menu.querySelector('.item-name').textContent=budget.describe(kind).kind;
  choices.replaceChildren();
  for(const option of select.options){
   const button=document.createElement('button');
   button.textContent=option.textContent;
   button.setAttribute('aria-pressed',String(option.selected));
   button.onpointerenter=()=>preview(option.value);
   button.onfocus=()=>preview(option.value);
   button.onclick=()=>{budget.choose(kind,option.value);close()};
   choices.append(button);
  }
  menu.hidden=false;
  positionMenu();
  (choices.querySelector('[aria-pressed=true]')??menu.querySelector('button')).focus({preventScroll:true});
  onChange();
 }
 canvas.addEventListener('pointerdown',event=>{if(event.button===2)open(event)});
 canvas.addEventListener('contextmenu',open);
 menu.addEventListener('contextmenu',event=>event.preventDefault());
 menu.querySelector('#item-close').onclick=close;
 document.addEventListener('keydown',event=>{
  if(!opened)return;
  if(event.key==='Escape'){event.preventDefault();close()}
  if(event.key==='Tab'){
   const buttons=menu.querySelectorAll('button');
   const first=buttons[0],last=buttons[buttons.length-1];
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
   if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
  }
  event.stopPropagation();
 },true);
 document.addEventListener('pointerdown',event=>{
  if(opened&&!menu.contains(event.target)){
   if(canvas===event.target){event.preventDefault();event.stopPropagation()}
   close();
  }
 },true);
 return {refresh,get open(){return Boolean(opened)}};
}
