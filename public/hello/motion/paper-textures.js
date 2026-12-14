window.PAPER_TEXTURES=[1,2,3,4].map(n=>`/hello/media/nostra-page-${n}.webp`);
// Both paper renderers share the same four decoded images; no duplicate download or decode.
window.loadPortfolioPaperImages=(()=>{
 let pending;
 return ()=>pending||(pending=Promise.all(window.PAPER_TEXTURES.map(src=>{
  const image=new Image();image.src=src;return image.decode().then(()=>image);
 })).catch(error=>{pending=null;throw error;}));
})();
