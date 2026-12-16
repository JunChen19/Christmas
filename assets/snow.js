function makeWinter(canvas, mode, music, finishShow){
  const c=canvas.getContext('2d'), pi=Math.PI, tau=2*pi;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coords=[[[651,279],[621,357],[687,375],[609,453],[699,147],[687,237],[747,315],[711,201],[855,411],[699,309],[627,423],[669,333],[723,291],[801,423],[645,357],[639,303],[813,327],[645,495],[585,459],[723,231],[735,393],[741,483],[705,279],[753,261],[657,237],[741,165],[699,171],[663,393],[759,351],[783,231],[657,447],[663,303],[585,393],[741,369],[693,447],[561,465],[765,219],[753,183],[771,465],[825,471],[603,381],[759,519],[669,255],[621,327],[723,435],[633,459],[837,339],[831,429],[777,369],[789,483],[819,411],[783,273],[729,135],[597,423],[753,423],[597,477],[549,513],[687,471],[723,261],[711,399],[681,183],[771,303],[789,405],[723,345],[855,489],[669,363],[753,147],[675,279],[639,381],[711,123],[765,489],[747,291],[861,447],[807,279],[705,333],[891,477],[735,201],[573,435],[681,207],[561,495],[813,387],[801,459],[813,357],[741,453],[717,477],[681,423],[759,387],[843,459],[855,375],[699,357],[723,183]],[[677.9,87.1],[695.4,92.1],[661.4,93.3],[708.1,97.2],[698.1,104.8],[682.8,106.3],[651.2,112.1],[717.7,118.1],[679.2,123.2],[735.3,138.0],[667.5,143.7],[722.2,152.8],[623.6,169.9],[724.1,177.3],[711.9,178.0],[658.8,178.6],[758.7,196.3],[612.6,209.6],[696.1,216.7],[767.2,217.9],[646.2,218.4],[628.4,221.2],[663.2,226.0],[745.7,226.0],[711.9,229.4],[696.1,232.2],[658.4,241.6],[693.8,248.1],[733.3,248.2],[717.0,251.7],[762.2,258.1],[759.7,269.0],[674.3,271.4],[586.6,273.1],[597.4,280.8],[615.5,284.1],[650.7,285.6],[773.0,287.2],[659.3,290.4],[706.9,298.6],[696.7,298.9],[631.6,308.7],[646.7,311.4],[691.1,315.9],[714.8,318.5],[763.5,321.7],[620.5,327.5],[568.1,329.2],[737.7,329.8],[780.2,333.0],[814.0,338.7],[566.6,340.3],[588.5,341.3],[771.7,347.2],[803.0,352.1],[556.3,353.5],[726.5,356.8],[684.5,359.9],[636.5,361.0],[657.1,365.0],[670.7,367.7],[551.1,372.1],[766.0,373.4],[560.5,376.0],[692.6,379.0],[794.1,385.0],[824.2,385.1],[724.2,389.0],[763.1,397.6],[736.8,409.8],[649.3,415.1],[597.9,418.9],[663.3,424.3],[547.6,427.4],[678.0,428.8],[693.3,435.2],[844.9,439.1],[631.4,440.2],[535.4,440.5],[805.7,441.6],[748.2,445.9],[562.9,456.4],[826.6,461.8]]];
  // The aurora is drawn in 3D. Other lights use artwork coordinates in 1000 × 625.
  coords[3]=[[818,152],[827,241],[930,391],[880,240],[908,304],[888,424],[806,332],[857,411],[858,349],[817,371],[841,298],[824,107],[789,379],[839,216],[813,441],[845,142],[849,173],[891,281],[893,377],[757,281],[874,303],[836,467],[853,375],[776,259],[823,401],[824,275],[876,442],[876,213],[779,289],[765,387],[871,327],[768,230],[796,266],[914,281],[796,215],[749,310],[772,358],[924,365],[870,182],[802,396],[890,350],[853,280],[825,130],[900,255],[730,352],[871,386],[772,334],[859,228],[935,335],[846,260],[783,197],[953,392],[855,447],[949,367],[794,306],[835,353]];
  const tops=[[722,67],[685,56],[697,70],[829,73]];
  const opening={x:937,y:322,w:125,h:88};
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=x=>clamp(x)**2*(3-2*clamp(x));
  let seed=1273;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const items=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const surface=(width,height)=>{const a=document.createElement('canvas');a.width=width;a.height=height;return a};
  const glow=(r,g,b,soft=false)=>{
    const a=surface(96,96),p=a.getContext('2d'),k=p.createRadialGradient(48,48,0,48,48,48);
    const color='rgba('+r+','+g+','+b+',';
    k.addColorStop(0,soft?color+'.8)':'#fffdf9');k.addColorStop(soft?.44:.09,color+'.79)');
    k.addColorStop(soft?.78:.3,color+'.27)');k.addColorStop(1,color+'0)');
    p.fillStyle=k;p.fillRect(0,0,96,96);return a;
  };
  const amber=glow(255,154,47),gold=glow(255,213,122),pearl=glow(188,227,255),mint=glow(88,251,227),rose=glow(255,58,66),ice=glow(215,237,255,true);
  const draw=(sprite,x,y,r,o)=>{if(o<.008||r<.06)return;c.globalAlpha=clamp(o);c.drawImage(sprite,x-r,y-r,2*r,2*r)};
  const hearth=makeHearth(draw,amber,rose);
  function glint(x,y,r,o,sprite=gold){
    draw(sprite,x,y,r*1.6,o*.72);
    c.globalAlpha=clamp(o);c.fillStyle='#fffae5';c.beginPath();
    for(let i=0;i<16;i++){
      const d=(i%2?.085:i%4?.44:1)*r,a=tau*i/16;
      c.lineTo(x+d*Math.cos(a),y+d*Math.sin(a));
    }
    c.closePath();c.fill();
  }
  const flakes=items(360,()=>({x:random()*1080,y:random()*690,k:random()**3,v:random(),z:random()*tau}));
  const fir=items(2700,i=>{
    const ribbon=i<580,bauble=i>=580&&i<660,f=ribbon?i/580:Math.sqrt(random());
    const ring=f*9;
    const r=(f*160+6)*(ribbon?1.12:bauble?1:(.4+.6*Math.sqrt(random()))*(.78+.22*(ring%1)));
    const a=ribbon?f*5.2*tau+random()*.08:random()*tau;
    return {f,r,a,q:random()*tau,size:ribbon?2+random()*3.5:bauble?11+random()*5:.9+random()*3.8,
      color:ribbon?gold:bauble?[rose,gold,mint][i%3]:[mint,pearl,pearl,gold,pearl][i%5]};
  });
  const sky=surface(1500,938),s=sky.getContext('2d');s.scale(1.5,1.5);
  for(let i=0;i<950;i++){
    s.globalAlpha=.12+random()*.7;s.fillStyle='#caeeff';s.beginPath();
    s.arc(random()*1000,random()*500,.2+random()**5,0,tau);s.fill();
  }
  for(let i=0;i<1000;i+=2){
    let h=180+60*Math.sin(i/174)+68*Math.sin(i/142+2.7),d=110+random()*32;
    const g=s.createLinearGradient(0,h-d,0,h+40);
    g.addColorStop(0,'#52ddec00');g.addColorStop(.64,'#64f8b364');g.addColorStop(.77,'#30f2d896');g.addColorStop(1,'#13b19100');
    s.globalAlpha=(.4+.25*Math.sin(i*.039)+random()*.09)*(.2+.8*i/1000);s.fillStyle=g;s.fillRect(i,h-d,2,d+40);
  }
  s.globalAlpha=1;
  for(let k=0;k<4;k++){
    s.beginPath();s.moveTo(0,600);
    for(let i=0;i<=1000;i+=3)s.lineTo(i,402+k*27+21*Math.sin(i/94+2*k)+8*Math.sin(i/34+k)+random()*5);
    s.lineTo(1000,600);s.fillStyle=['#102844','#0a2038','#08182b','#070f20'][k];s.fill();
  }
  let spin=0,motion=0,showStart=null,sparkStart=null,previous=0,active=true;
  function tree(t,beat,amp){
    c.globalAlpha=1;c.globalCompositeOperation='source-over';c.drawImage(sky,0,0,1000,625);
    c.globalCompositeOperation='lighter';
    c.save();c.translate(697,507);c.scale(1,.17);
    draw(mint,0,0,310,.68);draw(gold,0,0,125,.55);
    c.restore();
    for(let k=0;k<420;k++){
      const r=195+25*Math.sin(k*57),a=k*.22+t*.12;
      draw(k%3?mint:gold,697+r*Math.cos(a),507+.14*r*Math.sin(a),1.2+1.1*(1+Math.sin(k*7.9)),.6);
    }
    const turn=t*.16+spin,sine=Math.sin(turn),cosine=Math.cos(turn);
    for(const p of fir){
      const x=p.r*(Math.cos(p.a)*cosine-Math.sin(p.a)*sine);
      const z=p.r*(Math.cos(p.a)*sine+Math.sin(p.a)*cosine);
      const projected=1/(1-z/1280);
      const row=.5+.5*Math.cos(p.f*14+beat*1.57);
      const size=p.size*projected*(.92+Math.sin(p.q+t*2)*.22+row*amp*.4);
      draw(p.color,697+x*projected,303+(p.f*423-226)*projected+z*.035,size,(.78+.23*Math.sin(p.q+t*2)+row*amp*.24)*(z<0?.53:1));
    }
    glint(697,70,37,.98);
  }
  function snow(t,indoor){
    if(indoor){
      c.save();c.beginPath();
      for(const [x,w] of [[85,172],[296,97],[446,62],[529,67]]){
        c.rect(x,122,w,42);c.rect(x,223,w,204);
      }
      c.rect(834,154,25,48);c.rect(786,173,27,46);c.rect(834,234,15,113);
      c.clip();
    }
    for(let i=0;i<mode.snow*3.6;i++){
      const p=flakes[i];let y=(p.y+t*(8+29*p.k+8*p.v))%690-32;
      const x=(p.x+50+18*Math.sin(t*.56+p.z+y/72)+t*(2+p.v*3))%1080-40;
      const a=(.22+p.v*.56)*(.85+.15*Math.sin(t*1.2+p.z));
      const size=(.82+p.k*3.1)*(indoor?.64:1);
      draw(p.k>.92?ice:pearl,x,y,p.k>.96?size*1.55:size*1.17,a*(indoor?.58:1));
    }
    if(indoor)c.restore();
  }
  const dust=items(900,()=>[random(),random()-.5,random()-.5,random()]);
  function surprise(t,x0,y0,opacity){
    for(let i=0;i<185;i++){
      const [k,x,y,h]=dust[i],u=t-k*.34;
      if(u<=0||u>2.5)continue;
      const d=.45+h*.8,dx=x*d*228,dy=y*d*216;
      const r=(1-Math.exp(-1.55*u));
      draw(i%3?gold:pearl,x0+dx*r,y0+dy*r+29*u*u-21*u,(.8+h*4)*(1.2-u*.3),opacity*clamp(1.8-u)*(.68+.32*Math.cos(t*9+k*7)));
    }
  }
  const screen=canvas.closest('.night-screen');
  const stage=canvas.closest('.night-stage');
  let visibleLeft=0;
  function heart(t,sx,sy){
    // Fit the surprise between the cropped left edge and the tree or mantel.
    const indoor=mode.scene===1, room=(indoor?540:565)-visibleLeft;
    const scale=Math.min(indoor?.79:1,Math.max(.5,room/340));
    const mid=visibleLeft+Math.max(room*.46,scale*148+10),top=254;
    const path=k=>{
      if(k<.31){
        const u=k/.31;
        return [sx+Math.sin(u*7*pi)*180*(1-u),sy+420*(1-u)];
      }
      if(k<.49){
        const u=(k-.31)/.18;
        return [sx+(mid-sx)*ease(u),sy+(top-43*scale-sy)*u*u-51*Math.sin(u*pi)];
      }
      const a=(k-.49)/.51*tau;
      return [mid+scale*137.6*Math.sin(a)**3,top-scale*8.6*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))];
    };
    const f=clamp(t/4.64),a=clamp((6.52-t)*1.6);
    for(let i=0;i<900;i++){
      const [k,x,y,h]=dust[i],age=f-k;
      if(age<0)continue;
      const [xx,yy]=path(k),spread=3+14*h+Math.max(0,t-5.86)*90;
      const opacity=(k<.49?clamp(1-age*4):.48+h*.51)*a;
      draw(i%5?gold:amber,xx+x*spread,yy+y*spread,1+h*3.5,opacity);
    }
    if(a>.01){
      c.lineWidth=1.65;c.strokeStyle='#ffdfa8';c.beginPath();c.globalAlpha=a*.74;
      for(let j=(f>.53?.49:Math.max(f-.13,0));j<f;j+=.001)c.lineTo(...path(j));
      c.stroke();glint(...path(f),17,a);
      if(f>=.49){for(let j=.49;j<f;j+=.0025)draw(gold,...path(j),8,.43*a)}
    }
    surprise(t-1.6,sx,sy,.9);surprise(t-5.18,mid,top,.97);surprise(t-5.65,mid+75,top-110,.74);
  }
  // Sweep along the S800 light strips, then follow the side reflections to the tree.
  let welcomeStart=-Infinity;
  function welcome(t,age,lit){
    const glow=.22+.06*Math.cos(t*1.6)+lit*.15;
    draw(pearl,388,435,10,glow);
    for(let i=0;i<3;i++)draw(pearl,492-i*.3,443+i*8.6,9,glow);
    if(still||age<0||age>3.6)return;
    const wash=ease(age*2)*ease((3.6-age)*.55);
    c.save();c.translate(473,435);c.rotate(-.05);c.scale(1,.25);
    draw(pearl,0,0,71,wash*.54);c.restore();
    draw(pearl,491,451,29,wash*.52);
    for(let i=0;i<22;i++){
      const step=age-i*.014;
      if(step<0||step>1.3)continue;
      const x=step<.65?448+46*ease(step/.65):494-3*ease((step-.65)/.65);
      const y=step<.65?437-3*ease(step/.65):434+27*ease((step-.65)/.65);
      const power=(1-i/22)*ease(step*5)*ease((1.3-step)*4);
      if(!i)glint(x,y,13,power,pearl);
      else draw(pearl,x,y,5,power*.46);
    }
    for(const [x,y,delay] of [[584,429,1.3],[663,428,1.55],[743,429,1.8],[817,371,2.1],[841,298,2.35],[827,241,2.55],[818,152,2.8],[829,73,3]]){
      const strength=clamp(1-Math.abs(age-delay)/.45);
      if(strength)glint(x,y,15*strength,strength,x<760?pearl:gold);
    }
  }
  function tick(ms){
    if(!canvas.isConnected||!active)return;
    motion=requestAnimationFrame(tick);
    if(ms-previous<(still&&showStart===null&&sparkStart===null?200:31))return;
    previous=ms;
    const t=still?0:ms*.001,u=mode.scene,[sx,sy]=tops[u],beat=mode.sync?music.getBeat():0;
    const amp=beat>0&&!still?(.48+.52*Math.exp(-(beat%1)*5)):0;
    const elapsed=showStart===null?null:(ms-showStart)*.001;
    const lit=elapsed===null?0:ease(elapsed*.6)*ease((8-elapsed)*.9);
    c.clearRect(0,0,1000,625);c.globalCompositeOperation='lighter';
    if(u===2)tree(t,beat,amp);
    if(u===3)welcome(t,elapsed??(ms-welcomeStart)*.001,lit);
    if(coords[u]){
      coords[u].forEach(([x,y],i)=>{
        const sh=.5+.5*Math.sin(t*1.88+i*9.68);
        const drum=amp*(.5+.5*Math.cos(beat*pi/2+y/64));
        const op=.18+.36*sh+drum*.62+lit*.23;
        draw(i%4?amber:gold,x,y,(5+sh*8+drum*11+lit*4),op);
        if(i%6===0)glint(x,y,3+9*sh**5+drum*5,sh**2*.8);
      });
      if(u===1){
        hearth(c,t,opening,still);
        for(const [x,y] of [[641.0,147.1],[735.2,173.3],[638.7,204.8],[725.1,213.6],[640.0,268.4],[797.6,303.0],[703.7,336.4],[578.8,361.0],[641.2,399.4],[960,177],[941,192],[887,396]]){
          draw(amber,x,y,18+3*Math.sin(t*5+x),.54+.12*Math.cos(t*7+y));
        }
      }
    }
    glint(sx,sy,19+amp*15+7*Math.cos(t*1.46)+lit*8,.48+amp*.35);
    draw(amber,sx,sy,78+amp*19,.33+.17*Math.sin(t*1.3));
    snow(t,u===1);
    if(showStart!==null){
      if(!still)heart(elapsed,sx,sy);
      if(elapsed>8){showStart=null;finishShow()}
    }
    if(sparkStart!==null){
      if(!still)surprise((ms-sparkStart)*.001,sx,sy,1);
      if(ms-sparkStart>2500)sparkStart=null;
    }
    c.globalAlpha=1;
  }
  function resize(){
    const rect=stage.getBoundingClientRect();
    if(rect.width)visibleLeft=1000*clamp((screen.getBoundingClientRect().left-rect.left)/rect.width);
    const width=Math.round(Math.min(1888,canvas.clientWidth*Math.min(devicePixelRatio,2)));
    if(width>0&&width!==canvas.width){
      canvas.width=width;canvas.height=Math.round(width*.625);
      c.setTransform(width*.001,0,0,canvas.height/625,0,0);
    }
  }
  const viewport=new ResizeObserver(resize);
  viewport.observe(canvas);
  viewport.observe(screen);
  new IntersectionObserver(([entry])=>{
    active=entry.isIntersecting;cancelAnimationFrame(motion);
    if(active)motion=requestAnimationFrame(tick);
  }).observe(canvas);
  resize();
  return {
    welcome(){welcomeStart=performance.now()},
    show(){resize();showStart=performance.now()},
    stop(){showStart=null},
    sparkle(){sparkStart=performance.now()},
    turn(x){spin+=x}
  };
}
