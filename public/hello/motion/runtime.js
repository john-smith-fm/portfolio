import {defaults,validate} from './config.js';
import {controller} from './controller.js';
await document.fonts.ready;
const lab=false;
const units={},configs=structuredClone(defaults),q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
let appliedSignature='';
async function readApplied(){
 const response=await fetch(new URL('./applied-settings.json',import.meta.url),{cache:'no-store'});
 if(!response.ok)throw Error('A helyi animációs beállítások nem tölthetők be.');
 const data=await response.json();if(data.version!==1||!data.configs||typeof data.configs!=='object')throw Error('Hibás helyi konfiguráció.');
 const next={};for(const [id,value] of Object.entries(data.configs))next[id]=validate(id,value);
 return {next,signature:JSON.stringify(next)};
}
try{const applied=await readApplied();Object.assign(configs,applied.next);appliedSignature=applied.signature}catch(error){console.warn(error.message)}
const send=data=>{if(lab&&parent!==window)parent.postMessage({channel:'portfolio-motion',...data},location.origin)};
function basic(el,c,i=0){const start={opacity:c.opacity,transform:`translate(${c.x}px,${c.y}px) scale(${c.scale}) rotate(${c.rotation}deg)`},end={opacity:1,transform:'none'};return {el,delay:i*c.stagger,intro:[start,end],outro:[end,start],final:end}}
function add(id,name,selector,tracks,hooks={}){const element=q(selector);if(!element)return;const api=controller({element,tracks,config:configs[id]||configs.koch,...hooks,onState:state=>send({type:'state',id,state})});units[id]={api,name,element,count:tracks(configs[id]||configs.koch).length};}
function textTracks(selectors,c){return selectors.map((s,i)=>{const el=q(s),e=c.elements[i],t=basic(el,c,i);t.delay=e.delay;t.intro=[{opacity:0,transform:`translateY(${c.y}px) scale(${e.scale})`,fontWeight:e.weightStart},{opacity:1,transform:'scale(1.025)',fontWeight:e.weightMid,offset:.65},{opacity:1,transform:'none',fontWeight:e.weightEnd}];t.final={opacity:1,transform:'none',fontWeight:e.weightEnd};t.outro=[t.final,{opacity:0,transform:`translateY(${-c.y}px) scale(${e.scale})`,fontWeight:e.weightStart}];return t})}
add('hello','Helló!','.intro-copy',c=>textTracks(['.intro-greeting .kinetic-word','#intro-name','.intro-description'],c));
add('ciao','Ciao!','#contact',c=>textTracks(['.contact-email','.contact-phone','.contact-ciao .kinetic-word'],c));
add('zentheLogo','Zenthe — logó','.logo-cell',c=>[basic(q('.logo-cell img'),c)]);
add('koch','Koch — palackok','.koch-bottles',c=>all('.koch-bottle').map((el,i)=>basic(el,{...c,y:q('.koch-bottles').clientHeight*c.distance/100*(i===1?1:-1),rotation:0},i)));
// Separate visibility triggers retain the original independent bottle/logo concept.
add('kochTurn','Koch — SVG 90°','.koch-turn',c=>[{el:q('.koch-turn-logo'),duration:c.logoDuration,intro:[{transform:`rotate(${c.rotation}deg)`},{transform:`rotate(${c.rotation}deg)`,offset:.18},{transform:'rotate(0deg)'}],outro:[{transform:'rotate(0deg)'},{transform:`rotate(${c.rotation}deg)`}],final:{transform:'none',opacity:1}}]);
add('kochEvolution','Koch — logóváltás','.koch-logo-change',c=>[basic(q('.koch-new-logo'),{...c,y:0,rotation:0,scale:1})]);
add('nostra','Nostra Culpa','.nostra-layout',c=>all('.nostra-layout img').map((el,i)=>basic(el,c,c.order.indexOf(i))));
add('logos','Logók','.logo-grid',c=>all('.client-logo').map((el,i)=>{const layout=c.layout[i],base=Number(el.parentElement.style.getPropertyValue('--optical-scale'))||1;const end={opacity:1,transform:`translate(${layout.x}px,${layout.y}px) scale(${base*layout.size})`};const start={opacity:1,transform:`translate(${layout.x}px,calc(${c.y}% + ${layout.y}px)) scale(${base*layout.size})`};return {el,delay:c.order.indexOf(i)*c.stagger,intro:[start,end],outro:[end,start],final:end}}));
add('score','Score — pont ugrálása','#title-6',c=>{
 const mobile=matchMedia('(max-width:700px)').matches,height=c.bounceHeight*(mobile?2:1);
 const intro=[{color:'#ffffff',transform:'translateY(0)',offset:0}];
 for(let i=0;i<c.bounceCount;i++){
  intro.push({color:'#e6d300',transform:`translateY(${-height*Math.pow(.58,i)}em)`,offset:(i+.5)/c.bounceCount});
  intro.push({color:'#e6d300',transform:'translateY(0)',offset:(i+1)/c.bounceCount});
 }
 return [{el:q('.score-dot'),duration:c.intro*(c.bounceCount/4)*(mobile?1.8:1)/c.bounceSpeed,intro,outro:[{color:'#e6d300',transform:'translateY(0)'},{color:'#ffffff',transform:'translateY(0)'}],final:{color:'#ffffff',transform:'translateY(0)'}}];
});
add('system','Zenthe — fotók és rácsok','.system-layers',c=>all('.system-layer').map((el,i)=>{const t=basic(el,c,i);t.delay=i===2?c.intro+c.stagger+c.layerDelay:i*c.stagger;t.outroDelay=i===2?0:c.outro;return t}));
add('portal','Zenthe — portál','.portal-layers',c=>all('.portal-layer').map((el,i)=>{const t=basic(el,{...c,y:i?c.y:0},i);t.delay=i?c.intro+c.layerDelay:0;t.outroDelay=i?0:c.outro;return t}));
let sloganTimer=0,sloganAnimation=null,sloganIndex=0,sloganGeneration=0;
const sloganWord=q('.slogan-word');q('.slogan-detail').textContent=configs.slogan.words.join(', ');
function stopSlogan(){sloganGeneration++;clearTimeout(sloganTimer);sloganAnimation?.cancel();sloganAnimation=null}
function startSlogan(c){stopSlogan();const generation=sloganGeneration;const tick=async()=>{if(generation!==sloganGeneration)return;sloganAnimation=sloganWord.animate([{opacity:1,transform:'none'},{opacity:0,transform:`translate(${c.x}px,${-c.y}px)`}],{duration:c.transition/2,easing:c.easing,fill:'forwards'});await sloganAnimation.finished.catch(()=>{});if(generation!==sloganGeneration)return;sloganIndex=(sloganIndex+1)%c.words.length;sloganWord.textContent=c.words[sloganIndex];sloganAnimation.cancel();sloganAnimation=sloganWord.animate([{opacity:0,transform:`translate(${c.x}px,${c.y}px)`},{opacity:1,transform:'none'}],{duration:c.transition/2,easing:c.easing,fill:'forwards'});await sloganAnimation.finished.catch(()=>{});if(generation===sloganGeneration)sloganTimer=setTimeout(tick,c.hold)};sloganTimer=setTimeout(tick,c.hold)}
add('slogan','Zenthe — szlogen','.slogan-display',c=>[basic(sloganWord,c)],{onHold:startSlogan,onStop:stopSlogan,onStart:phase=>{if(phase==='INTRO'){sloganIndex=0;sloganWord.textContent=configs.slogan.words[0]}},onReset:()=>{sloganIndex=0;sloganWord.textContent=configs.slogan.words[0]}});

