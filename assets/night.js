(()=>{
  const root=document.getElementById('winter-night');
  const q=x=>root.querySelector(x),all=x=>[...root.querySelectorAll(x)];
  const screen=q('.night-screen'),panel=q('.night-panel'),shade=q('.night-scrim'),back=q('.night-return');
  const input=q('[type=text]'),greeting=q('.night-wish span'),toast=q('.night-toast');
  const labels={scene:'圣诞场景',mood:'氛围调节',wish:'写下圣诞心愿',album:'树上的相册',songs:'圣诞歌单',gift:'树下的礼物'};
  const songs=['Jingle Bells','We Wish You a Merry Christmas','Deck the Halls'];
  const names=['铃儿响叮当','祝你圣诞快乐','装饰大厅'];
  const views=['雪夜鎏金','壁炉暖冬','极光星树'];
  const gifts=['和身边的人合张影，把这场雪留在照片里。','一起唱完《铃儿响叮当》的副歌。','给最想念的人录一句圣诞快乐。','说一件今年想谢谢对方的小事。','让最小的乘客选下一首歌。','给新的一年选一个想一起去的地方。','给自己放一首歌的假，安静看雪。','闭上眼，许一个留到明年拆开的心愿。'];
  const mode={scene:1,snow:44,light:100,volume:42,sync:true,song:0};
  const music=createCarols(),winter=makeWinter(q('canvas'),mode,music,endShow);
  const rotate=q('.night-rotate'),toggle=q('.night-toggle'),photo=q('.night-photo img'),locket=q('.night-locket');
  const zoom=makePinch(screen,q('.night-world'),rotate,winter);
  const clockLabel=q('.night-until'),units=q('.night-units'),digits=all('.night-units b');
  function christmasTime(now){
    const december=now.getMonth()===11;
    if(december&&now.getDate()===25)return null;
    const year=now.getFullYear()+(december&&now.getDate()>25?1:0);
    const s=Math.ceil((new Date(year,11,25)-now)/1000);
    return [Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60];
  }
  let countdownTimer;
  function updateClock(){
    clearTimeout(countdownTimer);
    if(document.hidden||!root.isConnected)return;
    const now=new Date(),values=christmasTime(now);
    if(units.hidden!==!values){
      clockLabel.textContent=values?'距离圣诞节':'圣诞快乐';
      units.hidden=!values;
    }
    values?.forEach((value,i)=>{
      const text=String(value).padStart(2,'0');
      if(digits[i].textContent!==text)digits[i].textContent=text;
    });
    countdownTimer=setTimeout(updateClock,1005-now.getMilliseconds());
  }
  updateClock();
  document.addEventListener('visibilitychange',updateClock);
  window.addEventListener('pageshow',updateClock);
  let playing=false,gift=Math.floor(Math.random()*8),owner,fadeTimer,toastTime,mediaURL,serial=0;
  let wakeSource=null;
  function notify(s){
    clearTimeout(toastTime);toast.textContent=s;toast.hidden=false;
    toastTime=setTimeout(()=>toast.hidden=true,2400);
  }
  function save(){
    const snapshot={modelContent:{场景:views[mode.scene],音乐:names[mode.song],飘雪:mode.snow,亮度:mode.light,音乐律动:mode.sync},privateContent:{...mode}};
    window.openai?.setWidgetState?.(snapshot)?.catch(()=>{});
  }
  function restore(state){
    const s=state?.privateContent;
    if(s){
      for(const [key,min,max] of [['snow',0,100],['volume',0,100],['light',35,110],['scene',0,2],['song',0,2]]){
        if(!Number.isInteger(s[key])||s[key]<min||s[key]>max)continue;
        if(key==='song'&&playing&&mode.song!==s.song)stopMusic();
        mode[key]=s[key];
      }
      if(typeof s.sync==='boolean')mode.sync=s.sync;
    }
    render();
  }
  // The angled chalet already has firelight. Keep it until both remote
  // layers are available so a slow connection never leaves a black opening.
  const fire=q('.night-fire');
  function prepareFire(){
    if(!fire.dataset.layers)return;
    const urls=fire.dataset.layers.split(' ');
    delete fire.dataset.layers;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){
      return;
    }
    // Keep the CSS images in layout so they share the in-flight requests.
    fire.style.opacity='0';
    Promise.all(urls.map(url=>new Promise((resolve,reject)=>{
      const img=new Image();
      img.onload=()=>resolve(img);
      img.onerror=reject;
      img.src=url;
    }))).then(()=>{fire.style.opacity=''}).catch(()=>{
      // Retain the painted fire on failure and retry on the next visit.
      fire.dataset.layers=urls.join(' ');
    });
  }
  function render(){
    if(screen.dataset.theme!==String(mode.scene))zoom.reset();
    if(mode.scene===1)prepareFire();
    screen.dataset.theme=mode.scene;
    root.style.setProperty('--brightness',mode.light/100);
    rotate.hidden=mode.scene!==2;
    q('.night-hidden-gift').hidden=!rotate.hidden;
    q('.night-sync').checked=mode.sync;
    q('.night-weather').textContent=mode.scene===1?'窗外飘雪':'飘雪密度';
    for(const range of all('[data-val]')){
      const v=mode[range.dataset.val];
      if(range.valueAsNumber!==v)range.value=v;
      range.previousElementSibling.value=v+'%';
    }
    for(const b of all('[data-view]'))b.setAttribute('aria-pressed',mode.scene===+b.dataset.view);
    for(const b of all('[data-song]'))b.setAttribute('aria-pressed',mode.song===+b.dataset.song);
    toggle.setAttribute('aria-label',playing?'暂停音乐':'播放音乐');
    toggle.querySelector('use').setAttribute('href',playing?'#n8-pause':'#n8-play');
    q('.night-songtext strong').textContent=mode.song===1?'We Wish You…':songs[mode.song];
    q('.night-songtext small').textContent=names[mode.song];
    q('.night-track').setAttribute('aria-label',songs[mode.song]+'，歌单和音量');
    q('.night-art').style.filter='hue-rotate('+[0,153,213][mode.song]+'deg)';
    music.setVolume(mode.volume/100);
  }
  function stopMusic(){
    serial++;music.pause();playing=false;render();
  }
  async function play(index,fresh=false){
    const id=++serial;
    mode.song=index;playing=true;render();
    try{await music.play(index,fresh)}
    catch{
      if(serial===id){stopMusic();notify('当前环境无法播放音乐')}
    }
  }
  function newGift(){
    q('[data-box=gift] p').textContent=gifts[gift++%gifts.length];
  }
  function closePanel(){
    panel.hidden=shade.hidden=true;screen.classList.remove('panel-open');
    all('[data-open]').forEach(b=>b.setAttribute('aria-expanded',false));
    if(owner&&!owner.hidden)owner.focus({preventScroll:true});
  }
  function openPanel(b){
    owner=b;const id=b.dataset.open;
    if(id==='wish')input.value=greeting.textContent;
    if(id==='gift')newGift();
    q('h2').textContent=labels[id];
    for(const box of all('[data-box]'))box.hidden=box.dataset.box!==id;
    b.setAttribute('aria-expanded',true);screen.classList.add('panel-open');
    shade.hidden=panel.hidden=false;q('.night-close').focus({preventScroll:true});
  }
  function hideControls(start){
    wakeSource=start;
    for(const el of all('.night-chrome,.night-letter,.night-world'))el.inert=true;
    back.hidden=false;back.focus({preventScroll:true});
  }
  function endShow(){
    clearTimeout(fadeTimer);winter.stop();winter.immerse(false);
    screen.classList.remove('quiet','showing','no-title');
    for(const el of all('.night-chrome,.night-letter,.night-world'))el.inert=false;
    back.hidden=true;
    if(wakeSource)wakeSource.focus({preventScroll:true});
    wakeSource=null;
  }
  function startShow(){
    zoom.reset();
    hideControls(q('.night-start'));
    screen.classList.add('showing','no-title');
    play(mode.song,true);winter.show();
    back.setAttribute('aria-label','结束灯光秀');
    fadeTimer=setTimeout(()=>screen.classList.remove('no-title'),6360);
  }
  q('.night-start').onclick=startShow;
  q('.night-focus').onclick=e=>{
    hideControls(e.currentTarget);
    clearTimeout(toastTime);toast.hidden=true;
    screen.classList.add('quiet');
    winter.immerse(true);
    back.setAttribute('aria-label','轻触退出沉浸模式');
  };
  back.onclick=endShow;
  // Fullscreen and hiding the interface are independent, including on system exit.
  const fullButton=q('.night-full');
  const fullscreenElement=()=>document.fullscreenElement||document.webkitFullscreenElement;
  let requested=false, nativeActive=false;
  function fillPage(on){
    root.classList.toggle('night-fill',on);
    if(window.top===window)document.documentElement.classList.toggle('page-expanded',on);
    fullButton.setAttribute('aria-pressed',String(on));
    fullButton.setAttribute('aria-label',on?'退出全屏':'进入全屏');
    fullButton.querySelector('span').textContent=on?'退出全屏':'全屏';
    fullButton.querySelector('use').setAttribute('href',on?'#n8-restore':'#n8-full');
  }
  function closeFullscreen(){
    requested=false;
    if(fullscreenElement()!==root){fillPage(false);return}
    const exit=document.exitFullscreen||document.webkitExitFullscreen;
    const failed=()=>{
      if(fullscreenElement()===root){requested=true;notify('请用系统返回键退出全屏')}
      else fillPage(false);
    };
    try{exit.call(document)?.catch(failed)}catch{failed()}
  }
  function fallback(){
    if(!requested||fullscreenElement()===root||root.classList.contains('night-fill'))return;
    if(window.top!==window){
      requested=false;fillPage(false);
      notify('请打开独立页面体验全屏');
    }else{
      fillPage(true);notify('浏览器限制了全屏，已铺满页面');
    }
  }
  function syncFullscreen(){
    if(fullscreenElement()===root){
      if(!requested)return closeFullscreen();
      nativeActive=true;
      fillPage(true);
    }else if(nativeActive){
      requested=nativeActive=false;
      fillPage(false);
    }
  }
  document.addEventListener('fullscreenchange',syncFullscreen);
  document.addEventListener('webkitfullscreenchange',syncFullscreen);
  root.addEventListener('fullscreenerror',fallback);
  root.addEventListener('webkitfullscreenerror',fallback);
  fullButton.onclick=()=>{
    clearTimeout(toastTime);toast.hidden=true;
    if(requested||fullscreenElement()===root)return closeFullscreen();
    requested=true;
    try{
      if(root.requestFullscreen && document.fullscreenEnabled!==false){
        root.requestFullscreen({navigationUI:'hide'})?.then(syncFullscreen,fallback);
      }else if(root.webkitRequestFullscreen && document.webkitFullscreenEnabled!==false){
        root.webkitRequestFullscreen()?.then(syncFullscreen,fallback);
      }else fallback();
    }catch{fallback()}
  };
  for(const btn of all('[data-open]'))btn.onclick=()=>openPanel(btn);
  q('.night-close').onclick=shade.onclick=closePanel;
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(!panel.hidden)closePanel();
      else if(!back.hidden)endShow();
      else if(requested)closeFullscreen();
      else if(screen.classList.contains('zoomed'))zoom.reset();
    }
    if(!panel.hidden&&e.key==='Tab'){
      const controls=[...panel.querySelectorAll('button,input')].filter(el=>el.offsetWidth>0);
      if(e.shiftKey&&e.target===controls[0]){e.preventDefault();controls.at(-1).focus()}
      if(!e.shiftKey&&e.target===controls.at(-1)){e.preventDefault();controls[0].focus()}
    }
  });
  for(const b of all('[data-view]'))b.onclick=()=>{
    mode.scene=Number(b.dataset.view);render();closePanel();save();
    notify(mode.scene===2?'左右拖动旋转 · 双指缩放':'双指缩放 · 双击查看近景');
  };
  for(const b of all('[data-song]'))b.onclick=()=>{play(+b.dataset.song,true);closePanel();save()};
  for(const b of all('[data-skip]'))b.onclick=()=>{play((mode.song+Number(b.dataset.skip)+3)%3,true);save()};
  toggle.onclick=()=>playing?stopMusic():play(mode.song);
  for(const range of all('[data-val]')){
    range.oninput=()=>{mode[range.dataset.val]=range.valueAsNumber;render()};
    range.onchange=save;
  }
  q('.night-sync').onchange=e=>{mode.sync=e.target.checked;save()};
  all('.night-presets button').forEach(b=>b.onclick=()=>{input.value=b.textContent});
  function sendWish(){
    const value=input.value.trim();
    if(!value){input.focus();return}
    greeting.textContent=value;closePanel();winter.sparkle();
  }
  q('.night-send').onclick=sendWish;
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)sendWish()};
  q('.night-another').onclick=newGift;
  const picker=q('[type=file]');
  q('.night-pick').onclick=()=>picker.click();
  function setPhoto(url){
    if(mediaURL)URL.revokeObjectURL(mediaURL);
    mediaURL=url;
    photo.hidden=locket.hidden=q('.night-del').hidden=!url;
    q('.night-photo svg').style.display=url?'none':'';
    for(const el of [photo,q('.night-locket img')]){
      if(url)el.src=url;else el.removeAttribute('src');
    }
    q('.night-pick').textContent=url?'更换照片':'把照片挂上树';
    closePanel();
  }
  q('.night-del').onclick=()=>setPhoto(null);
  picker.onchange=()=>{
    const file=picker.files[0];if(!file)return;
    picker.value='';
    if(!file.type.startsWith('image/')||file.type==='image/svg+xml'){notify('请选择 JPG、PNG 或 WebP 照片');return}
    const url=URL.createObjectURL(file),img=new Image();
    img.onload=()=>{setPhoto(url);winter.sparkle()};
    img.onerror=()=>{URL.revokeObjectURL(url);notify('照片无法打开，请换一张试试')};
    img.src=url;
  };
  rotate.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')winter.turn(e.key==='ArrowLeft'?-.6:.6)};
  rotate.onclick=e=>{if(e.detail===0)winter.turn(.9)};
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){stopMusic();if(screen.classList.contains('showing'))endShow()}
  });
  restore(window.openai?.widgetState);
  window.addEventListener('openai:set_globals',e=>restore(e.detail?.globals?.widgetState));
  if(globalThis.Tweak){
    const tweak=new Tweak({container:root,onChange:render});
    tweak.addSlider(mode,'snow',{label:'飘雪密度',min:0,max:100,step:1,unit:'%'});
    tweak.addSlider(mode,'light',{label:'画面亮度',min:35,max:110,step:1,unit:'%'});
    tweak.addToggle(mode,'sync',{label:'树灯跟随音乐'});
  }
})();
