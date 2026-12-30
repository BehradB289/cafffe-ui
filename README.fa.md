<div align="center">

[English](README.md) &nbsp;|&nbsp; **فارسی**

<img src="assets/hero.svg" alt="Cafffe UI" width="100%" />

# ☕ Cafffe UI

### پکیج تم و کیت کامپوننت CSS + JavaScript با الهام از قهوه، بدون هیچ وابستگی

**نویز براونی بصری · اپتیک محدود OKLCH · حرکت فنری RK4 · پشتیبانی ذاتی از راست‌به‌چپ و چپ‌به‌راست**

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

**[▶ نمایش زنده](https://behradb289.github.io/cafffe-ui/)** &nbsp;•&nbsp; **[✨ مثال‌ها](examples/)** &nbsp;•&nbsp; **[📄 مجوز](LICENSE)**

ساخته‌شده توسط **[Behrad B2 (BehradB289)](https://github.com/BehradB289)**

</div>

<img src="assets/divider.svg" alt="" width="100%" />

<div dir="rtl">

## 🌟 چرا Cafffe UI؟

> مثل یک فنجان قهوه‌ی خوب: گرم، دقیق و پر از جزئیات. **Cafffe UI** یک فریم‌ورک حسی برای وب است — پکیج تم و کیت کامپوننت CSS + JS با نویز براونی بصری، اپتیک محدود OKLCH، فیزیک واقعی فنر RK4 و پشتیبانی ذاتی از هر دو جهت نوشتار. بدون فریم‌ورک، بدون مرحله‌ی بیلد، بدون وابستگی.

<table>
<tr>
<td width="50%" valign="top">

### ☕ سه درجه‌ی رُست
`dark` و `medium` و `light` — با یک ویژگی `data-roast` کل حال‌وهوای صفحه عوض می‌شود.

</td>
<td width="50%" valign="top">

### 🌀 حرکت فنری RK4
حرکت نرم و فیزیکی با انتگرال‌گیر رانگه–کوتای مرتبه‌ی چهارم؛ نه انیمیشن‌های خشک و خطی.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🌐 راست‌به‌چپ و چپ‌به‌راست
پشتیبانی درجه‌یک از هر دو جهت، با ویژگی‌های منطقی CSS و آینه‌سازی خودکار چیدمان.

</td>
<td width="50%" valign="top">

### ⚡ بدون وابستگی
CSS و جاوااسکریپت خالص. دو فایل را لینک کنید و شروع کنید — چیزی برای نصب نیست.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🌈 اپتیک محدود OKLCH
پالت‌های هماهنگ و قابل‌پیش‌بینی در فضای رنگی مدرن OKLCH، با کنتراست خوانا.

</td>
<td width="50%" valign="top">

### 🫧 نویز براونی بصری
بافت دانه‌ای ظریف و ارگانیک که به سطوح تخت، گرما و حس متریال واقعی می‌دهد.

</td>
</tr>
</table>

## 🚀 شروع سریع

### ۱) افزودن فایل‌ها

```html
<link rel="stylesheet" href="src/cafffe.css" />
<script type="module">
  import { initCafffe } from './src/cafffe.js';
  initCafffe();
</script>
```

### ۲) انتخاب رُست و جهت

```html
<html lang="fa" dir="rtl" data-roast="dark">
<!-- roasts: dark · medium · light -->
```

### ۳) ساخت اولین کامپوننت‌ها

```html
<div class="cafffe-glass">
  <span class="cafffe-badge">رُست جدید</span>
  <h2>سلام، Cafffe UI ☕</h2>
  <button class="cafffe-btn cafffe-btn-primary">شروع دم‌آوری</button>
  <button class="cafffe-btn cafffe-btn-ghost">شاید بعداً</button>
</div>
```

> 💡 **نکته:** برای دیدن همه‌ی رُست‌ها، کامپوننت‌ها و افکت‌ها در عمل، **[نمایش زنده](https://behradb289.github.io/cafffe-ui/)** را باز کنید.

## 🎨 رُست‌ها و توکن‌ها

| رُست | حال‌وهوا | مناسب برای |
|---|---|---|
| 🌑 `dark` | اسپرسوی غلیظ و متمرکز | داشبورد، حالت شب |
| ☕ `medium` | متعادل و گرم، برای هر روز | سایت محصول، اپلیکیشن |
| 🥛 `light` | لاته‌ی روشن و لطیف | مستندات، لندینگ |

توکن‌های طراحی به‌صورت متغیرهای CSS در دسترس‌اند تا بدون دست‌زدن به سورس، تم را تغییر دهید:

```css
:root {
  --cafffe-accent: oklch(0.72 0.14 62);
  --cafffe-radius: 18px;
}
```

## 🧩 کامپوننت‌ها

| دسته | کامپوننت‌ها |
|---|---|
| 🔘 پایه | دکمه (اصلی / شبح)، بج، پنل شیشه‌ای |
| 🃏 محتوا | کارت، بخش هیرو، گرید ویژگی‌ها |
| 📝 فرم | ورودی، سلکت، تاگل، اسلایدر |
| 🧭 ناوبری | نوبار، تب، بردکرامب، صفحه‌بندی |
| 💬 بازخورد | هشدار، تست، مودال، تول‌تیپ، پروگرس |
| ✨ افکت | هاور فنری، بخار قهوه، درخشش، شیشه‌ای، دانه‌ی براونی |

## 💻 نمونه

```html
<section class="cafffe-hero" data-roast="medium">
  <h1>چیزی زیبا دم کنید</h1>
  <p>بدون وابستگی. راست‌به‌چپ و چپ‌به‌راست ذاتی. فنر RK4.</p>
  <a class="cafffe-btn cafffe-btn-primary" href="https://behradb289.github.io/cafffe-ui/">
    ▶ نمایش زنده
  </a>
</section>
```

## 📁 ساختار پروژه

```text
cafffe-ui/
├── assets/        # بنر و جداکننده‌ی متحرک (SVG)
├── examples/      # مثال‌های آماده
├── src/           # سورس cafffe.css و cafffe.js
├── index.html     # صفحه‌ی نمایش زنده
├── package.json   # مشخصات پکیج (نسخه ۱.۱.۰)
├── README.md      # مستندات انگلیسی
└── README.fa.md   # همین فایل (فارسی)
```

## ✨ مثال‌ها

- **[▶ نمایش زنده‌ی کامل](https://behradb289.github.io/cafffe-ui/)** — همه‌ی رُست‌ها، کامپوننت‌ها و افکت‌ها
- **[📂 پوشه‌ی مثال‌ها](examples/)** — نمونه‌های آماده برای کپی

## 🤝 مشارکت

ایده، گزارش خطا یا رُست جدیدی در ذهن دارید؟ یک ایشو باز کنید یا پول‌ریکوئست بفرستید. ☕

## 📄 مجوز

منتشرشده تحت **[مجوز MIT با ذکر نام نویسنده](LICENSE)** — استفاده، تغییر و اشتراک‌گذاری آزاد است، با ذکر نام سازنده.

</div>

<img src="assets/divider.svg" alt="" width="100%" />

<div align="center">

### 👨‍💻 ساخته‌شده با ☕ توسط بهراد بشارتی

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/behrad-besharati-9172513a1)
[![GitHub](https://img.shields.io/badge/GitHub-BehradB289-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/BehradB289)

**[🔗 پروفایل لینکدین بهراد بشارتی](https://www.linkedin.com/in/behrad-besharati-9172513a1)**

<sub>اگر Cafffe UI روزتان را گرم‌تر کرد، یک ⭐ به آن بدهید!</sub>

</div>
