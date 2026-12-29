const root = document.documentElement;
const project = document.body.dataset.project;
const home = project ? "../index.html" : "";

const get = selector => document.querySelector(selector);
const system = matchMedia("(prefers-color-scheme: dark)");

let preference = "system";
try { preference = localStorage.getItem("portfolio-theme") || preference; } catch {}
// Keep the selected mode when a local file preview opens another page.
const mode = new URLSearchParams(location.search).get("mode");
if (["dark", "light", "system"].includes(mode)) preference = mode;

get("header").innerHTML = `
  <div class="nav">
    <a class="logo" href="${home}#home" aria-label="Aryan Gupta home">AG.</a>
    <nav>
      <a href="${home}#work">Projects</a>
      <a href="${home}#about">About</a>
      <a href="#contact">Contact</a>
    </nav>
    <button class="theme" type="button">
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.7"/>
        <path d="M12 3a9 9 0 0 1 0 18Z"/>
      </svg>
    </button>
  </div><canvas class="scale" aria-hidden="true"></canvas><span class="rail" aria-hidden="true"><i></i></span>`;
document.body.id = 'top';
get("footer").innerHTML = `
  <h2>Get in touch</h2>
  <p>I’m currently exploring Summer 2027 opportunities. If you’re working on something interesting, I’d love to hear about it.</p>
  <div class="contact-links">
    <a href="mailto:gupta.aryan1011@gmail.com">gupta.aryan1011@gmail.com ↗</a>
    <a href="https://www.linkedin.com/in/aryangupta051011/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
    <button class="resume">View résumé</button>
  </div>
  <a class="to-top" href="#top">Back to top
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" aria-hidden="true">
      <circle cx="13" cy="13" r="12.5"/>
      <path d="M13 18.5V7.5M8.5 12L13 7.5 17.5 12" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  </a>`;

function appearance() {
  root.dataset.theme = preference === "system" ? (system.matches ? "dark" : "light") : preference;
  const toggle = get(".theme");
  toggle.title = root.dataset.theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
  toggle.setAttribute("aria-label", toggle.title);
  if (location.protocol === "file:") {
    for (const link of document.links) {
      if (link.protocol === "file:" && link.pathname !== location.pathname)
        link.search = "?mode=" + preference;
    }
  }
}
appearance();
system.onchange = appearance;
addEventListener("pageshow", event => {
  if (!event.persisted) return;
  try { preference = localStorage.getItem("portfolio-theme") || preference; } catch {}
  appearance();
});
get(".theme").onclick = () => {
  preference = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("portfolio-theme", preference); } catch {}
  if (location.search && location.protocol === "file:") {
    try { history.replaceState(null, "", location.pathname + "?mode=" + preference + location.hash); } catch {}
  }
  appearance();
};

