const colors=[['Élénk rózsaszín','Bright pink','#EF798A'],['Hazug lazac','Melon','#F7A9A8'],['Sirályszürke','Glaucous','#7D82B8'],['Álomlila','Finn','#613F75'],['Éjkék','Midnight blue','#161342'],['Fehér','White','#FFFFFF']];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function cycle(element,config,render,count,name){
 let c=config,index=0,timer,visible=false,paused=false,busy=false,generation=0,animations=[];
 const cancel=()=>{generation++;clearTimeout(timer);animations.forEach(a=>a.cancel());animations=[];busy=false};
 const active=()=>visible&&!document.hidden&&!paused&&!reduced.matches;
 const schedule=()=>{clearTimeout(timer);if(active()&&!busy&&count()>1)timer=setTimeout(()=>go((index+1)%count()),Math.max(500,c.hold))};
 const animate=(el,frames,options)=>{const a=el.animate(frames,options);animations.push(a);return a.finished.catch(()=>{})};
 async function go(n,manual=false){if(!count()||busy||(!manual&&!active()))return;cancel();busy=true;const token=generation;try{await render(n,index,c,animate,()=>token===generation);if(token===generation)index=n}finally{if(token===generation){animations.forEach(a=>a.cancel());animations=[];busy=false;schedule()}}}
 function settle(){cancel();render(index,index,c,null,()=>true);schedule()}
 const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting&&e.intersectionRatio>=.35;if(!visible)settle();else schedule()},{threshold:[0,.35]});observer.observe(element);
 document.addEventListener('visibilitychange',settle);reduced.addEventListener('change',settle);
 return {go,settle,get index(){return index},refresh:schedule,unit:{name,element,count:count(),api:{update(next){c=next;settle()},manual(){go((index+1)%count(),true)},reset(){settle()},setAuto(v){paused=!v;settle()},get state(){return busy?'INTRO':'HOLD'}}}};
}
function initZenthe(configs){
 const units={},palette=document.querySelector('.zenthe-palette');

 const portal=document.querySelector('.portal-layers');
 if(portal){let [,geometry,figure]=portal.querySelectorAll('.portal-layer');let items=[{geometry:geometry.getAttribute('src'),figure:figure.getAttribute('src'),label:'Nagybőgős'}];
 const duration=1600/1.2,hold=2000,ease='cubic-bezier(.42,0,.28,1)';
 geometry.classList.add('portal-geometry');figure.classList.add('portal-figure');
 const clean=()=>portal.querySelectorAll('.portal-transition-copy').forEach(el=>el.remove());
 const set=n=>{clean();const item=items[n];if(geometry.getAttribute('src')!==item.geometry)geometry.src=item.geometry;if(figure.getAttribute('src')!==item.figure)figure.src=item.figure;portal.setAttribute('aria-label','A színház portálja — '+item.label)};
 async function render(n,old,c,animate,valid){
  if(!animate||reduced.matches||n===old){set(n);return}
  clean();const item=items[n];
  const clone=(el,src)=>{const copy=el.cloneNode(false);copy.classList.add('portal-transition-copy');copy.removeAttribute('loading');copy.src=src;copy.style.visibility='hidden';el.before(copy);return copy};
  const g=clone(geometry,item.geometry),f=clone(figure,item.figure);
  try{await Promise.all([g.decode(),f.decode()])}catch{if(valid())clean();return}
  if(!valid())return;
  const w=portal.clientWidth;if(!w){set(n);return}
  // Identical horizontal trajectory and easing, opposite directions.
  // Scale refers to the entire supplied artboard, never its alpha bounds.
  const frame=(x,s,offset)=>({transform:`translateX(${x*w}px) scale(${s})`,offset});
  const move=(el,dir,incoming,resize)=>{
   const edge=resize?.7:1;
   const frames=incoming?[frame(-dir,edge,0),frame(-dir*.5,edge,.5),frame(0,1,1)]:[frame(0,1,0),frame(dir*.5,edge,.5),frame(dir,edge,1)];
   return animate(el,frames,{duration,easing:ease,fill:'both'});
  };
  const transitions=[move(geometry,1,false,false),move(g,1,true,false),move(figure,-1,false,true),move(f,-1,true,true)];
  g.style.visibility='';f.style.visibility='';
  await Promise.all(transitions);
  if(valid()){
   geometry.remove();figure.remove();geometry=g;figure=f;
   g.classList.remove('portal-transition-copy');f.classList.remove('portal-transition-copy');
   portal.setAttribute('aria-label','A színház portálja — '+item.label);
  }
 }
 const player=cycle(portal,{...configs.portal,hold},render,()=>items.length,'Zenthe — forgószínpad');units.portal=player.unit;

 // Only complete, successfully decoded pairs are admitted. No guessed filenames or generated art.
 const load=async path=>{const img=new Image();img.src=path;await img.decode()};
 window.portfolioWhenNear(portal,()=>{Promise.resolve(window.ZENTHE_PORTAL_MANIFEST||{variants:[]}).then(async data=>{const pairs=(data.variants||[]).slice(1,8).filter(v=>v.geometry&&v.figure);const results=await Promise.allSettled(pairs.map(async v=>{await Promise.all([load(v.geometry),load(v.figure)]);return v}));items.push(...results.filter(r=>r.status==='fulfilled').map(r=>r.value));if(items.length>1){player.unit.count=items.length;player.refresh()}}).catch(()=>{});});
 }
 return units;
}


export {initZenthe};
