/* Accueil : bandeau d'avis Google — défilement automatique ET glissement au doigt.
   Le bandeau est un vrai conteneur qu'on peut faire glisser ; il avance tout seul,
   se met en pause pendant qu'on le touche (ou qu'on le survole à la souris) et repart 2,5 s après. */
(function(){
  function init(){
    var box=document.querySelector('[data-avis-defile]'); if(!box || box._avis) return;
    var piste=box.querySelector('[data-avis-piste]'); if(!piste) return;
    box._avis=true; box.classList.add('avis-js');
    var calme = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var pos=box.scrollLeft, pause=false, reprise=0, last=0, vis=true;
    var vitesse = function(){ return innerWidth<768 ? 32 : 42; }; // pixels par seconde
    function moitie(){ return piste.scrollWidth/2; }
    function stop(){ pause=true; clearTimeout(reprise); }
    function repart(d){ clearTimeout(reprise); reprise=setTimeout(function(){ pause=false; pos=box.scrollLeft; last=0; }, d||2500); }
    box.addEventListener('touchstart',stop,{passive:true});
    box.addEventListener('touchend',function(){ repart(2500); },{passive:true});
    box.addEventListener('touchcancel',function(){ repart(2500); },{passive:true});
    box.addEventListener('pointerdown',function(e){ if(e.pointerType!=='touch') stop(); });
    box.addEventListener('pointerup',function(e){ if(e.pointerType!=='touch') repart(2500); });
    box.addEventListener('mouseenter',stop); box.addEventListener('mouseleave',function(){ repart(600); });
    box.addEventListener('wheel',function(){ stop(); repart(2500); },{passive:true});
    box.addEventListener('focusin',stop); box.addEventListener('focusout',function(){ repart(1500); });
    box.addEventListener('scroll',function(){
      if(pause){ var m=moitie(); if(box.scrollLeft>=m) box.scrollLeft-=m; else if(box.scrollLeft<=0) box.scrollLeft+=m; pos=box.scrollLeft; }
    },{passive:true});
    if('IntersectionObserver' in window) new IntersectionObserver(function(es){ vis=es[0].isIntersecting; last=0; }).observe(box);
    function tic(t){
      if(!pause && vis && !calme){
        if(last){ var dt=Math.min(64,t-last)/1000; pos+=vitesse()*dt; var m=moitie(); if(pos>=m) pos-=m; box.scrollLeft=pos; }
        last=t;
      } else last=0;
      requestAnimationFrame(tic);
    }
    requestAnimationFrame(tic);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
  var n=0, t=setInterval(function(){ init(); if(++n>20) clearInterval(t); },300);
})();
