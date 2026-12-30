<div align="center">

# ☕ Cafffe UI

### A coffee-inspired, zero-dependency CSS + JavaScript theme pack & component kit

**Visual Brownian Noise · Bounded OKLCH optics · RK4 spring motion · Native LTR/RTL**

Created by **[Behrad B2 (BehradB289)](https://github.com/BehradB289)**

[![Live Demo](https://img.shields.io/badge/▶_LIVE_DEMO-Open_Showcase-6F4E37?style=for-the-badge)](https://behradb289.github.io/cafffe-ui/)
[![GitHub Repo](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/BehradB289/cafffe-ui)
[![License: MIT](https://img.shields.io/badge/License-MIT_with_Attribution-C8A165?style=for-the-badge)](./LICENSE)

[![Version](https://img.shields.io/badge/version-1.1.0-6F4E37?style=flat-square)](./package.json)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-2E7D32?style=flat-square)](#quick-start)
[![Zero Build](https://img.shields.io/badge/build-not_required-2E7D32?style=flat-square)](#quick-start)
[![RTL Ready](https://img.shields.io/badge/RTL-Persian_%2B_English-1565C0?style=flat-square)](#-فارسی)
[![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-live-222222?style=flat-square&logo=githubpages&logoColor=white)](https://behradb289.github.io/cafffe-ui/)

**[English](#english)** · **[فارسی](#-فارسی)** · **[Live Demo](https://behradb289.github.io/cafffe-ui/)** · **[Examples](#examples)** · **[License](#license--attribution)**

</div>

---

## English

Cafffe UI is a ready-to-use **theme pack**: drop one CSS file and one JS module into any page — no framework, no bundler, no build step — and get a complete, warm, tactile interface with buttons, cards, forms, tables, modals, toasts, navigation, and more. It works in plain HTML and also as an npm-style package (`import 'cafffe-ui/css'`).

### ✨ Highlights

- **Zero dependencies, zero build** — plain CSS + native ES modules.
- **Three roasts** — `dark`, `medium`, and `light` themes via `data-roast` on `<html>`.
- **Four tactile materials** — Thermal Steam Glass (`.cafffe-glass`), Cotton Book Paper (`.cafffe-paper`), Warm Matte Ceramic (`.cafffe-ceramic`), Botanical Subsurface Leaf (`.cafffe-leaf-glow`).
- **No harsh extremes** — no pure `#000`/`#FFF`; luminance is bounded in perceptual OKLCH with WCAG AA contrast.
- **Spring physics motion** — interruptible RK4 spring-damper animation that sleeps at 0% idle CPU.
- **Opt-in sensory effects** — rain audio, glass raindrops, foliage shadows, and a 3D conservatory are **off by default**; Auto-Lite trims effects on mobile/low-power devices and respects `prefers-reduced-motion`.
- **Native RTL + LTR** — first-class Persian (RTL) and English (LTR), logical CSS properties throughout.

### 🚀 Live demo

| Demo | Link |
| --- | --- |
| ☕ Main interactive showcase & UI kit | https://behradb289.github.io/cafffe-ui/ |
| 🎓 School admin panel — Persian · RTL | https://behradb289.github.io/cafffe-ui/examples/school-fa.html |
| 🎓 School admin panel — English · LTR | https://behradb289.github.io/cafffe-ui/examples/school-en.html |

### ⚡ Quick start

#### Option 1 — CDN (copy-paste, nothing to install)

```html
<!doctype html>
<html lang="en" dir="ltr" data-roast="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/BehradB289/cafffe-ui@main/src/cafffe.css" />
</head>
<body>
  <main class="cafffe-paper" style="max-inline-size:48rem;margin:2rem auto;padding:1.5rem;">
    <h1 class="cafffe-h1">Welcome to Cafffe UI ☕</h1>
    <button type="button" class="cafffe-btn cafffe-btn--primary">Get started</button>
  </main>
  <script type="module">
    import { initCafffe } from 'https://cdn.jsdelivr.net/gh/BehradB289/cafffe-ui@main/src/cafffe.js';
    const cafffe = initCafffe({ roast: { initialRoast: 'dark' } });
    cafffe.toast({ tone: 'sprout', title: 'Ready', description: 'Zero dependencies, zero build.' });
  </script>
</body>
</html>
```

#### Option 2 — Install from GitHub (npm / pnpm / bun / yarn)

```bash
npm install github:BehradB289/cafffe-ui
# or: pnpm add github:BehradB289/cafffe-ui
# or: bun add github:BehradB289/cafffe-ui
```

```js
import 'cafffe-ui/css';              // or: import 'cafffe-ui/style.css'
import { initCafffe } from 'cafffe-ui';

const cafffe = initCafffe({ roast: { initialRoast: 'medium' } });
```

Package entry points are declared in [`package.json`](./package.json): `.` → `src/cafffe.js`, `./css` and `./style.css` → `src/cafffe.css`, plus `main` / `module` / `style` / `unpkg` fields.

#### Option 3 — Clone & copy the theme pack

```bash
git clone https://github.com/BehradB289/cafffe-ui.git
```

Copy the `src/` folder into your project, then:

```html
<link rel="stylesheet" href="./src/cafffe.css" />
<script type="module">
  import { initCafffe } from './src/cafffe.js';
  initCafffe();
</script>
```

### 🎨 Using the theme pack

Set the roast (theme) on `<html>` and use `cafffe-` classes anywhere:

```html
<html lang="fa" dir="rtl" data-roast="dark">  <!-- dark | medium | light -->
```

```html
<section class="cafffe-glass">
  <h2 class="cafffe-h2">Card title</h2>
  <p>Warm glass surface with steam-soft shadows.</p>
  <span class="cafffe-badge">New</span>
  <button class="cafffe-btn cafffe-btn--primary">Save</button>
  <button class="cafffe-btn cafffe-btn--ghost">Cancel</button>
  <label> Name <input class="cafffe-input" placeholder="Your name" /> </label>
</section>
```

JavaScript API:

```js
import { initCafffe } from 'cafffe-ui'; // or from './src/cafffe.js'

const cafffe = initCafffe({
  roast: { initialRoast: 'dark' },
  atmosphere: { rain: false, foliage: false, breath: false }, // opt-in effects
});

cafffe.toast({ tone: 'sprout', title: 'Saved', description: 'Your changes are live.' });
cafffe.openModal('my-modal');
cafffe.closeModal('my-modal');
cafffe.hydrate(document); // re-hydrate dynamically added markup
// cafffe.destroy();      // tear everything down
```

### 🧩 Components

| Area | Included |
| --- | --- |
| Foundations | Roasts/themes, OKLCH tokens, typography, spacing, materials (glass/paper/ceramic/leaf) |
| Actions | Buttons (primary/ghost/danger…), icon buttons, badges, chips |
| Forms | Inputs, selects, textareas, checkboxes, radios, switches, sliders, validation states |
| Layout | Cards, panels, sidebar, topbar, tabs, accordion, breadcrumb, pagination |
| Data | Tables (sortable), lists, stat cards, progress, skeleton/empty states |
| Feedback | Toasts, alerts, modals/dialogs, tooltips, popovers, dropdowns |
| Motion & atmosphere | RK4 springs, steam/rain/foliage effects (opt-in), Auto-Lite, reduced-motion support |
| Icons | Built-in inline SVG icon set, hydrated automatically |

### 📚 Examples

Every example is a standalone page you can open live or copy:

[Buttons](https://behradb289.github.io/cafffe-ui/examples/buttons.html) · [Cards](https://behradb289.github.io/cafffe-ui/examples/cards.html) · [Forms](https://behradb289.github.io/cafffe-ui/examples/forms.html) · [Tables](https://behradb289.github.io/cafffe-ui/examples/tables.html) · [Modals](https://behradb289.github.io/cafffe-ui/examples/modals.html) · [Toasts](https://behradb289.github.io/cafffe-ui/examples/toasts.html) · [Navigation](https://behradb289.github.io/cafffe-ui/examples/navigation.html) · [Dashboard](https://behradb289.github.io/cafffe-ui/examples/dashboard.html) · [Landing](https://behradb289.github.io/cafffe-ui/examples/landing.html) · [School FA (RTL)](https://behradb289.github.io/cafffe-ui/examples/school-fa.html) · [School EN (LTR)](https://behradb289.github.io/cafffe-ui/examples/school-en.html)

Source: [`examples/`](./examples) · Showcase: [`index.html`](./index.html)

### 🗂️ Project structure

```text
cafffe-ui/
├── index.html          # Interactive showcase (GitHub Pages home)
├── src/
│   ├── cafffe.css      # Theme-pack CSS entry point
│   ├── cafffe.js       # JS entry point: initCafffe() + controllers
│   └── …               # Tokens, components, motion, atmosphere modules
├── examples/           # Standalone copy-paste example pages
├── package.json        # Package metadata, exports, files
├── LICENSE             # MIT + attribution / AI-use notice
└── README.md
```

### 🛠️ Development

The theme pack itself needs no build. The showcase dev server is optional:

```bash
git clone https://github.com/BehradB289/cafffe-ui.git
cd cafffe-ui
npm install
npm run dev
```

GitHub Pages is published from the **`main` branch root** — every push to `main` redeploys https://behradb289.github.io/cafffe-ui/ automatically.

### 📜 License & attribution

Released under the **[MIT License](./LICENSE)** — free to use, copy, modify, and build on, including commercially and **with the help of AI tools**, as long as you give credit:

> UI theme based on **Cafffe UI** by **Behrad B2 (BehradB289)** — https://github.com/BehradB289/cafffe-ui

Keep the copyright/license notice in copies, don't claim the original work as your own, and note that the software is provided **"as is", without warranty** of any kind. See [`LICENSE`](./LICENSE) for the full text.

---

<div dir="rtl" lang="fa">

## 🇮🇷 فارسی

**Cafffe UI** یک **تم‌پک (Theme Pack)** آماده و بدون وابستگی است: فقط یک فایل CSS و یک ماژول جاوااسکریپت را به هر صفحه‌ای اضافه کنید — بدون فریم‌ورک، بدون باندلر و بدون مرحلهٔ بیلد — و یک رابط کاربری کامل و گرم با دکمه‌ها، کارت‌ها، فرم‌ها، جدول‌ها، مودال‌ها، توست‌ها و ناوبری داشته باشید. هم در HTML ساده کار می‌کند و هم به‌صورت پکیج (`import 'cafffe-ui/css'`).

### ✨ ویژگی‌ها

- **بدون وابستگی و بدون بیلد** — CSS خالص + ماژول‌های بومی ES.
- **سه تم (رُست)** — `dark`، `medium` و `light` با ویژگی `data-roast` روی `<html>`.
- **چهار متریال لمسی** — شیشهٔ بخار (`.cafffe-glass`)، کاغذ پنبه‌ای (`.cafffe-paper`)، سرامیک مات گرم (`.cafffe-ceramic`) و برگ گیاهی (`.cafffe-leaf-glow`).
- **بدون رنگ‌های تند** — بدون سیاه/سفید خالص؛ روشنایی در فضای OKLCH محدود شده و کنتراست WCAG AA رعایت می‌شود.
- **حرکت فنری RK4** — انیمیشن فنری قابل‌قطع که در حالت سکون ۰٪ CPU مصرف می‌کند.
- **افکت‌های حسی اختیاری** — صدای باران، قطره‌های روی شیشه، سایهٔ برگ‌ها و گلخانهٔ سه‌بعدی به‌صورت پیش‌فرض **خاموش‌اند**؛ حالت Auto-Lite روی موبایل/دستگاه‌های ضعیف افکت‌ها را کم می‌کند و به `prefers-reduced-motion` احترام می‌گذارد.
- **راست‌به‌چپ و چپ‌به‌راست بومی** — پشتیبانی درجه‌یک از فارسی (RTL) و انگلیسی (LTR).

### 🚀 دمو زنده

- ☕ نمایش تعاملی اصلی: https://behradb289.github.io/cafffe-ui/
- 🎓 پنل مدیریت مدرسه — فارسی · RTL: https://behradb289.github.io/cafffe-ui/examples/school-fa.html
- 🎓 پنل مدیریت مدرسه — انگلیسی · LTR: https://behradb289.github.io/cafffe-ui/examples/school-en.html

### ⚡ شروع سریع

**روش ۱ — CDN (کپی‌پیست، بدون نصب):**

</div>

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/BehradB289/cafffe-ui@main/src/cafffe.css" />
<script type="module">
  import { initCafffe } from 'https://cdn.jsdelivr.net/gh/BehradB289/cafffe-ui@main/src/cafffe.js';
  const cafffe = initCafffe({ roast: { initialRoast: 'dark' } });
  cafffe.toast({ tone: 'sprout', title: 'آماده است', description: 'بدون وابستگی و بدون بیلد.' });
</script>
```

<div dir="rtl" lang="fa">

**روش ۲ — نصب از گیت‌هاب:**

</div>

```bash
npm install github:BehradB289/cafffe-ui
```

```js
import 'cafffe-ui/css';
import { initCafffe } from 'cafffe-ui';
const cafffe = initCafffe({ roast: { initialRoast: 'medium' } });
```

<div dir="rtl" lang="fa">

**روش ۳ — کلون و کپی تم‌پک:** ریپو را کلون کنید، پوشهٔ `src/` را داخل پروژه‌تان کپی کنید و فایل‌های `./src/cafffe.css` و `./src/cafffe.js` را مثل مثال بالا وصل کنید.

### 🎨 استفاده از تم‌پک

تم را روی `<html>` تنظیم کنید و از کلاس‌های `cafffe-` در هر جای صفحه استفاده کنید:

</div>

```html
<html lang="fa" dir="rtl" data-roast="dark">  <!-- dark | medium | light -->

<section class="cafffe-glass">
  <h2 class="cafffe-h2">عنوان کارت</h2>
  <span class="cafffe-badge">جدید</span>
  <button class="cafffe-btn cafffe-btn--primary">ذخیره</button>
  <button class="cafffe-btn cafffe-btn--ghost">انصراف</button>
  <label> نام <input class="cafffe-input" placeholder="نام شما" /> </label>
</section>
```

<div dir="rtl" lang="fa">

### 🧩 کامپوننت‌ها

| بخش | شامل |
| --- | --- |
| پایه‌ها | تم‌ها/رُست‌ها، توکن‌های OKLCH، تایپوگرافی، فاصله‌گذاری، متریال‌ها |
| اکشن‌ها | دکمه‌ها، دکمهٔ آیکونی، بج و چیپ |
| فرم‌ها | اینپوت، سلکت، تکست‌اریا، چک‌باکس، رادیو، سوییچ، اسلایدر، اعتبارسنجی |
| چیدمان | کارت، پنل، سایدبار، تاپ‌بار، تب، آکاردئون، بردکرامب، صفحه‌بندی |
| داده | جدول قابل‌مرتب‌سازی، لیست، کارت آمار، پروگرس، حالت خالی/اسکلتون |
| بازخورد | توست، آلرت، مودال/دیالوگ، تول‌تیپ، پاپ‌اور، دراپ‌داون |
| حرکت و فضا | فنر RK4، افکت بخار/باران/برگ (اختیاری)، Auto-Lite، کاهش حرکت |
| آیکون‌ها | ست آیکون SVG داخلی با هیدریشن خودکار |

### 📚 مثال‌ها

همهٔ مثال‌ها صفحه‌های مستقل و آمادهٔ کپی هستند: [دکمه‌ها](https://behradb289.github.io/cafffe-ui/examples/buttons.html) · [کارت‌ها](https://behradb289.github.io/cafffe-ui/examples/cards.html) · [فرم‌ها](https://behradb289.github.io/cafffe-ui/examples/forms.html) · [جدول‌ها](https://behradb289.github.io/cafffe-ui/examples/tables.html) · [مودال‌ها](https://behradb289.github.io/cafffe-ui/examples/modals.html) · [توست‌ها](https://behradb289.github.io/cafffe-ui/examples/toasts.html) · [ناوبری](https://behradb289.github.io/cafffe-ui/examples/navigation.html) · [داشبورد](https://behradb289.github.io/cafffe-ui/examples/dashboard.html) · [لندینگ](https://behradb289.github.io/cafffe-ui/examples/landing.html) · [مدرسه فارسی](https://behradb289.github.io/cafffe-ui/examples/school-fa.html) · [مدرسه انگلیسی](https://behradb289.github.io/cafffe-ui/examples/school-en.html)

### 🛠️ توسعه

خود تم‌پک نیازی به بیلد ندارد؛ سرور توسعهٔ نمایش اختیاری است: `npm install` و سپس `npm run dev`. گیت‌هاب پیجز از **ریشهٔ شاخهٔ `main`** منتشر می‌شود و با هر پوش به `main` به‌صورت خودکار به‌روزرسانی می‌شود.

### 📜 مجوز و ذکر منبع

تحت **[مجوز MIT](./LICENSE)** منتشر شده است — استفاده، کپی، تغییر و ساخت اثر جدید، حتی تجاری و **با کمک ابزارهای هوش مصنوعی**، آزاد است؛ فقط لطفاً منبع را ذکر کنید:

> UI theme based on **Cafffe UI** by **Behrad B2 (BehradB289)** — https://github.com/BehradB289/cafffe-ui

اعلان کپی‌رایت/مجوز را در کپی‌ها نگه دارید، اثر اصلی را به نام خودتان ثبت نکنید، و توجه داشته باشید که نرم‌افزار **«همان‌طور که هست» و بدون هیچ ضمانتی** ارائه می‌شود. متن کامل در [`LICENSE`](./LICENSE) است.

</div>

---

<div align="center">

Made with ☕ by **[Behrad B2 (BehradB289)](https://github.com/BehradB289)**

[![Live Demo](https://img.shields.io/badge/▶_LIVE_DEMO-behradb289.github.io-6F4E37?style=for-the-badge)](https://behradb289.github.io/cafffe-ui/)
[![Star on GitHub](https://img.shields.io/badge/⭐_Star_on-GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/BehradB289/cafffe-ui)

</div>
