/* Toutes les pages (hors accueil) : fond sombre <-> crème en fondu selon la section affichée.
   Sections sombres : la première section (en-tête de page) et les bandeaux gris (#F5F6F7). */
(function(){
  function init(){
    if(document.getElementById('fond-site') || document.getElementById('fond-accueil')) return;
    var f=document.createElement('div'); f.id='fond-site'; f.setAttribute('aria-hidden','true');
    f.innerHTML='<i class="c1"></i><i class="c2"></i><div class="sombre"><i class="o1"></i><i class="o2"></i><i class="o3"></i></div>';
    document.body.insertBefore(f, document.body.firstChild);
    var calque=f.querySelector('.sombre'), raf=0, secs=[];
    function marque(){
      var toutes=[].slice.call(document.querySelectorAll('section')).filter(function(s){ return !s.parentElement.closest('section'); });
      if(toutes.length===secs.length && toutes.every(function(s){return s.hasAttribute('data-fond');})) return;
      secs=toutes;
      var grands=0;
      secs.forEach(function(s,i){
        if(s.hasAttribute('data-fond')) return;
        var st=(s.getAttribute('style')||'').replace(/\s/g,'');
        var sombre = i===0 || /background:#F5F6F7|background:rgb\(245,246,247\)/i.test(st);

        if(s.id==='contact' || s.querySelector('form')) sombre=false;
        s.setAttribute('data-fond', sombre?'sombre':'clair');
      });
      // moins de changements de couleur : une section courte coincée entre deux sections de l'autre couleur prend leur couleur
      for(var k=1;k<secs.length-1;k++){
        var a=secs[k-1].getAttribute('data-fond'), c=secs[k+1].getAttribute('data-fond'), m=secs[k].getAttribute('data-fond');
        if(a===c && m!==a && secs[k].offsetHeight < innerHeight*0.9 && secs[k+1].id!=='contact' && !secs[k].querySelector('form')) secs[k].setAttribute('data-fond',a);
      }
    }
    function maj(){
      raf=0; marque();
      var ligne=window.innerHeight*0.6, v=0;
      for(var i=0;i<secs.length;i++){
        var r=secs[i].getBoundingClientRect();
        if(r.top<=ligne && r.bottom>ligne){ v = secs[i].getAttribute('data-fond')==='sombre' ? 1 : 0; break; }
      }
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
    window.addEventListener('load',demande);
    var n=0, t=setInterval(function(){ demande(); if(++n>16) clearInterval(t); }, 250);
    maj();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
