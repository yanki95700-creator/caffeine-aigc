/* Each film has its own exported 3200 × 2000 production board. */
window.makeBoard = function (films, onOpen) {
'use strict';
const dialog = document.getElementById('process'), find = s => dialog.querySelector(s);
const pane = find('.process-scroll'), img = find('img'), status = find('[role=status]');
const pointers=new Map();
let film,resume,origin,closing=false,lastTap=null,zoom=1,base=0,limit=8;
function fit(value,point,from=point) {
  if (img.hidden || !base) return;
  const w=pane.clientWidth,h=pane.clientHeight;
  const x=from?.x??w/2,y=from?.y??h/2;
  const u=(pane.scrollLeft+x-Math.max(0,(w-img.offsetWidth)/2))/img.offsetWidth;
  const v=(pane.scrollTop+y-Math.max(0,(h-img.offsetHeight)/2))/img.offsetHeight;
  zoom=Math.max(1,Math.min(limit,value));
  img.style.width=base*zoom+'px';
  pane.scrollLeft=zoom===1?0:u*img.offsetWidth-(point?.x??w/2);
  pane.scrollTop=zoom===1?0:v*img.offsetHeight-(point?.y??h/2);
  find('#zoom-fit').textContent=Math.round(zoom*100)+'%';
  find('#zoom-out').disabled=zoom===1;find('#zoom-in').disabled=zoom===limit;
  pane.classList.toggle('magnified',zoom>1);
}
function measure() {
  base=Math.min(pane.clientWidth,pane.clientHeight*1.6);
  limit=Math.max(3,Math.ceil(3200/Math.max(1,base)));
  fit(1);
}
new ResizeObserver(()=>requestAnimationFrame(()=>{if(dialog.open&&!img.hidden)measure()})).observe(pane);
find('#zoom-in').onclick=()=>fit(zoom*1.5);
find('#zoom-out').onclick=()=>fit(zoom/1.5);
find('#zoom-fit').onclick=()=>fit(1);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const center=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
function position(e){
  const r=pane.getBoundingClientRect();
  return {x:e.clientX-r.left,y:e.clientY-r.top};
}
pane.addEventListener('pointerdown',e=>{
  if(img.hidden || e.button || pointers.size>=2)return;
  const p=position(e);
  pointers.set(e.pointerId,{...p,start:p,time:performance.now(),single:pointers.size===0});
  if(pointers.size>1){lastTap=null;for(const pair of pointers.values())pair.single=false}
  pane.setPointerCapture(e.pointerId);
});
pane.addEventListener('pointermove',e=>{
  const old=pointers.get(e.pointerId);if(!old)return;
  const p=position(e),other=[...pointers.values()].find(a=>a!==old);
  if(other)fit(zoom*distance(p,other)/Math.max(distance(old,other),1),center(p,other),center(old,other));
  else {pane.scrollLeft+=old.x-p.x;pane.scrollTop+=old.y-p.y}
  if(distance(p,old.start)>7)old.single=false;
  Object.assign(old,p);
});
pane.addEventListener('pointerup',e=>{
  const p=pointers.get(e.pointerId);pointers.delete(e.pointerId);
  const now=performance.now();
  if(!p?.single || now-p.time>350)return;
  if(lastTap && now-lastTap.time<360 && distance(p,lastTap)<32){
    fit(zoom>1?1:Math.min(4,Math.max(2,1680/base)),p);lastTap=null;
  }else lastTap=p;
});
for(const type of ['pointercancel','lostpointercapture'])pane.addEventListener(type,e=>pointers.delete(e.pointerId));
function loadImage(){
  img.hidden=true;
  find('#zoom-in').disabled=find('#zoom-out').disabled=find('#zoom-fit').disabled=true;
  status.textContent='正在加载制作图…';
  img.alt=film.title+'制作过程示意图，包含角色、场景和分镜素材';
  img.onload=()=>{
    if(!dialog.open)return;
    status.textContent='';img.hidden=false;find('#zoom-fit').disabled=false;
    measure();
  };
  img.onerror=()=>{
    if(!dialog.open)return;
    status.innerHTML='制作图加载失败<button type="button">重试</button>';
    status.querySelector('button').onclick=loadImage;
  };
  img.src='boards/'+film.id+'.webp';
}
function show(id,button) {
  film=films[id];origin=button;resume=onOpen();closing=false;
  find('#process-title').textContent=film.title;
  dialog.showModal();loadImage();
}
function dismiss() {
  dialog.close();pointers.clear();lastTap=null;
  img.hidden=true;img.removeAttribute('src');
  origin?.focus({preventScroll:true});resume();closing=false;
}
function close() {
  if (closing) return;
  if (history.state?.process===film.id) { closing=true;history.back(); }
  else dismiss();
}
find('#process-x').onclick=close;
dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
dialog.addEventListener('click',e=>{if(e.target===dialog)close();});
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-process]');
  if (!button || dialog.open) return;
  const id=button.dataset.process;
  show(id,button);
  try {history.pushState({...history.state,process:id},'',location.href);} catch {}
});
return { navigate(state) {
  if (state?.process && films[state.process]) {
    if (!dialog.open) show(state.process,document.querySelector('[data-process="'+state.process+'"]'));
    return true;
  }
  if(dialog.open) dismiss();
  return false;
}};
};
