<div align="center">

**English** &nbsp;|&nbsp; [فارسی](README.fa.md)

<img src="assets/hero.svg" alt="Cafffe UI — coffee-inspired CSS and JS theme pack" width="100%" />

# ☕ Cafffe UI

### A coffee-inspired, zero-dependency CSS + JavaScript theme pack & component kit

**Visual Brownian Noise · Bounded OKLCH optics · RK4 spring motion · Native LTR/RTL**

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=20&duration=2600&pause=700&color=E8A54B&center=true&vCenter=true&width=640&lines=Brew+beautiful+interfaces+%E2%98%95;Three+roasts%3A+dark+%C2%B7+medium+%C2%B7+light;RK4+spring+motion%2C+zero+dependencies" alt="Animated tagline" />

[![Live Demo](https://img.shields.io/badge/%E2%96%B6_LIVE_DEMO-Open_Showcase-e8a54b?style=for-the-badge)](https://behradb289.github.io/cafffe-ui/)
[![Examples](https://img.shields.io/badge/%E2%9C%A8_Examples-View-6b3517?style=for-the-badge)](examples/)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/BehradB289/cafffe-ui)
[![License](https://img.shields.io/badge/License-MIT_with_Attribution-2b160b?style=for-the-badge)](LICENSE)

![Version](https://img.shields.io/badge/version-1.1.0-e8a54b?style=flat-square)
![Zero dependencies](https://img.shields.io/badge/dependencies-zero-success?style=flat-square)
![RTL LTR](https://img.shields.io/badge/RTL_%2F_LTR-native-blue?style=flat-square)
![OKLCH](https://img.shields.io/badge/colors-bounded_OKLCH-purple?style=flat-square)
![RK4](https://img.shields.io/badge/motion-RK4_springs-ff69b4?style=flat-square)
![Stars](https://img.shields.io/github/stars/BehradB289/cafffe-ui?style=flat-square&color=e8a54b)

**[▶ Live Demo](https://behradb289.github.io/cafffe-ui/)** &nbsp;•&nbsp; **[✨ Examples](examples/)** &nbsp;•&nbsp; **[🚀 Quick Start](#-quick-start)** &nbsp;•&nbsp; **[🧩 Components](#-components)** &nbsp;•&nbsp; **[📄 License](#-license)**

Created by **[Behrad B2 (BehradB289)](https://github.com/BehradB289)**

</div>

<img src="assets/divider.svg" alt="" width="100%" />

## 🌟 Why Cafffe UI?

> Like a good cup of coffee: warm, precise, and full of detail. **Cafffe UI** is a sensory web framework — a CSS + JS theme pack and component kit with visual Brownian noise, bounded OKLCH optics, real RK4 spring physics, and native support for both writing directions. No framework, no build step, no dependencies.

<table>
<tr>
<td width="50%" valign="top">

### ☕ Three roasts
`dark`, `medium`, and `light` — switch the whole mood with one `data-roast` attribute.

</td>
<td width="50%" valign="top">

### 🌀 RK4 spring motion
Smooth, physical motion integrated with a 4th-order Runge–Kutta solver — never dry, linear easing.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🌐 Native RTL / LTR
First-class support for both directions, with logical CSS properties and automatic layout mirroring.

</td>
<td width="50%" valign="top">

### ⚡ Zero dependencies
Pure CSS and vanilla JavaScript. Link two files and start brewing — nothing to install.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🌈 Bounded OKLCH optics
Predictable, harmonious palettes in the modern OKLCH color space, tuned for readable contrast.

</td>
<td width="50%" valign="top">

### 🫧 Visual Brownian noise
A subtle, organic grain that gives flat surfaces the warmth and texture of real materials.

</td>
</tr>
</table>

## 🚀 Quick Start

### 1 · Add the files

```html
<link rel="stylesheet" href="src/cafffe.css" />
<script type="module">
  import { initCafffe } from './src/cafffe.js';
  initCafffe();
</script>
```

### 2 · Pick a roast and direction

```html
<html lang="en" dir="ltr" data-roast="dark">
<!-- roasts: dark · medium · light -->
```

### 3 · Brew your first components

```html
<div class="cafffe-glass">
  <span class="cafffe-badge">New roast</span>
  <h2>Hello, Cafffe UI ☕</h2>
  <button class="cafffe-btn cafffe-btn-primary">Start brewing</button>
  <button class="cafffe-btn cafffe-btn-ghost">Maybe later</button>
</div>
```

> 💡 **Tip:** Open the **[live demo](https://behradb289.github.io/cafffe-ui/)** to see every roast, component, and effect in action.

## 🎨 Roasts & Tokens

| Roast | Mood | Best for |
|---|---|---|
| 🌑 `dark` | Deep espresso, rich and focused | Dashboards, night mode |
| ☕ `medium` | Balanced, warm, everyday | Product sites, apps |
| 🥛 `light` | Bright latte, soft and airy | Docs, landing pages |

Design tokens are exposed as CSS custom properties, so you can re-theme without touching the source:

```css
:root {
  --cafffe-accent: oklch(0.72 0.14 62);
  --cafffe-radius: 18px;
}
```

## 🧩 Components

| Category | Components |
|---|---|
| 🔘 Core | Buttons (primary / ghost), badges, glass panels |
| 🃏 Content | Cards, hero sections, feature grids |
| 📝 Forms | Inputs, selects, toggles, sliders |
| 🧭 Navigation | Navbar, tabs, breadcrumbs, pagination |
| 💬 Feedback | Alerts, toasts, modals, tooltips, progress |
| ✨ Effects | Spring hovers, coffee steam, glow, glassmorphism, Brownian grain |

## 💻 Example

```html
<section class="cafffe-hero" data-roast="medium">
  <h1>Brew something beautiful</h1>
  <p>Zero dependencies. Native RTL/LTR. RK4 springs.</p>
  <a class="cafffe-btn cafffe-btn-primary" href="https://behradb289.github.io/cafffe-ui/">
    ▶ Open the live demo
  </a>
</section>
```

## 📁 Project Structure

```text
cafffe-ui/
├── assets/        # Animated hero banner & divider (SVG)
├── examples/      # Ready-to-use examples
├── src/           # cafffe.css + cafffe.js source
├── index.html     # Live showcase page
├── package.json   # Package metadata (v1.1.0)
├── README.md      # This file (English)
└── README.fa.md   # Persian documentation
```

## ✨ Examples

- **[▶ Live showcase](https://behradb289.github.io/cafffe-ui/)** — every roast, component, and effect
- **[📂 Examples folder](examples/)** — copy-ready snippets

## 🤝 Contributing

Ideas, bug reports, or a new roast in mind? Open an issue or send a pull request. ☕

## 📄 License

Released under the **[MIT License with Attribution](LICENSE)** — free to use, modify, and share, with credit to the author.

<img src="assets/divider.svg" alt="" width="100%" />

<div align="center">

### 👨‍💻 Crafted with ☕ by Behrad Besharati

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/behrad-besharati-9172513a1)
[![GitHub](https://img.shields.io/badge/GitHub-BehradB289-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/BehradB289)

**[🔗 Behrad Besharati on LinkedIn](https://www.linkedin.com/in/behrad-besharati-9172513a1)**

<sub>If Cafffe UI made your day warmer, give it a ⭐</sub>

</div>
