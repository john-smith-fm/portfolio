(async()=>{
const {defaults,validate}=(()=>{
const words=['neked','rólad','rólunk','a jövőről','a lelkedhez','az életről','mindenkinek','a nevetésről','a világról','az élményről','értünk','a múltról','az érzelmekről'];
// Motion tokens: three durations, two easings. Deliberate exceptions (Score physics, hard cuts) are set per unit.
const tokens={duration:{fast:400,base:800,slow:1200},easing:{out:'cubic-bezier(.22,1,.36,1)',inOut:'cubic-bezier(.65,0,.35,1)'}};
const base={intro:tokens.duration.base,hold:1800,outro:tokens.duration.fast,delay:0,stagger:180,x:0,y:24,scale:.98,rotation:0,opacity:0,easing:tokens.easing.out,threshold:.12};
const defaults={
 hello:{...base,intro:tokens.duration.slow,stagger:220,y:18,scale:.86,weightStart:100,weightMid:900,weightEnd:400,elements:[{delay:0,weightStart:100,weightMid:900,weightEnd:400,scale:.86},{delay:220,weightStart:700,weightMid:700,weightEnd:700,scale:1},{delay:440,weightStart:400,weightMid:400,weightEnd:400,scale:1}]},
 slogan:{...base,intro:tokens.duration.fast,y:12,scale:1,hold:2600,threshold:.22,transition:tokens.duration.fast,words},
 zentheLogo:{...base,scale:.94,y:0},
 system:{...base,threshold:.18,stagger:300,layerDelay:700,y:0,scale:1},
 portal:{...base,hold:3600,stagger:180,layerDelay:180,y:22,scale:1},
 palette:{...base,intro:1200,hold:2800},
 logos:{...base,intro:800,outro:500,y:125,scale:1,stagger:100,easing:'cubic-bezier(.12,.05,.205,.995)',order:[0,1,2,3,4,5,6,7],layout:Array.from({length:8},()=>({size:1,x:0,y:0}))},
 horizontal:{...base,intro:500,y:0,x:12,scale:1,hold:1600},
 // foldHinge: spine position of the newspaper spread (% of its width). scrollStart/scrollEnd: % of the spread's CSS `cover` range.
 nostra:{...base,intro:tokens.duration.base,stagger:160,y:28,rotation:2,scale:.97,order:[0,1,2,3,4],scrollStart:15,scrollEnd:55,foldHinge:50,birdDuration:1800,birdDelay:250},
 // scrollStart/scrollEnd: native scroll-driven logo turn, in % of the logo's CSS `cover` range (0% = top edge enters at the bottom of the viewport, 100% = bottom edge leaves at the top).
 koch:{...base,intro:tokens.duration.slow,stagger:180,distance:8,rotation:90,y:0,scale:1,logoDuration:1800,scrollStart:10,scrollEnd:50},
 ciao:{...base,threshold:.22,intro:tokens.duration.base,stagger:240,y:18,scale:.88,weightStart:100,weightMid:900,weightEnd:700,elements:[{delay:0,weightStart:400,weightMid:400,weightEnd:400,scale:1},{delay:240,weightStart:200,weightMid:200,weightEnd:200,scale:1},{delay:480,weightStart:100,weightMid:900,weightEnd:700,scale:.88}]},
 score:{...base,intro:1800,outro:450,bounceHeight:.22,bounceSpeed:1,bounceCount:4}
};
// Imported drafts remain local to the Lab. Reviewed values can be promoted here explicitly.
function validate(id,input){
 if(!defaults[id]||!input||typeof input!=='object'||Array.isArray(input))throw Error('Ismeretlen animáció vagy hibás beállítás.');
 const result=structuredClone(defaults[id]);
 for(const [key,value] of Object.entries(input)){
  if(!(key in result))continue;
  if(typeof result[key]==='number'){
   if(!Number.isFinite(value))throw Error('Érvénytelen szám: '+key);
   if(key==='bounceCount'&&!Number.isInteger(value))throw Error('A visszapattanások száma egész szám legyen.');
   const time=/intro|outro|hold|delay|Delay|stagger|Duration|transition/.test(key);
   const weight=key.startsWith('weight');const bounds=key==='bounceHeight'?[0,2]:key==='bounceSpeed'?[.25,4]:key==='bounceCount'?[1,12]:weight?[100,900]:key==='foldHinge'?[20,80]:key.startsWith('scroll')?[0,100]:time?[0,10000]:key==='opacity'||key==='threshold'?[0,1]:key==='scale'?[.1,3]:[-360,360];
   if(value<bounds[0]||value>bounds[1])throw Error('Tartományon kívüli érték: '+key);result[key]=value;
  }else if(key==='easing'){if(typeof value!=='string'||!CSS.supports('animation-timing-function',value))throw Error('Hibás easing');result[key]=value}
  else if(key==='words'){if(!Array.isArray(value)||!value.length||value.length>50||value.some(w=>typeof w!=='string'||w.length>40))throw Error('Hibás szólista');result[key]=value}
  else if(key==='order'){if(!Array.isArray(value)||value.length!==result[key].length||new Set(value).size!==value.length||value.some(v=>!Number.isInteger(v)||v<0||v>=value.length))throw Error('Hibás sorrend');result[key]=value}
  else if(key==='layout'){if(!Array.isArray(value)||value.length!==8||value.some(v=>!v||!Number.isFinite(v.size)||v.size<.2||v.size>2||!Number.isFinite(v.x)||Math.abs(v.x)>100||!Number.isFinite(v.y)||Math.abs(v.y)>100))throw Error('Hibás logóméretek');result[key]=value.map(v=>({size:v.size,x:v.x,y:v.y}))}
  else if(key==='elements'){if(!Array.isArray(value)||value.length!==3)throw Error('Három szövegegység szükséges');result[key]=value.map(v=>{const n={};for(const k of ['delay','weightStart','weightMid','weightEnd','scale']){const z=v[k],lo=k.startsWith('weight')?100:k==='scale'?.1:0,hi=k.startsWith('weight')?900:k==='scale'?3:10000;if(!Number.isFinite(z)||z<lo||z>hi)throw Error('Hibás szövegparaméter');n[k]=z}return n})}
 }
 if('scrollStart' in result&&result.scrollEnd<=result.scrollStart)throw Error('A görgetési tartomány vége legyen nagyobb, mint az eleje.');
 return result;
}



return {defaults,validate};})();
const {controller}=(()=>{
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
   return t.el.animate(frames,{duration:phase==='INTRO'?(t.duration??config.intro):config.outro,delay:phase==='INTRO'?(t.delay??i*config.stagger)+config.delay:(t.outroDelay??0),easing:config.easing,fill:'both'});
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



return {controller};})();
const {initZenthe}=(()=>{
const colors=[['Élénk rózsaszín','Bright pink','#EF798A'],['Hazug lazac','Melon','#F7A9A8'],['Sirályszürke','Glaucous','#7D82B8'],['Álomlila','Finn','#613F75'],['Éjkék','Midnight blue','#161342'],['Fehér','White','#FFFFFF']];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function button(parent,label,fn,text=label){const b=document.createElement('button');b.type='button';b.textContent=text;b.setAttribute('aria-label',label);b.onclick=fn;parent.append(b);return b}
function cycle(element,config,controls,render,count,name){
 let c=config,index=0,timer,visible=false,paused=false,busy=false,generation=0,animations=[];
 const cancel=()=>{generation++;clearTimeout(timer);animations.forEach(a=>a.cancel());animations=[];busy=false};
 const active=()=>visible&&!document.hidden&&!paused&&!reduced.matches;
 const schedule=()=>{clearTimeout(timer);if(active()&&!busy&&count()>1)timer=setTimeout(()=>go((index+1)%count()),Math.max(500,c.hold))};
 const animate=(el,frames,options)=>{const a=el.animate(frames,options);animations.push(a);return a.finished.catch(()=>{})};
 async function go(n,manual=false){if(!count()||busy||(!manual&&!active()))return;cancel();busy=true;const token=generation;try{await render(n,index,c,animate,()=>token===generation);if(token===generation)index=n}finally{if(token===generation){animations.forEach(a=>a.cancel());animations=[];busy=false;schedule()}}}
 function settle(){cancel();render(index,index,c,null,()=>true);schedule()}
 const pause=button(controls,'Animáció megállítása',()=>{paused=!paused;pause.textContent=paused?'Lejátszás':'Szünet';pause.setAttribute('aria-label',paused?'Animáció folytatása':'Animáció megállítása');settle()},'Szünet');
 const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting&&e.intersectionRatio>=.35;if(!visible)settle();else schedule()},{threshold:[0,.35]});observer.observe(element);
 document.addEventListener('visibilitychange',settle);reduced.addEventListener('change',()=>{pause.hidden=reduced.matches;settle()});pause.hidden=reduced.matches;
 controls.hidden=false;
 return {go,settle,get index(){return index},refresh:schedule,unit:{name,element,count:count(),api:{update(next){c=next;settle()},manual(){go((index+1)%count(),true)},reset(){settle()},setAuto(v){paused=!v;settle()},get state(){return busy?'INTRO':'HOLD'}}}};
}
function initZenthe(configs){
 const units={},palette=document.querySelector('.zenthe-palette');

 const portal=document.querySelector('.portal-layers'),controls=document.querySelector('.portal-controls');
 if(portal&&controls){const [,geometry,figure]=portal.querySelectorAll('.portal-layer');let items=[{geometry:geometry.getAttribute('src'),figure:figure.getAttribute('src'),label:'Nagybőgős'}];let number;
 const ease='cubic-bezier(.42,0,.28,1)';
 geometry.classList.add('portal-geometry');figure.classList.add('portal-figure');
 const clean=()=>portal.querySelectorAll('.portal-transition-copy').forEach(el=>el.remove());
 const set=n=>{clean();const item=items[n];if(geometry.getAttribute('src')!==item.geometry)geometry.src=item.geometry;if(figure.getAttribute('src')!==item.figure)figure.src=item.figure;portal.setAttribute('aria-label','A színház portálja — '+item.label);if(number)number.textContent=`${String(n+1).padStart(2,'0')} / ${String(items.length).padStart(2,'0')}`};
 async function render(n,old,c,animate,valid){
  if(!animate||reduced.matches){set(n);return}
  clean();const item=items[n];const duration=Math.max(1200,c.intro*1.8),lead=duration*.38;
  const enter=(el,y,delay=0)=>animate(el,[{opacity:0,transform:`translateY(${y}px) scale(.997)`},{opacity:1,transform:'none'}],{duration,delay,easing:ease,fill:'both'});
  const leave=(el,y,delay=0)=>animate(el,[{opacity:1,transform:'none'},{opacity:0,transform:`translateY(${y}px) scale(1.002)`}],{duration,delay,easing:ease,fill:'both'});
  if(n===old){portal.dataset.entered='true';await Promise.all([enter(geometry,3),enter(figure,6,lead)]);return}
  const clone=(el,src)=>{const copy=el.cloneNode(false);copy.classList.add('portal-transition-copy');copy.removeAttribute('loading');copy.src=src;copy.style.opacity='0';el.before(copy);return copy};
  const g=clone(geometry,item.geometry),f=clone(figure,item.figure);
  try{await Promise.all([g.decode(),f.decode()])}catch{if(valid())clean();return}
  if(!valid())return;
  await Promise.all([leave(geometry,-2),enter(g,3),leave(figure,-4,lead),enter(f,6,lead)]);
  if(valid())set(n);
 }
 const player=cycle(portal,configs.portal,controls,render,()=>items.length,'Zenthe — portál pop-up');units.portal=player.unit;controls.hidden=false;const entry=new IntersectionObserver(([e])=>{if(e.isIntersecting&&e.intersectionRatio>=.35){entry.disconnect();if(!reduced.matches)player.go(player.index,true)}},{threshold:.35});entry.observe(portal);button(controls,'Pop-up újrajátszása',()=>player.go(player.index,true),'↻');
 // Only complete, successfully decoded pairs are admitted. No guessed filenames or generated art.
 const load=async path=>{const img=new Image();img.src=path;await img.decode()};
 Promise.resolve(window.ZENTHE_PORTAL_MANIFEST||{variants:[]}).then(async data=>{const pairs=(data.variants||[]).slice(1,8).filter(v=>v.geometry&&v.figure);const results=await Promise.allSettled(pairs.map(async v=>{await Promise.all([load(v.geometry),load(v.figure)]);return v}));items.push(...results.filter(r=>r.status==='fulfilled').map(r=>r.value));if(items.length>1){let current=0;button(controls,'Előző portál',()=>{current=(player.index-1+items.length)%items.length;player.go(current,true)},'←');number=document.createElement('span');controls.append(number);button(controls,'Következő portál',()=>{current=(player.index+1)%items.length;player.go(current,true)},'→');if(!portal.dataset.entered)set(0);else number.textContent=`${String(player.index+1).padStart(2,'0')} / ${String(items.length).padStart(2,'0')}`;controls.hidden=false;player.unit.count=items.length;player.refresh()}}).catch(()=>{});
 }
 return units;
}



return {initZenthe};})();

