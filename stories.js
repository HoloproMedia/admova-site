/* Accueil — lecteur « story » : plein écran, barres de progression, appui à gauche/droite pour naviguer,
   enchaînement automatique, son activé (lancé par le clic du visiteur). */
(function(){
  function init(){
    if(window.__stories || !document.querySelector('[data-stories] [data-story]')) return; window.__stories=true;
    function liste(){ return [].slice.call(document.querySelectorAll('[data-stories] [data-story]')); }
    var cartes=liste();
    var L=document.createElement('div'); L.id='st-lecteur'; L.setAttribute('role','dialog'); L.setAttribute('aria-modal','true'); L.setAttribute('aria-label','Vidéos Admova');
    L.innerHTML='<div class="st-cadre"><div class="st-prog">'+cartes.map(function(){return '<i><b></b></i>';}).join('')+'</div>'+
      '<div class="st-titre"><span class="st-avatar">A</span><span class="st-nom"></span></div>'+
      '<video playsinline preload="auto"></video>'+
      '<button type="button" class="st-zone st-g" aria-label="Vidéo précédente"></button><button type="button" class="st-zone st-d" aria-label="Vidéo suivante"></button>'+
      '<button type="button" class="st-son" aria-label="Couper le son">🔊</button><button type="button" class="st-fermer" aria-label="Fermer">✕</button>'+
      '<a class="st-cta" href="#contact">Recevoir mon devis</a></div>';
    document.body.appendChild(L);
    var v=L.querySelector('video'), barres=[].slice.call(L.querySelectorAll('.st-prog b')), nom=L.querySelector('.st-nom'), son=L.querySelector('.st-son'), cur=0, raf=0, retour=null;
    function maj(){ barres.forEach(function(b,i){ b.style.width = i<cur?'100%': i>cur?'0': (v.duration? (100*v.currentTime/v.duration)+'%':'0'); }); raf=requestAnimationFrame(maj); }
    function joue(i){
      cartes=liste();
      if(i<0) i=0; if(i>=cartes.length){ ferme(); return; }
      cur=i; var c=cartes[i]; v.src=c.getAttribute('data-src'); v.poster=c.querySelector('img').src; nom.textContent=c.querySelector('.st-label').textContent;
      var p=v.play(); if(p&&p.catch) p.catch(function(){ v.muted=true; son.textContent='🔇'; v.play(); });
    }
    function ouvre(i){ retour=document.activeElement; L.classList.add('ouvert'); document.documentElement.style.overflow='hidden'; v.muted=false; son.textContent='🔊'; joue(i); cancelAnimationFrame(raf); raf=requestAnimationFrame(maj); L.querySelector('.st-fermer').focus(); }
    function ferme(){ v.pause(); v.removeAttribute('src'); v.load(); L.classList.remove('ouvert'); document.documentElement.style.overflow=''; cancelAnimationFrame(raf); if(retour&&retour.focus) retour.focus(); }
    document.addEventListener('click',function(e){ var c=e.target.closest && e.target.closest('[data-stories] [data-story]'); if(!c) return; e.preventDefault(); ouvre(liste().indexOf(c)); });
    v.addEventListener('ended',function(){ joue(cur+1); });
    L.querySelector('.st-g').addEventListener('click',function(){ if(v.currentTime>2) v.currentTime=0; else joue(cur-1); });
    L.querySelector('.st-d').addEventListener('click',function(){ joue(cur+1); });
    L.querySelector('.st-fermer').addEventListener('click',ferme);
    son.addEventListener('click',function(){ v.muted=!v.muted; son.textContent=v.muted?'🔇':'🔊'; son.setAttribute('aria-label',v.muted?'Activer le son':'Couper le son'); });
    L.querySelector('.st-cta').addEventListener('click',function(){ ferme(); });
    L.addEventListener('click',function(e){ if(e.target===L) ferme(); });
    document.addEventListener('keydown',function(e){ if(!L.classList.contains('ouvert')) return; if(e.key==='Escape') ferme(); if(e.key==='ArrowRight') joue(cur+1); if(e.key==='ArrowLeft') joue(cur-1); });
    // pause en maintenant le doigt / la souris appuyé (comme sur Instagram)
    var tient=0; L.querySelector('.st-cadre').addEventListener('pointerdown',function(e){ if(e.target.closest('button,a')) return; tient=setTimeout(function(){ v.pause(); },220); });
    L.querySelector('.st-cadre').addEventListener('pointerup',function(){ clearTimeout(tient); if(v.paused && L.classList.contains('ouvert')) v.play(); });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
  var n=0, t=setInterval(function(){ init(); if(++n>20) clearInterval(t); },300);
})();
