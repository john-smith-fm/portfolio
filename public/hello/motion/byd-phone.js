(()=>{'use strict';
const stage=document.querySelector('.byd-phone-stage'),video=stage?.querySelector('video');if(!stage||!video)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),clamp=(n)=>Math.min(1,Math.max(0,n)),smooth=t=>t*t*(3-2*t);let visible=false,userPaused=false,manualPlay=false;
video.muted=true;video.tabIndex=0;video.setAttribute('role','button');
function syncButton(){video.setAttribute('aria-pressed',String(!video.paused));video.setAttribute('aria-label',video.paused?'BYD videó lejátszása':'BYD videó szüneteltetése');}
function playback(){if(visible&&!document.hidden&&!userPaused&&(!reduced.matches||manualPlay)&&(!navigator.connection?.saveData||manualPlay)){const promise=video.play();promise?.catch(syncButton)}else video.pause();syncButton();}
function toggle(){if(video.paused){userPaused=false;manualPlay=true;visible=true;playback()}else{userPaused=true;manualPlay=false;video.pause();syncButton()}}
video.addEventListener('click',toggle);video.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}});
video.addEventListener('play',syncButton);video.addEventListener('pause',syncButton);video.addEventListener('error',syncButton);document.addEventListener('visibilitychange',playback);navigator.connection?.addEventListener?.('change',playback);reduced.addEventListener('change',()=>{manualPlay=false;playback();render()});
function render(){const r=stage.getBoundingClientRect(),fallback=clamp((innerHeight*.8-r.top-r.height*.5)/(innerHeight*.56));const p=window.PortfolioScroll?.progress('byd',fallback)??fallback;
// One scroll-driven cycle, fixed central axis: 0 → +30 → -30 → 0.
const phase=reduced.matches?0:p<.25?smooth(p/.25):p<.75?1-2*smooth((p-.25)/.50):-1+smooth((p-.75)/.25);
const yaw=30*phase;
for(const [k,v] of Object.entries({'--yaw':`${yaw}deg`,'--pitch':'0deg','--roll':'0deg','--lift':'0px','--drift':'0px','--shade-x':'0px','--shade-scale':String(1-.25*Math.abs(phase))}))stage.style.setProperty(k,v);
}
window.addEventListener('portfolio-scroll-frame',render);window.addEventListener('resize',render,{passive:true});if(!window.PortfolioScroll)window.addEventListener('scroll',render,{passive:true});
if('IntersectionObserver'in window){new IntersectionObserver(entries=>{visible=entries[0].isIntersecting&&entries[0].intersectionRatio>=.24;playback()},{threshold:[0,.24,.5]}).observe(stage)}else{visible=true;playback()}render();syncButton();
})();
