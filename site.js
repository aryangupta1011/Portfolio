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
  </div><div class="progress"></div>`;
get("footer").innerHTML = '<h2>Get in touch</h2><a href="mailto:gupta.aryan1011@gmail.com">gupta.aryan1011@gmail.com ↗</a>';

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

function progress() {
  const distance = root.scrollHeight - innerHeight;
  get(".progress").style.transform = "scaleX(" + (distance > 0 ? Math.min(1,Math.max(0,scrollY / distance)) : 0) + ")";
}
addEventListener("scroll", progress, {passive:true});
addEventListener("resize", progress);
progress();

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
  const reveal = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      get("#about").classList.add("entered");
      reveal.disconnect();
    }
  }, {threshold: .25});
  reveal.observe(get("#about"));
}
