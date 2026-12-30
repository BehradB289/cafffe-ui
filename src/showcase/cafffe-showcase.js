/**
 * Cafffe UI (v1.1) — Flagship Showcase & Production UI Kit Controller
 * Initializes all 9 zero-dependency Cafffe packs with audio, atmosphere, and 3D strictly
 * opt-in (OFF by default) for instant load & 0% idle background CPU/GPU cost.
 */

import {
  initCafffe,
  getIconNames,
  renderIconSVG,
  sampleSpringCurve,
  sortTableRows,
  validateFormValues,
} from '../cafffe.js';

const cafffe = initCafffe({
  roast: { initialRoast: 'dark', warmth: 0, steam: 0.72 },
  atmosphere: { rain: false, foliage: false, breath: false },
  acoustics: { ambienceVolume: 0.42, foleyVolume: 0.55 },
});

/* ==========================================================================
   1. HERO SENSORY CONSOLE (ROAST, WARMTH, STEAM, OPT-IN ATMOSPHERE, RTL, AUDIO)
   ========================================================================== */
const roastButtons = Array.from(document.querySelectorAll('[data-roast-btn]'));
const dirButtons = Array.from(document.querySelectorAll('[data-dir-btn]'));
const warmthInput = document.getElementById('slider-warmth');
const steamInput = document.getElementById('slider-steam');
const rainToggle = document.getElementById('toggle-rain');
const foliageToggle = document.getElementById('toggle-foliage');
const audioToggleBtn = document.getElementById('btn-audio-toggle');
const ambienceSlider = document.getElementById('slider-ambience');
const foleySlider = document.getElementById('slider-foley');
const perfModeReadout = document.getElementById('cafffe-perf-readout');

let studio3d = null;

if (perfModeReadout) {
  const profile = cafffe.atmosphere.getDeviceProfile();
  perfModeReadout.textContent = profile.liteMode
    ? `Auto-Lite Active (${profile.reasons.join(', ')})`
    : 'Opt-In Idle · 0% Background CPU/GPU';
}

function syncHeroControls(state) {
  roastButtons.forEach((btn) => {
    const mode = btn.dataset.roastBtn;
    const isActive = mode === 'circadian' ? state.circadian : !state.circadian && state.roast === mode;
    btn.setAttribute('aria-pressed', String(isActive));
  });

  dirButtons.forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.dirBtn === state.dir));
  });

  if (warmthInput && document.activeElement !== warmthInput) {
    warmthInput.value = String(state.warmth);
  }
  if (steamInput && document.activeElement !== steamInput) {
    steamInput.value = String(state.steam);
  }

  studio3d?.syncOpticalState(state);
}

cafffe.roast.subscribe(syncHeroControls);
syncHeroControls(cafffe.roast.getState());

roastButtons.forEach((btn) => {
  btn.addEventListener('click', (e) => {
    const mode = btn.dataset.roastBtn;
    cafffe.acoustics.playFoley('paper-brush');
    if (mode === 'circadian') {
      cafffe.roast.setCircadian(true, e);
      cafffe.toast({
        tone: 'honey',
        title: 'Circadian Auto-Tuning Active',
        description: `Calibrated to ${cafffe.roast.getState().roast} roast for local solar time.`,
      });
    } else {
      cafffe.roast.setRoast(mode, { event: e });
    }
  });
});

dirButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    cafffe.roast.setDirection(btn.dataset.dirBtn);
    cafffe.acoustics.playFoley('paper-brush');
  });
});

warmthInput?.addEventListener('input', () => {
  cafffe.roast.setWarmth(parseFloat(warmthInput.value));
});

steamInput?.addEventListener('input', () => {
  cafffe.roast.setSteam(parseFloat(steamInput.value));
});

rainToggle?.addEventListener('cafffe:toggle', (e) => {
  cafffe.atmosphere.setRain(e.detail.checked);
});

foliageToggle?.addEventListener('cafffe:toggle', (e) => {
  cafffe.atmosphere.setFoliage(e.detail.checked);
});

