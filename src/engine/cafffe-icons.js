/**
 * Cafffe UI (v1.0) — PACK 5b: Custom Organic Botanical & Café Procedural SVG Vector Icon Pack
 *   - 18 original handcrafted icons using organic rounded stroke caps & joins
 *   - Zero external icon libraries, zero OS emojis
 *   - Declarative hydration via [data-cafffe-icon="name"]
 */

export const CAFFFE_ICON_PATHS = Object.freeze({
  'espresso-cup': `
    <path d="M4.5 9.5h11.5v5.2a4.8 4.8 0 0 1-4.8 4.8H9.3a4.8 4.8 0 0 1-4.8-4.8V9.5Z"/>
    <path d="M16 11h1.7a2.3 2.3 0 0 1 0 4.6H16"/>
    <path d="M4 21h13.5"/>
    <path d="M8.5 6.4c0-1.1 1-1.6 1-2.7"/>
    <path d="M12.2 6.4c0-1.1 1-1.6 1-2.7"/>
  `,
  'steam-swirls': `
    <path d="M7.5 19c-1.4-2.1 1.6-4.2.2-6.5-1.1-1.8.8-3.6 1.5-5"/>
    <path d="M12.5 20c-1.6-2.4 1.8-4.8.2-7.3-1.2-2 .9-4.1 1.6-5.7"/>
    <path d="M17.2 18.2c-1.2-1.8 1.4-3.7.2-5.6-.9-1.5.7-3.1 1.2-4.4"/>
  `,
  'raindrop': `
    <path d="M12 3.4c2.8 4.2 6.2 7.5 6.2 11a6.2 6.2 0 1 1-12.4 0c0-3.5 3.4-6.8 6.2-11Z"/>
    <path d="M9.6 15.2a2.6 2.6 0 0 0 2.6 2.4"/>
  `,
  'fern-leaf': `
    <path d="M5.2 19.6C8.6 14.2 13.1 9.5 19.4 5"/>
    <path d="M19.4 5c-4.7-.6-9.1 1.2-11.9 4.5-2.1 2.5-2.9 6.2-2.3 10.1 3.9.6 7.6-.2 10.1-2.4 3.3-2.8 4.9-7.2 4.1-12.2Z"/>
    <path d="M10.4 13.8l3.2-.6"/>
    <path d="M13.2 10.7l2.8-.4"/>
    <path d="M10.8 13.6l-.6-3.1"/>
  `,
  'open-book': `
    <path d="M3.5 6.5c2.6-.9 5.9-.5 8.5 1.4 2.6-1.9 5.9-2.3 8.5-1.4v12.1c-2.6-.9-5.9-.5-8.5 1.4-2.6-1.9-5.9-2.3-8.5-1.4V6.5Z"/>
    <path d="M12 7.9v12.1"/>
  `,
  'sun': `
    <circle cx="12" cy="12" r="4"/>
    <path d="M12 3.2v2.1"/>
    <path d="M12 18.7v2.1"/>
    <path d="M3.2 12h2.1"/>
    <path d="M18.7 12h2.1"/>
    <path d="M5.8 5.8l1.5 1.5"/>
    <path d="M16.7 16.7l1.5 1.5"/>
    <path d="M18.2 5.8l-1.5 1.5"/>
    <path d="M7.3 16.7l-1.5 1.5"/>
  `,
  'moon': `
    <path d="M19.2 14.8A7.6 7.6 0 0 1 9.2 4.8a7.8 7.8 0 1 0 10 10Z"/>
  `,
  'soundwave': `
    <path d="M4.5 10.2v3.6"/>
    <path d="M8.2 7.4v9.2"/>
    <path d="M12 4.8v14.4"/>
    <path d="M15.8 7.8v8.4"/>
    <path d="M19.5 10.4v3.2"/>
  `,
  'mute': `
    <path d="M5 9.5h3.2L13 5.6v12.8l-4.8-3.9H5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1Z"/>
    <path d="M16.4 9.6l4 4.8"/>
    <path d="M20.4 9.6l-4 4.8"/>
  `,
  'sliders': `
    <path d="M4.5 7h15"/>
    <path d="M4.5 12h15"/>
    <path d="M4.5 17h15"/>
    <circle cx="9.2" cy="7" r="2.1"/>
    <circle cx="15.2" cy="12" r="2.1"/>
    <circle cx="10.8" cy="17" r="2.1"/>
  `,
  'check-sprout': `
    <path d="M5.5 13.4l4.1 4.1 8.9-9.5"/>
    <path d="M16.2 6.8c.2-1.8 1.5-3 3.3-3.1-.1 1.8-1.3 3.1-3.3 3.1Z"/>
  `,
  'spark-dew': `
    <path d="M12 3.8c.7 3.8 2.4 5.5 6.2 6.2-3.8.7-5.5 2.4-6.2 6.2-.7-3.8-2.4-5.5-6.2-6.2 3.8-.7 5.5-2.4 6.2-6.2Z"/>
    <path d="M18.2 16.5c.3 1.4.9 2 2.3 2.3-1.4.3-2 .9-2.3 2.3-.3-1.4-.9-2-2.3-2.3 1.4-.3 2-.9 2.3-2.3Z"/>
  `,
  'compass': `
    <circle cx="12" cy="12" r="8.4"/>
    <path d="M15.4 8.6l-1.9 4.9-4.9 1.9 1.9-4.9 4.9-1.9Z"/>
    <circle cx="12" cy="12" r="0.7" fill="currentColor"/>
  `,
  'layers': `
    <path d="M12 4.4L3.8 8.8 12 13.2l8.2-4.4L12 4.4Z"/>
    <path d="M3.8 12.6L12 17l8.2-4.4"/>
    <path d="M3.8 16.4L12 20.8l8.2-4.4"/>
  `,
  'close': `
    <path d="M6.4 6.4l11.2 11.2"/>
    <path d="M17.6 6.4L6.4 17.6"/>
  `,
  'arrow': `
    <path d="M5 12h13.5"/>
    <path d="M13.2 6.8L18.5 12l-5.3 5.2"/>
  `,
  'cube': `
    <path d="M12 3.6L4.6 7.8v8.4L12 20.4l7.4-4.2V7.8L12 3.6Z"/>
    <path d="M4.6 7.8L12 12l7.4-4.2"/>
    <path d="M12 12v8.4"/>
  `,
  'search': `
    <circle cx="10.8" cy="10.8" r="6.2"/>
    <path d="M15.6 15.6l4.4 4.4"/>
  `,
  'chevron-down': `
    <path d="M6.5 9.2L12 14.8l5.5-5.6"/>
  `,
  'sort': `
    <path d="M8.2 9.4L12 5.6l3.8 3.8"/>
    <path d="M8.2 14.6L12 18.4l3.8-3.8"/>
  `,
  'plus': `
    <path d="M12 5.2v13.6"/>
    <path d="M5.2 12h13.6"/>
  `,
  'users': `
    <circle cx="9.2" cy="8.4" r="3.1"/>
    <path d="M3.8 18.8c.6-3.1 2.7-4.7 5.4-4.7s4.8 1.6 5.4 4.7"/>
    <circle cx="16.4" cy="9.4" r="2.4"/>
    <path d="M16.2 14.4c2.1.2 3.7 1.5 4.1 4.1"/>
  `,
  'school': `
    <path d="M3.5 9.5L12 5l8.5 4.5L12 14 3.5 9.5Z"/>
    <path d="M6.4 11.4v4.7c0 1.4 2.5 2.7 5.6 2.7s5.6-1.3 5.6-2.7v-4.7"/>
    <path d="M20.5 9.5v5.5"/>
  `,
  'alert': `
    <path d="M12 4.2l8.2 14.4a1.2 1.2 0 0 1-1 1.8H4.8a1.2 1.2 0 0 1-1-1.8L12 4.2Z"/>
    <path d="M12 10.2v3.8"/>
    <circle cx="12" cy="17.2" r="0.7" fill="currentColor"/>
  `,
  'menu': `
    <path d="M4.5 7.2h15"/>
    <path d="M4.5 12h15"/>
    <path d="M4.5 16.8h15"/>
  `,
  'check': `
    <path d="M5.6 12.6l4.2 4.2 8.6-9.2"/>
  `,
  'filter': `
    <path d="M4.4 6.2h15.2l-5.7 6.4v5.1l-3.8 1.6v-6.7L4.4 6.2Z"/>
  `,
  'refresh': `
    <path d="M19 11.5a7 7 0 1 0-1.9 5.3"/>
    <path d="M19.2 6.5v5h-5"/>
  `,
  'more-vertical': `
    <circle cx="12" cy="6.2" r="1.2" fill="currentColor"/>
    <circle cx="12" cy="12" r="1.2" fill="currentColor"/>
    <circle cx="12" cy="17.8" r="1.2" fill="currentColor"/>
  `,
  'trash': `
    <path d="M5 7h14"/>
    <path d="M9.4 7V5.2c0-.7.5-1.2 1.2-1.2h2.8c.7 0 1.2.5 1.2 1.2V7"/>
    <path d="M7 7l.9 11.6a1.6 1.6 0 0 0 1.6 1.4h5a1.6 1.6 0 0 0 1.6-1.4L17 7"/>
  `,
  'edit': `
    <path d="M4.8 19.2l3.7-.9L18.4 8.4a2 2 0 0 0-2.8-2.8L5.7 15.5l-.9 3.7Z"/>
    <path d="M14.2 7l2.8 2.8"/>
  `,
});

