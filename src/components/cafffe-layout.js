/**
 * Cafffe UI (v1.0) — PACK 7b: Spatial Layout Components Controller
 *   1. Thermal Condensation Card — pointer specular tilt via Pack 3 RK4 springs + Pack 4 finger-wipe
 *   2. Floating Steam Dock       — spring-gliding Liquid Tab Morph pill + fern-dew dot
 *   3. Folio Book Modal          — Heavy Paper weighted open/close + steam blur backdrop + Escape focus trap
 *   4. Coaster Toast System      — warm cardstock café coasters (sprout, honey, berry, rain)
 */

import { renderIconSVG } from '../engine/cafffe-icons.js';

const TOAST_ICONS = {
  sprout: 'check-sprout',
  honey: 'espresso-cup',
  berry: 'spark-dew',
  rain: 'raindrop',
};

export class CafffeLayoutController {
  constructor({ motion, acoustics, atmosphere }) {
    this.motion = motion;
    this.acoustics = acoustics;
    this.atmosphere = atmosphere;
    this.cleanups = [];
    this.wired = new WeakSet();
    this.modals = new Map();
    this.toasterEl = null;
  }

  hydrate(root = document) {
    if (typeof document === 'undefined') return;
    this._wireCondensationTilt(root);
    this._wireDocks(root);
    this._wireModals(root);
    this._ensureToaster();
    this.atmosphere?.refreshCondensationCards(root);
  }

  // 1. THERMAL CONDENSATION CARD SPECULAR SPRING TILT
  _wireCondensationTilt(root) {
    root.querySelectorAll('.cafffe-condensation').forEach((card) => {
      if (this.wired.has(card)) return;
      this.wired.add(card);

      const tiltX = this.motion.createSpring(0, {
        profile: 'viscous-fluid',
        restPosition: 0.02,
        restVelocity: 0.05,
        onUpdate: (v) => card.style.setProperty('--cafffe-tilt-x', `${v.toFixed(2)}deg`),
      });
      const tiltY = this.motion.createSpring(0, {
        profile: 'viscous-fluid',
        restPosition: 0.02,
        restVelocity: 0.05,
        onUpdate: (v) => card.style.setProperty('--cafffe-tilt-y', `${v.toFixed(2)}deg`),
      });

      const onMove = (e) => {
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        tiltX.setTarget(-ny * 5.2);
        tiltY.setTarget(nx * 5.8);
      };

      const onLeave = () => {
        tiltX.setTarget(0);
        tiltY.setTarget(0);
      };

      card.addEventListener('pointermove', onMove, { passive: true });
      card.addEventListener('pointerleave', onLeave, { passive: true });

      this.cleanups.push(() => {
        card.removeEventListener('pointermove', onMove);
        card.removeEventListener('pointerleave', onLeave);
        tiltX.dispose();
        tiltY.dispose();
      });
    });
  }