function renderAudioButton(audioState) {
  if (!audioToggleBtn) return;
  audioToggleBtn.setAttribute('aria-pressed', String(audioState.enabled));
  const iconName = audioState.enabled ? 'soundwave' : 'mute';
  const label = audioState.enabled ? 'Rain Audio On' : 'Enable Rain Audio';
  audioToggleBtn.innerHTML = `<span class="cafffe-icon">${renderIconSVG(iconName, { size: 17 })}</span><span>${label}</span>`;
}

cafffe.acoustics.subscribe(renderAudioButton);
renderAudioButton(cafffe.acoustics.getState());

audioToggleBtn?.addEventListener('click', async () => {
  const on = await cafffe.acoustics.toggle();
  if (on) {
    cafffe.acoustics.playFoley('droplet-blip');
    cafffe.toast({
      tone: 'rain',
      title: 'Brownian Rain Active',
      description: 'Synthesizing real-time 1/f² Brownian noise and micro-foley.',
    });
  }
});

ambienceSlider?.addEventListener('input', () => {
  cafffe.acoustics.setAmbienceVolume(parseFloat(ambienceSlider.value) / 100);
});

foleySlider?.addEventListener('input', () => {
  cafffe.acoustics.setFoleyVolume(parseFloat(foleySlider.value) / 100);
});

/* ==========================================================================
   2. OPT-IN 3D TACTILE MATERIAL CONSERVATORY (LAZY-LOADED ON USER CLICK)
   ========================================================================== */
const studioMount = document.getElementById('studio-3d-mount');
const studioGate = document.getElementById('studio-3d-gate');
const studioLaunchBtn = document.getElementById('btn-launch-3d');
const studioStopBtn = document.getElementById('btn-stop-3d');
const studioCaption = document.getElementById('studio-3d-caption');
const studioDockWrap = document.getElementById('studio-3d-dock-wrap');
const studioCollapseBtn = document.getElementById('studio-3d-collapse');
const studioExplodeInput = document.getElementById('studio-3d-explode');
const studioPresetBtns = Array.from(document.querySelectorAll('[data-camera-preset]'));
const studioStatusMsg = document.getElementById('studio-3d-status');

async function launch3DConservatory() {
  if (!studioMount || studio3d) return;
  if (studioLaunchBtn) studioLaunchBtn.disabled = true;
  if (studioStatusMsg) studioStatusMsg.textContent = 'Loading optional WebGL Conservatory...';

  try {
    const mod = await import('./cafffe-3d-studio.js');
    const rState = cafffe.roast.getState();
    studio3d = new mod.Cafffe3DConservatory(studioMount, {
      initialRoast: rState.roast,
      warmth: rState.warmth,
      steam: rState.steam,
    });
    if (studioGate) studioGate.hidden = true;
    if (studioCaption) studioCaption.hidden = false;
    if (studioDockWrap) studioDockWrap.hidden = false;
    if (studioStopBtn) studioStopBtn.hidden = false;
    cafffe.acoustics.playFoley('droplet-blip');
  } catch {
    if (studioStatusMsg) {
      studioStatusMsg.textContent =
        'Optional 3D Conservatory requires a WebGL context and Three.js module resolution (Vite dev/build). All 9 core Cafffe UI packs continue running with zero build steps.';
    }
  } finally {
    if (studioLaunchBtn) studioLaunchBtn.disabled = false;
  }
}

function stop3DConservatory() {
  if (!studio3d) return;
  studio3d.destroy();
  studio3d = null;
  if (studioMount) studioMount.innerHTML = '';
  if (studioGate) studioGate.hidden = false;
  if (studioCaption) studioCaption.hidden = true;
  if (studioDockWrap) studioDockWrap.hidden = true;
  if (studioStopBtn) studioStopBtn.hidden = true;
  if (studioStatusMsg) {
    studioStatusMsg.textContent = '3D Conservatory stopped — GPU memory released (0% idle load).';
  }
}

studioLaunchBtn?.addEventListener('click', launch3DConservatory);
studioStopBtn?.addEventListener('click', stop3DConservatory);

studioPresetBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const preset = btn.dataset.cameraPreset;
    studioPresetBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    studio3d?.setCameraPreset(preset);
    cafffe.acoustics.playFoley('paper-brush');
  });
});

studioExplodeInput?.addEventListener('input', () => {
  studio3d?.setExploded(parseFloat(studioExplodeInput.value));
});

