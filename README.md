# Cafffe UI (v1.0)

**A zero-dependency, open-source Sensory UI Framework sculpted around Visual Brownian Noise ($1/f^2$), perceptual OKLCH optics, interruptible RK4 spring physics, and procedural Web Audio acoustics.**

---

## Philosophy: Visual Brownian Noise ($1/f^2$)

In acoustics, Brownian noise attenuates harsh high-frequency hiss and concentrates energy in deep, warm, soothing low frequencies. **Cafffe UI** translates that exact spectral discipline into visual and tactile software craft:

1. **Zero Harsh Extremes** — Pure `#000000` and pure `#FFFFFF` are strictly forbidden. All luminance stays organically bounded in perceptual `oklch()` (`L = 0.16` to `L = 0.95`) while honoring strict WCAG AA contrast across Dark, Medium, and Light roasts.
2. **Zero Sharp Transitions** — No linear robotic easing, no sharp corners, no garish neon accents. Motion is solved numerically with 4th-order Runge-Kutta (`RK4`) spring-damper physics.
3. **Four Tactile Materials** — Every surface physically inhabits *Thermal Steam Glass*, *Cotton Book Paper*, *Warm Matte Ceramic*, or *Botanical Subsurface Leaf*.

---

## Repository Architecture

```text
cafffe-ui/
├── LICENSE                         # Full MIT License
├── README.md                       # Documentation, philosophy & GitHub Pages guide
├── index.html                      # Flagship Sensory Playground & Showcase
├── server.ts                       # Optional full-stack server (Gemini Embedding-2 & Carbon)
└── src/
    ├── cafffe.css                  # Unified CSS entry point importing all @layer files
    ├── cafffe.js                   # Unified ES Module entry point initializing all 8 packs
    ├── core/
    │   ├── cafffe-tokens.css       # PACK 1: Perceptual OKLCH Tokens, 3 Roasts & Houdini @property
    │   ├── cafffe-materials.css    # PACK 2: Steam Glass, Cotton Paper, Ceramic & Botanical Leaf
    │   └── cafffe-glyphs.css       # PACK 5a: Editorial Book Typography Scale & Logical RTL/LTR
    ├── engine/
    │   ├── cafffe-roast.js         # PACK 1b: Roast Switcher, Circadian Auto-Tuning & Swirl Morph
    │   ├── cafffe-motion.js        # PACK 3: Interruptible RK4 Spring-Damper Physics Engine
    │   ├── cafffe-atmosphere.js    # PACK 4: Dappled Foliage, Glass Raindrops & Thermal Wipe
    │   ├── cafffe-icons.js         # PACK 5b: 18 Custom Organic SVG Vector Icons (Zero Emojis)
    │   └── cafffe-acoustics.js     # PACK 8: Pure Web Audio Brownian Rain & Micro-Foley Engine
    ├── components/
    │   ├── cafffe-controls.css     # PACK 6a: Tactile Control Styles
    │   ├── cafffe-controls.js      # PACK 6b: Crema Press, Gooey Toggle, Pour-Over Slider, Paper Input
    │   ├── cafffe-layout.css       # PACK 7a: Layout & Spatial Surface Styles
    │   └── cafffe-layout.js        # PACK 7b: Condensation Card, Steam Dock, Folio Modal, Coasters
    └── showcase/
        ├── cafffe-3d-studio.js     # Three.js 3D Tactile Material Conservatory
        ├── cafffe-showcase.css     # Showcase editorial layout
        └── cafffe-showcase.js      # Showcase interactive controller
```

---

## Quick Start (Zero Build Steps)

Include `src/cafffe.css` and initialize `src/cafffe.js` as a native ES module:

```html
<!doctype html>
<html lang="en" data-roast="dark" dir="ltr">
  <head>
    <link rel="stylesheet" href="./src/cafffe.css" />
  </head>
  <body>
    <article class="cafffe-glass cafffe-condensation">
      <div class="cafffe-card-content">
        <h2 class="cafffe-h2">Midnight Rainy Café</h2>
        <button class="cafffe-btn cafffe-btn--primary">Brew Pour-Over</button>
      </div>
    </article>

    <script type="module">
      import { initCafffe } from './src/cafffe.js';
      const cafffe = initCafffe({ roast: { initialRoast: 'dark' } });
      cafffe.toast({ tone: 'sprout', title: 'Steeped & Ready' });
    </script>
  </body>
</html>
```

---

## API Reference

| Engine | Key Methods & Tokens |
| :--- | :--- |
| **Pack 1 — Roast & Optics** | `cafffe.roast.setRoast('dark' \| 'medium' \| 'light', { event })`, `setCircadian(true)`, `setWarmth(-10..10)`, `setSteam(0..1.5)`, `setDirection('ltr' \| 'rtl')` |
| **Pack 2 — Materials** | `.cafffe-glass`, `.cafffe-paper`, `.cafffe-ceramic`, `.cafffe-leaf-glow` |
| **Pack 3 — RK4 Motion** | `cafffe.motion.createSpring(0, { profile: 'viscous-fluid' \| 'raindrop-tension' \| 'heavy-paper', onUpdate })` |
| **Pack 4 — Atmosphere** | `cafffe.atmosphere.setRain(bool)`, `setFoliage(bool)`, `setBreath(bool)`, `.cafffe-condensation` |
| **Pack 5 — Glyphs & Icons** | `[data-cafffe-icon="fern-leaf"]`, `renderIconSVG(name)`, `hydrateIcons(root)` |
| **Pack 6 — Controls** | `.cafffe-btn` (`--primary`, `--ceramic`, `--glass`, `--paper`), `.cafffe-toggle`, `.cafffe-slider`, `.cafffe-input` |
| **Pack 7 — Layout** | `.cafffe-dock`, `.cafffe-modal-backdrop`, `cafffe.openModal(id)`, `cafffe.toast({ tone, title, description })` |
| **Pack 8 — Acoustics** | `cafffe.acoustics.toggle()`, `setAmbienceVolume(0..1)`, `setFoleyVolume(0..1)`, `playFoley('ceramic-tap' \| 'paper-brush' \| 'droplet-blip')` |

---

## 1-Click GitHub Pages Guide

The core framework (`src/cafffe.css`, `src/cafffe.js`, `src/core/*`, `src/engine/*`, `src/components/*`) requires zero build tooling:

1. Push the repository to GitHub.
2. Open **Settings → Pages → Build and deployment**.
3. Set **Source** to **Deploy from a branch**, pick `main` and `/ (root)`, and click **Save**.
4. Your live Sensory Playground publishes automatically at `https://<username>.github.io/<repo>/`.

---

## License

MIT © 2026 Cafffe UI Contributors.