let hintAnimations=[];
const stopHint=()=>{hintAnimations.forEach(a=>a.cancel());hintAnimations=[]};
add('horizontal','További munkák — nyilak','#misc',c=>all('.gallery-buttons button').map(el=>basic(el,{...c,x:0,y:0,scale:1,opacity:1})),{onStop:stopHint,onHold:c=>{if(matchMedia('(min-width:701px)').matches)hintAnimations=all('.gallery-buttons button').map((el,i)=>el.animate([{backgroundColor:i?'#000':'#fff',color:i?'#fff':'#000'},{backgroundColor:i?'#fff':'#000',color:i?'#000':'#fff',offset:.5},{backgroundColor:i?'#000':'#fff',color:i?'#fff':'#000'}],{duration:Math.max(300,c.hold),iterations:3,easing:'ease-in-out'}))}});
q('#misc-track').addEventListener('scroll',stopHint,{passive:true});
function configuration(id){return id.startsWith('koch')?'koch':id}
function update(id,config){const key=configuration(id),next=validate(key,config);configs[key]=next;if(key==='slogan')q('.slogan-detail').textContent=next.words.join(', ');for(const [unitId,unit] of Object.entries(units))if(configuration(unitId)===key)unit.api.update(next)}
function ready(){send({type:'ready',units:Object.entries(units).map(([id,u])=>({id,name:u.name,key:configuration(id),count:u.count})),configs})}
ready();document.documentElement.dataset.motionReady='true';

// Returning to the full local page loads newly applied Lab settings without a reload.
if(!lab){let refreshing=false;const refresh=async()=>{if(document.hidden||refreshing)return;refreshing=true;try{const applied=await readApplied();if(applied.signature!==appliedSignature){for(const [id,c] of Object.entries(applied.next))update(id,c);appliedSignature=applied.signature}}catch(error){console.warn(error.message)}finally{refreshing=false}};window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh)}
