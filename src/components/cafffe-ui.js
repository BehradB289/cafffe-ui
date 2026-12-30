/**
 * Cafffe UI (v1.1) — PACK 9b: Production UI Component Controller & Pure Helpers
 * Zero-dependency ES Module controller providing keyboard-accessible interactions:
 *   - Sortable Data Tables ([data-cafffe-table]) + pure sortTableRows()
 *   - Dropdown Menus ([data-cafffe-dropdown]) with Arrow/Home/End/Escape navigation
 *   - Tabs ([data-cafffe-tabs]) with RK4 spring indicator & RTL-aware keyboard arrows
 *   - Accordions ([data-cafffe-accordion]) with single/multi expand & keyboard navigation
 *   - Form validation helper validateFormValues()
 */

/**
 * Pure immutable table row sorter supporting numbers, dates, and locale strings (incl. Persian).
 * @template T
 * @param {T[]} rows
 * @param {string} key
 * @param {'asc' | 'desc'} direction
 * @param {string} [locale]
 * @returns {T[]}
 */
export function sortTableRows(rows, key, direction = 'asc', locale = 'en') {
  if (!Array.isArray(rows) || !key) return Array.isArray(rows) ? [...rows] : [];
  const mult = direction === 'desc' ? -1 : 1;
  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });

  return [...rows].sort((a, b) => {
    const va = a?.[key];
    const vb = b?.[key];
    if (va == null && vb == null) return 0;
    if (va == null) return 1;
    if (vb == null) return -1;

    if (typeof va === 'number' && typeof vb === 'number') {
      return (va - vb) * mult;
    }
    return collator.compare(String(va), String(vb)) * mult;
  });
}

/**
 * Pure declarative form field validator returning { valid, errors }.
 * @param {Record<string, any>} values
 * @param {Record<string, { required?: boolean, minLength?: number, min?: number, max?: number, pattern?: RegExp, label?: string, message?: string, rangeMessage?: string }>} rules
 * @returns {{ valid: boolean, errors: Record<string, string> }}
 */
