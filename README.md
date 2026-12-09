# MFN — Multimodal Fusion Network

Interactive research project page for:

**Multimodal fusion network for micro-displacement measurement via Michelson interferometer**  
Optics & Laser Technology 201 (2026), article 115225.  
DOI: https://doi.org/10.1016/j.optlastec.2026.115225

## Run locally

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

## What is implemented

- Responsive editorial project page with desktop and mobile navigation.
- Synthetic Michelson interferograms generated locally from the paper's optical model.
- Interactive displacement, noise, and contrast controls with three presets and a displacement scan.
- Raw, frame-difference, and centered log-scaled 2D FFT visualizations.
- Seven numerical descriptors computed from each synthetic frame.
- Algebraic decomposition of displacement into integer order `n` and fractional order `κ`.
- Interactive architecture and evidence sections using values checked against the paper.
- BibTeX copy and download actions.
- Installable PWA shell; navigation requests remain network-only.

## Important boundary

The live lab is a **principle demonstration, not MFN inference**. No trained model weights, recorded activations, or experimental sequences were supplied. The displayed `n` and `κ` are computed directly from the selected displacement. All synthetic visuals are labeled accordingly in the interface.

The noise chart plots HAA at 100 nm only as the lower bound of the paper's reported `>100 nm` result. No complete experimental curves were digitized or invented.

## Stack

React, TypeScript, Vite, Tailwind CSS, FFT.js, Recharts, Lucide icons, and vite-plugin-pwa. Fonts are bundled locally; the running page makes no external asset requests.

## GitHub Pages

The project site is configured for this address:

https://horserunningwild.github.io/MFN/

To activate deployment, move the prepared `deploy-pages.yml` file to `.github/workflows/deploy-pages.yml` and commit that change in GitHub. The workflow then builds and publishes the site automatically on every push to `main`; it also supports manual runs from the Actions tab.

Run `npm run build:pages` to test the same build locally. Fonts are embedded in the CSS so the deployment contains no binary assets.

## Repository

https://github.com/HorseRunningWild/MFN