  // 2. FLOATING STEAM DOCK (LIQUID TAB MORPH)
  _wireDocks(root) {
    root.querySelectorAll('.cafffe-dock').forEach((dock) => {
      if (this.wired.has(dock)) return;
      this.wired.add(dock);

      let indicator = dock.querySelector(':scope > .cafffe-dock-indicator');
      if (!indicator) {
        indicator = document.createElement('div');
        indicator.className = 'cafffe-dock-indicator';
        indicator.setAttribute('aria-hidden', 'true');
        dock.prepend(indicator);
      }

      const tabs = Array.from(dock.querySelectorAll('.cafffe-dock-tab'));
      if (tabs.length === 0) return;

      const xSpring = this.motion.createSpring(0, {
        profile: 'raindrop-tension',
        restPosition: 0.25,
        restVelocity: 0.5,
        onUpdate: (x, vel) => {
          const stretch = 1 + Math.min(Math.abs(vel) * 0.00028, 0.16);
          indicator.style.setProperty('--cafffe-dock-x', `${x.toFixed(2)}px`);
          indicator.style.setProperty('--cafffe-dock-sx', stretch.toFixed(3));
        },
      });

      const wSpring = this.motion.createSpring(80, {
        profile: 'viscous-fluid',
        restPosition: 0.25,
        restVelocity: 0.5,
        onUpdate: (w) => {
          indicator.style.setProperty('--cafffe-dock-w', `${w.toFixed(2)}px`);
        },
      });

      const measureTab = (tab) => {
        const dockRect = dock.getBoundingClientRect();
        const tabRect = tab.getBoundingClientRect();
        const isRtl = document.documentElement.dir === 'rtl';
        // Logical offset from inline-start of the dock
        const offset = isRtl
          ? -(dockRect.right - tabRect.right)
          : tabRect.left - dockRect.left + dock.scrollLeft;
        return { x: offset, w: tabRect.width };
      };

      const activate = (tab, instant = false) => {
        tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
        const { x, w } = measureTab(tab);
        if (instant) {
          xSpring.jump(x);
          wSpring.jump(w);
        } else {
          xSpring.setTarget(x);
          wSpring.setTarget(w);
          this.acoustics?.playFoley('paper-brush');
        }

        const panelGroup = dock.dataset.panelGroup;
        const targetPanel = tab.dataset.tab;
        if (panelGroup && targetPanel) {
          document.querySelectorAll(`[data-dock-panel="${panelGroup}"]`).forEach((panel) => {
            const match = panel.dataset.panelId === targetPanel;
            panel.hidden = !match;
          });
        }

        dock.dispatchEvent(
          new CustomEvent('cafffe:dock-change', {
            bubbles: true,
            detail: { tab: targetPanel || tab.textContent?.trim() },
          })
        );
      };

      const initial = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
      requestAnimationFrame(() => activate(initial, true));

      const onResize = () => {
        const active = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
        activate(active, true);
      };

      tabs.forEach((tab) => {
        const onClick = () => activate(tab, false);
        tab.addEventListener('click', onClick);
        this.cleanups.push(() => tab.removeEventListener('click', onClick));
      });

      window.addEventListener('resize', onResize, { passive: true });
      window.addEventListener('cafffe:roast-change', onResize);

      this.cleanups.push(() => {
        window.removeEventListener('resize', onResize);
        window.removeEventListener('cafffe:roast-change', onResize);
        xSpring.dispose();
        wSpring.dispose();
      });
    });
  }

  // 3. FOLIO BOOK MODAL
  _wireModals(root) {
    root.querySelectorAll('.cafffe-modal-backdrop[id]').forEach((backdrop) => {
      if (this.wired.has(backdrop)) return;
      this.wired.add(backdrop);

      const folio = backdrop.querySelector('.cafffe-modal-folio');
      if (!folio) return;

      const progress = this.motion.createSpring(0, {
        profile: 'heavy-paper',
        restPosition: 0.002,
        restVelocity: 0.008,
        onUpdate: (p) => {
          const y = (1 - p) * 28;
          const s = 0.955 + p * 0.045;
          const rx = (1 - p) * 5;
          folio.style.setProperty('--cafffe-folio-y', `${y.toFixed(2)}px`);
          folio.style.setProperty('--cafffe-folio-s', s.toFixed(4));
          folio.style.setProperty('--cafffe-folio-rx', `${rx.toFixed(2)}deg`);
        },
      });

      let lastFocus = null;

      const open = () => {
        lastFocus = document.activeElement;
        backdrop.dataset.open = 'true';
        backdrop.setAttribute('aria-hidden', 'false');
        progress.setTarget(1);
        this.acoustics?.playFoley('paper-brush');
        const focusTarget = folio.querySelector('button, [href], input, [tabindex]:not([tabindex="-1"])');
        window.setTimeout(() => focusTarget?.focus(), 60);
      };

      const close = () => {
        if (backdrop.dataset.open !== 'true') return;
        backdrop.dataset.open = 'false';
        backdrop.setAttribute('aria-hidden', 'true');
        progress.setTarget(0);
        this.acoustics?.playFoley('paper-brush');
        if (lastFocus && typeof lastFocus.focus === 'function') {
          lastFocus.focus();
        }
      };

      const onBackdropClick = (e) => {
        if (e.target === backdrop) close();
      };

      const onKeyDown = (e) => {
        if (e.key === 'Escape' && backdrop.dataset.open === 'true') {
          close();
        }
      };

      backdrop.querySelectorAll('[data-cafffe-modal-close]').forEach((btn) => {
        btn.addEventListener('click', close);
      });

      backdrop.addEventListener('click', onBackdropClick);
      window.addEventListener('keydown', onKeyDown);

      this.modals.set(backdrop.id, { open, close });

      this.cleanups.push(() => {
        backdrop.removeEventListener('click', onBackdropClick);
        window.removeEventListener('keydown', onKeyDown);
        progress.dispose();
      });
    });

    // Declarative triggers [data-cafffe-modal-open="modal-id"]
    root.querySelectorAll('[data-cafffe-modal-open]').forEach((trigger) => {
      if (this.wired.has(trigger)) return;
      this.wired.add(trigger);
      const id = trigger.getAttribute('data-cafffe-modal-open');
      const onClick = () => this.openModal(id);
      trigger.addEventListener('click', onClick);
      this.cleanups.push(() => trigger.removeEventListener('click', onClick));
    });
  }

