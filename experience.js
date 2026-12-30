/* Admova — couche « expérience » (toutes les pages). Voir experience.css pour le détail des 7 points.
   Léger : un seul IntersectionObserver, une seule boucle de parallaxe (seulement pendant le défilement),
   écouteurs passifs, rien sur mobile qui coûte cher, tout coupé en « moins de mouvement ». */
(function(){
  var D=document, H=D.documentElement;
  var calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var souris = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var large = function(){ return innerWidth > 900; };

  /* ---------- Bouton WhatsApp (bot Admova), sur toutes les pages ---------- */
  function poseWhatsapp(){
    if(D.getElementById('x-wa') || !D.body) return;
    var a=D.createElement('a'); a.id='x-wa'; a.href='https://wa.me/15559042744'; a.target='_blank'; a.rel='noopener';
    a.setAttribute('aria-label','Nous écrire sur WhatsApp (nouvel onglet)');
    a.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.2.6 4.4 1.7 6.3L3.2 28.8l7.1-1.8c1.8 1 3.8 1.5 5.8 1.5 7 0 12.7-5.7 12.7-12.7S23 3 16 3zm0 23.2c-1.9 0-3.7-.5-5.3-1.4l-.4-.2-4.2 1.1 1.1-4.1-.3-.4c-1-1.7-1.6-3.6-1.6-5.6C5.3 9.8 10.1 5.1 16 5.1s10.6 4.7 10.6 10.6S21.9 26.2 16 26.2zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.4.3-.6.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.6 5.7 5 .8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/></svg><span>Une question ? WhatsApp</span>';
    D.body.appendChild(a);
  }
  // Désactivé pour l'instant (à réactiver quand le bot WhatsApp sera prêt) :
  // if(D.body) poseWhatsapp(); else D.addEventListener('DOMContentLoaded',poseWhatsapp);
  // setTimeout(poseWhatsapp,1500);

  /* ---------- 2. Pages : préchargement des liens internes (navigation quasi instantanée) ---------- */
  try{
    if(HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules') && !D.querySelector('script[type=speculationrules]')){
      var sr=D.createElement('script'); sr.type='speculationrules';
      sr.textContent=JSON.stringify({prefetch:[{source:'document',where:{and:[{href_matches:'/*'},{not:{href_matches:'/*.(pdf|mp4|zip)'}},{not:{selector_matches:'[target=_blank]'}}]},eagerness:'moderate'}]});
      D.head.appendChild(sr);
    }
  }catch(e){}
  // voile léger au départ vers une autre page du site (pour les navigateurs sans transition native)
  if(!calme){
    var voile=D.createElement('div'); voile.id='x-voile'; voile.setAttribute('aria-hidden','true');
    D.addEventListener('click',function(e){
      var a=e.target.closest && e.target.closest('a[href]'); if(!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target==='_blank') return;
      var u; try{ u=new URL(a.href, location.href); }catch(_){ return; }
      if(u.origin!==location.origin || (u.pathname===location.pathname && u.hash)) return;
      if(!voile.isConnected) D.body.appendChild(voile);
      H.classList.add('x-part');
    });
    addEventListener('pageshow',function(){ H.classList.remove('x-part'); });
  }

  if(calme){ return; }

  /* ---------- observateur commun : sections, scroll, médias ---------- */
  // Déclenchement fiable : à chaque image du défilement, on révèle ce qui entre dans l'écran.
  // (un IntersectionObserver ne voit pas un titre masqué par clip-path : on mesure donc la boîte nous-mêmes)
  var io = { observe:function(){ attente=true; } , unobserve:function(){} }, attente=true;
  function rattrape(){
    if(!attente) return;
    var limite=innerHeight*0.9, reste=0;
    D.querySelectorAll('.x-titre:not(.x-in),.x-rev:not(.x-in),.x-media:not(.x-in)').forEach(function(el){
      var r=el.getBoundingClientRect();
      if(r.top<limite && r.bottom>-40) el.classList.add('x-in'); else if(r.bottom<=-40) el.classList.add('x-in'); else reste++;
    });
    attente = reste>0;
  }

  function dejaVu(el){ var r=el.getBoundingClientRect(); return r.bottom < 0; }

  function scan(){
    var main=D.querySelector('main')||D.body;

    // 1. grands titres de section
    main.querySelectorAll('h2:not(.x-t)').forEach(function(h){
      h.classList.add('x-t');
      if(h.closest('#hero') || h.closest('[data-formcard]') || h.closest('.am-score') || h.closest('[data-card]') || h.closest('a')) return;
      if(parseFloat(getComputedStyle(h).fontSize) < 30 || h.getBoundingClientRect().width < 160) return;
      h.classList.add('x-titre');
      var ta=getComputedStyle(h).textAlign; if(ta==='center') h.classList.add('x-centre');
      if(dejaVu(h)) h.classList.add('x-in'); else io.observe(h);
    });

    // 4. apparitions au scroll pour ce qui n'en avait pas
    var cibles=main.querySelectorAll('article > h2:not(.x-r), article > h3:not(.x-r), article > p:not(.x-r), article > ul:not(.x-r), article > div:not(.x-r), article > details:not(.x-r), article > figure:not(.x-r), details:not(.x-r), table:not(.x-r), .am-score:not(.x-r)');
    cibles.forEach(function(el,i){
      el.classList.add('x-r');
      if(el.closest('[data-reveal]') || el.closest('#hero') || el.closest('[data-formcard]')) return;
      el.classList.add('x-rev');
      if(dejaVu(el)) el.classList.add('x-in'); else io.observe(el);
    });
    // cascade dans les grilles de cartes sans apparition
    main.querySelectorAll('[data-card]:not([data-reveal]):not(.x-r)').forEach(function(c){
      c.classList.add('x-r');
      if(c.closest('#hero') || c.closest('[data-reveal]') || c.hasAttribute('data-contact')) return;
      var sib=[].filter.call(c.parentElement.children,function(x){return x.hasAttribute('data-card');});
      c.style.setProperty('--xd', Math.min(sib.indexOf(c),6)*80+'ms');
      c.classList.add('x-rev'); if(dejaVu(c)) c.classList.add('x-in'); else io.observe(c);
    });

    // 6. médias : grandes images qui se dévoilent
    main.querySelectorAll('img:not(.x-m)').forEach(function(img){
      img.classList.add('x-m');
      if(img.closest('#hero') || img.closest('[data-story]') || img.closest('[data-navwrap]') || img.closest('footer') || img.closest('.am-carte') || img.closest('.x-diapo')) return;
      var w=img.getAttribute('width')|0; if(w && w<360) return;
      if(/logo|icon|favicon|\.svg/i.test(img.src)) return;
      img.classList.add('x-media');
      if(dejaVu(img)) img.classList.add('x-in'); else io.observe(img);
      // 3. parallaxe interne si l'image est dans un cadre qui coupe ce qui dépasse
      var p=img.parentElement; if(p && p.children.length===1 && /hidden|clip/.test(getComputedStyle(p).overflow) && (img.getBoundingClientRect().width>420 || w>=420)){
        img.classList.add('x-px-img'); pxEls.push({el:img, f:-0.06, interne:true});
      }
    });
    // vidéo de présentation : cadre lumineux + légère parallaxe
    var fig=D.querySelector('#hero figure');
    if(fig && !fig.classList.contains('x-cadre')){ fig.classList.add('x-cadre'); var col=fig.parentElement; /* la vidéo et « Nos principaux partenaires » bougent ensemble */ if(col && col.id!=='hero'){ col.classList.add('x-px'); pxEls.push({el:col,f:-0.05}); } var r=getComputedStyle(fig).borderRadius; if(r==='0px') fig.style.borderRadius='16px'; }

    // stories : aperçu vidéo muet au survol (ordinateur seulement)
    if(souris) D.querySelectorAll('[data-story]:not(.x-s)').forEach(function(c){
      c.classList.add('x-s'); var v=null, t=0;
      c.addEventListener('mouseenter',function(){ t=setTimeout(function(){
        if(!v){ v=D.createElement('video'); v.className='x-apercu'; v.muted=true; v.loop=true; v.playsInline=true; v.preload='auto'; v.setAttribute('aria-hidden','true'); v.src=c.getAttribute('data-src'); c.insertBefore(v,c.firstChild.nextSibling); }
        var p=v.play(); if(p&&p.catch) p.catch(function(){}); c.classList.add('x-joue'); },180); });
      c.addEventListener('mouseleave',function(){ clearTimeout(t); c.classList.remove('x-joue'); if(v) v.pause(); });
    });

    // 5. curseur : boutons aimantés, cartes qui s'inclinent
    if(souris){
      D.querySelectorAll('[data-btn="solid"]:not(.x-a), .am-btns a:not(.x-a), #x-haut:not(.x-a)').forEach(function(b){ b.classList.add('x-a','x-aimant'); });
      D.querySelectorAll('.am-carte:not(.x-k), [data-story]:not(.x-k), [data-card]:not(.x-k)').forEach(function(c){
        c.classList.add('x-k');
        if(c.hasAttribute('data-contact') || c.closest('[data-formcard]') || c.querySelector('iframe,form')) return;
        if(c.getBoundingClientRect().width > 640) return;
        c.classList.add('x-tiltable');
      });
    }

    // parallaxe des éléments décoratifs
    D.querySelectorAll('[data-aura]:not(.x-p), .ad-aura:not(.x-p)').forEach(function(a){ a.classList.add('x-p','x-px'); pxEls.push({el:a,f:0.12}); });
  }

  /* ---------- 3. parallaxe : une seule boucle, seulement pendant le défilement ---------- */
  var pxEls=[], tic=0;
  function parallaxe(){
    tic=0; if(!large()) return;
    var vh=innerHeight;
    for(var i=0;i<pxEls.length;i++){
      var o=pxEls[i], r=o.el.getBoundingClientRect(); if(r.bottom<-200 || r.top>vh+200) continue;
      var centre=(r.top+r.height/2)-vh/2;
      var v=Math.max(-60,Math.min(60,centre*o.f));
      o.el.style.setProperty('--xp', v.toFixed(1)+'px');
      if(o.interne && !o.el.style.scale) o.el.style.scale='1.12';
    }
  }
  addEventListener('scroll',function(){ if(!tic) tic=requestAnimationFrame(function(){ parallaxe(); rattrape(); }); },{passive:true});
  addEventListener('resize',function(){ if(!tic) tic=requestAnimationFrame(parallaxe); },{passive:true});

  /* ---------- 5. curseur ---------- */
  if(souris){
    var cible=null;
    D.addEventListener('pointermove',function(e){
      var b=e.target.closest && e.target.closest('.x-aimant');
      if(b){ var r=b.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top;
        b.classList.add('x-colle'); b.style.setProperty('--ax',((x-r.width/2)*0.18).toFixed(1)+'px'); b.style.setProperty('--ay',((y-r.height/2)*0.28).toFixed(1)+'px');
        b.style.setProperty('--bx',x+'px'); b.style.setProperty('--by',y+'px'); }
      var c=e.target.closest && e.target.closest('.x-tiltable');
      if(cible && cible!==c){ lacher(cible); }
      if(c && large()){ cible=c; var q=c.getBoundingClientRect(), px=(e.clientX-q.left)/q.width-.5, py=(e.clientY-q.top)/q.height-.5;
        c.classList.add('x-tilt','x-suit'); c.style.setProperty('--ry',(px*7).toFixed(2)+'deg'); c.style.setProperty('--rx',(-py*6).toFixed(2)+'deg'); c.style.setProperty('--ty','-4px'); }
    },{passive:true});
    D.addEventListener('pointerout',function(e){
      var b=e.target.closest && e.target.closest('.x-aimant'); if(b && !b.contains(e.relatedTarget)){ b.classList.remove('x-colle'); b.style.setProperty('--ax','0px'); b.style.setProperty('--ay','0px'); }
      if(cible && !cible.contains(e.relatedTarget)) lacher(cible);
    },{passive:true});
    function lacher(c){ c.classList.remove('x-suit'); c.style.setProperty('--rx','0deg'); c.style.setProperty('--ry','0deg'); c.style.setProperty('--ty','0px');
      setTimeout(function(){ if(c!==cible || !c.matches(':hover')) c.classList.remove('x-tilt'); },520); if(c===cible) cible=null; }
  }

  /* ---------- 7. micro-interactions : en-tête, haut de page ---------- */
  var dernier=scrollY, haut=null;
  function surDefilement(){
    var y=scrollY, nav=D.querySelector('[data-navwrap]');
    H.classList.toggle('x-nav-compact', y>40);
    var menuOuvert = nav && (nav.querySelector('[aria-expanded="true"]') || nav.contains(D.activeElement));
    if(y>380 && y>dernier+8 && !menuOuvert) H.classList.add('x-nav-cache');
    else if(y<dernier-6 || y<380) H.classList.remove('x-nav-cache');
    dernier=y;
    if(!haut){ haut=D.createElement('button'); haut.id='x-haut'; haut.type='button'; haut.setAttribute('aria-label','Revenir en haut de la page');
      haut.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
      haut.addEventListener('click',function(){ scrollTo({top:0,behavior:'smooth'}); }); D.body.appendChild(haut); if(souris) haut.classList.add('x-a','x-aimant'); }
    haut.classList.toggle('x-vu', y > innerHeight*1.4);
  }
  var t2=0; addEventListener('scroll',function(){ if(!t2) t2=requestAnimationFrame(function(){ t2=0; surDefilement(); }); },{passive:true});

  /* ---------- lancement + reprise si le moteur de la page redessine le contenu ---------- */
  function go(){ scan(); parallaxe(); rattrape(); surDefilement(); }
  if(D.readyState==='loading') D.addEventListener('DOMContentLoaded',go); else go();
  var n=0, iv=setInterval(function(){ scan(); parallaxe(); rattrape(); if(++n>12) clearInterval(iv); },400);
  var mo=new MutationObserver(function(){ clearTimeout(mo.t); mo.t=setTimeout(function(){ scan(); parallaxe(); rattrape(); },250); });
  addEventListener('load',function(){ mo.observe(D.body,{childList:true,subtree:true}); setTimeout(function(){ mo.disconnect(); },8000); });
})();
