// Coordinates are relative to the untransformed stage, even when it is cropped.
function makePinch(screen,world,rotate,winter){
  const stage=world.parentElement,back=screen.querySelector('.night-return');
  const button=screen.querySelector('.night-reset-zoom'),points=new Map();
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let scale=1,x=0,y=0,base,dragged,multi,spinning,lastTap,animation,blockUntil=0;
  stage.style.touchAction=back.style.touchAction='none';
  world.style.transformOrigin='0 0';
  world.addEventListener('dragstart',e=>e.preventDefault());

  function apply(z,tx,ty,animate=false){
    const before=world.style.transform||'none';
    scale=clamp(z,1,3);
    x=clamp(tx,1-scale,0);y=clamp(ty,1-scale,0);
    const zoomed=scale>1;
    const after=zoomed?'translate('+x*100+'%,'+y*100+'%) scale('+scale+')':'none';
    animation?.cancel();animation=null;
    world.style.transform=after;
    if(animate&&before!==after&&!reduced.matches&&world.animate){
      animation=world.animate([{transform:before},{transform:after}],{duration:225,easing:'ease-out'});
    }
    screen.classList.toggle('zoomed',zoomed);
    button.hidden=!zoomed;
    const label=scale.toFixed(1)+'× · 复位';
    if(zoomed&&button.textContent!==label)button.textContent=label;
  }
  function release(){
    if(points.size)blockUntil=performance.now()+400;
    points.clear();lastTap=null;
  }
  function reset(){
    release();apply(1,0,0,true);
  }
  button.onclick=reset;
  function allowed(target){
    if(screen.classList.contains('panel-open')||screen.classList.contains('showing'))return false;
    return stage.contains(target)||(screen.classList.contains('quiet')&&back.contains(target));
  }
  function frame(){
    const [a,b]=points.values();
    return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,dist(a,b))}:a;
  }
  // Re-anchor when a finger joins or leaves so the remaining finger can pan.
  function anchor(){
    base={...frame(),x0:x,y0:y,z:scale,rect:stage.getBoundingClientRect()};
  }
  function zoomAt(from,to,z){
    const {rect,x0,y0}=from;
    z=clamp(z,1,3);
    const k=z/from.z;
    const tx=(to.x-rect.left-k*(from.x-rect.left))/rect.width+k*x0;
    const ty=(to.y-rect.top-k*(from.y-rect.top))/rect.height+k*y0;
    apply(z,tx,ty);
  }
  function begin(id,target,p){
    if(!allowed(target))return false;
    if(!points.size){
      blockUntil=0;dragged=multi=false;
      spinning=rotate.contains(target);
      if(!rotate.hidden&&back.contains(target)){
        const r=rotate.getBoundingClientRect();
        spinning=p.x>=r.left&&p.x<=r.right&&p.y>=r.top&&p.y<=r.bottom;
      }
    }else{
      multi=dragged=true;lastTap=null;
    }
    points.set(id,p);anchor();
    return true;
  }
  function move(id,p){
    const prev=points.get(id);
    if(!prev)return;
    points.set(id,p);
    const now=frame();
    if(!dragged&&dist(now,base)<6)return;
    dragged=true;lastTap=null;
    if(points.size>1)zoomAt(base,now,base.z*now.d/base.d);
    else if(base.z>1)zoomAt(base,now,base.z);
    else if(!multi&&spinning)winter.turn((p.x-prev.x)*7/Math.max(1,rotate.clientWidth));
  }
  function finish(id,target,p,cancel){
    if(!points.has(id))return;
    const t=performance.now();
    if(cancel)dragged=true;
    else if(dist(points.get(id),p)>0)move(id,p);
    points.delete(id);
    if(dragged){
      blockUntil=t+400;lastTap=null;
      if(points.size)anchor();
      else if(scale<1.05)apply(1,0,0,true);
    }else if(!back.contains(target)&&!target.closest('.night-locket,.night-hidden-gift')){
      if(lastTap&&t-lastTap.t<330&&dist(lastTap,p)<28){
        const {rect}=base;
        if(scale>1)reset();
        else apply(2,(rect.left-p.x)/rect.width,(rect.top-p.y)/rect.height,true);
        blockUntil=t+400;lastTap=null;
      }else lastTap={...p,t};
    }else lastTap=null;
  }
  // Swallow synthetic clicks from drags, but never block keyboard activation.
  screen.addEventListener('click',e=>{
    if(e.detail&&allowed(e.target)&&(points.size&&dragged||performance.now()<blockUntil)){
      e.preventDefault();e.stopImmediatePropagation();
    }
  },true);
  const pos=e=>({x:e.clientX,y:e.clientY});
  if(window.PointerEvent){
    screen.addEventListener('pointerdown',e=>{
      if(e.button!==0||!begin(e.pointerId,e.target,pos(e)))return;
      try{e.target.setPointerCapture?.(e.pointerId)}catch{/* Some embedded views release the pointer early. */}
    });
    screen.addEventListener('pointermove',e=>move(e.pointerId,pos(e)));
    for(const type of ['pointerup','pointercancel','lostpointercapture']){
      screen.addEventListener(type,e=>finish(e.pointerId,e.target,pos(e),type!=='pointerup'));
    }
  }else{
    for(const type of ['touchstart','touchmove','touchend','touchcancel']){
      screen.addEventListener(type,e=>{
        for(const touch of Array.from(e.changedTouches)){
          const id=touch.identifier;
          if(type==='touchstart')begin(id,touch.target,pos(touch));
          else if(type==='touchmove')move(id,pos(touch));
          else finish(id,touch.target,pos(touch),type==='touchcancel');
        }
        if(points.size&&dragged&&e.cancelable)e.preventDefault();
      },{passive:false});
    }
  }
  screen.addEventListener('wheel',e=>{
    if(!e.ctrlKey||!allowed(e.target)||points.size)return;
    e.preventDefault();
    const p=pos(e);
    zoomAt({...p,x0:x,y0:y,z:scale,rect:stage.getBoundingClientRect()},p,scale*Math.exp(-e.deltaY*.01));
  },{passive:false});
  window.addEventListener('blur',release);
  window.addEventListener('resize',release);
  return {reset};
}
