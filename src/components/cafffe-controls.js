/**
 * Cafffe UI (v1.0) — PACK 6b: Tactile Control Controllers
 * Wires Pack 3 (RK4 Spring Physics) & Pack 8 (Micro-Foley Acoustics) into:
 *   1. Crema Press Button (.cafffe-btn)
 *   2. Raindrop Gooey Toggle (.cafffe-toggle)
 *   3. Pour-Over Slider (.cafffe-slider)
 *   4. Paper Ink Input (.cafffe-input)
 */

export function injectGooeySVGFilter() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('cafffe-svg-defs')) return;

  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.id = 'cafffe-svg-defs';
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;';
  svg.innerHTML = `
    <defs>
      <filter id="cafffe-goo-filter">
        <feGaussianBlur in="SourceGraphic" stdDeviation="3.2" result="blur" />
        <feColorMatrix
          in="blur"
          mode="matrix"
          values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
          result="goo"
        />
        <feComposite in="SourceGraphic" in2="goo" operator="atop" />
      </filter>
    </defs>
  `;
  document.body.appendChild(svg);
}

export class CafffeControlsController {
  constructor({ motion, acoustics }) {
    this.motion = motion;
    this.acoustics = acoustics;
    this.cleanups = [];
    this.wired = new WeakSet();
  }

  hydrate(root = document) {
    if (typeof document === 'undefined') return;
    injectGooeySVGFilter();
    this._wireButtons(root);
    this._wireToggles(root);
    this._wireSliders(root);
    this._wireInputs(root);
    this._wireLeafGlowTracking(root);
  }

  // 1. CREMA PRESS BUTTON
  _wireButtons(root) {
    root.querySelectorAll('.cafffe-btn').forEach((btn) => {
      if (this.wired.has(btn)) return;
      this.wired.add(btn);

      const scaleSpring = this.motion.createSpring(1, {
        profile: 'viscous-fluid',
        restPosition: 0.0008,
        restVelocity: 0.005,
        onUpdate: (val) => {
          btn.style.setProperty('--cafffe-btn-scale', val.toFixed(4));
        },
      });

      const onDown = () => {
        if (btn.disabled) return;
        scaleSpring.setTarget(0.965, -0.35);
      };

      const onUp = () => {
        scaleSpring.setTarget(1, 0.2);
      };

      const onClick = (e) => {
        if (btn.disabled) return;
        this.acoustics?.playFoley('ceramic-tap');

        // Spawn milky-caramel crema diffusion cloud at exact (x, y) click point
        const rect = btn.getBoundingClientRect();
        const x = e.clientX > 0 ? e.clientX - rect.left : rect.width * 0.5;
        const y = e.clientY > 0 ? e.clientY - rect.top : rect.height * 0.5;

        const cloud = document.createElement('span');
        cloud.className = 'cafffe-crema-cloud';
        cloud.style.left = `${x}px`;
        cloud.style.top = `${y}px`;
        btn.appendChild(cloud);

        window.setTimeout(() => cloud.remove(), 820);
      };

      btn.addEventListener('pointerdown', onDown, { passive: true });
      btn.addEventListener('pointerup', onUp, { passive: true });
      btn.addEventListener('pointerleave', onUp, { passive: true });
      btn.addEventListener('pointercancel', onUp, { passive: true });
      btn.addEventListener('click', onClick);

      this.cleanups.push(() => {
        btn.removeEventListener('pointerdown', onDown);
        btn.removeEventListener('pointerup', onUp);
        btn.removeEventListener('pointerleave', onUp);
        btn.removeEventListener('pointercancel', onUp);
        btn.removeEventListener('click', onClick);
        scaleSpring.dispose();
      });
    });
  }

