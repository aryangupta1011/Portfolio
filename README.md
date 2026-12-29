# Aryan Gupta — portfolio

Open index.html in a browser, or run the following from this directory and visit http://localhost:8000.

    python3 -m http.server 8000 --bind 127.0.0.1

No dependencies or build step are required. Edit index.html, style.css and site.js. The six case studies are static HTML in projects/. Edit the matching summaries in index.html and the SVG artwork in site.js.

## Current direction

Case studies use résumé details and explanatory animations. Keep media under projects/ and add only verified results and approved images.

- Keep the full-height opening centered on Aryan Gupta and his title. No portrait.
- Keep navigation familiar and visible. Visitors should be able to jump directly to projects, background and contact.
- Use motion to indicate interaction or reading progress. Respect reduced motion.
- Use neutral Apple-inspired light and dark themes with limited blue accents. Default to system appearance until the first click on the rotating toggle. site.js unrolls the dial into the scroll ruler. instrument.js draws the pointer field.

## Switching editors

Open this same folder in either editor. Save changes before switching and check git status and git diff before editing. Avoid concurrent edits to the same file. Commit coherent changes and update this README when a design decision changes.

## Preview checklist

Check desktop and phone widths, anchor navigation, project links, keyboard focus, appearance selector and reduced motion. Confirm the contact link opens an email draft.

## Résumé

The dialog uses projects/Aryan-Gupta-Resume.pdf and two rendered WebP pages for touch devices. Update both formats together. Check the public copy for private contact information before committing.

## Deployment

Cloudflare Pages deploys each push to main to https://aryg.dev from the Portfolio repository. GitHub Pages is disabled. The Cloudflare build command is:

    mkdir -p dist && cp -R index.html site.js instrument.js style.css projects dist/

The output directory is dist. Put project media under projects/ or extend the Cloudflare build command when adding new top-level assets. DNS for project subdomains is managed separately.

## Performance mode

Hold the center of the home dial for 2.6 seconds to enter or two seconds to exit (pointer or focused Space/Enter). Both modes share the same interactive dots. The gauge and segmented header replay OpenF1 Monaco 2026 lap 74 (session 11299, Lewis Hamilton, driver 44) at original speed using every fourth sample. Exit with Escape, the header close button or another hold. The mode is page-local. Reduced motion skips the pulse and continuous playback. The title and dots pulse in sequence over 335 ms, reversing on exit.
