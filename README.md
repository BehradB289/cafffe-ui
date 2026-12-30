# Cafffe UI (v1.1)

**A Zero-Dependency, Zero-Build Sensory UI Toolkit built on Visual Brownian Noise ($1/f^2$), Bounded OKLCH Optics, RK4 Spring Physics, and Native LTR/RTL Accessibility.**

Created by **Behrad B2** · Open-Source under the **MIT License**.

---

## Live Demos (GitHub Pages)

- **Main Interactive Showcase & Production UI Kit:** `https://behradb289.github.io/cafffe-ui/`
- **Real-World School Management Admin Panel (Persian · RTL):** `https://behradb289.github.io/cafffe-ui/examples/school-fa.html`
- **Real-World School Management Admin Panel (English · LTR):** `https://behradb289.github.io/cafffe-ui/examples/school-en.html`

> Every path in `index.html` and `examples/*.html` is strictly relative (`./src/...` and `../src/...`), so deploying from the `main` branch root (`/`) on GitHub Pages works immediately with zero bundlers or CI build steps.

---

## Core Philosophy: Visual Brownian Noise ($1/f^2$)

1. **Zero Harsh Extremes:** Pure `#000000` and pure `#FFFFFF` are excluded. Luminance stays organically bounded in perceptual OKLCH (`L ≈ 0.16–0.95`) while enforcing WCAG AA text and interactive contrast across all three roasts (`dark`, `medium`, `light`).
2. **Four Tactile Materials:** *Thermal Steam Glass* (`.cafffe-glass`), *Cotton Book Paper* (`.cafffe-paper`), *Warm Matte Ceramic* (`.cafffe-ceramic`), and *Botanical Subsurface Leaf* (`.cafffe-leaf-glow`).
3. **Interruptible RK4 Spring Motion:** Continuous 4th-order Runge-Kutta spring-damper physics (`viscous-fluid`, `raindrop-tension`, `heavy-paper`) that sleeps automatically at 0% idle CPU once settled.
4. **Opt-In Sensory Effects & Auto-Lite:** Rain audio, glass raindrops, foliage shadows, and the 3D Conservatory are **OFF by default** (0% idle CPU/GPU). On mobile or low-power devices (`< 768px`, `<= 4` CPU cores, `<= 4 GB` RAM, or `Save-Data`), Auto-Lite trims blur and animation cadence automatically and always respects `prefers-reduced-motion`.

---

## Quick Start (Zero Build Step)

Drop two lines into any HTML file—no `npm`, no React, no Tailwind, no build step:

```html
<!doctype html>
<html lang="fa" dir="rtl" data-roast="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="stylesheet" href="./src/cafffe.css" />
  </head>
  <body>
    <main class="cafffe-paper" style="max-inline-size:48rem;margin:2rem auto;padding:1.5rem;">
      <h1 class="cafffe-h1">خوش آمدید به Cafffe UI</h1>
      <button type="button" class="cafffe-btn cafffe-btn--primary">ثبت اطلاعات</button>
    </main>

    <script type="module">
      import { initCafffe } from './src/cafffe.js';

      // Audio, raindrops, foliage, and 3D stay OFF by default until opted in
      const cafffe = initCafffe({
        roast: { initialRoast: 'dark' },
        atmosphere: { rain: false, foliage: false, breath: false },
      });

      cafffe.toast({ tone: 'sprout', title: 'آماده استفاده', description: 'بدون وابستگی و بدون بیلد.' });
    </script>
  </body>
</html>
```

---

## Module Size & Performance Cost

All byte counts below are measured directly from the unminified source files (zero external dependencies):

| Module | File Path | Raw Size | Default State | Runtime CPU / GPU Cost | Auto-Lite / Reduced Motion |
| --- | --- | ---: | --- | --- | --- |
| Unified CSS Entry | `src/cafffe.css` | 0.4 KB | Active | Static CSS | — |
| Perceptual OKLCH Tokens | `src/core/cafffe-tokens.css` | 14.0 KB | Active | 0% idle | Instant transitions when reduced |
| 4 Tactile Materials | `src/core/cafffe-materials.css` | 7.5 KB | Active | Static / low blur | Auto-Lite trims heavy `backdrop-filter` |
| Editorial & RTL Typography | `src/core/cafffe-glyphs.css` | 5.4 KB | Active | 0% idle | Native Persian/RTL cursive fallback |
| Tactile Controls CSS | `src/components/cafffe-controls.css` | 17.2 KB | Active | Event-driven only | Respects `prefers-reduced-motion` |
| Spatial Layout CSS | `src/components/cafffe-layout.css` | 10.4 KB | Active | Event-driven only | Instant folio open when reduced |
| Production UI Kit CSS | `src/components/cafffe-ui.css` | 26.5 KB | Active | 0% idle | Disables shimmer/blur in lite/reduced |
| Unified JS Entry | `src/cafffe.js` | 3.3 KB | Active | Boot-time only | — |
| Roast & Circadian Engine | `src/engine/cafffe-roast.js` | 7.4 KB | Active | Event-driven only | Instant switch when reduced |
| RK4 Spring Engine | `src/engine/cafffe-motion.js` | 9.5 KB | Active | **0% idle** (sleeps at rest) | Snaps cleanly when reduced |
| 31 Organic SVG Icons | `src/engine/cafffe-icons.js` | 7.0 KB | Active | 0% idle (inline SVG) | — |
| Controls / Layout / UI JS | `src/components/cafffe-*.js` | 38.3 KB | Active | Event-driven only | Full keyboard & ARIA support |
| **Opt-In Atmosphere Engine** | `src/engine/cafffe-atmosphere.js` | 16.8 KB | **OFF by default** | **0% idle** (lazy canvas) | Auto-Lite: 6 drops, 1x DPR, ~18fps |
| **Opt-In Web Audio Rain** | `src/engine/cafffe-acoustics.js` | 11.9 KB | **OFF by default** | **0% idle** (no AudioContext) | Created only on user click |
| **Opt-In 3D Conservatory** | `src/showcase/cafffe-3d-studio.js` | 37.7 KB | **OFF by default** | **0% idle** (lazy import) | Stop button frees WebGL GPU memory |

