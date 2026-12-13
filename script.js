/* No dependencies. The complete portfolio is in HTML. */
(() => {
  'use strict';
  const root=document.documentElement, main=document.querySelector('main'), chapters=[...document.querySelectorAll('.chapter')], sections=chapters.map(c=>c.querySelector('section'));
  const names=sections.map(s=>s.getAttribute('aria-label')), nav=[...document.querySelectorAll('.header nav a')], controls=document.querySelector('.chapter-controls'), dots=document.querySelector('.chapter-dots');
  const prev=document.querySelector('#previous'), next=document.querySelector('#next'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let active=0, busyUntil=0, cleanup=0, lastWheel=0, wheelSum=0, wheelConsumed=false, touch=null;
  const idx=hash=>sections.findIndex(s=>'#'+s.id===hash), clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
  // The gallery is a protected reading chapter: only intentional navigation leaves it.
  const inGallery=()=>sections[active].id==='projects';
  const dotButtons=chapters.map((c,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',`Chapter ${i+1}: ${names[i]}`);b.title=names[i];b.addEventListener('click',()=>go(i,true));dots.append(b);return b;});
  function labels(){nav.forEach((a,i)=>i===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));dotButtons.forEach((b,i)=>i===active?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));document.querySelector('#chapter-number').textContent=`${String(active+1).padStart(2,'0')} / ${String(chapters.length).padStart(2,'0')}`;document.querySelector('#chapter-name').textContent=names[active];document.querySelector('#chapter-announcement').textContent=`Chapter ${active+1} of ${chapters.length}: ${names[active]}`;prev.disabled=active===0;next.disabled=active===chapters.length-1;root.style.setProperty('--progress',(active+1)/chapters.length);root.dataset.chapter=sections[active].id;requestAnimationFrame(placeLogo);}
  const brand=document.querySelector(".header .brand"),slot=document.querySelector(".brand-slot"),anchor=document.querySelector(".home-logo-anchor");
  function placeLogo(){if(!brand||!slot||!anchor)return;const r=slot.getBoundingClientRect(),t=anchor.getBoundingClientRect();const home=active===0 && t.top>=document.querySelector(".header").offsetHeight-3 && t.bottom<=innerHeight;const scale=home?t.width/r.width:1;brand.style.setProperty("--logo-x",home?`${t.left+t.width/2-r.left-r.width/2}px`:"0px");brand.style.setProperty("--logo-y",home?`${t.top+t.height/2-r.top-r.height/2}px`:"0px");brand.style.setProperty("--logo-scale",scale);root.classList.toggle("logo-at-home",home);}
  function finish(){clearTimeout(cleanup);chapters.forEach(c=>c.classList.remove('entering','exiting'));}
  function hashTo(i,replace=false){const h='#'+sections[i].id;if(location.hash===h)return;try{history[replace?'replaceState':'pushState'](null,'',h);}catch{ /* standalone preview may restrict history */ }}
  function focusHeading(i){sections[i].querySelector('h1,h2').focus({preventScroll:true});}
  function go(i,focus=false,writeHash=true,instant=false){
    if(i<0||i>=chapters.length)return;
    if(i===active&&!instant){if(focus)focusHeading(i);return;}
    finish();const old=active, oldChapter=chapters[old], target=chapters[i], moved=i!==old;
    const animate=moved&&!instant&&!reduced.matches;
    if(oldChapter.contains(document.activeElement))document.activeElement.blur();
    chapters.forEach((c,j)=>{c.classList.toggle('active',j===i);c.inert=j!==i;if(j===i)c.removeAttribute('aria-hidden');else c.setAttribute('aria-hidden','true');});
    active=i;target.querySelector('.chapter-scroll').scrollTop=0;
    if(animate){const direction=i>old?'forward':'back';document.dispatchEvent(new CustomEvent('chapterwarp',{detail:{direction}}));oldChapter.dataset.direction=target.dataset.direction=direction;oldChapter.classList.add('exiting');target.classList.add('entering');busyUntil=performance.now()+880;cleanup=setTimeout(finish,900);}else busyUntil=0;
    labels();if(writeHash)hashTo(i);if(focus)focusHeading(i);
  }
  function atEdge(el,d){return d>0?el.scrollTop+el.clientHeight>=el.scrollHeight-3:el.scrollTop<=3;}
  function scroller(){return chapters[active].querySelector('.chapter-scroll');}
  // Native wheel inside overflowing chapters. At the edge, a fresh wheel gesture changes chapter.
  main.addEventListener('wheel',e=>{
    if(inGallery()||document.querySelector('#project-dialog[open]')||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
    const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?window.innerHeight:1);if(!dy)return;
    const now=performance.now(), d=Math.sign(dy), el=scroller();
    if(now-lastWheel>190){wheelSum=0;wheelConsumed=false;}lastWheel=now;
    if(now<busyUntil||wheelConsumed){e.preventDefault();return;}
    if(!atEdge(el,d)){wheelSum=0;return;}
    e.preventDefault();if(Math.sign(wheelSum)!==d)wheelSum=0;wheelSum+=dy;
    if(Math.abs(wheelSum)>=38){wheelConsumed=true;wheelSum=0;go(active+d);}
  },{passive:false});
  main.addEventListener('touchstart',e=>{if(inGallery()||e.touches.length!==1){touch=null;return;}const el=scroller(), t=e.touches[0];touch={x:t.clientX,y:t.clientY,top:atEdge(el,-1),bottom:atEdge(el,1),time:performance.now(),interactive:!!e.target.closest('button,a,summary,input,textarea,select,label')};},{passive:true});
  main.addEventListener('touchend',e=>{if(!touch||inGallery())return;const t=e.changedTouches[0],dy=touch.y-t.clientY,dx=touch.x-t.clientX,d=Math.sign(dy);if(!touch.interactive&&Math.abs(dy)>55&&Math.abs(dy)>Math.abs(dx)*1.3&&performance.now()-touch.time<1000&&performance.now()>=busyUntil&&(d>0?touch.bottom:touch.top))go(active+d);touch=null;},{passive:true});
  document.addEventListener('keydown',e=>{if(document.querySelector('#project-dialog[open]')||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('button,a,summary,input,textarea,select,[contenteditable]'))return;const d=['ArrowDown','PageDown'].includes(e.key)?1:['ArrowUp','PageUp'].includes(e.key)?-1:0;if(!d)return;const el=scroller();e.preventDefault();if(!atEdge(el,d))el.scrollBy({top:d*(e.key.startsWith('Page')?el.clientHeight*.85:80),behavior:reduced.matches?'instant':'smooth'});else if(!inGallery()&&performance.now()>=busyUntil)go(active+d,true);});
  document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const i=idx(a.hash);if(i<0)return;e.preventDefault();go(i,true);});
  prev.addEventListener('click',()=>go(active-1,true));next.addEventListener('click',()=>go(active+1,true));
  function onHistory(){const i=idx(location.hash);if(i>=0)go(i,false,false);}
  addEventListener('popstate',onHistory);addEventListener('hashchange',onHistory);
  chapters[0].querySelector(".chapter-scroll").addEventListener("scroll",()=>requestAnimationFrame(placeLogo),{passive:true});
  function measure(){root.style.setProperty('--actual-nav',document.querySelector('.header').offsetHeight+'px');if(!controls.hidden)root.style.setProperty('--actual-controls',controls.offsetHeight+'px');requestAnimationFrame(placeLogo);}
  if('ResizeObserver' in window){const ro=new ResizeObserver(measure);ro.observe(document.querySelector('.header'));ro.observe(controls);}addEventListener('resize',measure,{passive:true});
  active=Math.max(0,idx(location.hash));root.classList.add("cinematic");controls.hidden=false;go(active,false,false,true);measure();requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.add("logo-ready")));
})();

