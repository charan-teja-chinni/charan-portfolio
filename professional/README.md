# Professional Portfolio

A standalone, responsive portfolio for Chinni Charan Teja. This site lives entirely in `professional/`; the root portfolio is separate and is not changed by this project.

## Preview

https://charan-teja-chinni.github.io/charan-portfolio/professional/

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | Page content, sections, links and semantic structure |
| `style.css` | Theme, layout, responsive styles and animations |
| `script.js` | Theme toggle, mobile menu, scroll effects and small interactions |

## Run locally

Open `index.html` in a browser. There is no build step, package manager or JavaScript dependency to install.

## Customize

- Edit text and links in `index.html`.
- Change colors and typography variables at the top of `style.css`.
- Adjust interactions in `script.js`.
- Keep asset paths relative so the site works from this subdirectory.

## Features

- Responsive single-page layout.
- Dark and light themes; the choice is saved in the browser.
- Scroll progress and active navigation.
- Scroll reveal, orbit illustration and subtle hover motion.
- Custom cursor on desktop; native pointer behavior on touch devices.
- Reduced-motion support and keyboard focus styles.

## Deployment

GitHub Pages serves this folder from the repository's existing Pages deployment. No workflow or root-level configuration is required for this subdirectory.

## Maintenance notes

Keep this folder limited to the three site files and this README unless a real asset or feature needs its own file. Do not add generated build folders, dependency folders, duplicate stylesheets, or unused libraries.