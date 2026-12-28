/* Accueil : mur d'avis Google — deux rangées qui défilent en sens inverse.
   Chaque rangée est un vrai conteneur qu'on peut faire glisser au doigt ; elle avance toute seule,
   se met en pause au survol ou au toucher, et repart 2,5 s après. */
(function(){
  function rang(box){
    if(box._am) return; box._am=true;
    var piste=box.firstElementChild; if(!piste) return;
    var sens=parseFloat(box.getAttribute('data-sens')||'1');
    var calme=window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var pause=false, reprise=0, last=0, vis=true;
    function moitie(){ return piste.scrollWidth/2; }
    var pos = sens<0 ? moitie() : 0; box.scrollLeft=pos;
    function vitesse(){ return innerWidth<768 ? 26 : 34; }
    function stop(){ pause=true; clearTimeout(reprise); }
    function repart(d){ clearTimeout(reprise); reprise=setTimeout(function(){ pause=false; pos=box.scrollLeft; last=0; }, d||2500); }
    box.addEventListener('touchstart',stop,{passive:true});
    box.addEventListener('touchend',function(){ repart(2500); },{passive:true});
    box.addEventListener('touchcancel',function(){ repart(2500); },{passive:true});
    box.addEventListener('mouseenter',stop); box.addEventListener('mouseleave',function(){ repart(600); });
    box.addEventListener('wheel',function(){ stop(); repart(2500); },{passive:true});
    box.addEventListener('focusin',stop); box.addEventListener('focusout',function(){ repart(1500); });
    box.addEventListener('scroll',function(){
      if(pause){ var m=moitie(); if(box.scrollLeft>=m) box.scrollLeft-=m; else if(box.scrollLeft<=0) box.scrollLeft+=m; pos=box.scrollLeft; }
    },{passive:true});
    if('IntersectionObserver' in window) new IntersectionObserver(function(es){ vis=es[0].isIntersecting; last=0; }).observe(box);
    function tic(t){
      if(!pause && vis && !calme){
        if(last){ var dt=Math.min(64,t-last)/1000, m=moitie(); pos+=sens*vitesse()*dt; if(pos>=m) pos-=m; if(pos<=0) pos+=m; box.scrollLeft=pos; }
        last=t;
      } else last=0;
      requestAnimationFrame(tic);
    }
    requestAnimationFrame(tic);
  }
  function init(){ document.querySelectorAll('[data-am-rang]').forEach(rang); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
  var n=0, t=setInterval(function(){ init(); if(++n>20) clearInterval(t); },300);
})();
