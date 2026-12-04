(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('.hero');
  const button = hero.querySelector('.portrait');
  const pilot = button.querySelector('.racer');
  const liquid = document.querySelector('#liquid');
  const ctx = liquid.getContext('2d');
  let region, photoBox, x=0, y=0, tx=0, ty=0, strength=0, active=false, raf=0, last=0;
  let demoStart=0, guided=false, engaged=false, visible=true;
  const drops=[];
  function resize() {
    region=hero.getBoundingClientRect();
    const rect=button.getBoundingClientRect();
    photoBox={x:rect.left-region.left,y:rect.top-region.top,w:rect.width,h:rect.height};
    const dpr=Math.min(2,devicePixelRatio);
    liquid.width=Math.round(region.width*dpr);
    liquid.height=Math.round(region.height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  new ResizeObserver(resize).observe(hero);
  resize();
  function wake(){if(!raf && visible && !document.hidden) raf=requestAnimationFrame(draw);}
  function bubble(cx,cy,r,angle,stretch,time,opacity,verticalScale=1){
    if(r<1 || !pilot.naturalWidth)return;
    ctx.save();
    ctx.globalAlpha=opacity;
    ctx.translate(cx,cy);
    ctx.rotate(angle);
    ctx.scale(1+stretch,(1-stretch*.55)*verticalScale);
    ctx.beginPath();
    for(let k=0;k<=72;k++){
      const a=k*Math.PI/36;
      const radius=r*(1+.032*Math.sin(3*a+time)+.022*Math.cos(2*a-time*.8));
      const px=Math.cos(a)*radius,py=Math.sin(a)*radius;
      if(k)ctx.lineTo(px,py);else ctx.moveTo(px,py);
    }
    ctx.closePath();
    const shape=ctx.getTransform();
    ctx.clip();
    const dpr=liquid.width/region.width;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const ground=ctx.createRadialGradient(region.width*.5,region.height*.44,0,region.width*.5,region.height*.44,region.width*.63);
    ground.addColorStop(0,'#f4f3ee');ground.addColorStop(1,'#e5e3db');
    ctx.fillStyle=ground;
    ctx.fillRect(cx-r*1.7,cy-r*1.7,r*3.4,r*3.4);
    const zoom=1.025;
    ctx.drawImage(pilot,cx+(photoBox.x-cx)*zoom,cy+(photoBox.y-cy)*zoom,photoBox.w*zoom,photoBox.h*zoom);
    ctx.setTransform(shape);
    const edge=ctx.createRadialGradient(-r*.07,-r*.06,r*.67,0,0,r*1.05);
    edge.addColorStop(0,'#faf7ef00');edge.addColorStop(.63,'#f6f4e911');edge.addColorStop(.88,'#fffdf1aa');edge.addColorStop(1,'#312d2633');
    ctx.fillStyle=edge;
    ctx.fillRect(-r*1.2,-r*1.2,r*2.4,r*2.4);
    ctx.restore();
  }
  function draw(now){
    raf=0;
    const dt=Math.min(32,now-(last||now-16));last=now;
    if(guided){
      const t=(now-demoStart)/2300;
      if(t>1){guided=false;active=false;}
      else{
        tx=photoBox.x+photoBox.w*(.3+.4*t);
        ty=photoBox.y+photoBox.h*(.68-.42*Math.sin(t*Math.PI));
      }
    }
    const ease=reduced.matches?1:1-Math.exp(-dt/48);
    const dx=tx-x,dy=ty-y;
    x+=dx*ease;y+=dy*ease;
    strength+=(Number(active)-strength)*(reduced.matches?1:1-Math.exp(-dt/70));
    const radius = (usingTouch
      ? Math.min(region.width*.41,photoBox.w*.46,200)
      : Math.max(46,Math.min(region.width*.105,photoBox.w*.33,136))) * strength;
    ctx.clearRect(0,0,region.width,region.height);
    if(!reduced.matches && active && Math.hypot(dx,dy)>45 && drops.length<2){
      drops.push({x,y,r:radius*.23,age:0});
    }
    for(let i=drops.length-1;i>=0;i--){
      const d=drops[i];d.age+=dt;
      bubble(d.x,d.y,d.r*(1-d.age/200),0,0,now/400,.62);
      if(d.age>=200)drops.splice(i,1);
    }
    bubble(x,y,radius,usingTouch?0:Math.atan2(dy,dx),
      usingTouch?0:Math.min(.25,Math.hypot(dx,dy)/260),reduced.matches?0:now/720,1,usingTouch?1.12:1);
    if(guided || active&&!reduced.matches || strength>.012&&!active || drops.length) wake();
  }
  function aim(e){
    if(e.target.closest('a')){hide();return;}
    engaged=true;guided=false;resizePosition();
    tx=e.clientX-region.left;ty=e.clientY-region.top;
    if(!active){x=tx;y=ty;}
    active=true;wake();
  }
  function resizePosition(){
    region=hero.getBoundingClientRect();
    const rect=button.getBoundingClientRect();
    photoBox={x:rect.left-region.left,y:rect.top-region.top,w:rect.width,h:rect.height};
  }
  function hide(){guided=false;active=false;wake();}
  let usingTouch = matchMedia('(pointer:coarse)').matches;
  let gesture = null, holdTimer = 0, tapTimer = 0;
  function clearLens() {
    clearTimeout(holdTimer);
    clearTimeout(tapTimer);
    drops.length = 0;
    strength = 0;
    hide();
    ctx.clearRect(0,0,region.width,region.height);
  }
  // A vertical swipe scrolls natively. A hold or horizontal drag locks exploration until release.
  const passive = {passive:true};
  function touchAim(point){
    resizePosition();
    const px=point.clientX-region.left, py=point.clientY-region.top;
    tx=px;
    ty=py-Math.min(22,region.width*.045);
    if(!active){x=tx;y=ty;}
    active=true;wake();
  }
  function cancelTouch(){
    gesture=null;
    clearLens();
  }
  hero.addEventListener('touchstart',e=>{
    usingTouch=true;engaged=true;cancelTouch();
    if(e.touches.length!==1 || e.target.closest('a'))return;
    const point=e.touches[0], box=button.getBoundingClientRect();
    if(point.clientX<box.left || point.clientX>box.right || point.clientY<box.top || point.clientY>box.bottom)return;
    gesture={id:point.identifier,x:point.clientX,y:point.clientY,kind:'pending'};
    holdTimer=setTimeout(()=>{
      if(gesture?.kind==='pending'){gesture.kind='explore';touchAim(point);}
    },240);
  },passive);
  hero.addEventListener('touchmove',e=>{
    if(!gesture)return;
    const point=e.touches[0];
    if(e.touches.length!==1 || point.identifier!==gesture.id){cancelTouch();return;}
    const dx=Math.abs(point.clientX-gesture.x), dy=Math.abs(point.clientY-gesture.y);
    if(gesture.kind==='pending'){
      if(dy>=7 && dy>=dx){cancelTouch();return;}
      if(dx>=8 && dx>dy){
        clearTimeout(holdTimer);
        gesture.kind='explore';
      }
    }
    if(gesture.kind==='explore'){
      if(!e.cancelable){cancelTouch();return;}
      e.preventDefault();
      touchAim(point);
    }
  },{passive:false});
  hero.addEventListener('touchend',e=>{
    if(!gesture)return;
    clearTimeout(holdTimer);
    if(gesture.kind==='pending'){touchAim(e.changedTouches[0]);tapTimer=setTimeout(hide,1100);}
    else hide();
    gesture=null;
  },passive);
  hero.addEventListener('touchcancel',cancelTouch,passive);
  window.addEventListener('scroll',()=>{if(usingTouch && (gesture||active))cancelTouch();},passive);
  hero.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){usingTouch=false;aim(e);}});
  hero.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')hide();});
  function sweep(){
    resize();guided=true;active=true;demoStart=performance.now();
    x=photoBox.x+photoBox.w*.3;y=photoBox.y+photoBox.h*.68;wake();
  }
  button.addEventListener('click',e=>{
    if(e.detail!==0)return;
    if(!reduced.matches)sweep();
    else{active=!active;tx=x=photoBox.x+photoBox.w*.5;ty=y=photoBox.y+photoBox.h*.32;wake();}
  });
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible){hide();}else wake();}).observe(hero);
  setTimeout(()=>{if(!usingTouch && !engaged && visible && !reduced.matches && !document.hidden)sweep();},1900);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake();});
})();

