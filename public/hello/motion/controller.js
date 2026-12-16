// Shared, interruptible lifecycle. Layout and scrolling are never controlled here.
// 2026-12-05 review: elements wait hidden (at their first keyframe) until they enter,
// entry and exit use separate observers, and leaving the viewport re-arms silently.
function controller({element,tracks,config,onHold,onStop,onReset,onStart,onState=()=>{}}){
 let state='RESET',animations=[],token=0,timer=0,entryTimer=0,paused=false,visible=false,auto=true,full=false,deadline=0,remaining=0,observer,exitObserver,fullIndices=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const publish=s=>{state=s;element.dataset.motionState=s;onState(s)};
 function cancel(){token++;clearTimeout(timer);timer=0;onStop?.();animations.forEach(a=>a.cancel());animations=[];paused=false}
 function final(){for(const t of tracks(config))Object.assign(t.el.style,t.final||{transform:'none',opacity:'1'})}
 // Waiting state: the first keyframe is applied as inline style, so nothing flashes before its intro.
 function arm(){for(const t of tracks(config)){const {offset,...first}=t.intro[0];Object.assign(t.el.style,first)}}
 function rest(){if(auto&&!reduced.matches&&!visible)arm();else final()}
 function reset(){cancel();full=false;rest();onReset?.();publish('RESET')}
 function schedule(ms){remaining=ms;deadline=performance.now()+ms;timer=setTimeout(()=>run('OUTRO',fullIndices),ms)}
 async function run(phase,indices=null){
  const active=tracks(config).filter((t,i)=>!indices||indices.includes(i));
  const previous=state,snapshots=active.map(t=>{const s=getComputedStyle(t.el);return {transform:s.transform,opacity:s.opacity,fontWeight:s.fontWeight,color:s.color}});
  cancel();onStart?.(phase);const current=token;
  if(reduced.matches){final();onReset?.();publish('HOLD');return}
  publish(phase);
  animations=active.map((t,i)=>{let frames=phase==='INTRO'?t.intro:t.outro;
   if(previous==='OUTRO'&&phase==='INTRO'||previous==='INTRO'&&phase==='OUTRO')frames=[snapshots[i],...frames.slice(1)];
   return t.el.animate(frames,{duration:phase==='INTRO'?(t.duration??config.intro):config.outro,delay:phase==='INTRO'?(t.delay??i*config.stagger)+config.delay:(t.outroDelay??0),easing:t.easing??config.easing,fill:'both'});
  });
  await Promise.all(animations.map(a=>a.finished.catch(()=>{})));if(current!==token)return;
  if(phase==='INTRO'){publish('HOLD');if(visible&&!document.hidden)onHold?.(config);if(full)schedule(config.hold)}else reset();
 }
 function pause(){paused=!paused;animations.forEach(a=>paused?a.pause():a.play());onStop?.();if(timer){remaining=Math.max(0,deadline-performance.now());clearTimeout(timer);timer=0}onState(paused?'PAUSE':state);if(!paused&&state==='HOLD'){onHold?.(config);if(full)schedule(remaining)}}
 function manual(command,indices){auto=false;if(command==='pause'){pause();return}full=command==='full';fullIndices=indices||null;if(['intro','replay','full'].includes(command))run('INTRO',indices);if(command==='outro')run('OUTRO',indices);if(command==='reset')reset()}
 function enter(){if(visible)return;clearTimeout(entryTimer);visible=true;if(auto)run('INTRO')}
 function observe(){
  observer?.disconnect();exitObserver?.disconnect();clearTimeout(entryTimer);
  const margin=Math.round(innerHeight*Math.min(.4,config.threshold));
  // Entry: the element reaches the inner band of the viewport.
  observer=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting)enter()},{rootMargin:`-${margin}px 0px -${margin}px 0px`,threshold:0});
  // Exit: the element is completely out of the viewport. Fallback entry: anything on screen for 0.9 s plays.
  exitObserver=new IntersectionObserver(es=>{for(const e of es){
   if(e.isIntersecting){if(!visible&&e.intersectionRect.height>=Math.min(e.boundingClientRect.height*.55,innerHeight*.55)){clearTimeout(entryTimer);entryTimer=setTimeout(enter,300)}}
   else{clearTimeout(entryTimer);if(visible){visible=false;if(auto)reset();else onStop?.()}}
  }},{threshold:[0,.25,.5,.75]});
  observer.observe(element);exitObserver.observe(element);
 }
 function update(next){config=next;reset();observe();if(auto&&visible)run('INTRO')}
 observe();
 if(auto&&!reduced.matches)arm();
 publish('RESET');
 const onReducedChange=()=>{reset();if(reduced.matches)publish('HOLD');else if(visible&&auto)run('INTRO')};
 const onVisibility=()=>{if(document.hidden)reset();else if(visible&&auto)run('INTRO')};
 reduced.addEventListener('change',onReducedChange);
 document.addEventListener('visibilitychange',onVisibility);
 // Hands the element over to something else (e.g. a CSS scroll timeline): nothing of this controller remains active or inline.
 function destroy(){observer?.disconnect();exitObserver?.disconnect();clearTimeout(entryTimer);reduced.removeEventListener('change',onReducedChange);document.removeEventListener('visibilitychange',onVisibility);cancel();visible=false;for(const t of tracks(config))for(const k of Object.keys(t.final||{transform:0,opacity:0}))t.el.style.removeProperty(k.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()));delete element.dataset.motionState}
 return {manual,update,reset,destroy,get state(){return state},setAuto(value){auto=value;full=false;if(auto&&visible)run('INTRO')}};
}


export {controller};