// Sample the straight ruler and the remaining arc by distance, not by
// distributing the original dial's ticks across the viewport.
function drawScale() {
  const canvas = get(".scale");
  const hero = get(".hero");
  const ctx = canvas.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = n => Math.min(1, Math.max(0, n));
  const rail = get('.rail');
  const marker = rail.firstElementChild;
  const nativeScroll = CSS.supports('animation-timeline: scroll(root block)');
  const title = hero?.querySelector('div');
  const explore = get('.explore');
  rail.classList.toggle('native-progress',nativeScroll);
  let w,h,r,dpr,light,ink,titleHeight,distance,previous,pending;
  // Precompute tick positions once on phones. Scroll-driven transform and
  // opacity animations avoid repainting a full-height high-DPI canvas.
  const mobile = matchMedia('(max-width: 760px)');
  const ticks = document.createElement('div');
  ticks.className = 'dial-ticks';
  ticks.setAttribute('aria-hidden','true');
  canvas.before(ticks);
  let geometry = '', driven = false, effects = [];
  function buildTicks() {
    const use = nativeScroll && hero && mobile.matches && !reduce.matches && 'ScrollTimeline' in window &&
      CSS.supports('animation-range-end: 100px') && 'rangeEnd' in Animation.prototype;
    const key = use ? [w,h,titleHeight].join('/') : 'canvas';
    if (key === geometry) return;
    geometry = key;
    effects.forEach(effect => effect.cancel());
    effects = [];
    ticks.replaceChildren();
    driven = false;
    canvas.hidden = false;
    if (!use) return;
    try {
      const timeline = new ScrollTimeline({source:root,axis:'block'});
      const run = (element, frames) => {
        const effect = element.animate(frames,{timeline,fill:'both',rangeStart:'0px',rangeEnd:(h*.58)+'px'});
        effects.push(effect);
      };
      const half = w/2-8;
      const n = Math.max(40,Math.floor(w/70)*10);
      const steps = Array.from({length:41},(_,j) => {
        const t = j/40, top = (.465*h-r)*(1-t)+2*t;
        const radius = Math.max(18,r*(1-t)), pitch = Math.PI*r/n*(1-t)+10*t;
        const reach = half*t;
        const limit = reach/10+Math.PI*radius*(1-t)/pitch;
        return {t,top,radius,pitch,reach,limit};
      });
      for(let i=-n;i<n;i++) {
        const el = document.createElement('i');
        const index = Math.abs(i), sign = Math.sign(i);
        el.className = i%10===0 ? 'major' : i%5===0 ? 'mid' : '';
        ticks.append(el);
        run(el,steps.map(({top,radius,pitch,reach,limit,t})=>{
          const angle = Math.min(Math.PI, Math.max(0,index-reach/10)*pitch/radius);
          const x = w/2+sign*(Math.min(index*10,reach)+radius*Math.sin(angle));
          const y = top+radius*(1-Math.cos(angle));
          const opacity = clamp(limit-index+1) * (index*10>half ? clamp((1-t)*8) : 1);
          return {transform:'translate3d('+x+'px,'+y+'px,0) rotate('+(sign*angle)+'rad)',opacity};
        }));
      }
      run(title, steps.map(({t,top})=>({opacity:clamp((h*.465-titleHeight/2-h*.58*t-top-18)/Math.min(65,r*.45))})));

      canvas.hidden = true;
      driven = true;
    } catch {
      effects.forEach(effect=>effect.cancel());
      ticks.replaceChildren();
    }
  }
  function measure() {
    w = root.clientWidth;
    h = hero?.clientHeight || 1;
    r = Math.min(h*.39,w*.42);
    titleHeight = title?.offsetHeight || 0;
    distance = Math.max(1,root.scrollHeight-root.clientHeight);
    light = root.dataset.theme === 'light';
    ink = getComputedStyle(root).getPropertyValue('--ink');
    dpr = Math.min(devicePixelRatio,mobile.matches ? 1.5 : 2);
    cursor = null;
    rail.style.setProperty("--travel", (w-16)+"px");
    buildTicks();
    previous = undefined;
    queue();
  }
  // The marker has no leftward animation. Park it invisibly at the centre
  // until the dial has flattened, then reveal it at the current progress.
  let cursor = null, lastFrame = 0;
  function positionMarker(offset,time) {
    const reveal = hero ? clamp((offset-h*.58)/32) : 1;
    if (!reveal) {
      rail.style.visibility = 'hidden';
      rail.style.opacity = 0;
      cursor = null;
      marker.style.transform = 'translate3d('+((w-16)/2)+'px,0,0)';
      return;
    }
    // Native scroll timelines keep moving with a fling even when JS is busy.
    // On older phones smooth only small steps and cap the error below 1px.
    if (!nativeScroll || !mobile.matches) {
      const target = (w-16)*clamp(offset/distance);
      const delta = cursor === null ? Infinity : Math.abs(target-cursor);
      if (!mobile.matches || reduce.matches || delta >= 1 || delta < .005) {
        cursor = target;
      } else {
        const dt = Math.min(32, Math.max(1,time-lastFrame));
        cursor += (target-cursor)*(1-Math.exp(-dt/34));
        queue();
      }
      lastFrame = time;
      marker.style.transform = 'translate3d('+cursor+'px,0,0)';
    }
    rail.style.opacity = reveal;
    rail.style.visibility = 'visible';
  }
  function paint(time) {
    pending = false;
    const offset = Math.max(0,scrollY);
    const turn = hero ? clamp(offset/(h*.58)) : 1;
    const t = reduce.matches ? Number(turn===1) : turn;
    positionMarker(offset,time);
    if (explore) {
      const fade = clamp(offset / (h * .20));
      explore.style.opacity = reduce.matches ? Number(fade < 1) : 1 - fade;
      explore.style.visibility = fade === 1 ? 'hidden' : 'visible';
    }
    // Once unrolled the ticks are static. Only the marker needs to move.
    if (driven || previous === t) return;
    previous = t;
    const top = (.465*h-r)*(1-t) + 2*t;


    if (title) {
      const clearance = h*.465 - titleHeight/2 - offset - top - 18;
      title.style.opacity = reduce.matches ? 1 : clamp(clearance/Math.min(65,r*.45));
    }
    const height = t===1 ? 24 : h;
    const pixels = Math.round(w*dpr);
    if (canvas.width !== pixels || canvas.height !== Math.round(height*dpr)) {
      canvas.width = pixels;
      canvas.height = Math.round(height*dpr);
      canvas.style.height = height+'px';
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,height);
    ctx.strokeStyle = ink;
    const half = w/2 - 8;
    const pitch = 10; // CSS pixels, independent of viewport width and DPR
    const reach = half*t;
    const radius = Math.max(18, r*(1-t));
    const arc = Math.PI*radius*(1-t);
    const dialCount = Math.min(120,Math.max(40,Math.floor(w/70)*10));
    const arcPitch = Math.PI*r/dialCount*(1-t) + pitch*t;
    const limit = t === 0 ? dialCount : reach/pitch + arc/arcPitch;
    // Batch strokes by weight. Fade the two receding ends between tick counts.
    const count = t===1 ? Math.floor(limit) : Math.ceil(limit);
    const layers = [new Path2D(),new Path2D()];
    for(let i=-count;i<=count;i++) {
      if(i===count && t===0) continue;
      const index = Math.abs(i);
      const sign = Math.sign(i);
      const theta = Math.max(0,index-reach/pitch)*arcPitch/radius;
      const sin = Math.sin(theta), cos = Math.cos(theta);
      const x = w/2 + sign*(Math.min(index*pitch,reach) + radius*sin);
      const y = top + radius*(1-cos);
      const major = i%10===0;
      const length = major ? 16 : i%5===0 ? 10 : 5;
      const fade = clamp(limit-index+1);
      const line = fade<1 ? new Path2D() : layers[Number(major)];
      line.moveTo(x,y);
      line.lineTo(x-sign*length*sin,y+length*cos);
      if(fade<1) stroke(line,major,fade);
    }
    stroke(layers[0],false,1);
    stroke(layers[1],true,1);
  }
  function stroke(path,major,alpha) {
    ctx.globalAlpha = alpha * (major ? (light ? .76 : .64) : (light ? .38 : .30));
    ctx.lineWidth = major ? 1.65 : 1.2;
    ctx.stroke(path);
  }
  function queue() {

    if(!pending) pending = requestAnimationFrame(paint);
  }
  addEventListener('scroll',queue,{passive:true});
  const observer = new ResizeObserver(measure);
  observer.observe(document.body);
  if (title) observer.observe(title);
  addEventListener('resize', () => {
    if (root.clientWidth !== w || Math.min(devicePixelRatio,mobile.matches ? 1.5 : 2) !== dpr) measure();
    else distance = Math.max(1,root.scrollHeight-root.clientHeight);
    queue();
  });
  new MutationObserver(measure).observe(root,{attributeFilter:['data-theme']});
  reduce.addEventListener('change',measure);
  measure();
}
drawScale();

