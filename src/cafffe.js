/**
 * Cafffe UI (v1.0) — Unified Zero-Dependency ES Module Entry Point
 * Initializes and exports all 8 sensory engines:
 *   - Pack 1: CafffeRoastEngine, resolveCircadianProfile, ROAST_PROFILES
 *   - Pack 3: CafffeMotionEngine, SpringValue, stepSpringRK4, sampleSpringCurve, readSpringProfile
 *   - Pack 4: CafffeAtmosphereEngine
 *   - Pack 5: CAFFFE_ICON_PATHS, renderIconSVG, createIconElement, hydrateIcons, getIconNames
 *   - Pack 6: CafffeControlsController, injectGooeySVGFilter
 *   - Pack 7: CafffeLayoutController
 *   - Pack 8: CafffeAcousticsEngine
 */

import { CafffeRoastEngine, resolveCircadianProfile, ROAST_PROFILES } from './engine/cafffe-roast.js';
import {
  CafffeMotionEngine,
  SpringValue,
  SPRING_DEFAULTS,
  readSpringProfile,
  stepSpringRK4,
  sampleSpringCurve,
} from './engine/cafffe-motion.js';
import { CafffeAtmosphereEngine } from './engine/cafffe-atmosphere.js';
import {
  CAFFFE_ICON_PATHS,
  getIconNames,
  renderIconSVG,
  createIconElement,
  hydrateIcons,
} from './engine/cafffe-icons.js';
import { CafffeAcousticsEngine } from './engine/cafffe-acoustics.js';
import { CafffeControlsController, injectGooeySVGFilter } from './components/cafffe-controls.js';
import { CafffeLayoutController } from './components/cafffe-layout.js';

export {
  CafffeRoastEngine,
  resolveCircadianProfile,
  ROAST_PROFILES,
  CafffeMotionEngine,
  SpringValue,
  SPRING_DEFAULTS,
  readSpringProfile,
  stepSpringRK4,
  sampleSpringCurve,
  CafffeAtmosphereEngine,
  CAFFFE_ICON_PATHS,
  getIconNames,
  renderIconSVG,
  createIconElement,
  hydrateIcons,
  CafffeAcousticsEngine,
  CafffeControlsController,
  injectGooeySVGFilter,
  CafffeLayoutController,
};

/**
 * Initialize a complete Cafffe UI runtime instance on the document.
 * @param {Object} [options]
 */
export function initCafffe(options = {}) {
  const roast = new CafffeRoastEngine(options.roast);
  const motion = new CafffeMotionEngine();
  const acoustics = new CafffeAcousticsEngine(options.acoustics);
  const atmosphere = new CafffeAtmosphereEngine(options.atmosphere);
  const controls = new CafffeControlsController({ motion, acoustics });
  const layout = new CafffeLayoutController({ motion, acoustics, atmosphere });

  const hydrate = (root = document) => {
    hydrateIcons(root);
    controls.hydrate(root);
    layout.hydrate(root);
  };

  if (typeof document !== 'undefined') {
    hydrate(document);
  }

  const instance = {
    version: '1.0.0',
    roast,
    motion,
    atmosphere,
    acoustics,
    controls,
    layout,
    hydrate,
    toast: (opts) => layout.toast(opts),
    openModal: (id) => layout.openModal(id),
    closeModal: (id) => layout.closeModal(id),
    destroy() {
      controls.destroy();
      layout.destroy();
      atmosphere.destroy();
      acoustics.destroy();
      motion.destroy();
      roast.destroy();
    },
  };

  if (typeof window !== 'undefined') {
    window.CafffeUI = instance;
  }

  return instance;
}
