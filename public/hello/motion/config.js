export const words=['neked','rólad','rólunk','a jövőről','a lelkedhez','az életről','mindenkinek','a nevetésről','a világról','az élményről','értünk','a múltról','az érzelmekről'];
const base={intro:1000,hold:1800,outro:450,delay:0,stagger:180,x:0,y:24,scale:.98,rotation:0,opacity:0,easing:'cubic-bezier(.22,1,.36,1)',threshold:.12};
export const defaults={
 hello:{...base,intro:1000,stagger:220,y:18,scale:.86,weightStart:100,weightMid:900,weightEnd:400,elements:[{delay:0,weightStart:100,weightMid:900,weightEnd:400,scale:.86},{delay:220,weightStart:700,weightMid:700,weightEnd:700,scale:1},{delay:440,weightStart:400,weightMid:400,weightEnd:400,scale:1}]},
 slogan:{...base,intro:550,y:12,scale:1,hold:2000,transition:400,words},
 zentheLogo:{...base,scale:.94,y:0},
 system:{...base,stagger:300,layerDelay:700,y:0,scale:1},
 portal:{...base,stagger:500,layerDelay:650,y:22,scale:1},
 logos:{...base,intro:800,outro:500,y:125,scale:1,stagger:100,easing:'cubic-bezier(.12,.05,.205,.995)',order:[0,1,2,3,4,5,6,7],layout:Array.from({length:8},()=>({size:1,x:0,y:0}))},
 horizontal:{...base,intro:500,y:0,x:12,scale:1,hold:1600},
 nostra:{...base,intro:1000,stagger:160,y:28,rotation:2,scale:.97,order:[0,1,2,3,4]},
 koch:{...base,intro:1200,stagger:180,distance:8,rotation:90,y:0,scale:1,logoDuration:1800},
 ciao:{...base,intro:1000,stagger:240,y:18,scale:.88,weightStart:100,weightMid:900,weightEnd:700,elements:[{delay:0,weightStart:400,weightMid:400,weightEnd:400,scale:1},{delay:240,weightStart:200,weightMid:200,weightEnd:200,scale:1},{delay:480,weightStart:100,weightMid:900,weightEnd:700,scale:.88}]},
 score:{...base,intro:1800,outro:450,bounceHeight:.22,bounceSpeed:1,bounceCount:4}
};
// Imported drafts remain local to the Lab. Reviewed values can be promoted here explicitly.
export function validate(id,input){
 if(!defaults[id]||!input||typeof input!=='object'||Array.isArray(input))throw Error('Ismeretlen animáció vagy hibás beállítás.');
 const result=structuredClone(defaults[id]);
 for(const [key,value] of Object.entries(input)){
  if(!(key in result))continue;
  if(typeof result[key]==='number'){
   if(!Number.isFinite(value))throw Error('Érvénytelen szám: '+key);
   if(key==='bounceCount'&&!Number.isInteger(value))throw Error('A visszapattanások száma egész szám legyen.');
   const time=/intro|outro|hold|delay|Delay|stagger|Duration|transition/.test(key);
   const weight=key.startsWith('weight');const bounds=key==='bounceHeight'?[0,2]:key==='bounceSpeed'?[.25,4]:key==='bounceCount'?[1,12]:weight?[100,900]:time?[0,10000]:key==='opacity'||key==='threshold'?[0,1]:key==='scale'?[.1,3]:[-360,360];
   if(value<bounds[0]||value>bounds[1])throw Error('Tartományon kívüli érték: '+key);result[key]=value;
  }else if(key==='easing'){if(typeof value!=='string'||!CSS.supports('animation-timing-function',value))throw Error('Hibás easing');result[key]=value}
  else if(key==='words'){if(!Array.isArray(value)||!value.length||value.length>50||value.some(w=>typeof w!=='string'||w.length>40))throw Error('Hibás szólista');result[key]=value}
  else if(key==='order'){if(!Array.isArray(value)||value.length!==result[key].length||new Set(value).size!==value.length||value.some(v=>!Number.isInteger(v)||v<0||v>=value.length))throw Error('Hibás sorrend');result[key]=value}
  else if(key==='layout'){if(!Array.isArray(value)||value.length!==8||value.some(v=>!v||!Number.isFinite(v.size)||v.size<.2||v.size>2||!Number.isFinite(v.x)||Math.abs(v.x)>100||!Number.isFinite(v.y)||Math.abs(v.y)>100))throw Error('Hibás logóméretek');result[key]=value.map(v=>({size:v.size,x:v.x,y:v.y}))}
  else if(key==='elements'){if(!Array.isArray(value)||value.length!==3)throw Error('Három szövegegység szükséges');result[key]=value.map(v=>{const n={};for(const k of ['delay','weightStart','weightMid','weightEnd','scale']){const z=v[k],lo=k.startsWith('weight')?100:k==='scale'?.1:0,hi=k.startsWith('weight')?900:k==='scale'?3:10000;if(!Number.isFinite(z)||z<lo||z>hi)throw Error('Hibás szövegparaméter');n[k]=z}return n})}
 }
 return result;
}
