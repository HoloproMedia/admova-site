/* Petits éléments animés (toutes les pages) : progression de lecture, halo des cartes,
   reflet du bouton principal, chiffres qui défilent, cascade des cartes. */
(function(){
  var calme = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function init(){
    // barre de progression
    var bar=document.createElement('div'); bar.id='ad-progress'; bar.setAttribute('aria-hidden','true'); document.body.appendChild(bar);
    var raf=0;
    function prog(){ raf=0; var h=document.documentElement.scrollHeight-innerHeight; bar.style.setProperty('--p', h>0? Math.min(1,scrollY/h):0); }
    addEventListener('scroll',function(){ if(!raf) raf=requestAnimationFrame(prog); },{passive:true}); prog();

    // halo qui suit la souris sur les cartes
    document.addEventListener('pointermove',function(e){
      var c=e.target.closest && e.target.closest('[data-card]'); if(!c) return;
      var r=c.getBoundingClientRect(); c.style.setProperty('--mx',(e.clientX-r.left)+'px'); c.style.setProperty('--my',(e.clientY-r.top)+'px');
    },{passive:true});

    // compteurs
    var io=('IntersectionObserver' in window)? new IntersectionObserver(function(es){ es.forEach(function(en){
      if(!en.isIntersecting) return; io.unobserve(en.target); compte(en.target); }); },{threshold:.4}) : null;
    function compte(el){
      var fin=parseFloat(el.getAttribute('data-compte')), suf=el.getAttribute('data-suf')||'', dec=(el.getAttribute('data-compte').split('.')[1]||'').length;
      if(calme){ el.textContent=fmt(fin,dec)+suf; return; }
      var t0=null, d=1600;
      function pas(t){ if(!t0) t0=t; var k=Math.min(1,(t-t0)/d), e=1-Math.pow(1-k,4); el.textContent=fmt(fin*e,dec)+suf; if(k<1) requestAnimationFrame(pas); }
      requestAnimationFrame(pas);
    }
    function fmt(v,dec){ return dec? v.toFixed(dec).replace('.',',') : Math.round(v).toLocaleString('fr-FR').replace(/ /g,' '); }

    function scan(){
      document.querySelectorAll('[data-compte]:not([data-vu])').forEach(function(el){ el.setAttribute('data-vu',''); if(io) io.observe(el); else compte(el); });
      document.querySelectorAll('[data-btn="solid"]:not([data-shine])').forEach(function(b){ b.setAttribute('data-shine',''); var s=document.createElement('span'); s.className='ad-shine'; s.setAttribute('aria-hidden','true'); b.appendChild(s); });
      // cascade : chaque carte d'une même grille apparaît un peu après la précédente
      document.querySelectorAll('[data-reveal][data-card]:not([data-casc])').forEach(function(c){
        c.setAttribute('data-casc',''); var sib=[].slice.call(c.parentElement.children).filter(function(x){return x.hasAttribute('data-card');});
        c.style.setProperty('--cascade', (sib.indexOf(c)*90)+'ms'); });
    }
    scan(); var n=0, t=setInterval(function(){ scan(); if(++n>16) clearInterval(t); },300);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
