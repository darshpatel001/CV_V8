(() => {
  const hero=document.querySelector('.hero');
  if(!hero) return;
  // Remove only an accidental leading text node containing escaped newline markers.
  const first= document.body.firstChild;
  if(first && first.nodeType===Node.TEXT_NODE && /^(?:\s|\\n|\\r)+$/.test(first.nodeValue||'') && /\\[nr]/.test(first.nodeValue||'')){
    first.remove();
  }
  if(!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let frame=0, lastX=0, lastY=0;
  const reset=()=>{hero.style.setProperty('--hero-shift-x','0px');hero.style.setProperty('--hero-shift-y','0px');};
  hero.addEventListener('pointermove',event=>{
    const r=hero.getBoundingClientRect();
    const x=(event.clientX-r.left)/r.width-.5;
    const y=(event.clientY-r.top)/r.height-.5;
    lastX=Math.max(-1,Math.min(1,x))*-12;
    lastY=Math.max(-1,Math.min(1,y))*-9;
    if(frame) return;
    frame=requestAnimationFrame(()=>{
      hero.style.setProperty('--hero-shift-x',lastX.toFixed(1)+'px');
      hero.style.setProperty('--hero-shift-y',lastY.toFixed(1)+'px');
      frame=0;
    });
  },{passive:true});
  hero.addEventListener('pointerleave',reset,{passive:true});
})();