export function validateFormValues(values, rules) {
  /** @type {Record<string, string>} */
  const errors = {};
  for (const [field, rule] of Object.entries(rules || {})) {
    const raw = values?.[field];
    const str = raw == null ? '' : String(raw).trim();

    if (rule.required && !str) {
      errors[field] = rule.message || 'This field is required.';
      continue;
    }
    if (!str) continue;

    if (typeof rule.minLength === 'number' && str.length < rule.minLength) {
      errors[field] = rule.message || `Must be at least ${rule.minLength} characters.`;
      continue;
    }
    if (rule.pattern instanceof RegExp && !rule.pattern.test(str)) {
      errors[field] = rule.message || 'Invalid format.';
      continue;
    }
    if (typeof rule.min === 'number' || typeof rule.max === 'number') {
      const num = Number(str);
      if (Number.isNaN(num)) {
        errors[field] = rule.rangeMessage || rule.message || 'Must be a valid number.';
        continue;
      }
      if (typeof rule.min === 'number' && num < rule.min) {
        errors[field] = rule.rangeMessage || rule.message || `Minimum value is ${rule.min}.`;
        continue;
      }
      if (typeof rule.max === 'number' && num > rule.max) {
        errors[field] = rule.rangeMessage || rule.message || `Maximum value is ${rule.max}.`;
        continue;
      }
    }
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export class CafffeUIController {
  constructor({ motion, acoustics } = {}) {
    this.motion = motion;
    this.acoustics = acoustics;
    this.hydrated = new WeakSet();
    this.openDropdowns = new Set();
    this.cleanups = [];

    if (typeof document !== 'undefined') {
      this._onDocClick = (e) => {
        for (const dd of [...this.openDropdowns]) {
          if (!dd.root.contains(e.target)) {
            dd.close(false);
          }
        }
      };
      this._onDocKey = (e) => {
        if (e.key === 'Escape' && this.openDropdowns.size > 0) {
          const last = Array.from(this.openDropdowns).pop();
          last?.close(true);
        }
      };
      document.addEventListener('click', this._onDocClick);
      document.addEventListener('keydown', this._onDocKey);
    }
  }

  hydrate(root = document) {
    if (!root || typeof root.querySelectorAll !== 'function') return;
    root.querySelectorAll('[data-cafffe-dropdown]').forEach((el) => this._wireDropdown(el));
    root.querySelectorAll('[data-cafffe-tabs]').forEach((el) => this._wireTabs(el));
    root.querySelectorAll('[data-cafffe-accordion]').forEach((el) => this._wireAccordion(el));
    root.querySelectorAll('[data-cafffe-table]').forEach((el) => this._wireTable(el));
  }

  /* ------------------------------------------------------------------------
     1. DROPDOWN MENU
     ------------------------------------------------------------------------ */
  _wireDropdown(root) {
    if (this.hydrated.has(root)) return;
    this.hydrated.add(root);

    const trigger = root.querySelector('[data-cafffe-dropdown-trigger]');
    const menu = root.querySelector('.cafffe-menu');
    if (!trigger || !menu) return;

    const getItems = () =>
      Array.from(menu.querySelectorAll('[role="menuitem"]:not([disabled])'));

    const record = {
      root,
      open: (focusFirst = false) => {
        for (const other of [...this.openDropdowns]) {
          if (other !== record) other.close(false);
        }
        menu.dataset.open = 'true';
        trigger.setAttribute('aria-expanded', 'true');
        this.openDropdowns.add(record);
        this.acoustics?.playFoley('paper-brush');
        if (focusFirst) {
          const items = getItems();
          items[0]?.focus();
        }
      },
      close: (restoreFocus = false) => {
        menu.dataset.open = 'false';
        trigger.setAttribute('aria-expanded', 'false');
        this.openDropdowns.delete(record);
        if (restoreFocus) trigger.focus();
      },
    };

    const onTriggerClick = (e) => {
      e.stopPropagation();
      const isOpen = menu.dataset.open === 'true';
      if (isOpen) record.close(false);
      else record.open(false);
    };

    const onTriggerKey = (e) => {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        record.open(true);
      }
    };

    const onMenuKey = (e) => {
      const items = getItems();
      if (items.length === 0) return;
      const idx = items.indexOf(document.activeElement);

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        items[(idx + 1) % items.length]?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        items[(idx - 1 + items.length) % items.length]?.focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        items[0]?.focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        items[items.length - 1]?.focus();
      } else if (e.key === 'Tab') {
        record.close(false);
      }
    };

    const onMenuClick = (e) => {
      const item = e.target.closest('[role="menuitem"]');
      if (item && !item.disabled) {
        this.acoustics?.playFoley('ceramic-tap');
        record.close(true);
      }
    };

    trigger.addEventListener('click', onTriggerClick);
    trigger.addEventListener('keydown', onTriggerKey);
    menu.addEventListener('keydown', onMenuKey);
    menu.addEventListener('click', onMenuClick);

    this.cleanups.push(() => {
      trigger.removeEventListener('click', onTriggerClick);
      trigger.removeEventListener('keydown', onTriggerKey);
      menu.removeEventListener('keydown', onMenuKey);
      menu.removeEventListener('click', onMenuClick);
    });
  }

  /* ------------------------------------------------------------------------
     2. ACCESSIBLE TABS WITH RK4 SPRING INDICATOR & RTL ARROW SUPPORT
     ------------------------------------------------------------------------ */
  _wireTabs(root) {
    if (this.hydrated.has(root)) return;
    this.hydrated.add(root);

    const tablist = root.querySelector('[role="tablist"]');
    const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
    const panels = Array.from(root.querySelectorAll('[role="tabpanel"]'));
    if (!tablist || tabs.length === 0) return;

    let indicator = tablist.querySelector('.cafffe-tab-indicator');
    if (!indicator) {
      indicator = document.createElement('span');
      indicator.className = 'cafffe-tab-indicator';
      indicator.setAttribute('aria-hidden', 'true');
      tablist.appendChild(indicator);
    }

    let xSpring = null;
    let wSpring = null;

    const placeIndicator = (tab, animate = true) => {
      const listRect = tablist.getBoundingClientRect();
      const tabRect = tab.getBoundingClientRect();
      const targetX = tabRect.left - listRect.left + tablist.scrollLeft;
      const targetW = tabRect.width;

      if (!animate || !this.motion) {
        indicator.style.transform = `translate3d(${targetX.toFixed(1)}px, 0, 0)`;
        indicator.style.width = `${targetW.toFixed(1)}px`;
        xSpring?.jump(targetX);
        wSpring?.jump(targetW);
        return;
      }

      if (!xSpring) {
        xSpring = this.motion.createSpring(targetX, {
          profile: 'viscous-fluid',
          onUpdate: (v) => {
            indicator.style.transform = `translate3d(${v.toFixed(2)}px, 0, 0)`;
          },
        });
        wSpring = this.motion.createSpring(targetW, {
          profile: 'viscous-fluid',
          onUpdate: (v) => {
            indicator.style.width = `${Math.max(12, v).toFixed(2)}px`;
          },
        });
      }
      xSpring.setTarget(targetX);
      wSpring.setTarget(targetW);
    };

    const activateTab = (tab, { animate = true, focus = false } = {}) => {
      const targetPanelId = tab.getAttribute('aria-controls') || tab.dataset.tab;
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.setAttribute('tabindex', selected ? '0' : '-1');
      });
      panels.forEach((p) => {
        const match = p.id === targetPanelId || p.dataset.panel === targetPanelId;
        p.hidden = !match;
      });
      placeIndicator(tab, animate);
      if (focus) tab.focus();
      root.dispatchEvent(new CustomEvent('cafffe:tab-change', { detail: { tab: targetPanelId } }));
    };

    tabs.forEach((tab, index) => {
      const onClick = () => {
        this.acoustics?.playFoley('paper-brush');
        activateTab(tab, { animate: true });
      };
      const onKey = (e) => {
        const isRtl = getComputedStyle(root).direction === 'rtl';
        const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
        const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';
        if (e.key === nextKey) {
          e.preventDefault();
          activateTab(tabs[(index + 1) % tabs.length], { animate: true, focus: true });
        } else if (e.key === prevKey) {
          e.preventDefault();
          activateTab(tabs[(index - 1 + tabs.length) % tabs.length], { animate: true, focus: true });
        } else if (e.key === 'Home') {
          e.preventDefault();
          activateTab(tabs[0], { animate: true, focus: true });
        } else if (e.key === 'End') {
          e.preventDefault();
          activateTab(tabs[tabs.length - 1], { animate: true, focus: true });
        }
      };
      tab.addEventListener('click', onClick);
      tab.addEventListener('keydown', onKey);
      this.cleanups.push(() => {
        tab.removeEventListener('click', onClick);
        tab.removeEventListener('keydown', onKey);
      });
    });

    const onResize = () => {
      const current = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
      if (current) placeIndicator(current, false);
    };
    window.addEventListener('resize', onResize, { passive: true });
    this.cleanups.push(() => window.removeEventListener('resize', onResize));

    const initial = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
    requestAnimationFrame(() => activateTab(initial, { animate: false }));
  }

  /* ------------------------------------------------------------------------
     3. ACCESSIBLE ACCORDION
     ------------------------------------------------------------------------ */
  _wireAccordion(root) {
    if (this.hydrated.has(root)) return;
    this.hydrated.add(root);

    const single = root.dataset.single === 'true';
    const items = Array.from(root.querySelectorAll('.cafffe-accordion-item'));
    const triggers = items
      .map((item) => item.querySelector('.cafffe-accordion-trigger'))
      .filter(Boolean);

    items.forEach((item, index) => {
      const trigger = item.querySelector('.cafffe-accordion-trigger');
      if (!trigger) return;

      const setOpen = (open) => {
        item.dataset.open = String(open);
        trigger.setAttribute('aria-expanded', String(open));
      };

      const onClick = () => {
        const nextOpen = item.dataset.open !== 'true';
        if (single && nextOpen) {
          items.forEach((other) => {
            if (other !== item) {
              other.dataset.open = 'false';
              other.querySelector('.cafffe-accordion-trigger')?.setAttribute('aria-expanded', 'false');
            }
          });
        }
        setOpen(nextOpen);
        this.acoustics?.playFoley('paper-brush');
      };

      const onKey = (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          triggers[(index + 1) % triggers.length]?.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          triggers[(index - 1 + triggers.length) % triggers.length]?.focus();
        } else if (e.key === 'Home') {
          e.preventDefault();
          triggers[0]?.focus();
        } else if (e.key === 'End') {
          e.preventDefault();
          triggers[triggers.length - 1]?.focus();
        }
      };

      trigger.addEventListener('click', onClick);
      trigger.addEventListener('keydown', onKey);
      this.cleanups.push(() => {
        trigger.removeEventListener('click', onClick);
        trigger.removeEventListener('keydown', onKey);
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. DECLARATIVE SORTABLE DATA TABLE ([data-cafffe-table])
     ------------------------------------------------------------------------ */
  _wireTable(table) {
    if (this.hydrated.has(table)) return;
    this.hydrated.add(table);

    const headers = Array.from(table.querySelectorAll('thead th[data-sort-key]'));
    const tbody = table.querySelector('tbody');
    if (!tbody || headers.length === 0) return;

    headers.forEach((th, colIdx) => {
      const btn = th.querySelector('.cafffe-sort-btn');
      if (!btn) return;

      const onClick = () => {
        const current = th.getAttribute('aria-sort') || 'none';
        const nextDir = current === 'ascending' ? 'descending' : 'ascending';

        headers.forEach((h) => h.setAttribute('aria-sort', h === th ? nextDir : 'none'));

        // If table delegates sorting to app JS via data-sort-external="true", emit event only
        if (table.dataset.sortExternal === 'true') {
          table.dispatchEvent(
            new CustomEvent('cafffe:sort', {
              detail: { key: th.dataset.sortKey, direction: nextDir === 'ascending' ? 'asc' : 'desc' },
            })
          );
          this.acoustics?.playFoley('ceramic-tap');
          return;
        }

        const rows = Array.from(tbody.querySelectorAll('tr'));
        const type = th.dataset.sortType || 'text';
        const locale = document.documentElement.lang || 'en';
        const mapped = rows.map((tr) => {
          const cell = tr.children[colIdx];
          const raw = cell?.dataset.sortValue ?? cell?.textContent?.trim() ?? '';
          return { tr, val: type === 'number' ? parseFloat(raw) : raw };
        });
        const sorted = sortTableRows(mapped, 'val', nextDir === 'ascending' ? 'asc' : 'desc', locale);
        sorted.forEach((item) => tbody.appendChild(item.tr));
        this.acoustics?.playFoley('ceramic-tap');
      };

      btn.addEventListener('click', onClick);
      this.cleanups.push(() => btn.removeEventListener('click', onClick));
    });
  }

  destroy() {
    if (typeof document !== 'undefined') {
      document.removeEventListener('click', this._onDocClick);
      document.removeEventListener('keydown', this._onDocKey);
    }
    this.cleanups.forEach((fn) => fn());
    this.cleanups = [];
    this.openDropdowns.clear();
  }
}