**Core Framework Subtotal (always-on UI without opt-in sensory engines):** `81.4 KB` CSS + `65.6 KB` JS raw (~`28 KB` total gzipped).

---

## Component Catalog

| Component | Primary Class / Attribute | Keyboard & Accessibility | States & Features |
| --- | --- | --- | --- |
| **Data Table** | `.cafffe-table-wrap`, `.cafffe-table`, `.cafffe-sort-btn` | `aria-sort`, focusable header sort buttons | Sticky header, numeric alignment, RTL/LTR logical borders, Skeleton/Empty/Error |
| **Form Controls** | `.cafffe-field`, `.cafffe-control`, `.cafffe-select`, `.cafffe-textarea` | `<label>`, `aria-describedby`, `role="alert"` | Helper text, `data-invalid="true"` error ring & message, `validateFormValues()` |
| **Checkbox & Radio** | `.cafffe-checkbox`, `.cafffe-radio`, `.cafffe-choice-group` | Native `<input>` Tab/Space/Arrows | Custom organic tick & ceramic fill, WCAG AA focus ring |
| **Dropdown Menu** | `[data-cafffe-dropdown]`, `.cafffe-menu`, `.cafffe-menu-item` | `ArrowUp`/`Down`, `Home`/`End`, `Escape`, `aria-expanded` | Auto-close on outside click/Escape, danger item variant |
| **Tabs** | `[data-cafffe-tabs]`, `.cafffe-tablist`, `.cafffe-tab` | `ArrowLeft`/`Right` (RTL-aware), `Home`/`End`, roving `tabindex` | RK4 Viscous Fluid spring indicator |
| **Accordion** | `[data-cafffe-accordion]`, `.cafffe-accordion-item` | `aria-expanded`, `aria-controls`, `role="region"` | Smooth CSS grid height animation, single or multi-open |
| **Badges** | `.cafffe-badge`, `.cafffe-badge--sprout/honey/berry/rain` | Semantic status text + optional dot | Soft bounded OKLCH tones with AA contrast |
| **Avatars** | `.cafffe-avatar`, `.cafffe-avatar-group` | `data-status="online\|away\|busy"` | Small/default/large sizes, overlapping ceramic stack |
| **Progress Bars** | `.cafffe-progress`, `.cafffe-progress-bar` | `role="progressbar"`, `aria-valuenow` | Determinate & indeterminate, Leaf/Honey/Berry tones |
| **Universal States** | `.cafffe-spinner`, `.cafffe-skeleton`, `.cafffe-alert`, `.cafffe-empty` | `role="status"`, `role="alert"`, `aria-busy` | Brownian warm shimmer skeleton, retryable error banner, empty card |
| **Tactile Primitives** | `.cafffe-btn`, `.cafffe-toggle`, `.cafffe-slider`, `.cafffe-segment` | `role="switch"`, native `<input type="range">` | Crema diffusion ripple, gooey raindrop toggle, magnetic snap slider |
| **Spatial & Overlays** | `.cafffe-dock`, `.cafffe-modal-backdrop`, `cafffe.toast()` | Focus trap + `Escape` on modal, `aria-live` toasts | Heavy Paper Folio Modal, stackable Coaster Toasts |

---

## Component Usage Examples

### 1. Sticky Sortable Data Table

```html
<div class="cafffe-table-wrap">
  <table class="cafffe-table">
    <thead>
      <tr>
        <th aria-sort="ascending">
          <button type="button" class="cafffe-sort-btn">Name</button>
        </th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Sara Rezaei</td>
        <td><span class="cafffe-badge cafffe-badge--sprout">Active</span></td>
      </tr>
    </tbody>
  </table>
</div>
```

```js
import { sortTableRows } from './src/cafffe.js';
const sorted = sortTableRows(rows, 'gpa', 'desc', 'fa');
```

