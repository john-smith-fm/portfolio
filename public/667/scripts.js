// Initialize expensive media once, when the corresponding block approaches the viewport.
window.portfolioWhenNear=(element,start,margin='800px 0px')=>{
 if(!element)return;
 if(!('IntersectionObserver' in window)){start();return;}
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();start();}
 },{rootMargin:margin});
 observer.observe(element);
};
// Preserved navigation and video policy from public/677.html.

(()=>{
 const nav=document.querySelector('header.nav');
 if(!nav)return;
 let lastY=Math.max(0,window.scrollY),distance=0,direction=0,pending=false,keyboard=false;
 function show(visible){if(keyboard)visible=true;else if(document.querySelector('#intro').getBoundingClientRect().bottom>0)visible=false;nav.classList.toggle('nav-hidden',!visible);nav.inert=!visible;nav.setAttribute('aria-hidden',String(!visible));}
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
 // Keyboard users keep the navigation reachable: the first Tab press reveals it, a pointer press restores the scroll behaviour.
 addEventListener('keydown',e=>{if(e.key==='Tab'&&!keyboard){keyboard=true;show(true)}},true);
 addEventListener('pointerdown',()=>{if(keyboard){keyboard=false;update()}},{passive:true,capture:true});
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
  visible=entries[0].isIntersecting && entries[0].intersectionRatio>=.5;
  syncPlayback();
 },{threshold:[0,.5]});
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


