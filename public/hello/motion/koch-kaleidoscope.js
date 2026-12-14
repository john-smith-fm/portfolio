window.portfolioWhenNear(document.querySelector(".koch-bottles"),()=>{
(()=>{
const stage=document.querySelector('.koch-bottles');if(!stage)return;
const panel=stage.querySelector('.koch-kaleido'),c=panel.querySelector('canvas'),center=panel.querySelector('img'),g=c.getContext('2d');if(!g)return;
const settings={"axes":16,"radius":1,"tilt":-24,"scale":88,"rotation":360,"speed":0.9,"variation":100,"palette":"all"};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const src=['1','2','3'].map(n=>`/hello/media/koch-bottle-${n}.webp`),bounds=[[198,240,386,1549],[137,240,386,1549],[169,240,386,1549]];
let images=[],phase=0,last=0,raf=0,visible=false,drag=false,prev=0,ready=false;
function draw(){if(!ready)return;const W=panel.clientWidth,H=panel.clientHeight;if(!W||!H)return;const d=Math.min(devicePixelRatio||1,1.5);if(c.width!==Math.round(W*d)||c.height!==Math.round(H*d)){c.width=Math.round(W*d);c.height=Math.round(H*d)}g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);g.translate(W/2,H/2);const z=Math.min(W,H)/390;g.scale(z,z);g.rotate(settings.rotation*Math.PI/180+phase);const step=Math.PI/settings.axes,s=settings.scale/100,v=settings.variation/100,rad=settings.radius+Math.sin(phase*2)*v*35,tilt=(settings.tilt+Math.sin(phase*1.7)*v*35)*Math.PI/180;
for(let i=0;i<2*settings.axes;i++){g.save();g.rotate(i*step);g.beginPath();g.moveTo(0,0);g.lineTo(0,-2000);g.lineTo(2000*Math.sin(step),-2000*Math.cos(step));g.closePath();g.clip();if(i%2){g.rotate(step);g.scale(-1,1)}for(let k=0;k<3;k++){g.save();g.rotate(step*.48);g.translate((k-1)*26*s,-rad-43-k*36*s);g.rotate(tilt+(k-1)*.15);g.scale(s,s);const h=216.66,w=h*bounds[k][2]/bounds[k][3];g.drawImage(images[k],...bounds[k],-w/2,-h/2,w,h);g.restore()}g.restore()}}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0}
function frame(now){raf=0;if(!visible||document.hidden||reduced.matches)return;const dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(!drag)phase+=dt*settings.speed*.35;draw();raf=requestAnimationFrame(frame)}
function sync(){stop();draw();if(ready&&visible&&!document.hidden&&!reduced.matches)raf=requestAnimationFrame(frame)}
function load(url){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=url})}
Promise.all([...src.map(load),load(center.getAttribute('src'))]).then(all=>{images=all.slice(0,3);ready=true;stage.classList.add('kaleido-ready');draw();if('IntersectionObserver'in window){new IntersectionObserver(es=>{visible=es[0].isIntersecting;sync()},{threshold:0}).observe(stage)}else{visible=true;sync()}if('ResizeObserver'in window)new ResizeObserver(draw).observe(stage);else addEventListener('resize',draw);}).catch(()=>{stage.classList.remove('kaleido-ready')});
document.addEventListener('visibilitychange',sync);reduced.addEventListener?.('change',sync);
c.addEventListener('pointerdown',e=>{if(reduced.matches||e.pointerType==='touch'||e.button!==0)return;drag=true;prev=e.clientX;c.setPointerCapture(e.pointerId)});c.addEventListener('pointermove',e=>{if(drag){phase+=(e.clientX-prev)*.008;prev=e.clientX;draw()}});for(const ev of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(ev,()=>drag=false);
})();

});
