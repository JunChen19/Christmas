function createCarols() {
  const rate = 24000, scores = [
    [126,60,4,
      '4 4 4:2|4 4 4:2|4 7 0 2|4:4|5 5 5 5|5 4 4:2|4 2 2 4|2:2 7:2|4 4 4:2|4 4 4:2|4 7 0 2|4:4|5 5 5 5|5 4 4:2|7 7 5 2|0:4',
      'I I I vi I I I I7 IV IV III I ii V V V I I I vi I I I I7 IV IV III vi V V I V'],
    [150,55,3,
      '0 0:.5 2:.5 0:.5 -1:.5|-3 -3 -3|2 2:.5 4:.5 2:.5 0:.5|-1 -5 -5|4 4:.5 5:.5 4:.5 2:.5|0 -3 -5:.5 -5:.5|-3 2 -1|0:2 -5|4 4 4|4:2 2|2 0 0|0:2 -5|7 7:.5 5:.5 4:.5 2:.5|0 -3 -5:.5 -5:.5|-3 2 -1|0:2 -5',
      'I IV II V VI vi ii/V I I iii V I I/III vi ii/V I'],
    [136,53,4,
      '7:1.5 5:.5 4 2|0 2 4 0|2:.5 4:.5 5:.5 2:.5 4:1.5 2:.5|0 -1 0:2|7:1.5 5:.5 4 2|0 2 4 0|2:.5 4:.5 5:.5 2:.5 4:1.5 2:.5|0 -1 0:2|2:1.5 4:.5 5 2|4:1.5 6:.5 7 2|4:.5 6:.5 7:.5 9:.5 11:.5 12:.5 11:.5 9:.5|7:4|7:1.5 5:.5 4 2|0 2 4 0|9:.5 9:.5 9:.5 9:.5 7:1.5 5:.5|4 2 0:2',
      'I V I vi ii V I V I V I vi ii V I I7 ii ii II V II II V V I V I vi IV V I V']
  ];
  const chords = {
    I:[0,4,7,9,12], I7:[0,4,7,10,12], ii:[2,5,9,12,14], II:[2,6,9,12,14],
    iii:[4,4,7,11,14], III:[4,4,7,12,16], IV:[5,5,9,12,16], V:[7,5,9,11,14],
    VI:[9,4,7,9,13], vi:[9,4,7,9,12]
  };
  let ctx, bus, source, start, tempo, volume = .42, offset = 0, selected = -1;
  const loops = [];
  function arrange(index) {
    const [bpm,key,meter,melody,harmony] = scores[index];
    const beat = rate * 60 / bpm, count = 16 * meter, length = Math.round(count * beat);
    const audio = ctx.createBuffer(2,length,rate), left = audio.getChannelData(0), right = audio.getChannelData(1);
    const cache = new Map(), waltz = index === 1, jazz = index === 2;
    let seed = 267;
    function noise() {seed = Math.imul(1664525,seed)+1013904223|0; return seed / 2147483648}
    function sample(kind,n) {
      const id = kind + n;
      if (cache.has(id)) return cache.get(id);
      const data = new Float32Array(Math.round(rate * ({key:2,bell:1.5,bass:1.1,pad:2.4}[kind] || .32)));
      const freq = 440 * 2 ** ((n-69)/12);
      function tone(hz,level,decay,offset=0) {
        if (hz > .45*rate) return;
        const w = Math.PI*2*hz/rate, k = Math.exp(-1/(rate*decay)), a = 2*Math.cos(w)*k, b = k*k;
        let y=0, z=-level*Math.sin(w)/k;
        for (let i=offset; i<data.length; ++i) {
          const s = a*y - b*z; z=y; y=s; data[i]+=y;
        }
      }
      if (kind === 'key') {
        [[1,.8,.50],[1.003,.24,.37],[2.001,.46,.29],[3.005,.22,.21],[4.01,.12,.15],[5.025,.10,.08],[7.08,.06,.045]].forEach(([f,g,t])=>tone(freq*f,g,t));
      } else if (kind === 'bell') {
        tone(freq,1,.32); tone(freq*1.005,.22,.32); tone(freq*2.71,.26,.11); tone(freq*4.48,.14,.06);
      } else if (kind === 'pad') {
        [[.995,.31],[1.004,.34],[1.997,.15],[2.011,.14],[2.99,.09],[3.99,.04]].forEach(([f,g])=>tone(freq*f,g,1.8));
      } else if (kind === 'bass') {
        tone(freq,1,.34); tone(freq*2,.48,.18); tone(freq*3,.22,.12); tone(freq*4,.14,.07);
      } else if (kind === 'kick') {
        for(let i=0;i<data.length;i++) {
          const t=i/rate; data[i]=Math.sin(365*t+7*(1-Math.exp(-85*t)))*Math.exp(-17*t);
        }
      } else {
        const sled = kind === 'sled', snare = kind === 'brush';
        let prev=0;
        for(let i=0;i<data.length;i++) {
          const t=i/rate, v=noise();
          data[i]=(v-prev*(snare?.2:.92))*Math.exp(-t*(snare?16:sled?22:34))*(sled?.34:.62);
          prev=v;
        }
        if (snare) tone(185,.31,.05);
        if (sled) for(let m=0;m<18;m++) tone(2750+noise()*1200,.135,.033+.016*noise(),Math.floor((noise()+1)*540));
      }
      const attack = kind==='pad'?3980:kind==='bass'?156:kind==='key'?74:28;
      for(let i=0;i<attack;i++) data[i]*=i/attack;
      cache.set(id,data); return data;
    }
    function swing(t) { return jazz && t%1===.5 ? t+.12 : t }
    function note(kind,n,at,gain,pan=0,dur=4) {
      const data = sample(kind,n), l = gain*Math.sqrt(1-pan), r = gain*Math.sqrt(1+pan);
      const offset = Math.round(beat*swing(at)), gate = Math.round(beat*(swing(at+dur)-swing(at)));
      const release = kind==='pad'?11700:kind==='key'?5300:1340, end = Math.min(data.length,gate+release);
      for(let i=0,j=offset;i<end;i++,j++){
        if(j>=length) j-=length;
        const x=data[i]*(i<gate?1:(end-i)/(end-gate));
        left[j]+=x*l; right[j]+=x*r;
      }
    }
    let at = 0;
    for (const token of melody.split(/[| ]/)) {
      const [step,dur=1]=token.split(':').map(Number), pitch = key+step;
      const accent = (at%meter===0?1.12:dur<1?.85:1)*(.98+.03*noise());
      note('key',pitch,at,.12*accent,-.09,dur*.82);
      note('key',pitch+12,at,.092*accent,.10,dur*.77);
      note('bell',pitch+12,at+.014,(jazz?.058:.087)*accent,.24,dur+.3);
      if(!jazz && dur>=1) note('bell',pitch+24,at+.023,(waltz?.017:.028)*accent,-.28);
      if (dur>=2 && at+dur<count) {
        const ch = chords[harmony.split(' ')[Math.floor(at/(waltz?3:2))].split('/')[0]];
        note('bell',key+12+ch[2],at+dur-1,.034,-.48);
        note('bell',key+12+ch[3],at+dur-.5,.030,-.35);
      }
      at+=dur;
    }
    const names=harmony.split(' ');
    for(let i=0;i<count;i++) {
      const pos=i%meter, name=names[Math.floor(i/(waltz?3:2))].split('/');
      const ch=chords[(pos>=1 && name[1]) || name[0]];
      let bass = key+ch[0]-24;
      while(bass<34) bass+=12;
      if (!pos || (!waltz && !(pos%2)) || jazz) {
        if (!jazz && pos===2 && names[i/2]===names[i/2-1]) bass+=bass>40?-5:7;
        if (jazz && pos%2) bass+=pos===3?7:ch[1]-ch[0];
        note('bass',bass,i,jazz && pos%2?.089:.162,-.06,jazz?.75:1.13);
      }
      function chord(t,gain,dur) {
        for(let j=1;j<=4;j++) note('key',key+ch[j],t+.009*j,gain*(1+.07*noise()),-.45+j*.072,dur);
      }
      if (!pos || (!waltz && pos===2)) {
        for(let j=1;j<=3;j++) note('pad',key+ch[j],i,.046,(j-2)*.73,waltz?2.45:1.53);
      }
      if(waltz && pos) chord(i,.039,.41);
      if(!waltz && pos%2) chord(i+(jazz && pos===3?.5:0),.040,.38);
      if(!waltz && !pos) chord(i,.023,.82);
      if(!pos || (!waltz && pos===2)) note('kick',0,i,.082);
      if(!waltz && pos%2) note('brush',0,i,.043,-.27);
      note(jazz?'hat':'sled',i%3,i,pos?.034:.048,.38);
      if(!waltz || pos===2) note(jazz?'hat':'sled',3+i%2,i+.5,jazz?.026:.038,-.44);
    }
    for(let i=0;i<length;i++){
      const l = left[i], r = right[i];
      if(i+1741<length) right[i+1741]+=l*.158;
      if(i+2369<length) left[i+2369]+=r*.173;
      if(i+4021<length) left[i+4021]+=l*.099;
      if(i+4591<length) right[i+4591]+=r*.108;
      left[i]=Math.tanh(1.7*l); right[i]=Math.tanh(1.7*r);
    }
    return audio;
  }
  function pause() {
    if (!source) return;
    const t=ctx.currentTime;
    offset=Math.max(0,t-start)%source.buffer.duration;
    bus.gain.cancelScheduledValues(t);
    bus.gain.setTargetAtTime(0,t,.012);
    source.stop(t+.075);
    source=null;
  }
  function ensureContext() {
    if (!ctx || ctx.state==='closed') ctx = new (window.AudioContext||window.webkitAudioContext)();
  }
  // A suspended context can leave resume() pending until the first tap.
  // Don't queue a silent loop or report playback while waiting for permission.
  function tryAutoplay(index) {
    ensureContext();
    return ctx.state==='running' ? play(index,true) : false;
  }
  function play(index=0,fresh=false) {
    if (!Number.isInteger(index) || !scores[index]) index=0;
    ensureContext();
    const ready = ctx.resume();
    pause();
    if(fresh || selected!==index)offset=0;
    selected=index;
    const audio = loops[index] || (loops[index]=arrange(index));
    const s = source = ctx.createBufferSource(), gain = bus = ctx.createGain();
    s.buffer=audio; s.loop=true; s.connect(gain); gain.connect(ctx.destination);
    s.onended=()=>{s.disconnect(); gain.disconnect(); s.onended=null};
    start=ctx.currentTime+.012;
    tempo=scores[index][0]/60;
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(volume,start+.035);
    s.start(start,offset);
    start-=offset;
    return ready;
  }
  function setVolume(value) {
    if(!Number.isFinite(value)) return;
    volume=Math.max(0,Math.min(1,value));
    if(source) {
      const t=ctx.currentTime;
      bus.gain.cancelScheduledValues(t);
      bus.gain.setTargetAtTime(volume,t,.022);
    }
  }
  function getBeat() { return source ? Math.max(0,ctx.currentTime-start)*tempo : 0 }
  return {play,tryAutoplay,pause,getBeat,setVolume};
}
