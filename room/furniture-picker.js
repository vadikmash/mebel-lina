import {Raycaster,Vector2} from 'three';

export function furniturePicker({canvas,world,camera,objects,budget,isWalking,onChange,onOpen,onClose}){
 const card=document.querySelector('#item-card');
 const menu=document.querySelector('#item-menu');
 const choices=menu.querySelector('#item-options');
 const pointer=new Vector2(),center=new Vector2();
 const ray=new Raycaster();
 const meshes=[];
 const kinds=new Map();
 for(const [kind,roots] of Object.entries(objects)){
  for(const root of roots)kinds.set(root,kind);
 }
 let inside=false,hovered,opened,restoreLock=false,frame=0;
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
    card.querySelector('.item-shortcut').textContent=budget.selector(kind)?'ПКМ · Выбрать вариант':'ПКМ · Карточка предмета';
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
 function close(){
  if(!opened)return;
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
  if(!kind)return;
  opened=kind;
  restoreLock=document.pointerLockElement===canvas;
  onOpen();
  if(restoreLock)document.exitPointerLock();
  card.hidden=true;
  const item=describe(menu,kind);
  menu.querySelector('.item-note').textContent=item.note??'';
  const select=budget.selector(kind);
  choices.hidden=!select;
  choices.replaceChildren();
  for(const option of select?.options??[]){
   const button=document.createElement('button');
   button.textContent=option.textContent;
   button.setAttribute('aria-pressed',String(option.selected));
   button.onclick=()=>{budget.choose(kind,option.value);close()};
   choices.append(button);
  }
  menu.hidden=false;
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
