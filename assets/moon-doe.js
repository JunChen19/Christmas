// The doe faces right. All motion is expressed around her planted feet, at y=0.
function makeMoonDoe(){
  const tau=Math.PI*2, sin=Math.sin, cos=Math.cos;
  const mix=(a,b,u)=>a+(b-a)*u;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const white='#ecfeff', rim='#bef4ff';
  // Small reusable light sprite rather than a full-screen blur for each bone.
  const halo=document.createElement('canvas');
  halo.width=halo.height=96;
  const ctx=halo.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48);
  for(const [k,v] of [[0,'#defaff'],[.17,'#92ecffbb'],[.48,'#45afff50'],[1,'#217cff00']])g.addColorStop(k,v);
  ctx.fillStyle=g;ctx.fillRect(0,0,96,96);

  // Cyclic hoof trajectories. The first joint pivots independently of the
  // planted hoof. The carpus and hock are solved from both ends of the limb.
  // Samples: elbow/stifle (x,y), tip (x,y), pastern angle from vertical.
  const fore=[
    [49,-71, 108,-37,.91],[45,-69,87,-13,.69],[39,-68,65,0,.49],
    [31,-68,45,0,.4],[25,-70,25,0,.25],[20,-73,5,-2,-.18],
    [21,-72,-8,-21,-.85],[29,-68,-5,-37,-1.23],[42,-65,16,-41,-1.1],
    [51,-67,48,-38,-.56],[56,-73,78,-35,.45],[54,-75,105,-44,.96]
  ];
  const hind=[
    [-58,-73,-108,-33,-.91],[-57,-73,-111,-43,-1.18],[-48,-69,-94,-33,-1.2],
    [-35,-67,-70,-24,-1.14],[-27,-70,-30,-24,-.74],[-19,-75,-1,-22,.04],
    [-19,-78,9,-14,.56],[-22,-73,-6,0,.6],[-26,-70,-26,0,.49],
    [-31,-68,-46,0,.35],[-39,-67,-66,0,-.17],[-50,-69,-87,-12,-.66]
  ];
  function stride(keys,phase){
    const u=((phase%1+1)%1)*keys.length,i=Math.floor(u),j=u-i,n=keys.length;
    const a=keys[(i+n-1)%n],b=keys[i],d=keys[(i+1)%n],e=keys[(i+2)%n];
    return b.map((v,k)=>v+.5*j*(d[k]-a[k]+j*(2*a[k]-5*v+4*d[k]-e[k]+j*(3*(v-d[k])+e[k]-a[k]))));
  }
  const plumes=Array.from({length:98},(_,i)=>[i*.618034%1, sin(i*31.4+i*i)*.92,.34+.61*(.5+.5*cos(i*71))]);
  return function draw(c,{t=0,phase=0,run=0,jump=0,land=0,look=0,bow=0,turn=0}={}){
    c.save();
    const alpha=c.globalAlpha;
    c.globalCompositeOperation='source-over';
    c.lineJoin=c.lineCap='round';
    const breathe=sin(3*t), beat=sin(tau*phase), depth=sin(turn*Math.PI/2);
    const side=cos(turn*Math.PI/2), face=1-side;
    look=Math.max(look,turn);
    const lift=land*15+run*(1.5-3.5*cos(phase*tau*2))-.55*breathe;
    c.translate(0,lift);
    function glow(x,y,w,h,opacity){
      const a=c.globalAlpha;
      c.globalAlpha=a*opacity;c.drawImage(halo,x-w,y-h,w*2,h*2);c.globalAlpha=a;
    }
    function gradient(x,y,X,Y,...stops){
      const light=c.createLinearGradient(x,y,X,Y);
      stops.forEach((v,i)=>light.addColorStop(i/(stops.length-1),v));
      return light;
    }
    function paint(fill,line,width=1){
      if(fill){c.fillStyle=fill;c.fill()}
      if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
    }
    function oval(x,y,w,h,fill,line,width=.8,angle=0){
      c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);paint(fill,line,width);
    }
    function curl(color,w,x,y,...p){
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(...p);paint(null,color,w);
    }
    function point(x,y,w){
      glow(x,y,w*4,w*4,.65);
      oval(x,y,w,.29,white);oval(x,y,.23,w*1.25,white);
    }

    function leg(front,near){
      const rest=front?[near?29:36,-68,near?38:55,0,.48]:[near?-28:-22,-67,near?-45:-29,0,.5];
      const air=front?(near?[52,-68,43,-50,-.9]:[53,-69,86,-42,.68]):
        (near?[-54,-72,-108,-41,-.82]:[-42,-68,-77,-29,-.75]);
      const cycle=stride(front?fore:hind,phase+(near?0:front?.102:-.111));
      let [ex,ey,tx,ty,angle]=rest.map((v,k)=>mix(mix(v,cycle[k],run),air[k],jump));
      ey-=land*4;
      ex+=land*(front?-4:7);
      ty=Math.min(0,ty)-lift;
      // Back legs bend towards the tail, front legs towards the head.
      let fx=tx-11*sin(angle),fy=ty-11*cos(angle);
      const dx=fx-ex,dy=fy-ey,len=Math.max(.01,Math.hypot(dx,dy));
      const length=front?31:32;
      const bend=(front?1:-1)*Math.sqrt(Math.max(1.5,length*length-len*len/4));
      let kx=(ex+fx)*.5+dy*bend/len, ky=(ey+fy)*.5-dx*bend/len;
      // Foreshorten each bone separately. The fore and hind foot pairs
      // stay apart at the midpoint where the caller swaps facing direction.
      const edgeX=near?-1:1,width=front?10:15;
      const sx=side*(front?36:-41)+depth*edgeX*width,sy=front?-91:-93;
      const w=front?9.8-2.8*depth:13.6-7.5*depth;
      const ground=front?0:-11;
      ex=ex*side+depth*edgeX*(width+1);ey=mix(ey,-69,face);
      kx=kx*side+depth*edgeX*width;ky=mix(ky,-40+ground*.5,face);
      tx=tx*side+depth*edgeX*width;ty=mix(ty,ground-lift,face);
      fx=fx*side+depth*edgeX*width;fy=mix(fy,ground-10-lift,face);
      angle=mix(angle,.41,face);
      c.save();
      if(!near)c.globalAlpha*=mix(.73,front?1:.73,face);
      if(!front&&near)c.globalAlpha*=mix(1,.73,face);
      // Outline each limb as one continuous taper. Averaged tangents avoid
      // separating the joint caps as the lower leg folds under the shoulder.
      function edge(a,b,d,width){
        const x=d[0]-a[0],y=d[1]-a[1],s=width/Math.max(.01,Math.hypot(x,y));
        return [b[0]+y*s,b[1]-x*s];
      }
      const top=[sx,sy],elbow=[ex,ey],knee=[kx,ky],ankle=[fx,fy],hoof=[tx,ty];
      const mid=[mix(kx,fx,.62),mix(ky,fy,.62)];
      function outline(sign){
        return [
          edge(top,top,elbow,w*sign),edge(top,elbow,knee,(front?5.8:7.6)*sign),
          edge(elbow,knee,ankle,3.8*sign),edge(knee,mid,ankle,1.96*sign),
          edge(knee,ankle,hoof,2.7*sign),edge(ankle,[mix(fx,tx,.64),mix(fy,ty,.64)],hoof,2*sign)
        ];
      }
      const a=outline(1),b=outline(-1);
      const skin=gradient(sx,sy,fx,fy,'#8bd9ff40','#68b9f5d6','#559ce8c7','#c2faffef');
      c.beginPath();c.moveTo(...a[0]);
      function traceEdge(p){
        for(let i=1;i<p.length-1;i++){
          const [x,y]=p[i],u=p[i+1];
          c.quadraticCurveTo(x,y,mix(x,u[0],.78),mix(y,u[1],.78));
        }
        c.lineTo(...p[p.length-1]);
      }
      traceEdge(a);c.lineTo(...b[5]);traceEdge(b.reverse());
      paint(skin,'#7cd6ff7a',2.4);paint(null,near?rim:'#8dccff',.85);
      curl('#e2fcffc9',.8,ex,ey,kx,ky,kx,ky,fx,fy);
      glow(kx,ky,8,8,.35);glow(fx,fy,6,6,.47);
      c.translate(tx,ty);c.rotate(-angle+.39);
      c.beginPath();c.moveTo(-2.2,-6.8);c.quadraticCurveTo(1,-5.7,2.6,-.6);
      c.lineTo(-4.8,0);c.lineTo(-5.3,-4.3);c.closePath();paint('#498aca',rim,.78);
      c.restore();
    }

    const nx=side*(62+run*13+jump*7+bow*24-look*11+1.1*sin(t*1.9));
    const ny=-144+run*14+jump*6+bow*55-4*look+1.4*cos(t*2.7)+run*beat;
    glow(-3*side,-90,mix(105,60,face),66,.51);glow(nx,ny,60,55,.52);
    leg(false,false);leg(true,false);
    // White flag beneath a short, responsive tail.
    c.save();c.globalAlpha*=clamp(2*side-1);c.translate(-54*side,-104);
    c.rotate(-.53+.76*run+.74*jump+.1*sin(t*3.1)+.3*Math.pow(.5+.5*sin(t*2.4),9));
    c.beginPath();c.moveTo(6,0);c.bezierCurveTo(-3,-10,-14,-4,-20,-12);
    c.bezierCurveTo(-17,-3,-14,8,-2,7);c.lineTo(-4,10);c.lineTo(7,4);
    paint(gradient(0,-8,0,6,'#76bffc91','#a5e5ffbd',white),rim);
    curl(white,.75,-19,-10,-15,-3,-9,-2,-1,3);
    c.restore();

    // Neck, brisket, flanks and rump share a contour through every head pose.
    const back=-112+.7*breathe;
    const project=(x,forward)=>mix(x,forward,face);
    c.beginPath();c.moveTo(project(-59,-24),-92);
    c.bezierCurveTo(project(-59,-24),-106,project(-49,-22),mix(-114,-104,face),project(-30,-20),mix(-112,-106,face));
    c.bezierCurveTo(project(-8,-19),mix(-110,-107,face),project(3,-18),back+2,project(18,-16),back);
    c.bezierCurveTo(project(40,-13),back-2,nx-project(19,12),ny-3-15*bow,nx-project(6,10),ny-6);
    c.lineTo(nx+project(8,10),ny+6);
    c.bezierCurveTo(nx+project(2,14),ny+26-10*bow,project(57,29),mix(-85,-102,face),project(43,20),-73);
    c.bezierCurveTo(project(28,16),-61,project(3,10),-68,project(-12,0),mix(-76,-66,face));
    c.quadraticCurveTo(project(-23,-6),mix(-82,-65,face),project(-36,-17),mix(-74,-69,face));
    c.bezierCurveTo(project(-51,-21),-68,project(-61,-23),-79,project(-59,-24),-92);c.closePath();
    const coat=gradient(0,-118,0,-66,'#bbfaffda','#589de1af','#277dd6a8','#64c7fce0','#e4fdff');
    paint(null,'#57bbff35',8);paint(coat,'#8be2ffab',2.7);paint(null,white,1.1);
    c.save();c.clip();
    glow(project(-44,-12),-104,30,37,.58);glow(project(44,14),-89,46,22,.55);
    // Light filaments stream along the coat, individually phased.
    for(let i=0;i<9;i++){
      const y=-108+i*3.4,d=8*sin(2*t+i*.51);
      curl(i%3?'#acdeff39':'#e5ffff7d',i%3?.45:.76,-60,y,-27,y-16+d,5,y+18+d,59,y-10);
    }
    for(const [p,q,k] of plumes){
      const u=(p+.12*t)%1;
      const x=52-110*u,y=-93+q*19+3.4*sin(u*8+2*t+q);
      c.globalAlpha=alpha*(.54+.4*sin(5*t+p*78));
      c.fillStyle=white;c.fillRect(x,y,k*1.5,k*1.5);
    }
    c.globalAlpha=alpha;
    for(let i=0;i<5;i++){
      curl(i===0?white:'#b6f5ff8b',i===0?1.4:.82,nx-5+i*3,ny,nx-14+i*4,ny+15,project(39+i*5,-14+i*5),-80,project(10+i*5,-8+i*4),-68);
    }
    c.restore();
    leg(false,true);leg(true,true);
    // Muscle highlights bridge the near shoulder and hip to the coat.
    c.save();c.globalAlpha*=side;
    c.scale(.44+.56*side,1);
    glow(-39,-90,24,24,.45);glow(36,-89,16,24,.44);
    curl('#d6fcff9c',.84,-22,-79,-19,-81,-31,-101,-40,-101);
    curl('#d6fcffae',1.22,29,-69,22,-78,27,-90,35,-103);
    curl('#d6fcffaa',.64,-55,-87,-51,-101,-36,-110,-25,-110);
    point(-40,-101,1.9+.72*sin(4*t));point(10,-86,1.55+.58*sin(5.3*t));
    c.restore();

    // Head yaw moves the muzzle under the eyes. Near and far pinnae rotate
    // independently and remain upright while the muzzle dips toward the water.
    c.save();c.translate(nx,ny);
    const headAngle=.23+.037*sin(t*2.4)+.94*bow-.18*look-.16*jump-.13*run;
    c.rotate(headAngle);
    function ear(x,angle,side){
      c.save();c.translate(x,-8);c.rotate(angle-headAngle*.7);
      c.beginPath();c.moveTo(-2,3);c.bezierCurveTo(-9,-7,-6,-19,0,-29);
      c.bezierCurveTo(5,-20,10,-8,2,4);c.closePath();
      paint(gradient(-6,0,6,0,'#d0fbff','#6ba5e9d8','#a6ebffbd',white),white,.96);
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-5,-10,0,-23);
      c.quadraticCurveTo(5,-10,0,0);paint('#4876babc','#9ceaff',.8);
      curl(white,.81,side*1,-3,side*4,-11,0,-14,0,-19);
      c.restore();
    }
    const flick=Math.pow(.5+.5*sin(2.94*t),13);
    ear(mix(1,9,look),.11+.53*look-.48*run-.32*jump+.07*sin(3*t),1);
    ear(mix(-7,-9,look),-.85-.4*run-.18*jump+.22*look+.22*flick+.07*sin(3.2*t-.7),-1);
    const mx=mix(35,0,look),my=mix(5,11,look);
    const snout=gradient(0,-13,0,17,'#d1ffff','#6ab2fa','#3280d8','#94e3ff',white);
    c.beginPath();c.moveTo(-11,-1);
    c.bezierCurveTo(-13,-17,7,-18,14,-10);
    c.bezierCurveTo(18-4*look,-5,mx+14*look-4,my-4,mx+2+4*look,my-4);
    c.quadraticCurveTo(mx+7,my,mx+2,my+4);
    c.bezierCurveTo(mx-7,my+8,6-13*look,15,-7*look,13-5*look);
    c.quadraticCurveTo(-12,10-8*look,-11,-1);c.closePath();
    paint(snout,'#acf1ff91',2.6);paint(null,white,1);
    function eye(x,sign,op){
      c.save();c.globalAlpha*=op;c.translate(x,-2.8);
      const blink=1-.93*Math.pow(.5+.5*sin(2*t+1.7),150);
      c.scale(sign,1.26*blink);
      c.beginPath();c.moveTo(-5,-1.8);c.quadraticCurveTo(-.3,-6,4.7,1);
      c.quadraticCurveTo(-2,5,-5,-1.8);paint('#092759',white,.86);
      oval(.3,-.25,2.3,2.1,'#08132f');oval(.9,-1.1,.95,.95,white);
      curl('#ceffff',.82,-3,-4,-1,-5,2,-5,4,-3);c.restore();
    }
    eye(9,-1,clamp((look-.55)*3));eye(mix(7,-6,look),1,1);
    oval(mx+1,my-1,4,2.85,'#215190',rim,.7,-.15);
    oval(mx+.7,my-2.6,1.7,.45,white);
    curl('#3171ae',.88,mx-8+4*look,my+2,mx-4,my+3,mx+1,my+2,mx+3,my+1);
    curl('#dbffffdb',1,-7,3,-5,8,2-6*look,7,5-9*look,5);
    c.restore();
    c.restore();
  };
}
