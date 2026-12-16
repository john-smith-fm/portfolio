(()=>{
const track=document.querySelector('#misc-track');if(!track)return;
const originals=[...track.querySelectorAll('.misc-card')],n=originals.length;if(n<2)return;
const prev=document.querySelector('.misc-prev'),next=document.querySelector('.misc-next');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clone=card=>{const el=card.cloneNode(true);el.dataset.filmClone='';el.setAttribute('aria-hidden','true');el.inert=true;el.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));el.querySelectorAll('img').forEach(x=>x.loading='lazy');return el;};
track.prepend(...originals.map(clone));track.append(...originals.map(clone));
const cards=[...track.children];track.classList.add('filmstrip');
let active=n,raf=0,drag=null,cycle=0,offsets=[],resizeFrame=0;
let touchSession=false,touchDown=false,touchStart=0,touchTimer=0,resizePending=false;
const cancel=()=>{if(raf)cancelAnimationFrame(raf);raf=0};
const measure=()=>{const r=track.getBoundingClientRect();offsets=cards.map(c=>{const b=c.getBoundingClientRect();return b.left-r.left+track.scrollLeft+(b.width-track.clientWidth)/2});cycle=offsets[2*n]-offsets[n];};
const normalize=()=>{if(!cycle)return;const x=track.scrollLeft;if(x<offsets[n]-cycle*.5)track.scrollLeft=x+cycle;else if(x>offsets[n]+cycle*1.5)track.scrollLeft=x-cycle;};
const nearest=(x)=>offsets.reduce((best,p,i)=>Math.abs(p-x)<Math.abs(offsets[best]-x)?i:best,n);
const canonical=i=>n+((i-n)%n+n)%n;
function finish(i){active=canonical(i);track.scrollLeft=offsets[active];raf=0;originals.forEach((c,j)=>{if(j===active-n)c.setAttribute('aria-current','true');else c.removeAttribute('aria-current')});}
function animate(i,duration=800){cancel();i=Math.max(0,Math.min(cards.length-1,i));const from=track.scrollLeft,to=offsets[i];active=i;if(reduced.matches||duration===0){finish(i);return;}const start=performance.now();function tick(t){const p=Math.min(1,(t-start)/duration),u=p*p*(3-2*p);track.scrollLeft=from+(to-from)*u;if(p<1)raf=requestAnimationFrame(tick);else finish(i)}raf=requestAnimationFrame(tick);}
function move(delta){if(drag)return;endTouch();const i=raf?active:nearest(track.scrollLeft);animate(i+delta);}
for(const b of [prev,next]){b.disabled=false;b.setAttribute('aria-disabled','false')}
prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
track.addEventListener('keydown',e=>{if(e.target!==track)return;const k=e.key;if(['ArrowLeft','ArrowRight','Home','End'].includes(k)){e.preventDefault();if(k==='Home'||k==='End')animate(k==='Home'?n:2*n-1);else move(k==='ArrowRight'?1:-1);}});
track.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||!e.isPrimary||e.button!==0||e.target.closest('button,a,summary,details,input'))return;endTouch();cancel();normalize();drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,t:performance.now(),v:0,moved:false};});
track.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){drag=null;return;}if(Math.abs(dx)<6)return;drag.moved=true;track.setPointerCapture(e.pointerId);track.classList.add('dragging');}const t=performance.now(),delta=e.clientX-drag.last;track.scrollLeft-=delta;normalize();drag.v=.65*drag.v+.35*(-delta/Math.max(8,t-drag.t));drag.last=e.clientX;drag.t=t;});
function release(e){if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;track.classList.remove('dragging');if(!d.moved)return;const v=e.type==='pointerup'&&performance.now()-d.t<100?d.v:0;const projected=track.scrollLeft+Math.max(-track.clientWidth*1.5,Math.min(track.clientWidth*1.5,v*230));animate(nearest(projected),reduced.matches?0:800);}
for(const e of ['pointerup','pointercancel','lostpointercapture'])track.addEventListener(e,release);
// Touch uses the browser's own horizontal scrolling and momentum. Never capture touch pointers.
function endTouch(){clearTimeout(touchTimer);touchSession=false;touchDown=false;if(resizePending){resizePending=false;fit();measure();}}
function settleTouch(){
 if(!touchSession||touchDown)return;
 const moved=Math.abs(track.scrollLeft-touchStart)>2;
 endTouch();
 if(moved)animate(nearest(track.scrollLeft),reduced.matches?0:280);
}
function queueTouchSettle(){clearTimeout(touchTimer);if(touchSession&&!touchDown)touchTimer=setTimeout(settleTouch,220);}
track.addEventListener('touchstart',()=>{cancel();clearTimeout(touchTimer);touchSession=true;touchDown=true;touchStart=track.scrollLeft;},{passive:true});
function touchEnd(e){if(e.touches.length)return;touchDown=false;queueTouchSettle();}
track.addEventListener('touchend',touchEnd,{passive:true});
track.addEventListener('touchcancel',touchEnd,{passive:true});
track.addEventListener('scroll',queueTouchSettle,{passive:true});
track.addEventListener('scrollend',settleTouch,{passive:true});
track.addEventListener('dragstart',e=>e.preventDefault());
track.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();cancel();track.scrollLeft+=e.deltaX;normalize();clearTimeout(track.filmWheel);track.filmWheel=setTimeout(()=>animate(nearest(track.scrollLeft)),140)},{passive:false});
track.addEventListener('focusin',e=>{if(touchSession)return;const i=originals.indexOf(e.target.closest('.misc-card'));if(i>=0&&i!==active-n)animate(n+i,0)});
// Match the rendered Nostra section, capped at the visible desktop viewport.
const section=track.closest('.misc'),nostra=document.querySelector('#project-7'),heading=section.querySelector('.project-heading');
const desktop=matchMedia('(min-width:1101px)');
function fit(){
 if(!desktop.matches||!nostra){section.classList.remove('film-fitted');return;}
 const target=Math.min(nostra.offsetHeight,window.innerHeight);
 if(target<=0)return;
 section.style.setProperty('--misc-height',target+'px');section.classList.add('film-fitted');
 const cs=getComputedStyle(track),available=track.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
 // Reserve the collapsed captions, including the project-description toggle.
 const font=parseFloat(getComputedStyle(originals[0].querySelector('.misc-caption')).fontSize)||16;
 const reserve=Math.max(94,Math.ceil(font*5.25+16));
 section.style.setProperty('--misc-image-height',Math.max(1,Math.floor(available-reserve))+'px');
}
function resize(){if(touchSession){resizePending=true;return;}cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>{if(touchSession){resizePending=true;return;}cancel();fit();measure();finish(active)})}
fit();measure();finish(n);
if('ResizeObserver'in window){const ro=new ResizeObserver(resize);[track,heading,nostra].filter(Boolean).forEach(el=>ro.observe(el));}
addEventListener('resize',resize,{passive:true});document.fonts?.ready.then(resize);
})();