function toggleStudioDock() {
  if (!studioDockWrap || !studioCollapseBtn || studioDockWrap.hidden) return;
  const collapsed = studioDockWrap.dataset.collapsed === 'true';
  studioDockWrap.dataset.collapsed = String(!collapsed);
  studioCollapseBtn.setAttribute('aria-expanded', String(collapsed));
  studioCollapseBtn.textContent = collapsed ? 'Hide Controls' : 'Show Controls';
}

studioCollapseBtn?.addEventListener('click', toggleStudioDock);
window.addEventListener('keydown', (e) => {
  if (
    (e.key === 'h' || e.key === 'H') &&
    !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement)
  ) {
    toggleStudioDock();
  }
});

/* ==========================================================================
   3. PRODUCTION UI KIT LIVE DEMO (TABLE, STATES, FORM, DROPDOWN, PROGRESS)
   ========================================================================== */
const KIT_ROWS = [
  { id: 'c1', name: 'Ethiopian Yirgacheffe', roast: 'Light', score: 94, stock: 18, status: 'Ready', tone: 'sprout' },
  { id: 'c2', name: 'Colombian Huila Washed', roast: 'Medium', score: 91, stock: 42, status: 'Brewing', tone: 'honey' },
  { id: 'c3', name: 'Sumatra Mandheling', roast: 'Dark', score: 88, stock: 9, status: 'Low Stock', tone: 'berry' },
  { id: 'c4', name: 'Guatemala Antigua', roast: 'Medium', score: 92, stock: 27, status: 'Ready', tone: 'sprout' },
  { id: 'c5', name: 'Kenya Nyeri AA', roast: 'Light', score: 95, stock: 14, status: 'Seasonal', tone: 'rain' },
];

let kitSortKey = 'score';
let kitSortDir = 'desc';
let kitTableState = 'ready';

const kitTableBody = document.getElementById('kit-table-body');
const kitStateArea = document.getElementById('kit-table-state-area');
const kitTableWrap = document.getElementById('kit-table-wrap');
const kitStateButtons = Array.from(document.querySelectorAll('[data-kit-table-state]'));
const kitSortHeaders = Array.from(document.querySelectorAll('[data-kit-sort]'));

function renderKitTable() {
  if (!kitTableBody || !kitStateArea || !kitTableWrap) return;

  kitStateButtons.forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.kitTableState === kitTableState));
  });

  if (kitTableState === 'loading') {
    kitTableWrap.hidden = true;
    kitStateArea.hidden = false;
    kitStateArea.innerHTML = `
      <div class="cafffe-skeleton-stack" aria-busy="true" aria-label="Loading coffee inventory">
        <div class="cafffe-skeleton cafffe-skeleton--title"></div>
        <div class="cafffe-skeleton cafffe-skeleton--row"></div>
        <div class="cafffe-skeleton cafffe-skeleton--row"></div>
        <div class="cafffe-skeleton cafffe-skeleton--row"></div>
      </div>
    `;
    return;
  }

  if (kitTableState === 'empty') {
    kitTableWrap.hidden = true;
    kitStateArea.hidden = false;
    kitStateArea.innerHTML = `
      <div class="cafffe-empty">
        <div class="cafffe-empty-icon">${renderIconSVG('espresso-cup', { size: 22 })}</div>
        <div class="cafffe-empty-title">No roasts match your filter</div>
        <p class="cafffe-empty-desc">Clear filters or add a new single-origin lot to populate the ledger.</p>
        <button type="button" class="cafffe-btn cafffe-btn--primary cafffe-btn--sm" id="btn-kit-reset-state">Restore Rows</button>
      </div>
    `;
    document.getElementById('btn-kit-reset-state')?.addEventListener('click', () => {
      kitTableState = 'ready';
      renderKitTable();
    });
    return;
  }

  if (kitTableState === 'error') {
    kitTableWrap.hidden = true;
    kitStateArea.hidden = false;
    kitStateArea.innerHTML = `
      <div class="cafffe-alert cafffe-alert--berry" role="alert">
        <span class="cafffe-alert-icon">${renderIconSVG('alert', { size: 18 })}</span>
        <div class="cafffe-alert-body">
          <div class="cafffe-alert-title">Could not sync harvest ledger</div>
          <p class="cafffe-alert-desc">Network timeout while loading inventory records. Your local edits are preserved.</p>
        </div>
        <button type="button" class="cafffe-btn cafffe-btn--ceramic cafffe-btn--sm" id="btn-kit-retry-state">Retry</button>
      </div>
    `;
    document.getElementById('btn-kit-retry-state')?.addEventListener('click', () => {
      kitTableState = 'ready';
      renderKitTable();
    });
    return;
  }

  kitTableWrap.hidden = false;
  kitStateArea.hidden = true;

  const sorted = sortTableRows(KIT_ROWS, kitSortKey, kitSortDir);
  kitSortHeaders.forEach((th) => {
    const key = th.dataset.kitSort;
    th.setAttribute('aria-sort', key === kitSortKey ? (kitSortDir === 'asc' ? 'ascending' : 'descending') : 'none');
  });

  kitTableBody.innerHTML = sorted
    .map(
      (row) => `
      <tr>
        <td><strong>${escapeHtml(row.name)}</strong></td>
        <td>${escapeHtml(row.roast)}</td>
        <td class="cafffe-table-num">${row.score}</td>
        <td class="cafffe-table-num">${row.stock} kg</td>
        <td><span class="cafffe-badge cafffe-badge--${row.tone}"><span class="cafffe-badge-dot"></span>${escapeHtml(row.status)}</span></td>
      </tr>
    `
    )
    .join('');
}

kitStateButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    kitTableState = btn.dataset.kitTableState || 'ready';
    renderKitTable();
  });
});

kitSortHeaders.forEach((th) => {
  const btn = th.querySelector('button');
  btn?.addEventListener('click', () => {
    const key = th.dataset.kitSort;
    if (kitSortKey === key) {
      kitSortDir = kitSortDir === 'asc' ? 'desc' : 'asc';
    } else {
      kitSortKey = key;
      kitSortDir = key === 'name' || key === 'roast' ? 'asc' : 'desc';
    }
    renderKitTable();
  });
});

renderKitTable();

// Production Form Validation Demo
const kitDemoForm = document.getElementById('kit-demo-form');
const kitFormSummary = document.getElementById('kit-form-summary');
kitDemoForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(kitDemoForm);
  const values = {
    fullName: String(fd.get('fullName') || ''),
    roastTier: String(fd.get('roastTier') || ''),
    notes: String(fd.get('notes') || ''),
    agree: fd.get('agree') === 'on',
  };
  const { valid, errors } = validateFormValues(values, {
    fullName: { required: true, minLength: 3, label: 'Member name' },
    roastTier: { required: true, label: 'Roast tier' },
    notes: { required: true, minLength: 8, label: 'Tasting notes' },
  });
  if (!values.agree) {
    errors.agree = 'Please confirm accessibility & roast standards.';
  }

  ['fullName', 'roastTier', 'notes', 'agree'].forEach((field) => {
    const fieldEl = kitDemoForm.querySelector(`[data-field="${field}"]`);
    const errEl = kitDemoForm.querySelector(`[data-error-for="${field}"]`);
    const hasErr = Boolean(errors[field]);
    if (fieldEl) fieldEl.dataset.invalid = String(hasErr);
    if (errEl) {
      errEl.textContent = errors[field] || '';
      errEl.hidden = !hasErr;
    }
  });

  if (kitFormSummary) {
    if (valid && values.agree) {
      kitFormSummary.innerHTML = `
        <div class="cafffe-alert cafffe-alert--sprout" role="status">
          <span class="cafffe-alert-icon">${renderIconSVG('check-sprout', { size: 18 })}</span>
          <div class="cafffe-alert-body">
            <div class="cafffe-alert-title">Profile validated cleanly</div>
            <p class="cafffe-alert-desc">Saved ${escapeHtml(values.fullName)} under ${escapeHtml(values.roastTier)} roast.</p>
          </div>
        </div>
      `;
      cafffe.toast({ tone: 'sprout', title: 'Form Validated', description: `Added ${values.fullName}.` });
    } else {
      kitFormSummary.innerHTML = '';
    }
  }
});

