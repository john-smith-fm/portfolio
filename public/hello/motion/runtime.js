import {defaults,validate} from './config.js';
import {controller} from './controller.js';
import {initZenthe} from './zenthe.js';

await Promise.race([document.fonts.ready,new Promise(done=>setTimeout(done,1500))]);
const lab=false;
// Tuned Lab settings (applied-settings.json) load everywhere; live re-reading on focus is development-only.
const dev=['localhost','127.0.0.1','[::1]'].includes(location.hostname)||location.protocol==='file:';
const units={},configs=structuredClone(defaults),q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
let appliedSignature='';
async function readApplied(){
 const data=location.protocol==='file:'?(window.PORTFOLIO_APPLIED||{version:1,configs:{}}):await (async()=>{const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),1500);try{const response=await fetch(new URL('./applied-settings.json',new URL('/hello/motion/runtime.js',document.baseURI).href),{cache:dev?'no-store':'default',signal:ctl.signal});if(!response.ok)throw Error('A helyi animációs beállítások nem tölthetők be.');return await response.json()}finally{clearTimeout(timeout)}})();if(data.version!==1||!data.configs||typeof data.configs!=='object')throw Error('Hibás helyi konfiguráció.');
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

