// Two long-haired tabbies, drawn facing right. The origin is the carpet under
// the ribcage. Angles, paw contacts, ears and tail are animated independently.
function makeMaineCoon(name){
  const white=name==='Yummi', pi=Math.PI, turn=pi*2;
  const {sin,cos,atan2,hypot}=Math;
  const fur=white?'#977e6c':'#ac7041', tan=white?'#d1bba1':'#efb875';
  const brown=white?'#63514a':'#704127', dark=white?'#32282b':'#3e251b';
  const ink='#1c1216', rim=white?'#ffe9bd':'#ffd18c', cream='#fff1d4';
  const ruff=white?'#fff5de':'#f0bf80', mid=white?'#c5b7ad':'#ae774a', low=white?'#776768':'#5d3523';
  const offset=white?1.8:0;
  let ctx,seed=white?9483:154;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function paint(d,fill,line,width=1){
    const p=new Path2D(d);
    if(fill){ctx.fillStyle=fill;ctx.fill(p)}
    if(line){ctx.strokeStyle=line;ctx.lineWidth=width;ctx.stroke(p)}
  }
  function oval(x,y,rx,ry,color,angle=0){
    ctx.fillStyle=color;ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,angle,0,turn);ctx.fill();
  }
  function grad(x,y,u,v,...colors){
    const g=ctx.createLinearGradient(x,y,u,v);
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g;
  }
  function hairs(shape,n,box,dir,colors){
    ctx.save();ctx.clip(new Path2D(shape));
    for(let i=0;i<n;i++){
      const x=box[0]+rand()*box[2],y=box[1]+rand()*box[3],a=dir(x,y)+rand()*.45-.22;
      const l=2+rand()*5;
      ctx.fillStyle=colors[i%colors.length];ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(x+.68,y+.11);ctx.lineTo(x+l*cos(a),y+l*sin(a));ctx.fill();
    }
    ctx.restore();
  }
  // Rasterise the fine painted hairs once, not once per animation frame.
  function sprite(x,y,w,h,fn){
    const img=document.createElement('canvas'),old=ctx;
    img.width=3*w;img.height=3*h;ctx=img.getContext('2d');
    ctx.scale(3,3);ctx.translate(-x,-y);
    ctx.lineJoin=ctx.lineCap='round';fn();ctx=old;
    return ()=>ctx.drawImage(img,x,y,w,h);
  }
  const fibers=['#fff2c864','#180e1377','#ffcf9147','#391e165b'];
  const body=sprite(-56,-32,102,70,()=>{
    const shape='M-48 3Q-51-23-32-24C-13-28 3-18 25-24Q46-22 41 5L43 9L40 8L37 19L34 16L32 24L28 21L25 28L23 24L20 30L15 25L12 30L11 27L6 31L3 28L1 32L-4 28L-9 31L-8 26L-14 28L-12 25L-20 27L-20 23L-31 22L-43 16L-48 20L-46 12L-51 15L-48 5L-51 6Z';
    paint(shape,grad(0,-25,0,29,dark,brown,fur,tan,brown,dark),ink,1.3);
    ctx.save();ctx.clip(new Path2D(shape));
    paint('M-51-25L30-29L30-12Q20-11 13-16Q6-15-1-12L0-16Q-8-13-12-9L-13-14L-25-10L-31-13L-52 2Z',ink);
    for(let i=0;i<6;i++){
      ctx.save();ctx.translate(-36+i*12,-21+sin(i)*2);ctx.rotate(.2*sin(i*1.1));
      const length=32+cos(i*3)*6;
      ctx.scale(1,length/32);
      paint('M-6 0C-9 9 2 17-5 29Q0 24 0 19L3 32C7 17-1 14 4 0Z',grad(0,0,0,32,ink,dark,brown+'99'));
      paint('M5 5Q2 12 7 19L7 12L9 16Z',tan+'aa');
      ctx.restore();
    }
    ctx.restore();
    hairs(shape,1650,[-50,-24,94,58],x=>1.9-.009*x,fibers);
    paint('M-49 0Q-48-27-26-24C-8-24 0-18 24-24',null,rim,1.1);
  });
  const bib=sprite(-33,-39,64,80,()=>{
    const shape='M-24-20Q-11-40 10-32Q24-29 26-9L29-6L26-5L28 1L25 0L27 8L23 6L23 15L20 11L19 24L16 20L13 31L11 25L6 36L5 29L0 39L-3 31L-8 36L-7 29L-15 33L-12 27L-22 29L-18 23L-27 21L-22 19L-29 11L-22 13L-29 5L-24 4L-30-4L-23-2Z';
    paint(shape,grad(-21,9,24,-3,dark,low,mid,ruff,rim));
    paint('M-24-13Q-18 5 0 11L-3 6L8 16L5 12Q14 15 18 2L22 11Q30-19 9-27Z',grad(5,-11,0,17,ink,low,mid));
    paint('M-25 0L-18 4L-21-3Q-14 7-5 9L-9 8L0 16L-12 11L-7 17Q-20 11-25 0M-25 12L-11 20L-17 19L-13 23Z',dark+'a0');
    paint('M21-7Q13 7 14 12L11 9L8 19L5 16L1 26L-2 23L0 33L4 25L8 31Q21 17 21-7',ruff+'bb');
    hairs(shape,1350,[-31,-29,60,67],x=>1.68-.024*x,fibers);
    paint('M26-9L29-6L26-5L28 1L25 0L27 8L23 6L23 15L20 11L19 24L16 20L13 31',null,rim,1);
  });
  const ear=sprite(-16,-30,29,39,()=>{
    const shape='M-9 4Q-14-6-10-24L-7-19Q6-12 10 2Z';
    paint(shape,grad(-11,-20,1,1,ink,brown,tan,dark),ink,1.3);
    paint('M-8-18Q-1-13 7 0L-7 1Q-10-6-8-18',grad(-6,-17,0,1,'#d78562','#8b4a41','#422126'));
    paint('M-9-6L-7-13L-6-5L-4-10L-2-2L2-5L0 3L-9 4Z',tan);
    paint('M-8-16L-13-28L-9-23L-9-28L-7-19L-3-15Z',ink);
    paint('M-11-4L-11-16L-12-24M-9-17Q-6-16 0-10',null,rim,.8);
    hairs(shape,110,[-11,-20,20,23],()=>2.05,fibers);
  });
  function face(yaw){
    // Position the muzzle in front of the far cheek as the head turns.
    const nose=14*yaw;
    return sprite(-36,-28,75,60,()=>{
      const shape='M-24-3C-23-25 16-28 23-8L28-3L26-2L30 3L26 3L29 10L24 9L25 15L20 14Q10 25-2 22L-7 24L-10 20L-18 22L-17 18L-26 16L-23 13L-30 9L-24 6L-30 3Z';
      paint(shape,grad(-24,4,24,-6,brown,fur,tan,fur,tan),dark,1);
      ctx.save();ctx.clip(new Path2D(shape));
      ctx.translate(nose*.56,0);
      paint('M-11-23L-6-15L-10-17L-5-7L-3-14L1-5L4-14L8-7L7-14L12-22L2-26L3-21L0-14L-3-22Z',dark);
      paint('M-22-9Q-14-17-10-15L-17-18L-21-17ZM12-13L23-8L22-16L9-18Z',dark);
      for(const side of [-1,1]){
        ctx.save();ctx.scale(side*(1-side*yaw*.2),1);
        paint('M2-3Q8-13 18-8L10-7L17-6L5 0Z',rim);
        paint('M8 3Q16 3 19-4Q20 1 32-1L22 4L29 4L19 8L12 5ZM11 7Q16 12 28 10L19 15L23 16L15 16Z',dark);
        paint('M14 4L21 5L28 2L20 6Z',tan);
        ctx.restore();
      }
      ctx.restore();
      hairs(shape,760,[-28,-22,58,48],(x,y)=>y<0?4.6+.048*x:1.75-.071*x,fibers);
      ctx.save();ctx.translate(nose,0);
      paint('M-6 15Q-8 26 1 24Q7 24 7 15Z',white?cream:tan,dark,.55);
      paint('M-14 11Q-6 1-3-5L1-4L5 4Q13 5 12 13Q12 21 4 19L0 17Q-8 23-13 17L-17 16L-14 15L-18 12Z',grad(0,4,0,20,white?rim:tan,cream,white?'#efe2cd':'#ca9058'));
      paint('M-4 9Q0 7 4 9L1 13L-1 13Z','#b86351',ink,.85);
      paint('M0 13L0 16Q2 18 6 16M0 16Q-3 19-7 16',null,ink,.96);
      oval(-.8,9.7,1.35,.55,'#ffd3ad');
      for(const s of [-1,1])for(let i=0;i<3;i++)oval(s*(6+i),12+(i%2)*2,.66,.54,brown);
      ctx.restore();
      paint('M-24-3Q-20-19-3-20M1-20Q18-20 23-8L28-3L26-2L30 3L26 3L29 10',null,rim,.95);
    });
  }
  const faces=[];
  function head(t,yaw){
    for(const s of [-1,1]){
      ctx.save();ctx.translate(s*16+yaw*2,-11+(s>0?2*yaw:0));
      ctx.scale(-s*(1-s*yaw*.12),1);
      ctx.rotate(.055+.075*sin(t*3+s)+.31*Math.max(0,cos(t*3.6+s*1.5))**44);
      ear();ctx.restore();
    }
    const index=Math.round(yaw*8);
    if(!faces[index])faces[index]=face(index/8);
    faces[index]();
    const blink=1-.96*Math.max(0,cos(t*1.88+offset))**160;
    for(const s of [-1,1]){
      ctx.save();ctx.translate(s*10+yaw*(s>0?7:10),.3);
      ctx.rotate(-s*.12);ctx.scale((1-s*yaw*.22),blink);
      paint('M-7-2Q1-8 7-2Q6 5 0 5Q-5 5-7-2Z',ink);
      oval(.3,.3,4.6,4.1,white?'#c5d68c':'#ffc04c');
      oval(1*yaw,0,2.7,4.2,'#191220');
      oval(-1.35,-1.7,1.37,1.37,'#fffef4');
      oval(2.4,1.3,.55,.55,cream);ctx.restore();
      ctx.save();ctx.translate(14*yaw,0);ctx.scale(s,1);
      for(let j=0;j<3;j++){
        const w=30-6*s*yaw-2*j;
        paint('M8 '+(11+j*1.7)+'Q22 '+(7+j*3)+' '+w+' '+(10+j*6+sin(t*3+j)),null,'#ffebc6d9',.64);
      }
      ctx.restore();
    }
  }
  // The tail centreline is integrated as a chain so the tip follows the base.
  function tail(t,run,p,jump){
    let x=-37,y=-51;
    const points=[];
    for(let i=0;i<=24;i++){
      const u=i/24,omega=t*2.1-u*3+offset;
      const a=.1+.4*sin(omega)+(.7-u*2.7)*(1-run)*.7+u*u*1.88+.3*run*sin(p-u*3)-jump*.48;
      const dx=-cos(a),dy=-sin(a),r=(5+8*Math.sin(pi*u)**.66)*(i>21?(25-i)/4:1);
      const left=[x+dy*r,y-dx*r],right=[x-dy*r,y+dx*r];
      points.push({x,y,left,right});x+=dx*3.68;y+=dy*3.68;
    }
    ctx.beginPath();
    for(let j=0;j<2;j++){
      const edge=points.map(v=>j?v.right:v.left);
      if(j)edge.reverse();
      for(let i=0;i<=24;i++){
        const [u,v]=edge[i];ctx.lineTo(u,v);
        if(i>0&&i<23&&i%2){
          const [a,b]=edge[j?i-1:i+1];
          ctx.lineTo(u+(a-u)*1.6,v+(b-v)*1.6+(j?-1.5:1.5));
          ctx.lineTo(u,v+(j?2:-2));
        }
      }
    }
    ctx.closePath();ctx.fillStyle=brown;ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=1.1;ctx.stroke();
    ctx.save();ctx.clip();
    for(let i=23;i>=0;i--){
      const a=points[i],b=points[i+1];
      ctx.beginPath();const edge=(q,k)=>ctx.lineTo(q.x+(q[k][0]-q.x)*1.4,q.y+(q[k][1]-q.y)*1.4);
      edge(a,'left');edge(b,'left');edge(b,'right');edge(a,'right');ctx.closePath();
      const band=i%5<2||i>20;
      ctx.fillStyle=grad(...a.left,...a.right,...(band?[ink,dark,ink,fur]:[dark,fur,brown,tan]));
      ctx.fill();ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=1;ctx.stroke();
      for(let j=0;j<7;j++){
        const k=(j+.45)/7;
        const x=a.left[0]*(1-k)+a.right[0]*k,y=a.left[1]*(1-k)+a.right[1]*k;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.7,y+1);
        ctx.lineTo(x+2*(b.x-a.x),y+2*(b.y-a.y)+k*5-2.5);
        ctx.fillStyle=j%3?'#1a0d1540':'#ffce8b59';ctx.fill();
      }
    }
    ctx.restore();ctx.beginPath();points.forEach(v=>ctx.lineTo(...v.right));
    ctx.strokeStyle=rim;ctx.lineWidth=1;ctx.stroke();
  }
  // Paw targets describe one bound, with two offset contacts for each pair.
  // During stance the paws travel back at a constant ground speed.
  const fronts=[[22,-15],[29,-10],[22,0],[3,0],[-16,0],[-24,-11],[-16,-24],[3,-22]];
  const rears=[[-21,-12],[-12,-22],[11,-19],[26,-10],[22,0],[3,0],[-16,0],[-30,-6]];
  const haunch=sprite(-22,-21,44,43,()=>{
    const shape='M-17 1Q-18-17-2-17Q13-16 17 2L19 9L16 8L17 14L14 12L14 19L11 16L7 21L3 18L-3 20L-6 15L-11 20L-11 14L-17 16L-15 9L-19 10Z';
    paint(shape,grad(-13,15,7,-15,dark,brown,tan,fur,brown));
    paint('M-16-3Q-10-19 4-15L10-9L5-10L10-3L-2-10L-1-6Q-8-10-16-3M-16 4Q-7-2 2 3L-1 0Q7 0 16 6Q10 1 5 7L7 9Q-10 5-15 10Z',dark);
    paint('M-16 11Q-6 6 9 13L7 10L15 15L-10 14Z',ink);
    hairs(shape,650,[-19,-18,38,38],x=>1.5-.018*x,fibers);
    paint('M-17-1Q-12-19 2-17',null,rim,.8);
  });
  function leg(front,near,x,y,turning,run,p,jump,bow){
    const cycle=(p+(near?0:1.19)+turn)%turn*8/turn,i=cycle|0,f=cycle-i;
    const keys=front?fronts:rears;
    const key=j=>keys[i][j]*(1-f)+keys[(i+1)%8][j]*f;
    const reach=front?(near?1:.66)*bow:0;
    const px=((front?28:-32)+(near?-3:5)+key(0)*run*(1-jump)+jump*(front?26:-24)+reach*38)*(1-turning)+(near?-1:1)*(front?13:18)*turning;
    const py=-4-(near?0:2)+key(1)*run*(1-jump)-jump*(front?10:17)-reach*4;
    const kx=x+(px-x)*.48+(front?-9:16)*(1-.67*jump)*(1-turning);
    const ky=y+(py-y)*(front?.53:.4);
    const hx=px-(front?3:8)*(1-turning),hy=py-(front?5:12);
    function segment(a,b,u,v,r,s){
      ctx.save();ctx.translate(a,b);ctx.rotate(atan2(v-b,u-a)-pi/2);
      const l=hypot(u-a,v-b);
      paint('M'+(-r)+' 0Q0 '+(-r*1.75)+' '+r+' 0L'+s+' '+l+'Q0 '+(l+s*2)+' '+(-s)+' '+l+'Z',grad(-r,0,r,0,dark,brown,fur,tan,brown),brown,.7);
      for(const k of [.25,.72]){
        const w=r+k*(s-r);
        ctx.save();ctx.translate(0,l*k);ctx.scale(w,Math.min(1,l/14));
        paint('M-1-3Q-.3 0 1-1L1 2L.5 2L.7 4Q0 2-1 1Z',dark);
        ctx.restore();
      }
      for(let j=0;j<16;j++){
        const q=Math.sin(9*j)*r*.9,v=j*l/18;
        paint('M'+q+' '+v+'l1 7l-2-2Z',j%3?'#1b0c113c':'#ffe6ad6b');
      }
      ctx.restore();
    }
    segment(x,y,kx,ky,front?10:17,front?7:10);
    segment(kx,ky,hx,hy,front?7.3:9,front?5.3:6);
    segment(hx,hy,px,py,5.5,5);
    if(!front){
      ctx.save();ctx.translate(x,y);ctx.rotate(-.27+.1*sin(p)*run);haunch();ctx.restore();
    }
    ctx.save();ctx.translate(px,py);
    const foot=white?cream:fur;
    if(white)paint('M-10-10L-2-11L2-4L4-1L-5 2Z',foot);
    paint('M-6 2Q-8-6-2-6Q6-6 8-2Q11 4 6 4L-4 4Z',grad(0,-6,0,4,foot,white?cream:brown,white?'#d6bfb0':dark),dark,.9);
    paint('M3 4L3 .5M6 4L6 1',null,white?'#ba9c87':ink,.8);ctx.restore();
  }
  return function draw(c,{t=0,phase=0,run=0,jump=0,land=0,look=0,bow=0,turn:turning=0}={}){
    ctx=c;ctx.save();ctx.lineJoin=ctx.lineCap='round';
    const p=phase*turn,clock=t+offset;
    const lift=land*11-run*(3.25+3.25*cos(2*p))+.85*sin(clock*3);
    const hip=-45+lift-3*run*sin(p)-3*bow,shoulder=-44+lift+4*run*sin(p)+15*bow;
    const stretch=6*jump+3*run*cos(p),side=1-turning;
    const legs=near=>{
      leg(false,near,(-28-stretch)*side+(near?-12:12)*turning,hip,turning,run,p,jump,bow);
      leg(true,near,(28+stretch)*side+(near?-12:12)*turning,shoulder,turning,run,p,jump,bow);
    };
    ctx.save();ctx.translate(-stretch,hip+45);ctx.scale(1-turning*.8,1);tail(clock,run,p,jump);ctx.restore();
    legs(false);
    ctx.save();ctx.translate(0,(hip+shoulder)*.5-2);
    ctx.rotate(atan2(shoulder-hip,60)*side);ctx.scale(1+stretch/44-turning*.39,1-jump*.09);
    body();ctx.restore();
    legs(true);
    ctx.save();ctx.translate((33+stretch)*side,shoulder-4);
    ctx.rotate(.17*bow+.05*run*sin(p));ctx.scale(1,Math.min(1,(3-shoulder)/39));bib();ctx.restore();
    ctx.save();ctx.translate((43+stretch+5*run+4*bow-6*look)*side,shoulder-20+8*run+10*bow+sin(clock*2.9)*.8);
    ctx.rotate((.11*run+.34*bow-.11*look+.043*sin(clock*2))*side);
    head(clock,.87*(1-look)*side);ctx.restore();ctx.restore();
  };
}
