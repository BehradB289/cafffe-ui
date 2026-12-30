/**
 * Cafffe UI (v1.0) — Flagship Showcase Interactive Controller
 * Initializes all 8 zero-dependency Cafffe packs + Three.js 3D Material Conservatory
 * + Live RK4 Spring Physics Visualizer + Gemini Embedding-2 Matcher & Gemini-4-Carbon Architect.
 */

import {
  initCafffe,
  getIconNames,
  renderIconSVG,
  sampleSpringCurve,
} from '../cafffe.js';
import { Cafffe3DConservatory } from './cafffe-3d-studio.js';

const cafffe = initCafffe({
  roast: { initialRoast: 'dark', warmth: 0, steam: 0.72 },
  atmosphere: { rain: true, foliage: true, breath: true },
  acoustics: { ambienceVolume: 0.42, foleyVolume: 0.55 },
});

/* ==========================================================================
   1. HERO SENSORY CONSOLE (ROAST, WARMTH, STEAM, ATMOSPHERE, RTL, AUDIO)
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

let studio3d = null;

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
   2. THREE.JS 3D TACTILE MATERIAL CONSERVATORY
   ========================================================================== */
const studioMount = document.getElementById('studio-3d-mount');
const studioDockWrap = document.getElementById('studio-3d-dock-wrap');
const studioCollapseBtn = document.getElementById('studio-3d-collapse');
const studioExplodeInput = document.getElementById('studio-3d-explode');
const studioPresetBtns = Array.from(document.querySelectorAll('[data-camera-preset]'));

if (studioMount) {
  try {
    const rState = cafffe.roast.getState();
    studio3d = new Cafffe3DConservatory(studioMount, {
      initialRoast: rState.roast,
      warmth: rState.warmth,
      steam: rState.steam,
    });
  } catch (err) {
    studioMount.innerHTML = `<div style="display:grid;place-items:center;height:100%;padding:2rem;text-align:center;color:var(--cafffe-ink-muted);">WebGL conservatory unavailable in this browser context.</div>`;
  }
}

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
  if (!studioDockWrap || !studioCollapseBtn) return;
  const collapsed = studioDockWrap.dataset.collapsed === 'true';
  studioDockWrap.dataset.collapsed = String(!collapsed);
  studioCollapseBtn.setAttribute('aria-expanded', String(collapsed));
  studioCollapseBtn.textContent = collapsed ? 'Hide Controls' : 'Show Controls';
}

studioCollapseBtn?.addEventListener('click', toggleStudioDock);
window.addEventListener('keydown', (e) => {
  if (
    (e.key === 'h' || e.key === 'H') &&
    !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
  ) {
    toggleStudioDock();
  }
});

/* ==========================================================================
   3. LIVE RK4 SPRING PHYSICS VISUALIZER (INTERRUPTIBLE COMPARISON)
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

      // Profile label
      ctx.font = '500 12px "Optima", "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = inkMuted;
      ctx.textBaseline = 'middle';
      ctx.fillText(tr.label, padX, y);

      // Subtle impulse response preview curve behind track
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

      // Main rail
      ctx.beginPath();
      ctx.moveTo(trackStart, y);
      ctx.lineTo(trackEnd, y);
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Spring-driven tactile orb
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
    // Mid-flight redirect: reverse immediately while preserving current velocity!
    launchAll(targetSide > 0.5 ? 0.18 : 0.82);
  });

  window.addEventListener('resize', drawSpringBoard, { passive: true });
  window.addEventListener('cafffe:roast-change', () => requestAnimationFrame(drawSpringBoard));
  drawSpringBoard();
}

/* ==========================================================================
   4. COASTER TOAST TRIGGERS, ICON GALLERY & COPY SNIPPET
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

// Populate all 18 handcrafted organic SVG icons
const iconGridEl = document.getElementById('cafffe-icon-gallery');
if (iconGridEl) {
  iconGridEl.innerHTML = getIconNames()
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

// Copy adoption snippet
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
   5. GEMINI EMBEDDING-2 SEMANTIC & MULTIMODAL SEARCH (/api/search-match)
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

/* ==========================================================================
   6. GEMINI-4-CARBON HIGH-THINKING ARCHITECT (/api/architect)
   ========================================================================== */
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