// Dropdown demo action feedback
document.querySelectorAll('[data-kit-menu-action]').forEach((item) => {
  item.addEventListener('click', () => {
    cafffe.toast({
      tone: 'honey',
      title: 'Menu Action',
      description: `Executed "${item.dataset.kitMenuAction}" via keyboard-accessible dropdown.`,
    });
  });
});

/* ==========================================================================
   4. LIVE RK4 SPRING PHYSICS VISUALIZER (INTERRUPTIBLE COMPARISON)
   ========================================================================== */
const springCanvas = document.getElementById('spring-visualizer-canvas');
const springTriggerBtn = document.getElementById('btn-spring-trigger');
const springInterruptBtn = document.getElementById('btn-spring-interrupt');
const springStatusEl = document.getElementById('spring-status-readout');

if (springCanvas instanceof HTMLCanvasElement) {
  const ctx = springCanvas.getContext('2d');
  const tracks = [
    { id: 'viscous-fluid', label: 'Viscous Fluid', hueVar: '--cafffe-crema', pos: 0, vel: 0, spring: null },
    { id: 'raindrop-tension', label: 'Raindrop Tension', hueVar: '--cafffe-leaf', pos: 0, vel: 0, spring: null },
    { id: 'heavy-paper', label: 'Heavy Paper', hueVar: '--cafffe-mist', pos: 0, vel: 0, spring: null },
  ];

  let targetSide = 0;

  function drawSpringBoard() {
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = springCanvas.clientWidth || 520;
    const h = springCanvas.clientHeight || 220;
    if (springCanvas.width !== Math.floor(w * dpr) || springCanvas.height !== Math.floor(h * dpr)) {
      springCanvas.width = Math.floor(w * dpr);
      springCanvas.height = Math.floor(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const styles = getComputedStyle(document.documentElement);
    const inkMuted = styles.getPropertyValue('--cafffe-ink-muted').trim() || '#bfb5a8';
    const borderCol = styles.getPropertyValue('--cafffe-border-strong').trim() || 'rgba(220,210,196,0.22)';

    const padX = 28;
    const trackStart = padX + 118;
    const trackEnd = w - padX - 18;
    const span = Math.max(80, trackEnd - trackStart);

    tracks.forEach((tr, idx) => {
      const y = 44 + idx * 68;
      const accent = styles.getPropertyValue(tr.hueVar).trim() || '#84b580';

      ctx.font = '500 12px "Optima", "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = inkMuted;
      ctx.textBaseline = 'middle';
      ctx.fillText(tr.label, padX, y);

      const curve = sampleSpringCurve(tr.id, 1.3, 44);
      ctx.beginPath();
      curve.forEach((pt, i) => {
        const cx = trackStart + (i / (curve.length - 1)) * span;
        const cy = y + 18 - pt.value * 14;
        if (i === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      });
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(trackStart, y);
      ctx.lineTo(trackEnd, y);
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.stroke();

      const orbX = trackStart + tr.pos * span;
      ctx.beginPath();
      ctx.arc(orbX, y, 11, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(orbX - 3.2, y - 3.2, 3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(252, 246, 236, 0.55)';
      ctx.fill();
    });
  }

  tracks.forEach((tr) => {
    tr.spring = cafffe.motion.createSpring(0, {
      profile: tr.id,
      restPosition: 0.0006,
      restVelocity: 0.004,
      onUpdate: (p, v) => {
        tr.pos = p;
        tr.vel = v;
        drawSpringBoard();
      },
      onRest: () => {
        if (springStatusEl && cafffe.motion.getActiveCount() === 0) {
          springStatusEl.textContent = 'Engine asleep (0% idle CPU)';
        }
      },
    });
  });

  function launchAll(nextTarget) {
    targetSide = nextTarget;
    if (springStatusEl) {
      springStatusEl.textContent = `Solving RK4 → ${Math.round(targetSide * 100)}%`;
    }
    tracks.forEach((tr) => tr.spring.setTarget(targetSide));
    cafffe.acoustics.playFoley('droplet-blip');
  }

  springTriggerBtn?.addEventListener('click', () => {
    launchAll(targetSide > 0.5 ? 0 : 1);
  });

  springInterruptBtn?.addEventListener('click', () => {
    launchAll(targetSide > 0.5 ? 0.18 : 0.82);
  });

  window.addEventListener('resize', drawSpringBoard, { passive: true });
  window.addEventListener('cafffe:roast-change', () => requestAnimationFrame(drawSpringBoard));
  drawSpringBoard();
}

/* ==========================================================================
   5. COASTER TOAST TRIGGERS, ICON GALLERY & COPY SNIPPET
   ========================================================================== */
const TOAST_SAMPLES = {
  sprout: {
    tone: 'sprout',
    title: 'Fresh Sprout — Saved',
    description: 'OKLCH roast tokens persisted cleanly with zero contrast drift.',
  },
  honey: {
    tone: 'honey',
    title: 'Warm Honey — Brewing',
    description: 'Viscous Fluid RK4 spring settled in 420ms with zero overshoot.',
  },
  berry: {
    tone: 'berry',
    title: 'Terracotta Berry — Notice',
    description: 'Thermal condensation veil re-fogged organically over 2.5 seconds.',
  },
  rain: {
    tone: 'rain',
    title: 'Misty Rain — Acoustics',
    description: 'Brownian noise floor calibrated at 340Hz warm low-pass rolloff.',
  },
};

document.querySelectorAll('[data-toast-demo]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const tone = btn.dataset.toastDemo;
    cafffe.toast(TOAST_SAMPLES[tone] || TOAST_SAMPLES.sprout);
  });
});

// Populate all 31 handcrafted organic SVG icons
const iconGridEl = document.getElementById('cafffe-icon-gallery');
const iconCountEl = document.getElementById('cafffe-icon-count');
const allIconNames = getIconNames();
if (iconCountEl) {
  iconCountEl.textContent = `${allIconNames.length} Custom Organic SVG Vector Icons`;
}
if (iconGridEl) {
  iconGridEl.innerHTML = allIconNames
    .map(
      (name) => `
      <div class="icon-cell">
        <span class="cafffe-icon" style="inline-size:1.5rem;block-size:1.5rem;">${renderIconSVG(name, { size: 22 })}</span>
        <span>${name}</span>
      </div>
    `
    )
    .join('');
}

const copySnippetBtn = document.getElementById('btn-copy-snippet');
const adoptionCodeEl = document.getElementById('adoption-snippet-code');
copySnippetBtn?.addEventListener('click', async () => {
  const code = adoptionCodeEl?.textContent?.trim() || '';
  try {
    await navigator.clipboard.writeText(code);
    cafffe.toast({
      tone: 'sprout',
      title: 'Snippet Copied',
      description: 'Drop cafffe.css and cafffe.js directly into any HTML page.',
    });
  } catch {
    cafffe.toast({
      tone: 'honey',
      title: 'Ready to Copy',
      description: 'Select the code snippet below to adopt Cafffe UI.',
    });
  }
});

/* ==========================================================================
   6. GEMINI EMBEDDING-2 SEMANTIC SEARCH & GEMINI-4-CARBON ARCHITECT (OPTIONAL API)
   ========================================================================== */
const searchForm = document.getElementById('semantic-search-form');
const searchQueryInput = document.getElementById('semantic-query-input');
const searchFileInput = document.getElementById('semantic-media-input');
const searchFileName = document.getElementById('semantic-media-name');
const searchResultsEl = document.getElementById('semantic-results');
const searchSubmitBtn = document.getElementById('semantic-submit-btn');

let attachedMedia = null;

searchFileInput?.addEventListener('change', () => {
  const file = searchFileInput.files?.[0];
  if (!file) {
    attachedMedia = null;
    if (searchFileName) searchFileName.textContent = 'Attach image or audio (optional)';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = String(reader.result || '');
    const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';
    attachedMedia = { data: base64, mimeType: file.type || 'image/png', name: file.name };
    if (searchFileName) searchFileName.textContent = file.name;
  };
  reader.readAsDataURL(file);
});

searchForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const query = searchQueryInput?.value?.trim() || '';
  if (!query && !attachedMedia) {
    if (searchResultsEl) {
      searchResultsEl.innerHTML = `<div class="intel-notice">Enter a sensory description (e.g. "cozy foggy window with smooth milk motion") or attach an image/audio file.</div>`;
    }
    return;
  }

  if (searchSubmitBtn) searchSubmitBtn.disabled = true;
  if (searchResultsEl) {
    searchResultsEl.innerHTML = `<p class="cafffe-prose">Computing embeddings with gemini-embedding-2 and ranking by cosine similarity...</p>`;
  }

  try {
    const res = await fetch('/api/search-match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query,
        media: attachedMedia ? { data: attachedMedia.data, mimeType: attachedMedia.mimeType } : undefined,
        topK: 5,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }

    if (!searchResultsEl) return;
    searchResultsEl.innerHTML = `
      <div class="cafffe-meta" style="margin-block-end:0.35rem;">
        <span>Model: ${escapeHtml(data.model)}</span>
        <span aria-hidden="true">·</span>
        <span>Mode: ${escapeHtml(data.mode)}</span>
      </div>
      <div class="match-list">
        ${data.matches
          .map(
            (m) => `
          <div class="match-row">
            <div>
              <div style="font-family:var(--cafffe-font-serif);font-weight:600;color:var(--cafffe-ink);">${escapeHtml(m.title)}</div>
              <div class="cafffe-meta" style="margin-block:0.15rem 0.3rem;">
                <span>${escapeHtml(m.pack)}</span>
                <span aria-hidden="true">·</span>
                <span>${escapeHtml(m.category)}</span>
                <span aria-hidden="true">·</span>
                <span class="cafffe-mono">${escapeHtml(m.selector)}</span>
              </div>
              <div style="font-size:0.84rem;color:var(--cafffe-ink-muted);">${escapeHtml(m.summary)}</div>
            </div>
            <div style="display:flex;flex-direction:column;align-items:flex-end;gap:0.4rem;">
              <span class="match-score">${(m.similarity * 100).toFixed(1)}%</span>
              <a class="cafffe-btn cafffe-btn--paper cafffe-btn--sm" href="${escapeHtml(m.anchor)}">Inspect</a>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  } catch (err) {
    if (searchResultsEl) {
      searchResultsEl.innerHTML = `<div class="intel-notice">${escapeHtml(err instanceof Error ? err.message : String(err))}</div>`;
    }
  } finally {
    if (searchSubmitBtn) searchSubmitBtn.disabled = false;
  }
});

