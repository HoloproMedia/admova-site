/* Accueil : visuel animé « votre zone » — une grille de points ; ceux dans la zone s'allument
   (personnes touchées), ceux autour restent éteints. Ne tourne que lorsqu'il est visible. */
(function(){
  function init(){
    var box=document.querySelector('[data-zone]'); if(!box || box.querySelector('canvas')) return;
    var cv=document.createElement('canvas'); cv.setAttribute('aria-hidden','true'); box.appendChild(cv);
    var ctx=cv.getContext('2d'), W=0,H=0,dpr=1, pts=[], vis=false, t0=performance.now();
    var calme = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function taille(){
      dpr=Math.min(2,window.devicePixelRatio||1); W=box.clientWidth; H=box.clientHeight;
      cv.width=W*dpr; cv.height=H*dpr; cv.style.width=W+'px'; cv.style.height=H+'px'; ctx.setTransform(dpr,0,0,dpr,0,0);
      pts=[]; var g=W<500?13:15, R=Math.min(W,H)*0.34, cx=W/2, cy=H/2;
      for(var y=g/2;y<H;y+=g) for(var x=g/2;x<W;x+=g){ var d=Math.hypot(x-cx,y-cy); pts.push({x:x,y:y,d:d,in:d<R,ph:Math.random()*6.28,sp:.6+Math.random()*1.4}); }
      box._R=R;
    }
    function dessine(now){
      var t=(now-t0)/1000, cx=W/2, cy=H/2, R=box._R;
      ctx.clearRect(0,0,W,H);
      var scan=(t*0.45)%1;                       // onde qui part du point de vente
      for(var i=0;i<pts.length;i++){ var p=pts[i];
        if(p.in){
          var tw=.35+.65*Math.max(0,Math.sin(t*p.sp+p.ph)), onde=Math.max(0,1-Math.abs(p.d/R-scan)*7);
          var a=Math.min(1,.25+tw*.6+onde*.8), r=1.3+onde*1.4+tw*.5;
          ctx.fillStyle='rgba(255,'+Math.round(150+60*tw)+','+Math.round(80+40*tw)+','+a+')';
          ctx.beginPath(); ctx.arc(p.x,p.y,r,0,6.283); ctx.fill();
        } else {
          var f=Math.max(0,1-(p.d-R)/(R*0.9));
          ctx.fillStyle='rgba(251,247,242,'+(0.06+0.1*f)+')'; ctx.beginPath(); ctx.arc(p.x,p.y,1.1,0,6.283); ctx.fill();
        }
      }
      ctx.strokeStyle='rgba(255,160,110,.55)'; ctx.setLineDash([5,7]); ctx.lineWidth=1.2;
      ctx.beginPath(); ctx.arc(cx,cy,R,0,6.283); ctx.stroke(); ctx.setLineDash([]);
      for(var k=0;k<3;k++){ var q=((t*0.6)+k/3)%1; ctx.strokeStyle='rgba(255,138,76,'+(0.5*(1-q))+')'; ctx.lineWidth=1.5;
        ctx.beginPath(); ctx.arc(cx,cy,8+q*46,0,6.283); ctx.stroke(); }
      var gr=ctx.createRadialGradient(cx,cy-4,0,cx,cy-4,12); gr.addColorStop(0,'#FFC46B'); gr.addColorStop(1,'#E8552A');
      ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(cx,cy-6,9,Math.PI*0.85,Math.PI*0.15); ctx.lineTo(cx,cy+10); ctx.closePath(); ctx.fill();
      ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(cx,cy-6,3.4,0,6.283); ctx.fill();
    }
    function boucle(now){ if(vis && !calme){ dessine(now); requestAnimationFrame(boucle); } }
    taille(); dessine(performance.now()+2000);
    addEventListener('resize',function(){ taille(); dessine(performance.now()); });
    if('IntersectionObserver' in window){ new IntersectionObserver(function(es){ var v=es[0].isIntersecting; if(v&&!vis){ vis=true; requestAnimationFrame(boucle);} else vis=v; }).observe(box); }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
  var n=0, t=setInterval(function(){ init(); if(++n>16) clearInterval(t); },300);
})();
