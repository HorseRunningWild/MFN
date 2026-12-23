# MFN · Measuring motion with light

[English](https://horserunningwild.github.io/MFN/) · [中文](https://horserunningwild.github.io/MFN/?lang=zh) · [Paper](https://doi.org/10.1016/j.optlastec.2026.115225) · [Research code](https://github.com/HorseRunningWild/MFN-for-Micro-displacement-Measurement-)

This interactive companion to *Multimodal fusion network for micro-displacement measurement via Michelson interferometer* follows a laser through the instrument, explains why a smoothly moving mirror produces jumps in the phase reading, and shows how a short history of image statistics helps MFN recover the missing whole cycles.

## Explore the page

- **The setup** uses the author's Blender rendering. Select an optical component, play the four-stage beam tour, or enlarge the original image.
- **Phase jumps** pairs a mirror slider with simulated interference rings. Switch between the two returning waves and the wrapped displacement graph. The three preset distances are one full fringe period apart.
- **Image inputs** computes frame differences, log Fourier spectra and seven descriptors when expanded. Adjust simulated noise and contrast independently.
- **How MFN works** compares two motions across five frames. Toggle a motion-dependent disturbance to see the effect on measured pixel variance, then compare the fine distance and whole-cycle count.
- **Results and paper** give the reported ablation and test metrics, experiment conditions, original PDF, model repository, and BibTeX.

Use the language control to change languages. The page remembers this choice locally. A URL with `?lang=zh` or `?lang=en` takes precedence.

## What the demonstrations represent

The [research implementation](https://github.com/HorseRunningWild/MFN-for-Micro-displacement-Measurement-/blob/main/simulate_figure.py) uses a wavelength of 633.017 nm. A mirror displacement d changes the round-trip optical path by 2d, so the phase shift is 4πd/λ. The ideal image repeats every 316.5085 nm. All calculations use the full value before rounding for display.

The rings follow a simplified radial phase and Gaussian illumination model based on Eq. 4. The two histories advance by 0.25 and 1.25 cycles per step. The illustrative disturbance prescribes a larger transient loss of contrast for the larger step and adds synthetic noise. The graph computes variance from these frames. The step sizes and cycle counts are known inputs to the illustration. The browser does not run trained weights. Figure 7 of the paper supplies the measured comparison with and without the temporal branch.

## Run and deploy

Use Node.js 22. Run `npm install` and `npm run dev` for local development. Run `npm run build:pages` to type-check and build for the GitHub Pages path `/MFN/`. The workflow in [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml) publishes the contents of `dist/` on pushes to `main`.

See [Credits](CREDITS.md) for the article, artwork and font licenses.