### 2. Accessible Form Field (Input, Select, Checkbox, Radio, Textarea, Helper & Error)

```html
<div class="cafffe-field" data-invalid="true">
  <label class="cafffe-label" for="student-name">
    Full Name <span class="cafffe-required">*</span>
  </label>
  <input id="student-name" class="cafffe-control" type="text" aria-describedby="name-help name-err" />
  <span id="name-help" class="cafffe-helper">Enter legal student name.</span>
  <span id="name-err" class="cafffe-error-msg" role="alert">Please enter at least 3 characters.</span>
</div>

<select class="cafffe-select" aria-label="Grade">
  <option value="12">Grade 12</option>
</select>

<label class="cafffe-checkbox"><input type="checkbox" checked /><span>Library Pass</span></label>
<label class="cafffe-radio"><input type="radio" name="track" value="math" /><span>Mathematics</span></label>
<textarea class="cafffe-textarea" rows="3" placeholder="Advisor notes..."></textarea>
```

### 3. Dropdown Menu

```html
<div class="cafffe-dropdown" data-cafffe-dropdown>
  <button type="button" class="cafffe-btn cafffe-btn--ceramic cafffe-btn--sm" data-cafffe-dropdown-trigger aria-haspopup="menu" aria-expanded="false">
    Actions
  </button>
  <div class="cafffe-menu" role="menu">
    <button type="button" class="cafffe-menu-item" role="menuitem">Edit</button>
    <div class="cafffe-menu-divider" role="separator"></div>
    <button type="button" class="cafffe-menu-item cafffe-menu-item--danger" role="menuitem">Delete</button>
  </div>
</div>
```

### 4. Tabs (RK4 Spring Indicator + RTL Arrow Navigation)

```html
<div class="cafffe-tabs" data-cafffe-tabs>
  <div class="cafffe-tablist" role="tablist">
    <span class="cafffe-tab-indicator" aria-hidden="true"></span>
    <button type="button" class="cafffe-tab" role="tab" aria-selected="true" aria-controls="p1">Roster</button>
    <button type="button" class="cafffe-tab" role="tab" aria-selected="false" aria-controls="p2">Enroll</button>
  </div>
  <section id="p1" class="cafffe-tab-panel" role="tabpanel">Roster content</section>
  <section id="p2" class="cafffe-tab-panel" role="tabpanel" hidden>Enrollment form</section>
</div>
```

### 5. Accordion

```html
<div class="cafffe-accordion" data-cafffe-accordion>
  <div class="cafffe-accordion-item" data-open="true">
    <button type="button" class="cafffe-accordion-trigger" aria-expanded="true" aria-controls="a1">
      <span>Is Cafffe UI zero-dependency?</span>
      <span class="cafffe-accordion-chevron" data-cafffe-icon="chevron-down"></span>
    </button>
    <div id="a1" class="cafffe-accordion-panel" role="region">
      <div class="cafffe-accordion-body">Yes—pure vanilla CSS3 and ES Modules.</div>
    </div>
  </div>
</div>
```

### 6. Badges, Avatars, Progress & Universal States (Loading, Skeleton, Error, Empty)

```html
<span class="cafffe-badge cafffe-badge--honey">Honors</span>
<span class="cafffe-avatar" data-status="online">BB</span>
<span class="cafffe-spinner" role="status" aria-label="Loading"></span>

<div class="cafffe-progress" role="progressbar" aria-valuenow="82" aria-valuemin="0" aria-valuemax="100">
  <div class="cafffe-progress-bar" style="inline-size:82%;"></div>
</div>

<!-- Skeleton -->
<div class="cafffe-skeleton-stack" aria-busy="true">
  <div class="cafffe-skeleton cafffe-skeleton--title"></div>
  <div class="cafffe-skeleton cafffe-skeleton--row"></div>
</div>

<!-- Error Alert -->
<div class="cafffe-alert cafffe-alert--berry" role="alert">
  <div class="cafffe-alert-body">
    <div class="cafffe-alert-title">Sync interrupted</div>
    <p class="cafffe-alert-desc">Please retry when back online.</p>
  </div>
</div>

<!-- Empty State -->
<div class="cafffe-empty">
  <div class="cafffe-empty-title">No records found</div>
  <p class="cafffe-empty-desc">Try clearing filters or adding a new entry.</p>
</div>
```

---

## Deploying to GitHub Pages (1-Click, Root of `main`)

1. Push this repository to `https://github.com/BehradB289/cafffe-ui` on branch `main`.
2. Open **Settings → Pages → Build and deployment**.
3. Set **Source** to `Deploy from a branch`, **Branch** to `main`, and **Folder** to `/ (root)`.
4. Save. Within ~30 seconds, your showcase and real-world Persian RTL / English LTR school panels are live with zero build pipeline.

---

## License & Attribution

Released under the **MIT License** — Copyright © 2026 **Behrad B2**.
You are free to use, modify, distribute, and build commercial or open-source projects with Cafffe UI provided the copyright notice (`Behrad B2`) and license text in [`LICENSE`](./LICENSE) are preserved.