await Promise.race([document.fonts.ready,new Promise(done=>setTimeout(done,1500))]);
const lab=false;
// Tuned Lab settings (applied-settings.json) load everywhere; live re-reading on focus is development-only.
const dev=['localhost','127.0.0.1','[::1]'].includes(location.hostname)||location.protocol==='file:';
const units={},configs=structuredClone(defaults),q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
let appliedSignature='';
async function readApplied(){
 const data=location.protocol==='file:'?(window.PORTFOLIO_APPLIED||{version:1,configs:{}}):await (async()=>{const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),1500);try{const response=await fetch(new URL('./applied-settings.json',new URL('/667/motion/runtime.js',document.baseURI).href),{cache:dev?'no-store':'default',signal:ctl.signal});if(!response.ok)throw Error('A helyi animációs beállítások nem tölthetők be.');return await response.json()}finally{clearTimeout(timeout)}})();if(data.version!==1||!data.configs||typeof data.configs!=='object')throw Error('Hibás helyi konfiguráció.');
 const next={};for(const [id,value] of Object.entries(data.configs))next[id]=validate(id,value);
 return {next,signature:JSON.stringify(next)};
}
try{const applied=await readApplied();Object.assign(configs,applied.next);appliedSignature=applied.signature}catch(error){console.warn(error.message)}
const send=data=>{if(lab&&parent!==window)parent.postMessage({channel:'portfolio-motion',...data},location.origin)};
function basic(el,c,i=0){const start={opacity:c.opacity,transform:`translate(${c.x}px,${c.y}px) scale(${c.scale}) rotate(${c.rotation}deg)`},end={opacity:1,transform:'none'};return {el,delay:i*c.stagger,intro:[start,end],outro:[end,start],final:end}}
function add(id,name,selector,tracks,hooks={}){const element=q(selector);if(!element)return;const api=controller({element,tracks,config:configs[id]||configs.koch,...hooks,onState:state=>send({type:'state',id,state})});units[id]={api,name,element,count:tracks(configs[id]||configs.koch).length};}
function textTracks(selectors,c){return selectors.map((s,i)=>{const el=q(s),e=c.elements[i],t=basic(el,c,i);t.delay=e.delay;t.intro=[{opacity:0,transform:`translateY(${c.y}px) scale(${e.scale})`,fontWeight:e.weightStart},{opacity:1,transform:'scale(1.025)',fontWeight:e.weightMid,offset:.65},{opacity:1,transform:'none',fontWeight:e.weightEnd}];t.final={opacity:1,transform:'none',fontWeight:e.weightEnd};t.outro=[t.final,{opacity:0,transform:`translateY(${-c.y}px) scale(${e.scale})`,fontWeight:e.weightStart}];return t})}
// DEV 05: intro-paint.js owns the opening reveal; other motion units unchanged.
add('ciao','Ciao!','#contact',c=>textTracks(['.contact-email','.contact-phone','.contact-ciao .kinetic-word'],c));
// Koch logo turn. Where the browser really applies the CSS scroll-driven rule (see motion.css) the rotation is
// driven by scrolling alone and nothing runs here but the settings bridge; otherwise the timed controller
// animation with its replay button stays in charge. The decision reads the computed style, so JS and CSS cannot disagree.
const reducedQuery=matchMedia('(prefers-reduced-motion: reduce)');
const kochReplay=q('.koch-turn-replay');
if(kochReplay)kochReplay.hidden=true;
document.documentElement.dataset.kochMotion='scroll';
add('logos','Logók','.logo-grid',c=>all('.client-logo').map((el,i)=>{const layout=c.layout[i],base=Number(el.parentElement.style.getPropertyValue('--optical-scale'))||1;const end={opacity:1,transform:`translate(${layout.x}px,${layout.y}px) scale(${base*layout.size})`};const start={opacity:1,transform:`translate(${layout.x}px,calc(${c.y}% + ${layout.y}px)) scale(${base*layout.size})`};return {el,delay:c.order.indexOf(i)*c.stagger,intro:[start,end],outro:[end,start],final:end}}));
add('system','Zenthe — fotók és rácsok','.system-layers',c=>all('.system-layer').map((el,i)=>{const t=basic(el,c,i);t.delay=i===2?c.intro+c.stagger+c.layerDelay:i*c.stagger;t.outroDelay=i===2?0:c.outro;return t}));
Object.assign(units,initZenthe(configs));
let sloganTimer=0,sloganAnimation=null,sloganIndex=0,sloganGeneration=0,sloganPaused=false;
const sloganPause=q('.slogan-pause');
if(sloganPause){sloganPause.hidden=false;sloganPause.addEventListener('click',()=>{sloganPaused=!sloganPaused;sloganPause.textContent=sloganPaused?'▶':'❚❚';sloganPause.setAttribute('aria-label',sloganPaused?'Szlogen-animáció folytatása':'Szlogen-animáció szüneteltetése')})}
const sloganWord=q('.slogan-word');
function stopSlogan(){sloganGeneration++;clearTimeout(sloganTimer);sloganAnimation?.cancel();sloganAnimation=null}
function startSlogan(c){stopSlogan();const generation=sloganGeneration;const tick=async()=>{if(generation!==sloganGeneration)return;if(sloganPaused){sloganTimer=setTimeout(tick,300);return}sloganAnimation=sloganWord.animate([{opacity:1,transform:'none'},{opacity:0,transform:`translate(${c.x}px,${-c.y}px)`}],{duration:c.transition/2,easing:c.easing,fill:'forwards'});await sloganAnimation.finished.catch(()=>{});if(generation!==sloganGeneration)return;sloganIndex=(sloganIndex+1)%c.words.length;sloganWord.textContent=c.words[sloganIndex];sloganAnimation.cancel();sloganAnimation=sloganWord.animate([{opacity:0,transform:`translate(${c.x}px,${c.y}px)`},{opacity:1,transform:'none'}],{duration:c.transition/2,easing:c.easing,fill:'forwards'});await sloganAnimation.finished.catch(()=>{});if(generation===sloganGeneration)sloganTimer=setTimeout(tick,c.hold)};sloganTimer=setTimeout(tick,c.hold)}
add('slogan','Zenthe — szlogen','.slogan-display',c=>[basic(sloganWord,c)],{onHold:startSlogan,onStop:stopSlogan,onStart:phase=>{if(phase==='INTRO'){sloganIndex=0;sloganWord.textContent=configs.slogan.words[0]}},onReset:()=>{sloganIndex=0;sloganWord.textContent=configs.slogan.words[0]}});


