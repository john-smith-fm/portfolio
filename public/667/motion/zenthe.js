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


export {initZenthe};
