// The separately composited footage handles flames, log occlusion and light.
// Infrequent embers have a longer, independent rhythm than the flame loop.
function makeHearth(draw,amber,rose){
  const tau=Math.PI*2;
  const coals=[[.15,1.095],[.28,1.068],[.41,1.11],[.55,1.065],[.68,1.10],[.8,1.075]];
  const sparks=[[.24,2.1,7.7,.58],[.62,5.4,11.3,.73],[.45,7.8,12.9,.45],[.53,7.94,12.9,.68],[.73,1.1,15.1,.48]];
  return function paint(c,t,box,still){
    if(still)return;
    const {x,y,w,h}=box;
    c.save();
    c.globalCompositeOperation='lighter';
    for(let i=0;i<coals.length;i++){
      const [u,v]=coals[i];
      const heat=.15+.085*Math.sin(t*(1.9+i*.23)+i*4.2)+.052*Math.sin(t*5.7+i);
      draw(i%2?amber:rose,x+u*w,y+v*h,9,heat);
    }
    c.lineCap='round';
    c.strokeStyle='#ffbf73';
    for(const [u,start,interval,duration] of sparks){
      const a=((t+interval-start)%interval)/duration;
      if(a>1)continue;
      const wind=Math.sin(t*.85+u*5);
      const px=x+w*(u+.045*wind*a+.012*Math.sin(a*tau)*a);
      const py=y+h*(1.028-a*(.63+.22*wind)-.038*Math.sin(a*Math.PI));
      const intensity=Math.min(1,a*8)*(1-a)*.79;
      draw(amber,px,py,3.8,intensity);
      c.globalAlpha=intensity;c.lineWidth=.72;
      c.beginPath();c.moveTo(px,py);c.lineTo(px-.2*wind,py+1.35);c.stroke();
    }
    c.restore();
  };
}