function resumeViewer() {
  const base = project ? '' : 'projects/';
  const file = base+'Aryan-Gupta-Resume.pdf';
  const dialog = document.createElement('dialog');
  dialog.className = 'viewer';
  dialog.setAttribute('aria-label','Aryan Gupta résumé');
  dialog.innerHTML = `<div class="tools">
    <a href="${file}" download="Aryan-Gupta-Resume.pdf">↓ Download</a>
    <span>Resume</span>
    <button autofocus>Close ×</button>
  </div><div class="document"></div>`;
  document.body.append(dialog);
  const pane = dialog.querySelector('.document');
  get('.resume').onclick = () => {
    dialog.showModal();
    if (navigator.pdfViewerEnabled && !matchMedia('(pointer:coarse)').matches) {
      pane.innerHTML = `<iframe title="Aryan Gupta résumé PDF" src="${file}#toolbar=0&navpanes=0&view=FitH"></iframe>`;
    } else {
      pane.innerHTML = `<button class="zoom">Zoom in</button>` +
        [1,2].map(n=>`<img src="${base}resume-${n}.webp" alt="Résumé page ${n} of 2">`).join('');
      const zoom = pane.querySelector('button');
      zoom.onclick = () => {
        zoom.textContent = pane.classList.toggle('large') ? 'Fit width' : 'Zoom in';
      };
    }
    pane.scrollTop = 0;
  };
  dialog.querySelector('.tools button').onclick = () => dialog.close();
  dialog.onclose = () => { pane.replaceChildren(); pane.classList.remove('large'); };
  dialog.onclick = event => { if(event.target===dialog) dialog.close(); };
}
resumeViewer();

