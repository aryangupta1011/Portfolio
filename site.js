const root = document.documentElement;
const project = document.body.dataset.project;
const home = project ? "../index.html" : "";
const ids = ["01", "02", "03"];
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

function media(label, icon = "photo") {
  const shape = icon === "photo"
    ? '<rect x="2" y="5" width="28" height="22" rx="4"/><circle cx="11" cy="12" r="2"/><path d="m3 23 7-5 4 3 7-7 9 8"/>'
    : '<circle cx="16" cy="16" r="14"/><path d="m13 10 9 6-9 6Z"/>';
  return `<div class="media"><svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true">${shape}</svg>${label}</div>`;
}

if (!project) {
  get(".grid").innerHTML = ids.map(id => `
    <a class="card" href="projects/${id}.html">
      ${preview(id)}
      <div class="summary">
        <h3>Project ${id}</h3>
        <p>[What it does and who it helps.] [How it works and the result.]</p>
        <span class="more">View project <b>→</b></span>
      </div>
    </a>`).join("");
} else {
  const next = ids[(ids.indexOf(project) + 1) % ids.length];
  const block = heading => `<section class="copy"><h2>${heading}</h2>
    <div class="lines" aria-label="Text placeholder"></div></section>`;
  get("main").innerHTML = `<article>
    <a class="back" href="${home}#work">← All projects</a>
    <h1>Project ${project}</h1>
    <p>Short project description</p>
    ${media("Project image")}
    ${block("Overview")}
    ${block("My contribution")}
    <div class="gallery">${media("Detail image")}${media("Detail image")}</div>
    ${block("Technical approach")}
    ${media("Video placeholder", "video")}
    ${block("Results and reflections")}
    <a class="next" href="${next}.html">Next project <b>→</b></a>
  </article>`;
}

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

// Inline motion studies for the three placeholder cards.
function preview(id) {
  const trace = path => `<path class="track" d="${path}"/>
    <path class="pulse" pathLength="100" d="${path}"/>`;
  const drawings = {
    "01": trace("M4 35H38L49 24L63 48L78 7L95 63L109 23L119 35H146L155 29L165 41L175 35H216"),
    "02": [-1,0,1].map(i => trace(`M15 35 C69 35 55 ${35+i*26} 110 ${35+i*26} S161 35 205 35`)).join("") +
      [[15,35],[110,9],[110,35],[110,61],[205,35]].map(([x,y]) =>
        `<circle class="node" cx="${x}" cy="${y}" r="5"/>`).join(""),
    "03": [-1,0,1].map(i => `<g transform="translate(0 ${i*10})">
      <path class="slice" style="--shift:${i*7}px" d="M50 35 110 19 170 35 110 51Z"/></g>`).join("")
  };
  return `<svg class="preview" viewBox="0 0 220 70" aria-hidden="true">${drawings[id]}</svg>`;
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
