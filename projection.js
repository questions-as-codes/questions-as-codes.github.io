// An illustrative slice of the distance in Eq. (6), not a fit to evaluation data.
// The apparent height is exp(−min_c E(c; z)/2). Its peaks mark feasible codes.
(() => {
  const canvas = document.getElementById('landscape');
  const context = canvas.getContext('2d');
  if (!context) return;
  const modes = document.querySelectorAll('[data-metric]');
  const explanation = document.getElementById('metric-description');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const codes = [
    {name:'A', x:-1.35, y:-.35},
    {name:'B', x:1.04, y:-1.34},
    {name:'C', x:1.76, y:1.55}
  ];
  const sigma = .69;
  const W = 680, H = 425;
  let rho = .68;
  let frame;

  // Screen y points toward the viewer. Covariance is −rho in these coordinates.
  function energy(x,y,c) {
    const dx = x-c.x, dy = y-c.y;
    return (dx*dx + dy*dy + 2*rho*dx*dy) / ((1-rho*rho)*sigma*sigma);
  }
  function surface(x,y) {
    const e = Math.min(energy(x,y,codes[0]),energy(x,y,codes[1]),energy(x,y,codes[2]));
    return Math.exp(-.5*e);
  }
  function project(x,y,h) {
    return [313+114*x+14*y,262+54*y-147*h];
  }
  function path(dots) {
    context.beginPath();
    context.moveTo(...dots[0]);
    for (let i=1;i<dots.length;i++) context.lineTo(...dots[i]);
  }
  function point(x,y,r,color) {
    context.beginPath();
    context.arc(x,y,r,0,2*Math.PI);
    context.fillStyle = color;
    context.fill();
  }
  function draw() {
    const ctx = context;
    ctx.clearRect(0,0,W,H);
    const winner = codes.reduce((best,c) => energy(0,0,c)<energy(0,0,best)?c:best);
    const [wx,wy] = project(winner.x,winner.y,1);
    const [ox,oy] = project(0,0,surface(0,0));
    const blue = ['#26446a','#2e5e9c','#317ccb','#2198ea','#5bc2ff','#7fd6fd','#c2f3ff'];
    const ink = ['#09152b','#0a2252','#0b3979','#0b4f9e','#0d65c6','#147fdb','#4295d8'];
    const density = 130;
    const numLines=110;
    let previous;
    for (let j=0;j<=numLines;j++) {
      const y = (j-65)*.067;
      const row=[];
      for (let i=0;i<=density;i++) {
        const x = (i-65)*.055;
        const h = surface(x,y);
        row.push({xy:project(x,y,h),h});
      }
      // Back-to-front scan lines allow the near slope to hide the far slope.
      const points = row.map(v=>v.xy);
      path(points);
      ctx.lineTo(W+100,H+40);
      ctx.lineTo(-100,H+40);
      ctx.closePath();
      ctx.fillStyle='#091326';
      ctx.fill();
      if (previous) {
        const fill = ctx.createLinearGradient(-150,0,850,0);
        const edge = ctx.createLinearGradient(-150,0,850,0);
        for (let i=0;i<=density;i++) {
          const {xy,h}=row[i];
          const u=Math.min(1,Math.max(0,(xy[0]+150)/1000));
          const t = Math.min(6,Math.floor(h*6.7));
          fill.addColorStop(u,ink[t]);
          edge.addColorStop(u,blue[t]);
        }
        path(previous.map(v=>v.xy).concat(points.slice().reverse()));
        ctx.fillStyle=fill;
        ctx.fill();
        ctx.lineWidth=.72;
        ctx.strokeStyle='#4499ef7a';
        ctx.beginPath();
        for(let i=0;i<=density;i++) {
          ctx.moveTo(...row[i].xy);
          ctx.lineTo(...previous[i].xy);
        }
        ctx.stroke();
        path(points);
        ctx.strokeStyle=edge;
        ctx.lineWidth=.88;
        ctx.stroke();
        for(let i=0;i<=density;i+=2) {
          const v=row[i];
          point(v.xy[0],v.xy[1],v.h>.1 ? .98 : .64,v.h>.1 ? '#9cdffcbd' : '#669de6ad');
        }
      }
      previous=row;
    }
    // Height contours are ellipses in the measurement plane. Clip each arc
    // wherever another code has lower energy.
    for (const c of codes) {
      for (let j=1;j<25;j++) {
        const h = j/25;
        const r = sigma*Math.sqrt(-2*Math.log(h));
        const a=r*Math.sqrt(1-rho), b=r*Math.sqrt(1+rho);
        ctx.beginPath();
        let tracing=false;
        for (let k=0;k<=120;k++) {
          const angle=k*Math.PI/60;
          const p=a*Math.cos(angle)/Math.SQRT2;
          const q=b*Math.sin(angle)/Math.SQRT2;
          const x=c.x+p+q, y=c.y+p-q;
          const [sx,sy]=project(x,y,h);
          if (surface(x,y)>h+.002) { tracing=false; continue; }
          if (!tracing) ctx.moveTo(sx,sy); else ctx.lineTo(sx,sy);
          tracing=true;
        }
        ctx.strokeStyle=c===winner?'rgba(112,250,227,.78)':'rgba(116,191,255,.48)';
        ctx.lineWidth=c===winner?1.12:.85;
        ctx.stroke();
      }
    }
    // Fade the far edges into the cover, then annotate the projected points.
    ctx.save();
    ctx.globalCompositeOperation='destination-in';
    const fade=ctx.createRadialGradient(0,0,.49,0,0,1);
    fade.addColorStop(0,'#000'); fade.addColorStop(.72,'#000b');fade.addColorStop(1,'#0000');
    ctx.translate(343,214);
    ctx.scale(339,211);
    ctx.fillStyle=fade;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
    const glow=ctx.createRadialGradient(wx,wy,0,wx,wy,102);
    glow.addColorStop(0,'#69ffe5a0');glow.addColorStop(1,'#24decb00');
    ctx.fillStyle=glow;
    ctx.fillRect(wx-103,wy-103,206,206);
    const border = ctx.createLinearGradient(0,0,0,H);
    border.addColorStop(0,'#081122');
    border.addColorStop(.09,'#08112200');
    border.addColorStop(.75,'#08112200');
    border.addColorStop(.95,'#081122');
    ctx.fillStyle=border;
    ctx.fillRect(0,0,W,H);
    ctx.save();
    ctx.shadowBlur=5;
    ctx.shadowColor='#020d24';
    ctx.setLineDash([5,5]);
    ctx.strokeStyle='#ffffffef'; ctx.lineWidth=1.6;
    path([[ox,oy],[wx,wy]]); ctx.stroke();
    ctx.restore();
    const fontSize=canvas.clientWidth < 470 ? 21 : canvas.clientWidth < 595 ? 18 : 16;
    const label=(text,x,y,color,align) => {
      ctx.save();
      ctx.font='550 '+fontSize+'px Inter, sans-serif';
      ctx.textAlign=align;
      ctx.shadowBlur=6;
      ctx.shadowColor='#020b1b';
      ctx.fillStyle=color;
      ctx.fillText(text,x,y);
      ctx.restore();
    };
    for(const code of codes) {
      const [x,y]=project(code.x,code.y,1);
      const isSelected=code===winner;
      const direction=code.name==='A'?-1:1;
      const color=isSelected?'#98fbe2':'#bcd7ff';
      point(x,y,6.5,'#081128');
      point(x,y,4.5,color);
      ctx.strokeStyle=color;
      ctx.lineWidth=1;
      if (isSelected) {ctx.beginPath();ctx.arc(x,y,10.8,0,Math.PI*2);ctx.stroke();}
      path([[x+direction*9,y-7],[x+direction*23,y-21],[x+direction*39,y-21]]);
      ctx.stroke();
      label('Code '+code.name,x+direction*46,y-16,color,direction===1?'left':'right');
    }
    ctx.fillStyle='#ffbf7a';
    path([[ox,oy-9],[ox+9,oy],[ox,oy+9],[ox-9,oy]]);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth=1.7;
    ctx.strokeStyle='#061225'; ctx.stroke();
    ctx.strokeStyle='#ffd29f'; ctx.lineWidth=1;
    path([[ox-6,oy+8],[ox-30,oy+34],[ox-58,oy+34]]);ctx.stroke();
    label('Observation z',ox-65,oy+40,'#ffe0b9','right');
  }
  function resize() {
    const scale = Math.min(2.5, Math.max(1.25,window.devicePixelRatio*canvas.clientWidth/W));
    canvas.width=Math.round(W*scale);
    canvas.height=Math.round(H*scale);
    context.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    draw();
  }
  new ResizeObserver(resize).observe(canvas);
  document.fonts.ready.then(resize);
  resize();
  modes.forEach(button=>button.addEventListener('click',()=>{
    if (button.getAttribute('aria-pressed')==='true') return;
    const correlated = button.dataset.metric==='joint';
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    const target = correlated ? .68 : 0;
    const start=rho;
    cancelAnimationFrame(frame);
    const time=performance.now();
    const render=now=>{
      const u=reduced.matches?1:Math.max(0,Math.min(1,(now-time)/650));
      rho=start+(target-start)*(.5-.5*Math.cos(u*Math.PI));
      draw();
      if (u<1) frame=requestAnimationFrame(render);
    };
    frame=requestAnimationFrame(render);
    explanation.textContent=correlated
      ? 'Each peak is a valid code. Accounting for shared errors selects B.'
      : 'Treating errors as independent selects A for the same observation.';
  }));
})();