export function getIconNames() {
  return Object.keys(CAFFFE_ICON_PATHS);
}

/**
 * Render an organic rounded-stroke inline SVG icon string.
 * @param {string} name
 * @param {{ size?: number, strokeWidth?: number, className?: string, label?: string }} [opts]
 */
export function renderIconSVG(name, opts = {}) {
  const paths = CAFFFE_ICON_PATHS[name] || CAFFFE_ICON_PATHS['spark-dew'];
  const size = opts.size || 20;
  const strokeWidth = opts.strokeWidth || 1.65;
  const cls = opts.className ? ` class="${opts.className}"` : '';
  const aria = opts.label
    ? ` role="img" aria-label="${opts.label.replace(/"/g, '&quot;')}"`
    : ' aria-hidden="true"';

  return `<svg${cls}${aria} xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}

/**
 * Create a DOM <span class="cafffe-icon"> containing the SVG icon.
 */
export function createIconElement(name, opts = {}) {
  const span = document.createElement('span');
  span.className = `cafffe-icon${opts.flipRtl ? ' cafffe-icon-flip' : ''}${opts.className ? ` ${opts.className}` : ''}`;
  span.innerHTML = renderIconSVG(name, opts);
  return span;
}

/**
 * Hydrate all declarative [data-cafffe-icon] elements within a root node.
 */
export function hydrateIcons(root = document) {
  if (!root || typeof root.querySelectorAll !== 'function') return;
  const targets = root.querySelectorAll('[data-cafffe-icon]');
  targets.forEach((el) => {
    const name = el.getAttribute('data-cafffe-icon');
    const size = Number(el.getAttribute('data-cafffe-icon-size')) || 18;
    const strokeWidth = Number(el.getAttribute('data-cafffe-icon-stroke')) || 1.65;
    if (!name || !CAFFFE_ICON_PATHS[name]) return;
    el.classList.add('cafffe-icon');
    el.innerHTML = renderIconSVG(name, { size, strokeWidth });
  });
}