// Nostra Culpa: scroll-controlled paper only. Bird artwork remains static.
const nostraFold=q('.newspaper-stage');
if(nostraFold){units.nostra={name:'Nostra Culpa — újságlapozás (görgetés)',element:nostraFold,count:2,api:{manual(){},reset(){},setAuto(){},update(){},get state(){return 'HOLD'}}};}
function configuration(id){return id.startsWith('koch')?'koch':id}
function update(id,config){const key=configuration(id),next=validate(key,config);configs[key]=next;for(const [unitId,unit] of Object.entries(units))if(configuration(unitId)===key)unit.api.update(next)}
function ready(){send({type:'ready',units:Object.entries(units).map(([id,u])=>({id,name:u.name,key:configuration(id),count:u.count})),configs})}
ready();document.documentElement.dataset.motionReady='true';

// Returning to the full local page loads newly applied Lab settings without a reload.
if(dev&&!lab){let refreshing=false;const refresh=async()=>{if(document.hidden||refreshing)return;refreshing=true;try{const applied=await readApplied();if(applied.signature!==appliedSignature){for(const [id,c] of Object.entries(applied.next))update(id,c);appliedSignature=applied.signature}}catch(error){console.warn(error.message)}finally{refreshing=false}};window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh)}


})().catch(console.error);