  openModal(id) {
    this.modals.get(id)?.open();
  }

  closeModal(id) {
    this.modals.get(id)?.close();
  }

  // 4. COASTER TOAST SYSTEM
  _ensureToaster() {
    if (this.toasterEl && document.body.contains(this.toasterEl)) return this.toasterEl;
    let el = document.querySelector('.cafffe-toaster');
    if (!el) {
      el = document.createElement('div');
      el.className = 'cafffe-toaster';
      el.setAttribute('aria-live', 'polite');
      el.setAttribute('aria-atomic', 'false');
      document.body.appendChild(el);
    }
    this.toasterEl = el;
    return el;
  }

  /**
   * Show a warm cardstock café coaster toast.
   * @param {{ title: string, description?: string, tone?: 'sprout'|'honey'|'berry'|'rain', duration?: number }} opts
   */
  toast(opts = {}) {
    const toaster = this._ensureToaster();
    const tone = TOAST_ICONS[opts.tone] ? opts.tone : 'sprout';
    const duration = typeof opts.duration === 'number' ? opts.duration : 4200;

    // Cap visible coasters to 4 for visual calm
    while (toaster.children.length >= 4) {
      toaster.firstElementChild?.remove();
    }

    const coaster = document.createElement('div');
    coaster.className = 'cafffe-coaster';
    coaster.dataset.tone = tone;
    coaster.setAttribute('role', 'status');
    coaster.innerHTML = `
      <span class="cafffe-coaster-glyph" aria-hidden="true">${renderIconSVG(TOAST_ICONS[tone], { size: 17 })}</span>
      <div>
        <div class="cafffe-coaster-title"></div>
        <div class="cafffe-coaster-desc"></div>
      </div>
      <button type="button" class="cafffe-coaster-close" aria-label="Dismiss notification">
        ${renderIconSVG('close', { size: 15 })}
      </button>
    `;

    coaster.querySelector('.cafffe-coaster-title').textContent = opts.title || 'Cafffe UI';
    const descEl = coaster.querySelector('.cafffe-coaster-desc');
    if (opts.description) {
      descEl.textContent = opts.description;
    } else {
      descEl.remove();
    }

    const dismiss = () => {
      if (coaster.dataset.state === 'leaving') return;
      coaster.dataset.state = 'leaving';
      window.setTimeout(() => coaster.remove(), 380);
    };

    coaster.querySelector('.cafffe-coaster-close').addEventListener('click', dismiss);

    toaster.appendChild(coaster);
    this.acoustics?.playFoley('paper-brush');

    requestAnimationFrame(() => {
      coaster.dataset.state = 'shown';
    });

    if (duration > 0) {
      window.setTimeout(dismiss, duration);
    }

    return { dismiss, element: coaster };
  }

  destroy() {
    for (const fn of this.cleanups) fn();
    this.cleanups = [];
    this.modals.clear();
  }
}
