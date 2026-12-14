/* Animated heatmap-tile background, kept to the side gutters so it never sits behind text. */
(function(){
  var cv=document.createElement('canvas'); cv.id='heatmap-bg'; cv.setAttribute('aria-hidden','true');
  document.body.prepend(cv);
  var ctx=cv.getContext('2d'), dpr=Math.min(window.devicePixelRatio||1,2);
  var COLS=['240,214,204','230,191,178','217,165,150','201,139,124','214,176,122','184,149,95'];
  var S=34, tiles=[], W=0, H=0;
  var still=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rnd(i,j,k){var x=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return x-Math.floor(x);}
  function column(){ // the reading column: the main content's .wrap
    var el=document.querySelector('main .wrap')||document.querySelector('.wrap');
    var r=el?el.getBoundingClientRect():{left:W/2-540,right:W/2+540};
    return {l:r.left-6, r:r.right+6};
  }
  function build(){
    W=window.innerWidth; H=window.innerHeight;
    cv.width=W*dpr; cv.height=H*dpr; cv.style.width=W+'px'; cv.style.height=H+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    var c=column(); tiles=[];
    for(var i=0;i*S<W;i++) for(var j=0;j*S<H;j++){
      var x0=i*S+3, x1=x0+S-6;
      if(x1>c.l && x0<c.r) continue;               // keep the text column completely clear
      var gutter=x1<=c.l? c.l : W-c.r, d=x1<=c.l? c.l-x1 : x0-c.r; // distance from the column
      var edge=Math.max(0,Math.min(1,(d+S)/Math.max(gutter,S)));
      var dens=0.35+0.55*edge;
      if(rnd(i,j,0)>dens) continue;
      var x=i*S+S/2,y=j*S+S/2,v=0.5+0.5*Math.sin(x/140)*Math.cos(y/90+x/300)+(rnd(i,j,1)-.5)*.5;
      tiles.push({x:x0,y:j*S+3,c:COLS[Math.max(0,Math.min(5,Math.floor(v*6)))],
        a:0.25+0.4*edge, p:rnd(i,j,2)*6.283, s:0.25+rnd(i,j,3)*0.55});
    }
  }
  function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
  function draw(t){
    ctx.clearRect(0,0,W,H);
    for(var k=0;k<tiles.length;k++){var q=tiles[k];
      var f=still?1:Math.max(0,Math.sin(t*q.s+q.p))*0.85+0.15;
      ctx.fillStyle='rgba('+q.c+','+(q.a*f).toFixed(3)+')'; rr(q.x,q.y,S-6,S-6,6); ctx.fill();}
  }
  var last=0;
  function loop(ms){ if(!document.hidden && ms-last>50){ last=ms; draw(ms/1000);} requestAnimationFrame(loop); }
  build(); draw(0);
  if(!still) requestAnimationFrame(loop);
  var to; window.addEventListener('resize',function(){clearTimeout(to);to=setTimeout(function(){build();draw(performance.now()/1000);},150);});
})();
