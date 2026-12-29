# Aryan Gupta · [aryg.dev](https://aryg.dev)

My engineering portfolio, built with HTML, CSS, and vanilla JavaScript. The six case studies cover embedded systems, computer architecture, AI, and web applications.

[Explore the projects](https://aryg.dev/#work) · [About me](https://aryg.dev/#about) · [Get in touch](https://aryg.dev/#contact)

[![Homepage in dark mode with a circular dial around my name](docs/screenshots/home.png)](https://aryg.dev)

## From dial to scroll indicator

As you scroll, the dial around my name unrolls into a ruler below the navigation. The blue marker tracks how far you’ve read. On a phone, a long page can move that marker less than a pixel at a time. I kept fractional positions so slow scrolling still looks smooth.

[![Light mode project grid with the dial unrolled above six illustrated project cards](docs/screenshots/projects.png)](https://aryg.dev/#work)

## Inside the projects

I wanted visitors to be able to try the engineering ideas themselves. You can [step through a UART stream](https://aryg.dev/projects/01) to see when the ESP32 sends a UDP packet, [change a mock order’s recovery plan](https://aryg.dev/projects/02), or [turn a virtual knob](https://aryg.dev/projects/03) and watch its 12-bit reading change.

<p align="center">
  <a href="https://aryg.dev/projects/03"><img src="docs/screenshots/adc.png" width="31%" alt="FPGA diagram tracing two knobs to an LED game"></a>
  <a href="https://aryg.dev/projects/04"><img src="docs/screenshots/lamp.png" width="31%" alt="Adaptive Desk Lamp introduction and hardware demo"></a>
  <a href="https://aryg.dev/projects/05"><img src="docs/screenshots/contour.png" width="31%" alt="RISC-V contour example highlighting 124 boundary pixels"></a>
</p>

The [Adaptive Desk Lamp](https://aryg.dev/projects/04) page shows the hardware and dashboard. The [RISC-V image processor](https://aryg.dev/projects/05) lets you compare the input, contour, and bounding box. [Jobseeker](https://aryg.dev/projects/06) follows an application from the candidate’s note to a recruiter conversation.

## Run locally

From the repository root, start a static server and open [localhost:8000](http://localhost:8000).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

There’s no dependency installation or build step. Cloudflare Pages deploys the site from `main`.

## How it’s built

| File | Responsibility |
| --- | --- |
| [index.html](index.html) | Homepage, project cards, and about tabs |
| [style.css](style.css) | Responsive layouts, light and dark themes, and reduced motion |
| [site.js](site.js) | Navigation, theme preference, scroll ruler, and résumé viewer |
| [instrument.js](instrument.js) | Canvas animation behind the opening dial |
| [projects/](projects/) | Six case studies, media, and [interactive examples](projects/examples.js) |

[Design and maintenance notes](docs/maintenance.md) cover the preview checklist, résumé assets, and deployment settings.