/* Live cursor-attracted particle field. No library, no pointer interception. */
(() => {
  'use strict';
  const motion=matchMedia('(prefers-reduced-motion: reduce)'), root=document.documentElement;
  const fields=[...document.querySelectorAll('.particle-field')];
  if(!fields.length)return;
  let frame=0, canvas=null, ctx=null, points=[], w=0,h=0,dpr=1, last=0;
  const pointer={x:0,y:0,active:false};
  function reset(c){
    canvas=c;ctx=c.getContext('2d');if(!ctx)return;
    const r=c.getBoundingClientRect();w=r.width;h=r.height;dpr=Math.min(devicePixelRatio||1,w<700?1.25:2);
    c.width=Math.max(1,Math.round(w*dpr));c.height=Math.max(1,Math.round(h*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);
    points=[];const gap=Math.max(28,Math.sqrt(w*h/(w<700?230:560)));
    for(let y=gap/2;y<h;y+=gap)for(let x=gap/2;x<w;x+=gap){const bx=x+(Math.random()-.5)*gap*.68,by=y+(Math.random()-.5)*gap*.68;points.push({bx,by,x:bx,y:by,vx:0,vy:0,size:.8+Math.random()*1.25,seed:Math.random()*6.28,tint:Math.random()});}
    pointer.active=false;
  }
  function clear(){if(ctx)ctx.clearRect(0,0,w,h);}
  function animate(t){
    frame=0;if(motion.matches||document.hidden){clear();return;}
    const current=document.querySelector('.chapter.active .particle-field');if(!current)return;
    if(canvas!==current||Math.abs(w-current.clientWidth)>1||Math.abs(h-current.clientHeight)>1){clear();reset(current);}
    if(!ctx)return;
    const dt=Math.min(2,Math.max(.4,(t-(last||t-16))/16.67));last=t;
    ctx.clearRect(0,0,w,h);const phase=t*.001;
    for(const p of points){
      let tx=p.bx+Math.sin(phase*.48+p.seed)*3,ty=p.by+Math.cos(phase*.42+p.seed)*3;
      const dx=pointer.x-p.bx,dy=pointer.y-p.by,dist=Math.hypot(dx,dy),radius=Math.min(300,Math.max(160,w*.23));
      let pull=0;if(pointer.active&&dist<radius){pull=(1-dist/radius)**1.6;tx+=dx*pull*.74;ty+=dy*pull*.74;}
      p.vx=(p.vx+(tx-p.x)*.055*dt)*Math.pow(.79,dt);p.vy=(p.vy+(ty-p.y)*.055*dt)*Math.pow(.79,dt);p.x+=p.vx*dt;p.y+=p.vy*dt;
      const angle=pointer.active&&pull>0?Math.atan2(pointer.y-p.y,pointer.x-p.x):p.seed+phase*.10;
      const length=p.size*(1.7+pull*3.5),alpha=.22+p.tint*.24+pull*.40;
      ctx.strokeStyle=`rgba(${p.tint>.55?'255,216,130':'230,163,55'},${alpha})`;ctx.lineWidth=p.size;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(p.x-Math.cos(angle)*length*.5,p.y-Math.sin(angle)*length*.5);ctx.lineTo(p.x+Math.cos(angle)*length*.5,p.y+Math.sin(angle)*length*.5);ctx.stroke();
    }
    frame=requestAnimationFrame(animate);
  }
  function start(){if(!frame&&!motion.matches&&!document.hidden){last=0;frame=requestAnimationFrame(animate);}}
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;pointer.active=false;clear();}
  addEventListener('pointermove',e=>{if(!canvas)return;const r=canvas.getBoundingClientRect();pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top;pointer.active=pointer.x>=0&&pointer.x<=w&&pointer.y>=0&&pointer.y<=h;},{passive:true});
  addEventListener('pointerup',e=>{if(e.pointerType==='touch')pointer.active=false;},{passive:true});addEventListener('pointercancel',()=>{pointer.active=false;},{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{pointer.active=false;});addEventListener('blur',()=>{pointer.active=false;});
  motion.addEventListener('change',()=>{motion.matches?stop():start();});
  document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
  start();
})();

/* Gold signal ribbons: always enabled unless reduced motion is requested. Wheel input and chapter changes
   propel the wave phase; the energy eases away so it never jumps. */
(() => {
  const root=document.documentElement, motion=matchMedia('(prefers-reduced-motion: reduce)');
  let canvas,ctx,w=0,h=0,frame=0,phase=0,energy=0,velocity=0,last=0,lastChapter='';
  function resize(c){canvas=c;ctx=c.getContext('2d');const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5);w=r.width;h=r.height;c.width=Math.max(1,Math.round(w*d));c.height=Math.max(1,Math.round(h*d));ctx.setTransform(d,0,0,d,0,0);}
  const clear=()=>{if(ctx)ctx.clearRect(0,0,w,h);};
  function run(t){frame=0;if(motion.matches||document.hidden){clear();return;}
    const c=document.querySelector('.chapter.active .wave-field');if(!c)return;
    if(c!==canvas||Math.abs(w-c.clientWidth)>1||Math.abs(h-c.clientHeight)>1){clear();resize(c);}
    if(root.dataset.chapter!==lastChapter){energy=Math.max(energy,.75);lastChapter=root.dataset.chapter;}
    const dt=Math.min(2,Math.max(.2,(t-(last||t-16))/16.67));last=t;phase+=(.009+velocity*.023)*dt;velocity*=Math.pow(.95,dt);energy*=Math.pow(.982,dt);clear();
    const grad=ctx.createLinearGradient(0,0,w,0);grad.addColorStop(0,'rgba(190,120,35,0)');grad.addColorStop(.36,'rgba(231,169,68,.32)');grad.addColorStop(.72,'rgba(255,221,140,.72)');grad.addColorStop(1,'rgba(237,160,41,.08)');ctx.strokeStyle=grad;ctx.lineWidth=1.05;ctx.shadowBlur=8+energy*9;ctx.shadowColor='#ffb843';
    for(let j=0;j<(w<700?6:10);j++){ctx.beginPath();for(let x=0;x<=w+8;x+=w<700?8:6){const u=x/w,amp=h*(.042+energy*.018),y=h*(.86+j*.007)+Math.sin(u*9+phase+j*.10)*amp+Math.sin(u*17-phase*.6+j*.13)*amp*.42; if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.globalAlpha=.35+j*.035;ctx.stroke();}ctx.globalAlpha=1;ctx.shadowBlur=0;frame=requestAnimationFrame(run);
  }
  function start(){if(!frame&&!motion.matches&&!document.hidden){last=0;frame=requestAnimationFrame(run);}}
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;clear();}
  addEventListener('wheel',e=>{if(e.ctrlKey)return;velocity=Math.max(-5,Math.min(5,velocity+e.deltaY*.018));energy=Math.min(1,energy+Math.abs(e.deltaY)*.005);},{passive:true});
  addEventListener('touchmove',()=>{energy=Math.min(1,energy+.15);velocity=Math.min(4,velocity+.2);},{passive:true});
  motion.addEventListener('change',()=>motion.matches?stop():start());document.addEventListener('visibilitychange',()=>document.hidden?stop():start());start();
})();


