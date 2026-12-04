// Shared, interruptible lifecycle. Layout and scrolling are never controlled here.
export function controller({element,tracks,config,onHold,onStop,onReset,onStart,onState=()=>{}}){
 let state='RESET',animations=[],token=0,timer=0,paused=false,visible=false,auto=true,full=false,deadline=0,remaining=0,observer,fullIndices=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const publish=s=>{state=s;element.dataset.motionState=s;onState(s)};
 function cancel(){token++;clearTimeout(timer);timer=0;onStop?.();animations.forEach(a=>a.cancel());animations=[];paused=false}
 function final(){for(const t of tracks(config))Object.assign(t.el.style,t.final||{transform:'none',opacity:'1'})}
 function reset(){cancel();full=false;final();onReset?.();publish('RESET')}
 function schedule(ms){remaining=ms;deadline=performance.now()+ms;timer=setTimeout(()=>run('OUTRO',fullIndices),ms)}
 async function run(phase,indices=null){
  const active=tracks(config).filter((t,i)=>!indices||indices.includes(i));
  const previous=state,snapshots=active.map(t=>{const s=getComputedStyle(t.el);return {transform:s.transform,opacity:s.opacity,fontWeight:s.fontWeight,color:s.color}});
  cancel();onStart?.(phase);const current=token;
  if(reduced.matches){final();onReset?.();publish('HOLD');return}
  publish(phase);
  animations=active.map((t,i)=>{let frames=phase==='INTRO'?t.intro:t.outro;
   if(previous==='OUTRO'&&phase==='INTRO'||previous==='INTRO'&&phase==='OUTRO')frames=[snapshots[i],...frames.slice(1)];
   return t.el.animate(frames,{duration:phase==='INTRO'?(t.duration??config.intro):config.outro,delay:phase==='INTRO'?(t.delay??i*config.stagger)+config.delay:(t.outroDelay??0),easing:config.easing,fill:'both'});
  });
  await Promise.all(animations.map(a=>a.finished.catch(()=>{})));if(current!==token)return;
  if(phase==='INTRO'){publish('HOLD');if(visible&&!document.hidden)onHold?.(config);if(full)schedule(config.hold)}else reset();
 }
 function pause(){paused=!paused;animations.forEach(a=>paused?a.pause():a.play());onStop?.();if(timer){remaining=Math.max(0,deadline-performance.now());clearTimeout(timer);timer=0}onState(paused?'PAUSE':state);if(!paused&&state==='HOLD'){onHold?.(config);if(full)schedule(remaining)}}
 function manual(command,indices){auto=false;if(command==='pause'){pause();return}full=command==='full';fullIndices=indices||null;if(['intro','replay','full'].includes(command))run('INTRO',indices);if(command==='outro')run('OUTRO',indices);if(command==='reset')reset()}
 function observe(){observer?.disconnect();const margin=Math.min(40,config.threshold*100);observer=new IntersectionObserver(es=>{for(const e of es){const next=e.isIntersecting;if(next===visible)continue;visible=next;if(auto)run(next?'INTRO':'OUTRO');else if(!next)onStop?.()}},{rootMargin:`-${margin}% 0px -${margin}% 0px`,threshold:0});observer.observe(element)}
 function update(next){config=next;reset();observe();if(auto&&visible)run('INTRO')}
 observe();
 reduced.addEventListener('change',()=>{reset();if(reduced.matches)publish('HOLD');else if(visible&&auto)run('INTRO')});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();else if(visible&&auto)run('INTRO')});
 return {manual,update,reset,get state(){return state},setAuto(value){auto=value;full=false;if(auto&&visible)run('INTRO')}};
}
