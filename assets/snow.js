function makeWinter(canvas, mode, music, finishShow){
  const c=canvas.getContext('2d'), pi=Math.PI, tau=2*pi;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coords=[[[651,279],[621,357],[687,375],[609,453],[699,147],[687,237],[747,315],[711,201],[855,411],[699,309],[627,423],[669,333],[723,291],[801,423],[645,357],[639,303],[813,327],[645,495],[585,459],[723,231],[735,393],[741,483],[705,279],[753,261],[657,237],[741,165],[699,171],[663,393],[759,351],[783,231],[657,447],[663,303],[585,393],[741,369],[693,447],[561,465],[765,219],[753,183],[771,465],[825,471],[603,381],[759,519],[669,255],[621,327],[723,435],[633,459],[837,339],[831,429],[777,369],[789,483],[819,411],[783,273],[729,135],[597,423],[753,423],[597,477],[549,513],[687,471],[723,261],[711,399],[681,183],[771,303],[789,405],[723,345],[855,489],[669,363],[753,147],[675,279],[639,381],[711,123],[765,489],[747,291],[861,447],[807,279],[705,333],[891,477],[735,201],[573,435],[681,207],[561,495],[813,387],[801,459],[813,357],[741,453],[717,477],[681,423],[759,387],[843,459],[855,375],[699,357],[723,183]],[[587,409],[622,399],[557,184],[487,299],[607,329],[427,399],[432,309],[517,394],[572,399],[572,304],[512,184],[477,404],[572,269],[582,329],[597,344],[487,124],[517,329],[557,229],[417,329],[527,144],[487,359],[437,349],[507,364],[457,199],[597,299],[542,194],[412,414],[377,419],[392,389],[597,369],[462,174],[407,379],[557,294],[552,324],[517,114],[457,259],[392,364],[532,279],[577,379],[492,209],[517,224],[497,274],[517,289],[617,374],[492,189],[452,224],[542,244],[552,414],[502,159],[527,349],[497,389],[492,234],[482,324],[462,389],[477,254],[562,254],[617,419],[547,169],[467,364],[552,369],[452,334],[507,134],[482,174],[432,259],[532,179],[522,374],[462,314],[522,249],[457,419],[492,99],[547,264],[517,309],[427,369],[582,254],[472,189],[602,389],[472,209],[412,309],[587,279]]];
  const tops=[[722,67],[505,62],[697,70]];
  const opening={x:701,y:305,w:211,h:96};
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
      for(const [x,w] of [[0,16],[43,86],[148,105],[258,93]]){
        for(const [y,h] of [[82,73],[161,94],[261,80],[347,80]])c.rect(x,y,w,h);
      }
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
  function heart(t,sx,sy){
    const mobile=canvas.clientWidth>canvas.closest('.night-screen').clientWidth*1.15;
    const indoor=mode.scene===1;
    const mid=indoor?190:mobile?354:260,top=254,scale=indoor?.79:mobile?.72:1;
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
    if(u<2){
      coords[u].forEach(([x,y],i)=>{
        const sh=.5+.5*Math.sin(t*1.88+i*9.68);
        const drum=amp*(.5+.5*Math.cos(beat*pi/2+y/64));
        const op=.18+.36*sh+drum*.62+lit*.23;
        draw(i%4?amber:gold,x,y,(5+sh*8+drum*11+lit*4),op);
        if(i%6===0)glint(x,y,3+9*sh**5+drum*5,sh**2*.8);
      });
      if(u===1){
        hearth(c,t,opening,still);
        for(const [x,y] of [[677,167],[701,154],[725,170],[889,161],[913,147],[939,166]]){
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
    const width=Math.round(Math.min(1888,canvas.clientWidth*Math.min(devicePixelRatio,2)));
    if(width>0&&width!==canvas.width){
      canvas.width=width;canvas.height=Math.round(width*.625);
      c.setTransform(width*.001,0,0,canvas.height/625,0,0);
    }
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{
    active=entry.isIntersecting;cancelAnimationFrame(motion);
    if(active)motion=requestAnimationFrame(tick);
  }).observe(canvas);
  resize();
  return {
    show(){showStart=performance.now()},
    stop(){showStart=null},
    sparkle(){sparkStart=performance.now()},
    turn(x){spin+=x}
  };
}