(() => {
  const observed=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){e.target.classList.add('words-in');observed.unobserve(e.target);}
  });
  const titles=document.querySelectorAll('main h1,main h2,main h3,.journey p,.project p,.signature p');
  for(const el of titles){
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    const nodes=[];while(walker.nextNode()) nodes.push(walker.currentNode);
    let index=0;
    for(const node of nodes){
      const fragment=document.createDocumentFragment();
      for(const word of node.data.split(/(\s+)/)){
        if(!word.trim()){fragment.append(word);continue;}
        const outer=document.createElement('span'),inner=document.createElement('span');
        outer.className='word-window';inner.style.setProperty('--delay',Math.min(index++,15)*24+'ms');
        inner.textContent=word;outer.append(inner);fragment.append(outer);
      }
      node.replaceWith(fragment);
    }
    observed.observe(el);
  }
  const path=document.querySelector('.path path');
  path.setAttribute('pathLength','1');
  const covers=[...document.querySelectorAll('.cover')];
  for(const cover of covers){
    cover.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse')return;
      const r=cover.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;
      cover.style.setProperty('--ry',(u-.5)*7+'deg');cover.style.setProperty('--rx',(.5-v)*6+'deg');
      cover.style.setProperty('--px',u*100+'%');cover.style.setProperty('--py',v*100+'%');
    });
    cover.addEventListener('pointerleave',()=>{cover.style.removeProperty('--rx');cover.style.removeProperty('--ry');});
  }
  let frame=0;
  function scrollFrame(){
    frame=0;const rect=path.parentElement.getBoundingClientRect();
    path.style.strokeDashoffset=1-Math.max(0,Math.min(1,(innerHeight*.82-rect.top)/rect.height));
    for(const cover of covers){const r=cover.getBoundingClientRect();cover.style.setProperty('--drift',Math.max(-4,Math.min(4,(innerHeight/2-r.top-r.height/2)*.018))+'px');}
  }
  addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(scrollFrame);},{passive:true});scrollFrame();
})();

