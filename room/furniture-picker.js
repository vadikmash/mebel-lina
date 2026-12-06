import {localize} from './language.js';
import {Raycaster,Vector2} from 'three';

export function furniturePicker({canvas,world,camera,objects,budget,isWalking,onChange,onOpen,onClose}){
 const card=document.querySelector('#item-card');
 const menu=document.querySelector('#item-menu');
 const cursor=document.querySelector('#item-cursor');
 const current=menu.querySelector('#item-current');
 const choices=menu.querySelector('#item-options');
 const pointer=new Vector2(),center=new Vector2();
 const ray=new Raycaster(undefined,undefined,0,2.4);
 const meshes=[];
 const kinds=new Map();
 for(const [kind,roots] of Object.entries(objects)){
  for(const root of roots)kinds.set(root,kind);
 }
 let inside=false,hovered,opened,virtual=false,frame=0;
 let cursorPoint,activeButton,previewValue,anchor,scrollFrame=0,lastScrollTime=0,scrollPointer;
 const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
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
    card.querySelector('.item-shortcut').textContent=count>1?localize('Right-click · All options (','ПКМ · Все варианты (')+count+')':localize('Only option','Единственный вариант');
   }
  }
  if(kind){
   const {clientWidth:w,clientHeight:h}=canvas;
   const locked=document.pointerLockElement===canvas;
   const x=(locked?0.5:(pointer.x+1)/2)*w;
   const y=(locked?0.5:(1-pointer.y)/2)*h;
   const side=(point,size,limit)=>clamp(point+14+size<=limit?point+14:point-size-14,4,limit-size-4);
   card.style.left=side(x,card.offsetWidth,w)+'px';
   card.style.top=side(y,card.offsetHeight,h)+'px';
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
 document.addEventListener('pointerlockchange',()=>{
  inside=false;
  if(virtual&&document.pointerLockElement!==canvas)close();
  schedule();
 });
 function preview(value){
  if(value===previewValue)return;
  previewValue=value;
  budget.preview(opened,value);
 }
 function positionMenu(){
  if(!opened)return;
  if(virtual){
   const rect=canvas.getBoundingClientRect();
   const x=rect.left+rect.width/2,y=rect.top+rect.height/2;
   menu.style.maxHeight=Math.min(325,rect.height)+'px';
   menu.style.left=x-menu.offsetWidth/2+'px';
   menu.style.top=y-menu.offsetHeight/2+'px';
   const selected=choices.querySelector('[aria-pressed=true]');
   const row=selected.getBoundingClientRect();
   choices.scrollTop+=row.top+row.height/2-y;
   cursorPoint={x,y};
   moveCursor(0,0);
   return;
  }
  const {x,y}=anchor;
  const above=y>innerHeight/2;
  menu.classList.toggle('above',above);
  const inset=(menu.offsetWidth-current.offsetWidth)/2;
  const half=current.offsetHeight/2+inset;
  menu.style.maxHeight=Math.min(325,(above?y:innerHeight-y)+half)+'px';
  menu.style.left=clamp(x-menu.offsetWidth/2,-inset,innerWidth-menu.offsetWidth+inset)+'px';
  const top=above?y-menu.offsetHeight+half:y-half;
  menu.style.top=clamp(top,-inset,innerHeight-menu.offsetHeight+inset)+'px';
 }
 window.addEventListener('resize',positionMenu);

 function stopScroll(){
  cancelAnimationFrame(scrollFrame);
  scrollFrame=lastScrollTime=0;
 }
 function speed(){
  if(!scrollPointer||choices.scrollHeight<=choices.clientHeight)return 0;
  const rect=choices.getBoundingClientRect();
  const edge=Math.min(42,rect.height/3);
  const y=scrollPointer.y-rect.top;
  const depth=y<edge?(y-edge)/edge:y>rect.height-edge?(y-rect.height+edge)/edge:0;
  return depth===0?0:Math.sign(depth)*(140+580*Math.min(1,Math.abs(depth))**1.4);
 }
 function scroll(time){
  const velocity=speed();
  const before=choices.scrollTop;
  choices.scrollTop+=velocity*Math.min(40,time-(lastScrollTime||time-16))/1000;
  if(before===choices.scrollTop){stopScroll();return}
  lastScrollTime=time;
  const button=document.elementFromPoint(scrollPointer.x,scrollPointer.y)?.closest('button');
  if(virtual)highlightButton(button);
  else if(choices.contains(button))preview(button.value);
  scrollFrame=requestAnimationFrame(scroll);
 }
 function trackScroll(x,y){
  scrollPointer={x,y};
  if(!speed())stopScroll();
  else if(!scrollFrame)scrollFrame=requestAnimationFrame(scroll);
 }
 choices.addEventListener('pointermove',event=>{
  if(!virtual&&event.pointerType!=='touch')trackScroll(event.clientX,event.clientY);
 });
 choices.addEventListener('pointerleave',()=>{if(!virtual)stopScroll()});
 function highlightButton(button){
  activeButton?.classList.remove('under-cursor');
  activeButton=button&&!button.disabled&&menu.contains(button)?button:null;
  activeButton?.classList.add('under-cursor');
  if(activeButton?.hasAttribute('aria-pressed'))preview(activeButton.value);
 }
 function moveCursor(dx,dy){
  cursorPoint.x=clamp(cursorPoint.x+dx,0,innerWidth-1);
  cursorPoint.y=clamp(cursorPoint.y+dy,0,innerHeight-1);
  const {x,y}=cursorPoint;
  cursor.style.left=x+'px';
  cursor.style.top=y+'px';
  const hit=document.elementFromPoint(x,y);
  highlightButton(hit?.closest('button'));
  if(choices.contains(hit))trackScroll(x,y);
  else stopScroll();
 }
 document.addEventListener('mousemove',event=>{
  if(virtual)moveCursor(event.movementX,event.movementY);
 });
 canvas.addEventListener('wheel',event=>{
  if(!virtual)return;
  event.preventDefault();
  const unit=event.deltaMode===1?18:event.deltaMode===2?choices.clientHeight:1;
  choices.scrollTop+=event.deltaY*unit;
  moveCursor(0,0);
 },{passive:false});
 function close(){
  if(!opened)return;
  preview(budget.selector(opened).value);
  stopScroll();
  opened=hovered=undefined;
  if(virtual)cursor.hidePopover?.();
  cursor.hidden=true;
  virtual=false;
  activeButton=null;
  menu.hidePopover?.();
  menu.hidden=card.hidden=true;
  canvas.focus({preventScroll:true});
  onClose();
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
  virtual=document.pointerLockElement===canvas;
  menu.classList.toggle('aim-menu',virtual);
  menu.classList.remove('above');
  anchor={x:event.clientX,y:event.clientY};
  previewValue=select.value;
  onOpen();
  card.hidden=true;
  menu.setAttribute('aria-label',budget.describe(kind).kind+localize(' · options',' · варианты'));
  current.replaceChildren();
  choices.replaceChildren();
  const options=Array.from(select.options);
  if(virtual){
   // Wrap the existing catalogue order around the current row.
   const start=(options.indexOf(select.selectedOptions[0])+options.length-Math.floor(options.length/2))%options.length;
   options.push(...options.splice(0,start));
  }
  for(const option of options){
   const button=document.createElement('button');
   button.textContent=option.textContent;
   button.value=option.value;
   button.disabled=option.disabled;
   button.setAttribute('aria-pressed',String(option.selected));
   button.onpointerenter=()=>{if(!virtual&&!button.disabled)preview(option.value)};
   button.onfocus=()=>preview(option.value);
   button.onclick=()=>{budget.choose(kind,option.value);close()};
   (option.selected&&!virtual?current:choices).append(button);
  }
  menu.hidden=false;
  menu.showPopover?.();
  if(virtual){
   cursor.hidden=false;
   cursor.showPopover?.();
  }
  choices.scrollTop=0;
  menu.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  positionMenu();
  onChange();
 }
 canvas.addEventListener('pointerdown',event=>{if(event.button===2)open(event)});
 canvas.addEventListener('contextmenu',open);
 menu.addEventListener('contextmenu',event=>event.preventDefault());
 menu.querySelector('#item-close').onclick=close;
 document.addEventListener('fullscreenchange',()=>{
  if(opened&&!document.fullscreenElement)close()
 });
 document.addEventListener('keydown',event=>{
  if(!opened)return;
  if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();if(!event.repeat)close();return}
  if(event.key==='Tab'){
   const buttons=menu.querySelectorAll('button:enabled');
   const first=buttons[0],last=buttons[buttons.length-1];
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
   if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
  }
  event.stopPropagation();
 },true);
 document.addEventListener('pointerdown',event=>{
  if(virtual){
   event.preventDefault();
   event.stopPropagation();
   if(event.button===0){
    if(activeButton)activeButton.click();
    else if(!menu.contains(document.elementFromPoint(cursorPoint.x,cursorPoint.y)))close();
   }
   return;
  }
  if(opened&&!menu.contains(event.target)){
   if(canvas===event.target){event.preventDefault();event.stopPropagation()}
   close();
  }
 },true);
 return {refresh,get open(){return Boolean(opened)}};
}
