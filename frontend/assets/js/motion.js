// AT+ v2 — Lenis (scroll fluide) + GSAP/ScrollTrigger (parallaxe, compteurs). Dégradation propre sans JS ni animations.
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(window.gsap&&window.ScrollTrigger&&!reduce){
  gsap.registerPlugin(ScrollTrigger);
  if(window.Lenis){const lenis=new Lenis({duration:1.1,smoothWheel:true});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);}
  gsap.utils.toArray('.hero-photo img,.page-hero-visual img,.feature-image img,.gallery-tile img').forEach(img=>gsap.fromTo(img,{yPercent:-8},{yPercent:8,ease:'none',scrollTrigger:{trigger:img,scrub:true}}));
  gsap.utils.toArray('.floating-note,.round-seal,.feature-sticker').forEach((el,i)=>gsap.to(el,{y:i%2?-50:50,ease:'none',scrollTrigger:{trigger:el,scrub:.6}}));
}
// Compteurs animés (valeur finale lisible sans JS)
document.querySelectorAll('[data-count]').forEach(el=>{const end=+el.dataset.count;const io=new IntersectionObserver(([e])=>{if(!e.isIntersecting)return;io.disconnect();if(reduce||!window.gsap)return;const o={v:0};gsap.to(o,{v:end,duration:2,ease:'power2.out',onUpdate:()=>el.textContent=Math.round(o.v)});});io.observe(el);});