const architectForm = document.getElementById('architect-form');
const architectPromptInput = document.getElementById('architect-prompt-input');
const architectOutputEl = document.getElementById('architect-result');
const architectSubmitBtn = document.getElementById('architect-submit-btn');

document.querySelectorAll('[data-architect-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (architectPromptInput) {
      architectPromptInput.value = btn.dataset.architectPreset;
      architectPromptInput.dispatchEvent(new Event('input', { bubbles: true }));
      architectPromptInput.focus();
    }
  });
});

architectForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const prompt = architectPromptInput?.value?.trim() || '';
  if (prompt.length < 3) {
    if (architectOutputEl) {
      architectOutputEl.innerHTML = `<div class="intel-notice">Enter a design-system, OKLCH contrast, or RK4 physics question for the architect.</div>`;
    }
    return;
  }

  if (architectSubmitBtn) architectSubmitBtn.disabled = true;
  if (architectOutputEl) {
    architectOutputEl.innerHTML = `<p class="cafffe-prose">Reasoning deeply with gemini-4-carbon (Thinking Level: HIGH)...</p>`;
  }

  try {
    const res = await fetch('/api/architect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        context: cafffe.roast.getState(),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }

    if (!architectOutputEl) return;
    const thoughtHtml = data.thoughtSummary
      ? `<details class="architect-thought"><summary>View High-Thinking Reasoning Summary</summary><div style="margin-block-start:0.5rem;white-space:pre-wrap;">${escapeHtml(data.thoughtSummary)}</div></details>`
      : '';
    architectOutputEl.innerHTML = `
      ${thoughtHtml}
      <div class="architect-output">${escapeHtml(data.answer || 'No response text returned.')}</div>
    `;
  } catch (err) {
    if (architectOutputEl) {
      architectOutputEl.innerHTML = `<div class="intel-notice">${escapeHtml(err instanceof Error ? err.message : String(err))}</div>`;
    }
  } finally {
    if (architectSubmitBtn) architectSubmitBtn.disabled = false;
  }
});

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