/* V6: a perspective particle tunnel, synchronized with the existing 850 ms chapter transition. */
(() => {
  const canvas=document.querySelector('#warp-field'), root=document.documentElement, motion=matchMedia('(prefers-reduced-motion: reduce)');
  if(!canvas)return;
  const ctx=canvas.getContext('2d');if(!ctx)return;
  let frame=0, points=[], w=0,h=0,start=0,dir=1,painted=false;
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;ctx.clearRect(0,0,w,h);canvas.classList.remove('warping');}
  function allowed(){return !motion.matches&&!document.hidden;}
  function draw(t){
    frame=0;if(!allowed()){stop();return;}
    const u=Math.max(0,Math.min(1,(t-start)/850)), envelope=Math.sin(Math.PI*u)**1.1;
    ctx.clearRect(0,0,w,h);
    const cx=w*.5,cy=h*.49, lens=Math.min(w,h)*.85, travel=2.5*(u*u*(3-2*u));
    const grid=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(w,h)*.64);grid.addColorStop(0,'rgba(240,179,66,0)');grid.addColorStop(.6,`rgba(234,154,40,${envelope*.055})`);grid.addColorStop(1,'rgba(234,154,40,0)');ctx.fillStyle=grid;ctx.fillRect(0,0,w,h);
    for(const p of points){
      let z=((p.z-dir*travel-.45)%3.4+3.4)%3.4+.45;
      const dz=.05+.30*envelope, z2=Math.max(.45,z+dir*dz);
      const x=cx+p.x*lens/z,y=cy+p.y*lens/z, x2=cx+p.x*lens/z2,y2=cy+p.y*lens/z2;
      if(x<-80||x>w+80||y<-80||y>h+80)continue;
      const depth=Math.max(0,Math.min(1,(3.8-z)/3.3)),fade=Math.min(1,(z-.45)*5,(3.85-z)*4);
      const a=envelope*fade*(.25+depth*.58)*p.light;
      ctx.strokeStyle=`rgba(255,${p.warm?185:222},${p.warm?76:147},${a})`;ctx.lineWidth=.65+depth*1.65;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x,y);ctx.stroke();
      if(depth>.65){ctx.fillStyle=`rgba(255,237,186,${a})`;ctx.fillRect(x-0.8,y-0.8,1.6,1.6);}
    }
    if(!painted&&u>.1){painted=true;canvas.dataset.rendered='true';}
    if(u<1)frame=requestAnimationFrame(draw);else stop();
  }
  document.addEventListener('chapterwarp',e=>{if(!allowed())return;stop();const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5);w=r.width;h=r.height;canvas.width=Math.max(1,Math.round(w*d));canvas.height=Math.max(1,Math.round(h*d));ctx.setTransform(d,0,0,d,0,0);dir=e.detail.direction==='back'?-1:1;points=Array.from({length:w<600?210:470},()=>({x:(Math.random()-.5)*5.3,y:(Math.random()-.5)*3.6,z:.45+Math.random()*3.4,light:.45+Math.random()*.55,warm:Math.random()>.5}));painted=false;canvas.dataset.direction=dir===1?'forward':'back';canvas.dataset.rendered='false';canvas.classList.add('warping');start=performance.now();frame=requestAnimationFrame(draw);});
  motion.addEventListener('change',()=>{if(!allowed())stop();});document.addEventListener('visibilitychange',()=>{if(!allowed())stop();});
})();

/* Compact tiles open a keyboard-accessible case study dialog. */
(() => {
 const dialog=document.querySelector('#project-dialog'), content=document.querySelector('#case-content');
 if(!dialog||typeof dialog.showModal!=='function')return;
 let trigger;
 document.querySelectorAll('.projects-grid .project').forEach(card=>{
  const details=card.querySelector('details'), title=card.querySelector('h3'), body=card.querySelector('.project-body'), media=card.querySelector('.project-media');
  const button=document.createElement('button');button.type='button';button.className='tile-open';button.textContent='View case study ↗';button.setAttribute('aria-label','View case study: '+title.textContent);
  const open=()=>{trigger=button;const copy=body.cloneNode(true);copy.querySelector('h3').id='case-title';copy.querySelector('details').hidden=false;copy.querySelector('details').open=true;copy.querySelector('details summary')?.remove();copy.querySelector('.tile-open')?.remove();const art=media.cloneNode(true);art.classList.add('case-art');content.replaceChildren(art,copy);dialog.showModal();};
  button.addEventListener('click',open);body.append(button);details.hidden=true;media.addEventListener('click',open);
 });
 dialog.querySelector('.case-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 dialog.addEventListener('close',()=>trigger?.focus({preventScroll:true}));
})();
