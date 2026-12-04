// Preserved navigation and video policy from public/677.html.

(()=>{
 const nav=document.querySelector('header.nav');
 if(!nav)return;
 let lastY=Math.max(0,window.scrollY),distance=0,direction=0,pending=false;
 function show(visible){if(document.querySelector('#intro').getBoundingClientRect().bottom>0)visible=false;nav.classList.toggle('nav-hidden',!visible);nav.inert=!visible;nav.setAttribute('aria-hidden',String(!visible));
if(!('inert' in HTMLElement.prototype))nav.querySelectorAll('a,button').forEach(el=>{if(!visible){if(!el.hasAttribute('data-old-tabindex'))el.dataset.oldTabindex=el.getAttribute('tabindex')??'';el.tabIndex=-1;}else if(el.hasAttribute('data-old-tabindex')){const old=el.dataset.oldTabindex;old===''?el.removeAttribute('tabindex'):el.setAttribute('tabindex',old);delete el.dataset.oldTabindex;}});}
 function update(){
  pending=false;
  const y=Math.max(0,Math.min(window.scrollY,Math.max(0,document.documentElement.scrollHeight-innerHeight)));
  const delta=y-lastY;lastY=y;
  if(document.querySelector('#intro').getBoundingClientRect().bottom>0){show(false);distance=0;direction=0;return;}
  if(document.querySelector('.work-menu-toggle').getAttribute('aria-expanded')==='true'){show(true);return;}
  if(!delta)return;
  const nextDirection=Math.sign(delta);
  if(nextDirection!==direction){distance=0;direction=nextDirection;}
  distance+=Math.abs(delta);
  if(direction<0 && distance>=40)show(true);
  if(direction>0 && distance>=10)show(false);
 }
 show(false);
 addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(update);}},{passive:true});
})();


(()=>{
 const video=document.querySelector('#project-4 video');
 if(!video)return;
 video.muted=true;video.defaultMuted=true;video.loop=true;
 let visible=false,autoStarted=false;const desktopVideo=matchMedia('(min-width:1101px)'),motionVideo=matchMedia('(prefers-reduced-motion:reduce)');
 function syncPlayback(){
  if(visible && !document.hidden && desktopVideo.matches && !navigator.connection?.saveData && !motionVideo.matches){
   video.muted=true;autoStarted=true;
   const play=video.play();if(play)play.catch(()=>{});
  }else if(document.hidden || !visible) video.pause();
 }
 const observer=new IntersectionObserver(entries=>{
  visible=entries[0].isIntersecting && entries[0].intersectionRatio>=.25;
  syncPlayback();
 },{threshold:[0,.25]});
 observer.observe(video);
 document.addEventListener('visibilitychange',syncPlayback);function policyChange(){if(autoStarted&&(!desktopVideo.matches||motionVideo.matches||navigator.connection?.saveData)){video.pause();autoStarted=false;}else syncPlayback();}desktopVideo.addEventListener('change',policyChange);motionVideo.addEventListener('change',policyChange);navigator.connection?.addEventListener?.('change',policyChange);video.addEventListener('pointerdown',()=>autoStarted=false);
})();


(()=>{const toggle=document.querySelector('.work-menu-toggle'),menu=document.querySelector('#work-menu');
function close(){toggle.setAttribute('aria-expanded','false');menu.hidden=true;}
toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));menu.hidden=!open;});
menu.addEventListener('click',e=>{const link=e.target.closest('a');if(link){close();const target=document.querySelector(link.hash);target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}});
menu.addEventListener('focusout',()=>requestAnimationFrame(()=>{if(!menu.contains(document.activeElement)&&document.activeElement!==toggle)close();}));
toggle.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();toggle.setAttribute('aria-expanded','true');menu.hidden=false;menu.querySelector('a').focus();}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){close();toggle.focus();}});
document.addEventListener('click',e=>{if(!e.target.closest('.nav-links'))close();});

})();



document.querySelector('.skip-link').addEventListener('click',()=>document.querySelector('#top').focus({preventScroll:true}));
document.querySelector('.intro-scroll').addEventListener('click',()=>{const el=document.querySelector('#project-1');el.tabIndex=-1;el.focus({preventScroll:true});});

// Native gallery scrolling replaces the former page-pinned scroll choreography.
document.documentElement.classList.add('js');
(()=>{
 const track=document.querySelector('.misc-track'),cards=[...track.querySelectorAll('.misc-card')];
 const prev=document.querySelector('.misc-prev'),next=document.querySelector('.misc-next');
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 let active=0,frame=0;
 function position(card){return card.offsetLeft-cards[0].offsetLeft;}
 function status(){frame=0;active=cards.reduce((best,c,i)=>Math.abs(position(c)-track.scrollLeft)<Math.abs(position(cards[best])-track.scrollLeft)?i:best,0);prev.disabled=track.scrollLeft<2;next.disabled=track.scrollLeft>=track.scrollWidth-track.clientWidth-2;}
 function move(delta){const target=Math.max(0,Math.min(cards.length-1,active+delta));track.scrollTo({left:position(cards[target]),behavior:reduce.matches?'instant':'smooth'});}
 prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
 track.addEventListener('keydown',e=>{if(e.target!==track)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}if(e.key==='Home'||e.key==='End'){e.preventDefault();track.scrollTo({left:e.key==='Home'?0:track.scrollWidth,behavior:'instant'});}});
 track.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(status)},{passive:true});addEventListener('resize',status);track.querySelectorAll('img').forEach(img=>img.addEventListener('load',status));status();
})();

// Move the existing explanation, without duplicating text or animated images.
(()=>{
 const explanation=document.querySelector('.nostra .rationale');
 const home=document.createComment('Nostra explanation home');
 explanation.before(home);
 const tablet=matchMedia('(min-width:701px) and (max-width:1100px)');
 function arrange(){if(tablet.matches)document.querySelector('.nostra-layout').prepend(explanation);else home.after(explanation)}
 tablet.addEventListener('change',arrange);arrange();
})();
