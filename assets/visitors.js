// Immersive mode uses the same 1000 × 625 stage as the trees, including zoom.
// The routes are relative to the visible crop, not to the physical monitor.
function makeVisitors(c){
  const tau=Math.PI*2, clamp=u=>Math.min(1,Math.max(0,u));
  const ease=x=>{const u=clamp(x);return u*u*(3-2*u)};
  const mix=(a,b,u)=>a+(b-a)*u;
  const pulse=(x,a,b,d)=>ease((x-a)/d)*ease((b-x)/d);
  let scene=-1, seconds=0,last, left=0, bottom=625;
  let doe, cats, sprite, reflection;
  const tracks=[], dust=[];
  const walkers=[{},{},{}];

  function resize(start,end){
    left=start;bottom=end;
    for(const w of walkers)w.x=null;
    tracks.length=dust.length=0;
  }
  function start(index){
    scene=index;seconds=0;last=undefined;
    for(const w of walkers){w.phase=.18;w.x=null}
    tracks.length=dust.length=0;
    if(index===0&&!doe){
      doe=makeMoonDoe();
      // Rasterize the current pose once. Reuse its lower-resolution reflection.
      sprite=document.createElement('canvas');
      sprite.width=660;sprite.height=516;
      reflection=sprite.getContext('2d');
    }
    if(index===1&&!cats)cats=['Bigga','Yummi'].map(makeMaineCoon);
  }
  function stop(){
    scene=-1;tracks.length=dust.length=0;
  }
  function stride(w,x,y,length){
    const was=w.phase;
    if(w.x!==null)w.phase+=Math.hypot(x-w.x,y-w.y)/length;
    w.x=x;w.y=y;
    return was;
  }
  function bloom(x,y,rx,ry,rgb,opacity){
    c.save();c.translate(x,y);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba('+rgb+','+opacity+')');
    g.addColorStop(.4,'rgba('+rgb+','+opacity*.55+')');
    g.addColorStop(1,'rgba('+rgb+',0)');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function twinkle(x,y,r,alpha){
    c.globalAlpha=clamp(alpha);c.fillStyle='#ccfaff';c.beginPath();
    for(let i=0;i<8;i++){
      const radius=i%2?r*.24:r;
      c.lineTo(x+.72*radius*Math.cos(i*tau/8),y+radius*Math.sin(i*tau/8));
    }
    c.fill();
  }
  function stamp(t,x,y,size,dir){
    tracks.push({time:t,x,y,size,dir});
  }
  function starlight(t){
    c.save();c.globalCompositeOperation='lighter';
    const lifetime=3.35;
    while(tracks.length&&t-tracks[0].time>lifetime)tracks.shift();
    for(const p of tracks){
      const age=t-p.time,fade=(1-age/lifetime)**1.18;
      c.save();c.translate(p.x,p.y);c.scale(p.size*p.dir,p.size);
      c.globalAlpha=fade;
      bloom(0,0,39,12,'60,174,255',.85);
      c.lineWidth=1.1;c.strokeStyle='#98edff';
      c.globalAlpha=.76*fade*(1-clamp(age));
      c.beginPath();c.ellipse(0,0,7+age*34,1.3+age*6,0,0,tau);c.stroke();
      // The two halves of the hoof remain on the water as the glints lift.
      c.globalAlpha=fade;c.fillStyle='#baf7ff';
      for(const side of [-1,1]){
        c.beginPath();c.ellipse(0,side*1.65,5,1.35,-.18*side,0,tau);c.fill();
      }
      twinkle(0,-2,fade*(7+3*Math.sin(p.x+age*7)),fade);
      for(let j=0;j<7;j++){
        const a=p.x*3.1+j*9.83,s=age*(11+j*1.9);
        twinkle(Math.cos(a)*(5+s),-.55*s*(1.55+Math.sin(a)),(2+3.4*Math.cos(a+s*.3)**2)*fade+.4,fade);
      }
      c.restore();
    }
    while(dust.length&&t-dust[0].time>1.3)dust.shift();
    for(const p of dust){
      const u=(t-p.time)/1.3;
      twinkle(p.x+u*p.v,p.y-17*u+5*Math.sin(6*u+p.v),p.r*(1-u),.76*(1-u));
    }
    c.restore();
  }
  function lake(t){
    const w=walkers[0],scale=Math.min(.84,Math.max(.35,(555-left)/520));
    // Keep the entire turn, including ears and hooves, inside the shoreline.
    const lo=left+scale*112,hi=510-scale*97;
    const lap=t-1.08,theta=tau*Math.max(0,lap)/6.7-.28;
    const vx=Math.cos(theta),dir=vx<0?-1:1;
    const turn=1-ease(Math.abs(vx)/.42),entry=clamp(t/1.08);
    const x=mix(left-128*scale,mix(lo,hi,.5+.5*Math.sin(theta)),entry);
    const y=447+26*vx-18*clamp((x-260)/170);
    const size=scale*(.95+.072*vx);
    const jump=4*entry*(1-entry);
    const h=130*size*jump;
    const before=stride(w,x,y,209*size);
    if(lap<0)w.phase=.18;
    const running=1-turn;
    const pose={t,phase:w.phase%1,run:running,jump,land:pulse(lap,-.04,.24,.13),
      look:turn,bow:0,turn};
    if(lap>=0&&lap<.15&&!tracks.length){
      stamp(t,x+42*size,y,size,dir);
    }else if(lap>=.15&&running>.3){
      for(const [phase,offset] of [[.18,54],[.6,-14],[.77,-28]]){
        if(Math.floor(before-phase)!==Math.floor(w.phase-phase))
          stamp(t,x+offset*dir*size,y+(offset>0?-1:1)*size,size,dir);
      }
    }
    if(!dust.length||t-dust[dust.length-1].time>.042){
      for(let i=0;i<4;i++){
        const u=Math.sin(i*2.7+t*23.4);
        dust.push({time:t,x:x-dir*(41+i*8)*size,y:y-h-(76+u*23)*size,
          r:(2+1.6*Math.cos(i*2+t*18))*size,v:-dir*(8+10*u)});
      }
    }
    reflection.setTransform(2,0,0,2,330,446);
    reflection.clearRect(-165,-223,330,258);
    doe(reflection,pose);
    c.save();c.translate(x,y);c.scale(dir*size,size);
    bloom(0,0,121,13,'78,193,255',.38-jump*.29);
    // Clip the reflection against the snow bank; break it into water ripples.
    const depth=Math.min(78,(561-.21*x-y)/size);
    for(let row=0;row<depth;row+=3){
      const src=438-row*5-2*h/size;
      if(src<0)break;
      c.globalAlpha=.28*(1-row/depth)*(1-jump*.58);
      c.drawImage(sprite,0,src,660,15,-165+Math.sin(t*5+row*.7)*(row*.085+.6),row+2,330,3.2);
    }
    c.restore();
    starlight(t);
    c.save();c.translate(x,y-h);c.scale(dir*size,size);
    c.drawImage(sprite,-165,-223,330,258);c.restore();
  }

  // Time, progress across the rug, near/far lane, height of the next bound.
  // Both loops close at rest. The cats pass on separate lanes and swap turns.
  const routes=[
    [[0,.36,.78],[.25,.36,.78,27],[1.83,.96,.58],[2.65,.96,.58,11],[5.39,.025,.02],
      [6.85,.025,.02,41],[9.65,.91,.91],[10.61,.91,.91],[13.62,.075,.36],
      [15.1,.075,.36,20],[16.4,.36,.78],[17,.36,.78]],
    [[0,.06,.22],[.63,.06,.22,18],[2.28,.606,.03],[2.75,.606,.03,32],[3.92,.94,.9],
      [4.57,.94,.9,12],[6.46,.36,.93],[8.49,.36,.93,19],[10.95,.94,.04],
      [11.77,.94,.04,24],[14.68,.06,.22],[17,.06,.22]]
  ];
  const turns=[[2.24,5.87,10.18,14.45],[4.25,8,11.38,15.46]];
  function glide(u){
    const ramp=.19;
    if(u<ramp)return .5*u*u/(ramp*(1-ramp));
    if(u>1-ramp)return 1-glide(1-u);
    return (u-.5*ramp)/(1-ramp);
  }
  function kitten(i,t){
    const w=walkers[i+1],lane=routes[i],local=t-i*.54;
    if(local<0)return null;
    const offset=local-1.24,clock=Math.max(0,offset)%17;
    let k=0;
    while(lane[k+1][0]<clock)k++;
    const a=lane[k],b=lane[k+1],u=(clock-a[0])/(b[0]-a[0]),progress=glide(u);
    const near=mix(a[2],b[2],progress),ratio=mix(a[1],b[1],progress);
    const size=(i?.86:.97)*(.87+near*.16)*Math.min(1,(1000-left)/750);
    const x0=Math.max(255,left+108*size),x1=875;
    const entry=clamp(local/1.24),x=mix(left-108*size,mix(x0,x1,ratio),entry);
    const rug=528+25*Math.abs(ratio-.68);
    const y=mix(rug,Math.min(588,bottom-14),near);
    const dir=turns[i].filter(time=>clock>=time).length%2?-1:1;
    const turn=1-ease(Math.min(...turns[i].map(time=>Math.abs(time-clock)))/.325);
    const lift=offset<0?entry:clamp((u-.22)/.48);
    const arc=4*lift*(1-lift),jump=arc*(offset<0?1:(a[3]||0)/46);
    const h=offset<0?arc*(i?130:153)+(1-entry)*85:arc*(a[3]||0)*size;
    const run=offset<0?1:(a[1]===b[1]?0:pulse(u,0,1,.175));
    const land=pulse(offset,-.045,.24,.14)+(a[3]?pulse(u,.68,.85,.085):0)*.62;
    const bow=i?pulse(clock,6.51,7.63,.36):pulse(clock,6.24,6.94,.26)+pulse(clock,13.7,14.28,.26);
    stride(w,x,y,153*size);
    const look=Math.max(turn,pulse(clock,i?15.6:16.48,17,.4),pulse(clock,0,.7,.25)*i);
    return {i,x,y,h,dir,size,pose:{t:local+i*3.12,phase:w.phase%1,run,jump,land,look,bow,turn}};
  }
  function chalet(t){
    const pair=[kitten(0,t),kitten(1,t)].filter(Boolean).sort((a,b)=>a.y-b.y);
    for(const {x,y,h,size} of pair){
      c.save();c.translate(x,y);c.scale(size,size);
      bloom(0,0,91,14,'13,3,2',.78-.56*clamp(h/110));
      if(h<12)bloom(0,0,68,5,'5,2,2',.72*(1-h/12));
      c.restore();
    }
    for(const {i,x,y,h,dir,size,pose} of pair){
      c.save();c.translate(x,y-h);c.scale(dir*size,size);
      cats[i](c,pose);c.restore();
    }
  }
  function draw(ms){
    if(scene<0||scene>1)return;
    if(last!==undefined)seconds+=Math.min(.08,(ms-last)/1000);
    last=ms;
    c.save();c.globalCompositeOperation='source-over';c.globalAlpha=1;
    if(scene===0)lake(seconds);
    else chalet(seconds);
    c.restore();
  }
  return {start,stop,resize,draw};
}