// Schematic illustrations, independent of the text and navigation.
function drawing(id) {
  const path = (d, cls="") => `<path d="${d}" class="${cls}" pathLength="100"/>`;
  const pulse = d => path(d,"track") + path(d,"pulse");
  const dot = (x,y,r=4) => `<circle class="node" cx="${x}" cy="${y}" r="${r}"/>`;
  if (id==="01") return pulse("M46 27H172") + pulse("M172 43H46") +
    path("M15 17h31v36H15z M23 27h15v16H23z M22 12v5m9-5v5m9-5v5 M22 53v5m9-5v5m9-5v5 M172 19h40v30h-40z M192 49v6m-12 0h24") +
    path("M178 34h6l4-7 5 14 4-7h9 M163 23l6 4-6 4M55 39l-6 4 6 4","accent");
  if (id==="02") return [10,35,60].map(y=>
    pulse(`M37 ${y} C70 ${y} 73 35 110 35 S150 ${y} 183 ${y}`) +
    dot(37,y,6)+dot(183,y,6)).join("") + dot(110,35,12)+dot(110,35,5);
  if (id==="03") {
    const samples = Array.from({length:25},(_,i)=>Math.round(35-23*Math.sin(i*Math.PI/6)));
    const line = samples.map((y,i)=>i ? 'H'+(14+8*i)+'V'+y : 'M14 '+y).join("");
    return path("M14 35q24-48 48 0t48 0t48 0t48 0","track") +
      path(line,"accent reveal");
  }
  if (id==="04") return '<path class="beam" d="M126 28h26l26 33H100Z"/>' +
    path("M54 61H187M63 61q0-7 7-7h18q7 0 7 7M79 54 62 22 118 10 133 18M124 28q0-15 15-15t15 15Z")+
    dot(62,22)+path("M113 55l13-19m13 19V36m26 19-13-19","accent rays");
  if (id==="05") {
    const edge="M82 18H98V10H122V18H138V42H122V58H98V42H82Z";
    let grid="";
    for(let x=66;x<=154;x+=8) grid+="M"+x+" 2v64";
    for(let y=2;y<=66;y+=8) grid+="M66 "+y+"h88";
    return path(grid,"mesh")+path(edge,"track")+path(edge,"accent reveal")+path("M82 10h56v48H82Z","bounds");
  }
  return pulse("M55 35H95")+pulse("M125 35H165")+
    path("M19 13h36v44H19z M26 48q11-22 22 0 M95 24h30v19h-18l-8 6v-6h-4Z M165 23h36v24h-36z M165 23l18 14 18-14")+
    dot(37,28,6)+path("M102 32h15m-15 5h9","accent")+
    '<circle class="alert" cx="200" cy="22" r="5"/>';
}
for (const svg of document.querySelectorAll("[data-art]")) {
  svg.innerHTML = drawing(svg.dataset.art);
}

if (!project) {
  const visibility = new IntersectionObserver(entries => {
    for (const item of entries) item.target.classList.toggle('offscreen', !item.isIntersecting);
  });
  document.querySelectorAll('.card .preview').forEach(svg=>visibility.observe(svg));
  const topics = document.querySelectorAll(".topics button");
  for (const button of topics) {
    button.onclick = () => {
      for (const item of topics) {
        const selected = item === button;
        item.setAttribute("aria-pressed", String(selected));
        document.getElementById(item.getAttribute("aria-controls")).hidden = !selected;
      }
    };
  }
  const playback = new IntersectionObserver(([entry]) => {
    entry.target.classList.toggle("playing", entry.isIntersecting);
  });
  playback.observe(get(".stories"));
  const reveal = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      get("#about").classList.add("entered");
      reveal.disconnect();
    }
  }, {threshold: .25});
  reveal.observe(get("#about"));
}
