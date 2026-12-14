/* Animated heatmap-tile background (matches the LinkedIn banner). */
(function(){
  var cv=document.createElement('canvas'); cv.id='heatmap-bg'; cv.setAttribute('aria-hidden','true');
  document.body.prepend(cv);
  var ctx=cv.getContext('2d'), dpr=Math.min(window.devicePixelRatio||1,2);
  var COLS=['240,214,204','230,191,178','217,165,150','201,139,124','214,176,122','184,149,95'];
  var S=34, tiles=[], W=0, H=0;
  var still=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rnd(i,j,k){var x=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return x-Math.floor(x);}
  function build(){
    W=window.innerWidth; H=window.innerHeight;
    cv.width=W*dpr; cv.height=H*dpr; cv.style.width=W+'px'; cv.style.height=H+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    tiles=[]; var half=Math.min(W,1160)/2, cx=W/2;
    for(var i=0;i*S<W;i++) for(var j=0;j*S<H;j++){
      var x=i*S+S/2, y=j*S+S/2;
      // fuller toward the page edges, faint behind the reading column
      var edge=Math.max(0,Math.min(1,(Math.abs(x-cx)-half*0.62)/(half*0.5)));
      var dens=0.1+0.75*edge;
      if(rnd(i,j,0)>dens) continue;
      var v=0.5+0.5*Math.sin(x/140)*Math.cos(y/90+x/300)+(rnd(i,j,1)-.5)*.5;
      tiles.push({x:i*S+3,y:j*S+3,c:COLS[Math.max(0,Math.min(5,Math.floor(v*6)))],
        a:0.14+0.42*edge, p:rnd(i,j,2)*6.283, s:0.25+rnd(i,j,3)*0.55});
    }
  }
  function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
  function draw(t){
    ctx.clearRect(0,0,W,H);
    for(var k=0;k<tiles.length;k++){var q=tiles[k];
      var f=still?1:Math.max(0,Math.sin(t*q.s+q.p))*0.85+0.15;   // fade in and out
      ctx.fillStyle='rgba('+q.c+','+(q.a*f).toFixed(3)+')'; rr(q.x,q.y,S-6,S-6,6); ctx.fill();}
  }
  var last=0;
  function loop(ms){ if(!document.hidden && ms-last>50){ last=ms; draw(ms/1000);} requestAnimationFrame(loop); }
  build(); draw(0);
  if(!still) requestAnimationFrame(loop);
  var to; window.addEventListener('resize',function(){clearTimeout(to);to=setTimeout(function(){build();draw(performance.now()/1000);},150);});
})();