  // 2. RAINDROP GOOEY TOGGLE
  _wireToggles(root) {
    root.querySelectorAll('.cafffe-toggle[role="switch"]').forEach((toggle) => {
      if (this.wired.has(toggle)) return;
      this.wired.add(toggle);

      const isChecked = () => toggle.getAttribute('aria-checked') === 'true';
      const travelPx = 24;

      const updateVisual = (pos, vel) => {
        const isRtl = document.documentElement.dir === 'rtl';
        const px = pos * travelPx * (isRtl ? -1 : 1);
        // Surface-tension liquid stretch proportional to velocity
        const speed = Math.min(Math.abs(vel) * 0.045, 0.34);
        const sx = 1 + speed;
        const sy = 1 - speed * 0.45;
        const anchorScale = 0.45 + Math.sin(Math.min(1, Math.max(0, pos)) * Math.PI) * 0.52;

        toggle.style.setProperty('--cafffe-thumb-x', `${px.toFixed(2)}px`);
        toggle.style.setProperty('--cafffe-thumb-sx', sx.toFixed(3));
        toggle.style.setProperty('--cafffe-thumb-sy', sy.toFixed(3));
        toggle.style.setProperty('--cafffe-anchor-scale', anchorScale.toFixed(3));
      };

      const thumbSpring = this.motion.createSpring(isChecked() ? 1 : 0, {
        profile: 'raindrop-tension',
        restPosition: 0.001,
        restVelocity: 0.01,
        onUpdate: updateVisual,
      });

      updateVisual(isChecked() ? 1 : 0, 0);

      const flip = () => {
        const next = !isChecked();
        toggle.setAttribute('aria-checked', String(next));
        thumbSpring.setTarget(next ? 1 : 0);
        this.acoustics?.playFoley('droplet-blip');
        toggle.dispatchEvent(
          new CustomEvent('cafffe:toggle', { bubbles: true, detail: { checked: next } })
        );
      };

      const onKeyDown = (e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          flip();
        }
      };

      // Allow programmatic sync via attribute observer
      const syncFromAttr = () => {
        thumbSpring.setTarget(isChecked() ? 1 : 0);
      };
      const obs = new MutationObserver(syncFromAttr);
      obs.observe(toggle, { attributes: true, attributeFilter: ['aria-checked'] });

      toggle.addEventListener('click', flip);
      toggle.addEventListener('keydown', onKeyDown);

      this.cleanups.push(() => {
        toggle.removeEventListener('click', flip);
        toggle.removeEventListener('keydown', onKeyDown);
        obs.disconnect();
        thumbSpring.dispose();
      });
    });
  }

  // 3. POUR-OVER SLIDER
  _wireSliders(root) {
    root.querySelectorAll('.cafffe-slider').forEach((wrap) => {
      if (this.wired.has(wrap)) return;
      const input = wrap.querySelector('.cafffe-slider-native');
      if (!input) return;
      this.wired.add(wrap);

      const readout = wrap.querySelector('.cafffe-slider-readout');
      const droplet = wrap.querySelector('.cafffe-slider-droplet');
      const unit = wrap.dataset.unit || '';
      const snapAttr = wrap.dataset.snaps;
      const snapPoints = snapAttr
        ? snapAttr
            .split(',')
            .map((s) => parseFloat(s.trim()))
            .filter((n) => Number.isFinite(n))
        : [];

      const min = parseFloat(input.min || '0');
      const max = parseFloat(input.max || '100');
      const span = max - min || 1;
      const formatVal = (v) => {
        const decimals = (input.step && input.step.includes('.')) ? input.step.split('.')[1].length : 0;
        const text = Number(v).toFixed(decimals);
        return unit ? `${text}${unit}` : text;
      };

      const pctOf = (v) => Math.max(0, Math.min(100, ((v - min) / span) * 100));

      const liquidSpring = this.motion.createSpring(pctOf(parseFloat(input.value)), {
        profile: 'viscous-fluid',
        restPosition: 0.05,
        restVelocity: 0.08,
        onUpdate: (pct) => {
          wrap.style.setProperty('--cafffe-slider-pct', pct.toFixed(3));
        },
      });

      const applyReadout = (val) => {
        const formatted = formatVal(val);
        if (readout) readout.textContent = formatted;
        if (droplet) droplet.textContent = formatted;
      };

      wrap.style.setProperty('--cafffe-slider-pct', pctOf(parseFloat(input.value)).toFixed(3));
      applyReadout(parseFloat(input.value));

      let lastSnapped = null;

      const onInput = () => {
        let val = parseFloat(input.value);
        // Subtle magnetic snap when within 3.5% of a snap notch
        if (snapPoints.length > 0) {
          const threshold = span * 0.035;
          for (const sp of snapPoints) {
            if (Math.abs(val - sp) <= threshold) {
              val = sp;
              input.value = String(sp);
              if (lastSnapped !== sp) {
                lastSnapped = sp;
                this.acoustics?.playFoley('droplet-blip');
              }
              break;
            }
          }
          if (!snapPoints.includes(val)) lastSnapped = null;
        }

        liquidSpring.setTarget(pctOf(val));
        applyReadout(val);
      };

      const onStart = () => {
        wrap.dataset.dragging = 'true';
      };

      const onEnd = () => {
        delete wrap.dataset.dragging;
      };

      input.addEventListener('input', onInput);
      input.addEventListener('pointerdown', onStart, { passive: true });
      input.addEventListener('pointerup', onEnd, { passive: true });
      input.addEventListener('blur', onEnd, { passive: true });

      this.cleanups.push(() => {
        input.removeEventListener('input', onInput);
        input.removeEventListener('pointerdown', onStart);
        input.removeEventListener('pointerup', onEnd);
        input.removeEventListener('blur', onEnd);
        liquidSpring.dispose();
      });
    });
  }

  // 4. PAPER INK INPUT
  _wireInputs(root) {
    root.querySelectorAll('.cafffe-input').forEach((wrap) => {
      if (this.wired.has(wrap)) return;
      const field = wrap.querySelector('.cafffe-input-field');
      if (!field) return;
      this.wired.add(wrap);

      const sync = () => {
        wrap.dataset.filled = field.value.trim().length > 0 ? 'true' : 'false';
      };
      const onFocus = () => {
        this.acoustics?.playFoley('paper-brush');
      };

      sync();
      field.addEventListener('input', sync);
      field.addEventListener('change', sync);
      field.addEventListener('focus', onFocus);

      this.cleanups.push(() => {
        field.removeEventListener('input', sync);
        field.removeEventListener('change', sync);
        field.removeEventListener('focus', onFocus);
      });
    });
  }

  // Track pointer position for Botanical Subsurface Leaf light bleed
  _wireLeafGlowTracking(root) {
    root.querySelectorAll('.cafffe-leaf-glow').forEach((el) => {
      if (this.wired.has(el)) return;
      this.wired.add(el);

      const onMove = (e) => {
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        el.style.setProperty('--cafffe-glow-x', `${x.toFixed(1)}%`);
        el.style.setProperty('--cafffe-glow-y', `${y.toFixed(1)}%`);
      };

      el.addEventListener('pointermove', onMove, { passive: true });
      this.cleanups.push(() => el.removeEventListener('pointermove', onMove));
    });
  }

  destroy() {
    for (const fn of this.cleanups) fn();
    this.cleanups = [];
  }
}
