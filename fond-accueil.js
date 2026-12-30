/* Accueil : fondu du fond sombre <-> crème selon la section affichée */
(function(){
  var SOMBRES=['hero','preuve','diffusion','zone','avis'];
  function init(){
    if(document.getElementById('fond-accueil')) return;
    var f=document.createElement('div'); f.id='fond-accueil'; f.setAttribute('aria-hidden','true');
    f.innerHTML='<i class="c1"></i><i class="c2"></i><div class="sombre"><i class="o1"></i><i class="o2"></i><i class="o3"></i></div>';
    document.body.insertBefore(f, document.body.firstChild);
    var calque=f.querySelector('.sombre'), raf=0;
    function maj(){
      raf=0;
      var ligne=window.innerHeight*0.6, v=0, secs=document.querySelectorAll('#hero,#preuve,#diffusion,#etapes,#pourquoi,#tf1,#pourqui,#stories,#zone,#avis,#avis + section,#contact');
      for(var i=0;i<secs.length;i++){
        var r=secs[i].getBoundingClientRect();
        if(r.top<=ligne && r.bottom>ligne){ v = SOMBRES.indexOf(secs[i].id)>-1 ? 1 : 0; break; }
      }
      for(var k=0;k<secs.length;k++){ if(!secs[k].hasAttribute('data-fond')) secs[k].setAttribute('data-fond', SOMBRES.indexOf(secs[k].id)>-1?'sombre':'clair'); }
      bascule(v);
    }
    // anti-clignotement : on ne change de couleur que si le nouvel état tient un instant
    var actuel=null, tEtat=0;
    function applique(v){ actuel=v; f.style.setProperty('--sombre', v); calque.style.setProperty('--sombre', v); document.documentElement.classList.toggle('fond-sombre', v===1); }
    function bascule(v){
      if(actuel===null){ var H=document.documentElement; H.classList.add('x-sans-fondu'); applique(v); setTimeout(function(){ H.classList.remove('x-sans-fondu'); }, 60); return; }
      if(v===actuel){ clearTimeout(tEtat); tEtat=0; return; }
      if(!tEtat) tEtat=setTimeout(function(){ tEtat=0; applique(v); }, 120);
    }
    function demande(){ if(!raf) raf=requestAnimationFrame(maj); }
    window.addEventListener('scroll',demande,{passive:true});
    window.addEventListener('resize',demande);
    maj();
    window.addEventListener('load',demande);
    /* le contenu de la page est rendu après coup : on revérifie quelques secondes */
    var n=0, t=setInterval(function(){ demande(); if(++n>16) clearInterval(t); }, 250);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
