// The dial rotates 40 degrees as the introduction scrolls away.
// The surrounding field responds to movement, then settles when the pointer stops.
(() => {
  const hero = document.querySelector(".hero");
  const canvas = hero.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let width, height, radius, ink, frame, start, visible = true;
  let x = -500, y = -500, targetX = x, targetY = y;


  const root = document.documentElement;
  const toggle = document.querySelector('.theme');
  const key = document.createElement('button');
  key.className = 'ignition';
  key.setAttribute('aria-label','Hold to toggle performance mode');
  hero.append(key);
  let active=false, holding=null, timer, speed=0, rpm=0, shift;
  // OpenF1 Monaco 2026, session 11299, car 44, lap 74. Every fourth sample at original lap time (ms, rpm, km/h).
  const lap=[[136,10460,265],[1496,7952,203],[2776,10339,115],[3736,10139,105],[5496,12182,172],[6495,11220,211],[7856,10820,240],[8736,11320,250],[9816,11662,258],[10656,11844,261],[12016,11293,188],[12735,10019,167],[13816,9720,154],[15096,9515,159],[16056,9616,133],[17216,11088,145],[18016,10979,180],[18776,11188,212],[19815,9519,160],[20736,9084,102],[21736,6941,79],[22656,7852,81],[23536,10744,109],[24616,8994,127],[25935,7170,64],[26976,5320,48],[27856,6807,51],[29256,10451,91],[30016,7724,86],[30856,7679,80],[31696,9403,98],[32496,10559,120],[33616,7542,83],[34416,8411,87],[35656,12325,129],[36576,11456,184],[37736,11866,225],[38736,11224,245],[39816,11635,258],[41456,10531,268],[42736,10792,274],[43736,8639,228],[44856,10949,125],[45576,8281,92],[46536,6014,72],[47416,6730,70],[48456,10785,109],[49696,11100,177],[50776,11565,221],[51776,10217,188],[53136,9978,159],[54096,10647,194],[55296,10194,225],[56496,10663,236],[57696,10174,166],[58776,9248,126],[59736,9195,118],[60536,11236,146],[61696,10457,200],[62696,9282,130],[63536,8357,85],[64456,7335,67],[65376,9303,67],[66576,10444,112],[67776,7537,83],[68816,8883,87],[70056,11163,144],[71136,10712,199],[72096,10493,231],[73336,11332,252],[74376,10907,263]];
  let epoch=0;
  const bar=document.createElement('span');
  bar.className='rev-bar';
  bar.setAttribute('aria-hidden','true');
  bar.innerHTML='<i></i><b></b>';
  document.querySelector('header').append(bar);
  function telemetry(time){
    const ms=reduced.matches?0:Math.max(0,time-epoch)%74643;
    let i=1;
    while(i<lap.length-1 && lap[i][0]<ms) i++;
    const a=lap[i-1],b=lap[i],u=Math.min(1,Math.max(0,(ms-a[0])/(b[0]-a[0])));
    rpm=Math.round(a[1]+u*(b[1]-a[1]));
    speed=Math.round(a[2]+u*(b[2]-a[2]));
    if(scrollY>height*.32){
      bar.firstChild.style.clipPath='inset(0 '+(100-rpm/140)+'% 0 0)';
      const label=speed+' km/h   '+Math.round(rpm/100)*100+' RPM';
      if(bar.lastChild.textContent!==label) bar.lastChild.textContent=label;
    }
  }
  let originalLabel;
  function cancel() {
    clearTimeout(timer);
    holding=null;
    schedule();
  }
  function begin(event) {
    if (holding || shift || scrollY>height*.12) return;
    holding={time:performance.now(),x:event.clientX,y:event.clientY};
    timer=setTimeout(switchMode,active ? 2000 : 2600);
    schedule();
  }
  key.onpointerdown=e=>{
    if(e.button!==0 || !e.isPrimary) return;
    key.setPointerCapture(e.pointerId);
    begin(e);
  };
  key.onpointermove=e=>{
    if(holding && Math.hypot(e.clientX-holding.x,e.clientY-holding.y)>15) cancel();
  };
  key.onpointerup=key.onpointercancel=key.onlostpointercapture=cancel;
  key.oncontextmenu=e=>e.preventDefault();
  key.onkeydown=e=>{
    if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat) begin(e);}
  };
  key.onkeyup=key.onblur=cancel;
  addEventListener('blur',cancel);
  addEventListener('keydown',e=>{
    if(e.key==='Escape' && !document.querySelector('dialog[open]')) {
      if(holding) cancel();
      else if(active) switchMode();
    }
  });
  toggle.addEventListener('click',e=>{
    if(active || shift){e.stopImmediatePropagation();switchMode();}
  },true);
  function scrollMode(){
    if(holding) cancel();
    if(active && reduced.matches) schedule();
    if(active) bar.style.opacity=Math.min(1,Math.max(0,(scrollY/height-.34)/.18));
  }
  addEventListener('scroll',scrollMode,{passive:true});

  async function switchMode(){
    if(shift) return;
    cancel();
    x=y=targetX=targetY=-500;
    const exiting=active;
    function apply(){
      active=!active;
      root.toggleAttribute('data-performance',active);
      if(active){originalLabel=toggle.title;epoch=performance.now();}
      toggle.title=active?'Exit performance mode':originalLabel;
      toggle.setAttribute('aria-label',toggle.title);
      scrollMode();
      resize();
      cancelAnimationFrame(frame);
      draw(performance.now());
    }
    if(reduced.matches){apply();return;}
    shift=true;
    root.setAttribute('data-shifting','');
    try {
      apply();
      // Send a small pulse from the lettering to the field, reversing on exit.
      const layers=[hero.querySelector('div'),canvas];
      if(exiting) layers.reverse();
      await Promise.all(layers.map((layer,i)=>layer.animate(
        [{scale:'1'},{scale:layer===canvas?'1.035':'1.018',offset:.28},{scale:'1'}],
        {duration:270,delay:i*65,easing:'ease-out'}
      ).finished));
    } finally {
      shift=false;
      root.removeAttribute('data-shifting');
    }
  }

  function lights(elapsed,cx,cy){
    if(active || elapsed<380) return;
    for(let i=0;i<5;i++){
      ctx.fillStyle=elapsed>=2230?'#34d975':i<=Math.floor((elapsed-380)/370)?'#ff3528':'#858585';
      ctx.beginPath();ctx.arc(cx+(i-2)*radius*.105,cy-radius*.52,radius*.03,0,7);ctx.fill();
    }
  }
  function drawGauge(cx,cy){
    ctx.save();
    ctx.translate(cx,cy);
    ctx.globalAlpha=1-Math.min(1,scrollY/(height*.32));
    ctx.textAlign='center';ctx.textBaseline='middle';
    const angle=t=>Math.PI*(.75+1.5*t);
    for(let i=0;i<=160;i++){
      const a=angle(i/160),major=i%20===0;
      const r=radius-(major?radius*.085:radius*.04);
      ctx.strokeStyle=i>140?'#ff453a':i*2<=speed?'#f5f7fa':'#454a52';
      ctx.lineWidth=major?3:1.5;
      ctx.beginPath();ctx.moveTo(r*Math.cos(a),r*Math.sin(a));
      ctx.lineTo(radius*Math.cos(a),radius*Math.sin(a));ctx.stroke();
      if(major){
        ctx.font='600 '+Math.max(10,radius*.053)+'px ui-monospace,monospace';
        ctx.fillStyle=i>140?'#ff594b':'#bdc3cb';
        ctx.fillText(i*2,Math.cos(a)*radius*.84,Math.sin(a)*radius*.84);
      }
    }
    ctx.strokeStyle='#ff453a';ctx.lineWidth=4;
    ctx.beginPath();ctx.arc(0,0,radius+6,angle(0),angle(speed/320));ctx.stroke();
    ctx.fillStyle='#ff594b';
    ctx.font='bold '+Math.max(12,radius*.073)+'px ui-monospace,monospace';
    ctx.fillText(speed+' km/h',0,radius*.5);
    ctx.font='500 '+Math.max(10,radius*.052)+'px ui-monospace,monospace';
    ctx.fillStyle='#bdc3cb';
    ctx.fillText(Math.round(rpm/100)*100+' RPM',0,radius*.62);
    ctx.restore();ctx.globalAlpha=1;
  }

  function schedule() {
    if (!frame && (visible || active)) frame = requestAnimationFrame(draw);
  }
  function resize() {
    width = hero.clientWidth;
    height = hero.clientHeight;
    radius = Math.min(height * .39, width * .42);
    hero.style.setProperty("--diameter", radius * 2 + "px");
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const css = getComputedStyle(hero);
    ink = css.getPropertyValue("--ink");
    schedule();
  }
  function draw(time) {
    frame = 0;
    start ??= time;
    const intro = reduced.matches ? 1 : Math.min(1, (time - start) / 1250);

    const cx = width / 2, cy = height * .465;

    x += (targetX - x) * .16;
    y += (targetY - y) * .16;
    if(active){
      telemetry(time);
      if(!reduced.matches) schedule();
      if(!visible) return;
    }
    ctx.clearRect(0,0,width,height);
    ctx.strokeStyle = ink;
    const light = !active && document.documentElement.dataset.theme === "light";
    ctx.lineWidth = light ? 1.6 : 1.45;
    const step = width < 600 ? 18 : 24;
    for (let a = step; a < width; a += step) {
      for (let b = step; b < height; b += step) {
        const dist = Math.hypot(a - cx, b - cy);

        const strength = reduced.matches ? 0 : Math.max(0, 1 - Math.hypot(a-x,b-y)/180);
        const ripple = Math.max(0, 1 - Math.abs(dist - intro * (width + height) * .68)/145) * (1-intro);
        const len = 1.75 + strength*12 + ripple*10;
        const angle = strength ? Math.atan2(y-b,x-a) : Math.atan2(b-cy,a-cx);
        ctx.globalAlpha = ((light ? .24 : .18) + strength*.47 + ripple*.28) * (dist < radius ? .78 : 1);
        ctx.beginPath();
        ctx.moveTo(a,b);
        ctx.lineTo(a+len*Math.cos(angle),b+len*Math.sin(angle));
        ctx.stroke();
      }
    }

    ctx.globalAlpha = 1;
    if(active) drawGauge(cx,cy);
    if(holding){
      lights(time-holding.time,cx,cy);
      schedule();
    }
    if (intro < 1 || Math.abs(x-targetX)+Math.abs(y-targetY) > .3) schedule();
  }

  hero.addEventListener("pointermove", event => {
    if (reduced.matches || event.pointerType === "touch") return;
    const bounds = hero.getBoundingClientRect();
    targetX = event.clientX - bounds.left;
    targetY = event.clientY - bounds.top;
    if (x < 0) { x = targetX; y = targetY; }
    schedule();
  });
  hero.addEventListener("pointerleave", () => { x = y = targetX = targetY = -500; schedule(); });
  new ResizeObserver(() => requestAnimationFrame(resize)).observe(hero);
  new MutationObserver(resize).observe(document.documentElement, {attributeFilter:["data-theme"]});
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }).observe(hero);
  reduced.addEventListener("change", schedule);

  resize();
})();
