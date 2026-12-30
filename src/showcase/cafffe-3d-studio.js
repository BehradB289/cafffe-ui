/**
 * Cafffe UI (v1.0) — 3D Tactile Material Conservatory (Three.js)
 * Procedural 3D Café Still-Life demonstrating Cafffe UI's four physical materials:
 *   1. Handmade Stoneware Ceramic Espresso Cup & Fluted Saucer (6-part composite group)
 *   2. Borosilicate Steam Glass Pour-Over Carafe & Cotton Filter (7-part composite group)
 *   3. Potted Botanical Subsurface Fern Specimen (pot + soil + curved rachis + InstancedMesh fronds)
 *   4. Procedural Walnut Countertop, Timber Window Mullions & Soft Contact Shadows
 *
 * Strictly adheres to Three.js PBR studio & software-WebGL performance discipline:
 *   - RoomEnvironment + PMREMGenerator on all devices
 *   - ACESFilmicToneMapping + SRGBColorSpace
 *   - isSoftwareGl detection from WebGL renderer string (on-demand + afterDraw pacing)
 *   - Zero external texture/HDR URLs (100% procedural CanvasTexture)
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const ROAST_SCENE_PALETTES = {
  dark: {
    bg: 0x1d1612,
    fog: 0x1d1612,
    keyColor: 0xffd2a1,
    keyIntensity: 2.55,
    hemiSky: 0x8ea9c4,
    hemiGround: 0x3b271c,
    hemiIntensity: 0.72,
    rimColor: 0x8ed18f,
    rimIntensity: 1.15,
    exposure: 1.08,
  },
  medium: {
    bg: 0x2e2119,
    fog: 0x2e2119,
    keyColor: 0xffcc88,
    keyIntensity: 2.8,
    hemiSky: 0x9fb8cc,
    hemiGround: 0x4f3524,
    hemiIntensity: 0.85,
    rimColor: 0x9ad489,
    rimIntensity: 1.2,
    exposure: 1.12,
  },
  light: {
    bg: 0xdfd5c7,
    fog: 0xdfd5c7,
    keyColor: 0xfff0d4,
    keyIntensity: 2.95,
    hemiSky: 0xcfe2f0,
    hemiGround: 0x9a8572,
    hemiIntensity: 1.05,
    rimColor: 0x7cb87e,
    rimIntensity: 0.9,
    exposure: 1.04,
  },
};

export const CAMERA_PRESETS = Object.freeze({
  overview: {
    label: 'Still Life',
    pos: new THREE.Vector3(0.2, 2.55, 5.45),
    target: new THREE.Vector3(0.0, 0.88, 0.0),
  },
  ceramic: {
    label: 'Stoneware Cup',
    pos: new THREE.Vector3(-2.35, 1.55, 2.45),
    target: new THREE.Vector3(-1.35, 0.45, 0.35),
  },
  carafe: {
    label: 'Pour-Over Glass',
    pos: new THREE.Vector3(1.55, 1.95, 2.85),
    target: new THREE.Vector3(0.15, 0.95, -0.05),
  },
  fern: {
    label: 'Botanical Fern',
    pos: new THREE.Vector3(2.85, 1.95, 2.55),
    target: new THREE.Vector3(1.68, 0.98, -0.22),
  },
});

// Pre-allocated scratch math helpers (zero GC inside render loop)
const _vec3 = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _color = new THREE.Color();

function detectSoftwareWebGL() {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Procedural seamless walnut wood albedo + bump/roughness textures via Canvas2D.
 */
function createWalnutTextures(maxAnisotropy) {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d');

  ctx.fillStyle = '#473123';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    const wave = Math.sin(y * 0.045) * 14 + Math.sin(y * 0.13) * 5;
    const tone = 56 + Math.floor((Math.sin((y + wave) * 0.18) * 0.5 + 0.5) * 26);
    ctx.fillStyle = `rgb(${tone + 18}, ${Math.floor(tone * 0.72)}, ${Math.floor(tone * 0.52)})`;
    ctx.fillRect(0, y, size, 2);
  }

  // Subtle dark cathedral grain veins
  ctx.strokeStyle = 'rgba(28, 17, 11, 0.24)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 36; i++) {
    const y0 = (i / 36) * size;
    ctx.beginPath();
    for (let x = 0; x <= size; x += 16) {
      const y = y0 + Math.sin(x * 0.015 + i * 0.7) * 8;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Bump/roughness grayscale map
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 2) {
    const v = 110 + Math.floor((Math.sin(y * 0.22) * 0.5 + 0.5) * 34);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.fillRect(0, y, size, 2);
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 2);
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 2);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

/**
 * Procedural stoneware ceramic speckle albedo + micro-bump map.
 */
function createStonewareTextures(baseHex, speckleHex, maxAnisotropy) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Subtle horizontal wheel-thrown pottery striations
  for (let y = 0; y < size; y += 3) {
    const a = 0.03 + (Math.sin(y * 0.35) * 0.5 + 0.5) * 0.04;
    ctx.fillStyle = `rgba(255, 245, 232, ${a.toFixed(3)})`;
    ctx.fillRect(0, y, size, 1.5);
  }

  // Mineral iron speckles typical of handmade stoneware clay
  ctx.fillStyle = speckleHex;
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.6 + rand() * 1.4;
    ctx.globalAlpha = 0.16 + rand() * 0.28;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;

  return map;
}

/**
 * Soft radial contact shadow texture so every vessel sits firmly grounded on the walnut table.
 */
function createContactShadowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(16, 10, 7, 0.72)');
  grad.addColorStop(0.55, 'rgba(16, 10, 7, 0.28)');
  grad.addColorStop(1, 'rgba(16, 10, 7, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export class Cafffe3DConservatory {
  constructor(mountEl, options = {}) {
    this.mountEl = mountEl;
    this.isSoftwareGl = detectSoftwareWebGL();
    this.disposed = false;
    this.frameId = 0;
    this.renderBusy = false;
    this.renderDirty = false;

    this.roast = options.initialRoast || 'dark';
    this.warmth = options.warmth ?? 0;
    this.steam = options.steam ?? 0.72;
    this.activePreset = 'overview';
    this.explodedTarget = 0;
    this.explodedCurrent = 0;
    this.cameraGoalPos = null;
    this.cameraGoalTarget = null;
    this.lastTime = 0;
    this.elapsed = 0;

    this.disposables = { geometries: [], materials: [], textures: [] };

    this._initScene();
    this._buildStudioLighting();
    this._buildEnvironment();
    this._buildStonewareCup();
    this._buildPourOverCarafe();
    this._buildBotanicalFern();
    this._applyRoastLighting();
    this._bindEvents();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.requestRender();
  }

  _trackGeo(g) {
    this.disposables.geometries.push(g);
    return g;
  }

  _trackMat(m) {
    this.disposables.materials.push(m);
    return m;
  }

  _trackTex(t) {
    this.disposables.textures.push(t);
    return t;
  }

  _initScene() {
    const width = Math.max(320, this.mountEl.clientWidth || 960);
    const height = Math.max(280, this.mountEl.clientHeight || 540);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(ROAST_SCENE_PALETTES[this.roast].bg);
    this.scene.fog = new THREE.FogExp2(ROAST_SCENE_PALETTES[this.roast].fog, 0.052);

    this.camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    this.camera.position.copy(CAMERA_PRESETS.overview.pos);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = ROAST_SCENE_PALETTES[this.roast].exposure;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = this.renderer.domElement;
    canvas.style.cssText = 'display:block;width:100%;height:100%;';
    canvas.setAttribute('aria-label', 'Interactive 3D Cafffe Material Conservatory featuring stoneware espresso cup, glass pour-over carafe, and potted fern');
    this.mountEl.innerHTML = '';
    this.mountEl.appendChild(canvas);

    // Mandatory studio environment map on every device via RoomEnvironment + PMREMGenerator
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = envTex;
    this._trackTex(envTex);
    pmrem.dispose();

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.target.copy(CAMERA_PRESETS.overview.target);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.autoRotate = false;
    this.controls.minDistance = 2.2;
    this.controls.maxDistance = 9.5;
    this.controls.maxPolarAngle = Math.PI * 0.48;
    this.controls.minPolarAngle = 0.25;
    this.controls.update();

    this._updatingControls = false;

    // Cancel scripted camera transition immediately when user interacts
    this.controls.addEventListener('start', () => {
      this.cameraGoalPos = null;
      this.cameraGoalTarget = null;
    });
    this.controls.addEventListener('change', () => {
      if (!this._updatingControls) {
        this.requestRender();
      }
    });

    this.maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();
  }

  _buildStudioLighting() {
    const pal = ROAST_SCENE_PALETTES[this.roast];

    // Warm directional key light (single shadow caster with tight frustum)
    this.keyLight = new THREE.DirectionalLight(pal.keyColor, pal.keyIntensity);
    this.keyLight.position.set(-4.2, 5.8, 3.6);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1.5;
    this.keyLight.shadow.camera.far = 15;
    this.keyLight.shadow.camera.left = -4.2;
    this.keyLight.shadow.camera.right = 4.2;
    this.keyLight.shadow.camera.top = 4.2;
    this.keyLight.shadow.camera.bottom = -4.2;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    // Cool sky / warm table bounce HemisphereLight fill
    this.hemiLight = new THREE.HemisphereLight(pal.hemiSky, pal.hemiGround, pal.hemiIntensity);
    this.scene.add(this.hemiLight);

    // Subtle botanical sunlit rim light from rear conservatory window
    this.rimLight = new THREE.DirectionalLight(pal.rimColor, pal.rimIntensity);
    this.rimLight.position.set(3.4, 3.1, -4.4);
    this.scene.add(this.rimLight);
  }

  _buildEnvironment() {
    const { map, bumpMap } = createWalnutTextures(this.maxAnisotropy);
    this._trackTex(map);
    this._trackTex(bumpMap);

    // Carved walnut café tabletop grounded at y = 0
    const tableGeo = this._trackGeo(new THREE.BoxGeometry(10.5, 0.28, 5.8));
    const tableMat = this._trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        bumpMap,
        bumpScale: 0.015,
        roughness: 0.68,
        metalness: 0.04,
      })
    );
    const table = new THREE.Mesh(tableGeo, tableMat);
    table.position.set(0, -0.14, -0.2);
    table.receiveShadow = true;
    this.scene.add(table);

    // Rear café window timber frame & mullions framing the silhouette
    const timberMat = this._trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b281c,
        roughness: 0.78,
        metalness: 0.05,
      })
    );
    const sill = new THREE.Mesh(this._trackGeo(new THREE.BoxGeometry(10.8, 0.16, 0.42)), timberMat);
    sill.position.set(0, 0.08, -2.55);
    this.scene.add(sill);

    const mullionPositions = [-3.2, 0.0, 3.2];
    const mullionGeo = this._trackGeo(new THREE.BoxGeometry(0.14, 5.2, 0.16));
    for (const mx of mullionPositions) {
      const m = new THREE.Mesh(mullionGeo, timberMat);
      m.position.set(mx, 2.6, -2.65);
      this.scene.add(m);
    }
    const transom = new THREE.Mesh(this._trackGeo(new THREE.BoxGeometry(10.8, 0.12, 0.16)), timberMat);
    transom.position.set(0, 2.45, -2.65);
    this.scene.add(transom);

    // Soft backlit condensation glass pane behind the table with warm misty greenhouse gradient
    const winCanvas = document.createElement('canvas');
    winCanvas.width = 256;
    winCanvas.height = 128;
    const wCtx = winCanvas.getContext('2d');
    const skyGrad = wCtx.createLinearGradient(0, 0, 0, 128);
    skyGrad.addColorStop(0, '#2a3430');
    skyGrad.addColorStop(0.55, '#3b473b');
    skyGrad.addColorStop(1, '#5d4a36');
    wCtx.fillStyle = skyGrad;
    wCtx.fillRect(0, 0, 256, 128);
    // Soft backlit sunlit conservatory foliage bokeh
    const bokehSpots = [
      [52, 42, 44, 'rgba(138, 178, 124, 0.26)'],
      [132, 34, 52, 'rgba(222, 184, 130, 0.22)'],
      [204, 48, 46, 'rgba(116, 162, 110, 0.28)'],
      [110, 92, 62, 'rgba(232, 192, 138, 0.20)'],
    ];
    for (const [bx, by, br, col] of bokehSpots) {
      const g = wCtx.createRadialGradient(bx, by, 2, bx, by, br);
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      wCtx.fillStyle = g;
      wCtx.fillRect(bx - br, by - br, br * 2, br * 2);
    }
    const winTex = this._trackTex(new THREE.CanvasTexture(winCanvas));
    winTex.colorSpace = THREE.SRGBColorSpace;

    this.windowGlassMat = this._trackMat(
      new THREE.MeshBasicMaterial({
        map: winTex,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      })
    );
    const windowPane = new THREE.Mesh(this._trackGeo(new THREE.PlaneGeometry(10.6, 5.2)), this.windowGlassMat);
    windowPane.position.set(0, 2.6, -2.72);
    this.scene.add(windowPane);

    // Shared soft radial contact shadow texture
    this.contactTex = this._trackTex(createContactShadowTexture());
    this.contactMat = this._trackMat(
      new THREE.MeshBasicMaterial({
        map: this.contactTex,
        transparent: true,
        opacity: 0.46,
        depthWrite: false,
      })
    );
  }

  _addContactShadow(x, z, radius) {
    const disc = new THREE.Mesh(this._trackGeo(new THREE.CircleGeometry(radius, 28)), this.contactMat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(x, 0.012, z);
    this.scene.add(disc);
  }

  /**
   * HERO VESSEL 1: Handmade Stoneware Ceramic Espresso Cup & Saucer (6 distinct parts)
   */
  _buildStonewareCup() {
    this.cupGroup = new THREE.Group();
    this.cupGroup.position.set(-1.38, 0, 0.35);

    const stonewareMap = this._trackTex(createStonewareTextures('#b9a38c', '#4a3527', this.maxAnisotropy));
    const stonewareMat = this._trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: stonewareMap,
        roughness: 0.84,
        metalness: 0.02,
      })
    );
    const glazedInnerMat = this._trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x3b261b,
        roughness: 0.24,
        metalness: 0.05,
        clearcoat: 0.65,
      })
    );

    // Part 1: Fluted ceramic saucer (LatheGeometry)
    const saucerPts = [
      new THREE.Vector2(0.0, 0.02),
      new THREE.Vector2(0.36, 0.02),
      new THREE.Vector2(0.42, 0.0),
      new THREE.Vector2(0.56, 0.03),
      new THREE.Vector2(0.84, 0.12),
      new THREE.Vector2(0.87, 0.15),
      new THREE.Vector2(0.83, 0.17),
      new THREE.Vector2(0.52, 0.08),
      new THREE.Vector2(0.34, 0.06),
      new THREE.Vector2(0.0, 0.06),
    ];
    const saucer = new THREE.Mesh(this._trackGeo(new THREE.LatheGeometry(saucerPts, 36)), stonewareMat);
    saucer.castShadow = true;
    saucer.receiveShadow = true;
    this.cupGroup.add(saucer);

    // Cup assembly (can lift in exploded inspection mode)
    this.cupBodyAssembly = new THREE.Group();
    this.cupBodyAssembly.position.y = 0.06;

    // Part 2: Tapered stoneware cup vessel (LatheGeometry)
    const cupPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.30, 0.0),
      new THREE.Vector2(0.36, 0.08),
      new THREE.Vector2(0.46, 0.34),
      new THREE.Vector2(0.50, 0.68),
      new THREE.Vector2(0.49, 0.72),
      new THREE.Vector2(0.44, 0.72),
      new THREE.Vector2(0.41, 0.36),
      new THREE.Vector2(0.28, 0.09),
      new THREE.Vector2(0.0, 0.08),
    ];
    const cupMesh = new THREE.Mesh(this._trackGeo(new THREE.LatheGeometry(cupPts, 36)), stonewareMat);
    cupMesh.castShadow = true;
    cupMesh.receiveShadow = true;
    this.cupBodyAssembly.add(cupMesh);

    // Part 3: Sculpted ear handle (TubeGeometry)
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.46, 0.58, 0),
      new THREE.Vector3(0.69, 0.56, 0),
      new THREE.Vector3(0.72, 0.36, 0),
      new THREE.Vector3(0.58, 0.22, 0),
      new THREE.Vector3(0.39, 0.22, 0),
    ]);
    const handle = new THREE.Mesh(
      this._trackGeo(new THREE.TubeGeometry(handleCurve, 24, 0.044, 12, false)),
      stonewareMat
    );
    handle.castShadow = true;
    this.cupBodyAssembly.add(handle);

    // Part 4: Glossy dark espresso liquid + crema ring
    this.cremaAssembly = new THREE.Group();
    const espressoDisc = new THREE.Mesh(
      this._trackGeo(new THREE.CircleGeometry(0.435, 32)),
      glazedInnerMat
    );
    espressoDisc.rotation.x = -Math.PI / 2;
    espressoDisc.position.y = 0.62;
    this.cremaAssembly.add(espressoDisc);

    const cremaMat = this._trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc58b4e,
        roughness: 0.42,
        metalness: 0.02,
      })
    );
    const cremaRing = new THREE.Mesh(
      this._trackGeo(new THREE.RingGeometry(0.29, 0.432, 32)),
      cremaMat
    );
    cremaRing.rotation.x = -Math.PI / 2;
    cremaRing.position.y = 0.624;
    this.cremaAssembly.add(cremaRing);
    this.cupBodyAssembly.add(this.cremaAssembly);

    // Part 5: Brushed brass tasting spoon resting on saucer rim
    const brassMat = this._trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xc9a163,
        metalness: 0.9,
        roughness: 0.22,
        clearcoat: 0.4,
      })
    );
    const spoonGroup = new THREE.Group();
    const stem = new THREE.Mesh(this._trackGeo(new THREE.CylinderGeometry(0.015, 0.022, 0.72, 12)), brassMat);
    stem.rotation.z = Math.PI / 2;
    stem.position.set(0.0, 0, 0);
    const bowl = new THREE.Mesh(this._trackGeo(new THREE.SphereGeometry(0.09, 16, 12)), brassMat);
    bowl.scale.set(1.35, 0.28, 0.85);
    bowl.position.set(-0.38, -0.01, 0);
    spoonGroup.add(stem, bowl);
    spoonGroup.position.set(0.08, 0.14, 0.58);
    spoonGroup.rotation.y = -0.35;
    this.cupGroup.add(spoonGroup);

    // Part 6: Delicate translucent steam wisps rising from cup
    this.steamWisps = new THREE.Group();
    this.steamMat = this._trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xf0e4d2,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      })
    );
    for (let i = 0; i < 3; i++) {
      const offset = (i - 1) * 0.13;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(offset, 0.72, (i % 2) * 0.06 - 0.03),
        new THREE.Vector3(offset - 0.06, 0.98, 0.04),
        new THREE.Vector3(offset + 0.07, 1.24, -0.03),
        new THREE.Vector3(offset - 0.02, 1.52, 0.02),
      ]);
      const wisp = new THREE.Mesh(
        this._trackGeo(new THREE.TubeGeometry(curve, 18, 0.014, 8, false)),
        this.steamMat
      );
      this.steamWisps.add(wisp);
    }
    this.cupBodyAssembly.add(this.steamWisps);

    this.cupGroup.add(this.cupBodyAssembly);
    this.scene.add(this.cupGroup);
    this._addContactShadow(-1.38, 0.35, 0.95);
  }

  /**
   * HERO VESSEL 2: Borosilicate Steam Glass Pour-Over Carafe & Cotton Filter (7 distinct parts)
   */
  _buildPourOverCarafe() {
    this.carafeGroup = new THREE.Group();
    this.carafeGroup.position.set(0.16, 0, -0.08);

    const glassMat = this._trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xf5efe6,
        roughness: 0.08,
        metalness: 0.0,
        transmission: this.isSoftwareGl ? 0 : 0.92,
        transparent: true,
        opacity: this.isSoftwareGl ? 0.34 : 1.0,
        ior: 1.52,
        thickness: 0.55,
        attenuationColor: new THREE.Color(0xe6d4bc),
        attenuationDistance: 1.8,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        depthWrite: false,
      })
    );
    this.carafeGlassMat = glassMat;

    // Part 1: Hourglass borosilicate carafe body (LatheGeometry)
    const carafePts = [
      new THREE.Vector2(0.0, 0.01),
      new THREE.Vector2(0.56, 0.01),
      new THREE.Vector2(0.68, 0.14),
      new THREE.Vector2(0.66, 0.44),
      new THREE.Vector2(0.46, 0.88),
      new THREE.Vector2(0.32, 1.18),
      new THREE.Vector2(0.38, 1.46),
      new THREE.Vector2(0.46, 1.62),
    ];
    const carafeMesh = new THREE.Mesh(this._trackGeo(new THREE.LatheGeometry(carafePts, 40)), glassMat);
    carafeMesh.renderOrder = 4;
    this.carafeGroup.add(carafeMesh);

    // Part 2: Amber-espresso brewed iced coffee liquid inside bottom bulb
    const coffeePts = [
      new THREE.Vector2(0.0, 0.04),
      new THREE.Vector2(0.53, 0.04),
      new THREE.Vector2(0.63, 0.15),
      new THREE.Vector2(0.61, 0.42),
      new THREE.Vector2(0.51, 0.68),
      new THREE.Vector2(0.0, 0.68),
    ];
    const coffeeMat = this._trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x3b1f12,
        roughness: 0.14,
        metalness: 0.02,
        clearcoat: 0.9,
        transparent: true,
        opacity: 0.92,
      })
    );
    const coffeeMesh = new THREE.Mesh(this._trackGeo(new THREE.LatheGeometry(coffeePts, 32)), coffeeMat);
    coffeeMesh.renderOrder = 2;
    this.carafeGroup.add(coffeeMesh);

    // Part 3: Sculpted walnut wood collar around carafe waist
    const collarPts = [
      new THREE.Vector2(0.42, 0.96),
      new THREE.Vector2(0.46, 0.98),
      new THREE.Vector2(0.37, 1.18),
      new THREE.Vector2(0.41, 1.38),
      new THREE.Vector2(0.37, 1.38),
      new THREE.Vector2(0.33, 1.18),
    ];
    const collarMat = this._trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x6b472f,
        roughness: 0.72,
        metalness: 0.04,
      })
    );
    const collar = new THREE.Mesh(this._trackGeo(new THREE.LatheGeometry(collarPts, 32)), collarMat);
    collar.castShadow = true;
    this.carafeGroup.add(collar);

    // Part 4: Rawhide leather tie cord + brass clasp bead
    const cordMat = this._trackMat(
      new THREE.MeshStandardMaterial({ color: 0x9b6e44, roughness: 0.88 })
    );
    const cord = new THREE.Mesh(this._trackGeo(new THREE.TorusGeometry(0.378, 0.018, 10, 32)), cordMat);
    cord.rotation.x = Math.PI / 2;
    cord.position.y = 1.18;
    this.carafeGroup.add(cord);

    const clasp = new THREE.Mesh(
      this._trackGeo(new THREE.SphereGeometry(0.052, 16, 14)),
      this._trackMat(new THREE.MeshStandardMaterial({ color: 0xc9a163, metalness: 0.88, roughness: 0.24 }))
    );
    clasp.position.set(0.0, 1.18, 0.39);
    this.carafeGroup.add(clasp);

    // Explodable upper dripper + cotton paper filter assembly
    this.dripperAssembly = new THREE.Group();

    // Part 5: Glass V60 cone dripper
    const dripperPts = [
      new THREE.Vector2(0.14, 1.24),
      new THREE.Vector2(0.56, 1.94),
      new THREE.Vector2(0.59, 1.96),
      new THREE.Vector2(0.54, 1.96),
      new THREE.Vector2(0.12, 1.24),
    ];
    const dripper = new THREE.Mesh(this._trackGeo(new THREE.LatheGeometry(dripperPts, 32)), glassMat);
    dripper.renderOrder = 5;
    this.dripperAssembly.add(dripper);

    // Part 6: Unbleached Cotton Book Paper filter cone
    this.filterAssembly = new THREE.Group();
    const filterPts = [
      new THREE.Vector2(0.06, 1.32),
      new THREE.Vector2(0.50, 2.04),
      new THREE.Vector2(0.49, 2.05),
      new THREE.Vector2(0.05, 1.34),
    ];
    const filterMat = this._trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe9dec9,
        roughness: 0.94,
        metalness: 0.0,
        side: THREE.DoubleSide,
      })
    );
    const filterMesh = new THREE.Mesh(this._trackGeo(new THREE.LatheGeometry(filterPts, 28)), filterMat);
    this.filterAssembly.add(filterMesh);

    // Part 7: Freshly bloomed espresso coffee grounds bed inside paper cone
    const grounds = new THREE.Mesh(
      this._trackGeo(new THREE.CircleGeometry(0.28, 24)),
      this._trackMat(new THREE.MeshStandardMaterial({ color: 0x382216, roughness: 0.95 }))
    );
    grounds.rotation.x = -Math.PI / 2;
    grounds.position.y = 1.66;
    this.filterAssembly.add(grounds);

    this.dripperAssembly.add(this.filterAssembly);
    this.carafeGroup.add(this.dripperAssembly);
    this.scene.add(this.carafeGroup);
    this._addContactShadow(0.16, -0.08, 0.85);
  }

  /**
   * HERO VESSEL 3: Potted Botanical Subsurface Fern Specimen (pot + rim + soil + arching rachis + InstancedMesh fronds)
   */
  _buildBotanicalFern() {
    this.fernGroup = new THREE.Group();
    this.fernGroup.position.set(1.72, 0, -0.22);

    const terracottaMap = this._trackTex(createStonewareTextures('#8c563c', '#452618', this.maxAnisotropy));
    const potMat = this._trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: terracottaMap,
        roughness: 0.86,
        metalness: 0.02,
      })
    );

    // Part 1: Tapered stoneware pot with rolled collar
    const potPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.36, 0.0),
      new THREE.Vector2(0.49, 0.62),
      new THREE.Vector2(0.54, 0.68),
      new THREE.Vector2(0.53, 0.78),
      new THREE.Vector2(0.47, 0.78),
      new THREE.Vector2(0.44, 0.66),
      new THREE.Vector2(0.0, 0.66),
    ];
    const pot = new THREE.Mesh(this._trackGeo(new THREE.LatheGeometry(potPts, 32)), potMat);
    pot.castShadow = true;
    pot.receiveShadow = true;
    this.fernGroup.add(pot);

    // Part 2: Rich dark botanical soil mound
    const soil = new THREE.Mesh(
      this._trackGeo(new THREE.SphereGeometry(0.45, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.45)),
      this._trackMat(new THREE.MeshStandardMaterial({ color: 0x2a1e16, roughness: 0.96 }))
    );
    soil.scale.set(1, 0.24, 1);
    soil.position.y = 0.66;
    this.fernGroup.add(soil);

    // Part 3: Arching fern stems (TubeGeometry) + InstancedMesh organic leaflets
    this.foliageAssembly = new THREE.Group();
    const stemMat = this._trackMat(
      new THREE.MeshStandardMaterial({ color: 0x3b5c34, roughness: 0.7 })
    );

    // Custom organic leaf blade shape extruded thinly for realistic fern pinnae
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.055, 0.09, 0.024, 0.22);
    leafShape.quadraticCurveTo(0, 0.28, -0.024, 0.22);
    leafShape.quadraticCurveTo(-0.055, 0.09, 0, 0);
    const leafGeo = this._trackGeo(
      new THREE.ExtrudeGeometry(leafShape, {
        depth: 0.008,
        bevelEnabled: false,
        curveSegments: 6,
      })
    );

    const leafMat = this._trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff, // Tinted per-instance via setColorAt
        emissive: new THREE.Color(0x2d5e28),
        emissiveIntensity: 0.24,
        roughness: 0.46,
        metalness: 0.0,
        sheen: 0.55,
        sheenColor: new THREE.Color(0xa6db90),
        side: THREE.DoubleSide,
      })
    );
    this.fernLeafMat = leafMat;

    const frondCount = 9;
    const pairsPerFrond = 6;
    const totalLeaves = frondCount * pairsPerFrond * 2;
    const instancedLeaves = new THREE.InstancedMesh(leafGeo, leafMat, totalLeaves);
    instancedLeaves.castShadow = !this.isSoftwareGl;

    let leafIdx = 0;
    const up = new THREE.Vector3(0, 1, 0);
    const tintPalette = [0x4c7e41, 0x5c914b, 0x6ba154, 0x3f6e39, 0x77ad5c];

    for (let f = 0; f < frondCount; f++) {
      const azimuth = (f / frondCount) * Math.PI * 2 + (f % 2) * 0.22;
      const reach = 0.62 + (f % 3) * 0.14;
      const height = 0.85 + (f % 2) * 0.22;

      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.68, 0),
        new THREE.Vector3(Math.cos(azimuth) * reach * 0.38, 0.68 + height * 0.62, Math.sin(azimuth) * reach * 0.38),
        new THREE.Vector3(Math.cos(azimuth) * reach * 0.82, 0.68 + height * 0.84, Math.sin(azimuth) * reach * 0.82),
        new THREE.Vector3(Math.cos(azimuth) * reach * 1.15, 0.68 + height * 0.56, Math.sin(azimuth) * reach * 1.15),
      ]);

      const stemMesh = new THREE.Mesh(
        this._trackGeo(new THREE.TubeGeometry(curve, 14, 0.011, 6, false)),
        stemMat
      );
      this.foliageAssembly.add(stemMesh);

      for (let p = 0; p < pairsPerFrond; p++) {
        const t = 0.26 + (p / (pairsPerFrond - 1)) * 0.68;
        const pt = curve.getPoint(t);
        const tangent = curve.getTangent(t);
        const taper = 1.0 - Math.abs(t - 0.55) * 0.65;

        for (const side of [-1, 1]) {
          _vec3.copy(pt);
          const sideAngle = azimuth + side * 1.05;
          const euler = new THREE.Euler(
            0.55 + t * 0.45,
            -sideAngle + Math.PI * 0.5,
            side * 0.28 + tangent.y * 0.15
          );
          _quat.setFromEuler(euler);
          const jitter = 0.88 + ((leafIdx * 37) % 100) / 360;
          const s = taper * jitter * 1.08;
          _scale.set(s, s, s);
          _mat4.compose(_vec3, _quat, _scale);

          instancedLeaves.setMatrixAt(leafIdx, _mat4);
          _color.setHex(tintPalette[(leafIdx + f) % tintPalette.length]);
          instancedLeaves.setColorAt(leafIdx, _color);
          leafIdx++;
        }
      }
    }

    instancedLeaves.instanceMatrix.needsUpdate = true;
    if (instancedLeaves.instanceColor) instancedLeaves.instanceColor.needsUpdate = true;
    instancedLeaves.computeBoundingSphere();
    this.foliageAssembly.add(instancedLeaves);
    this.fernGroup.add(this.foliageAssembly);

    this.scene.add(this.fernGroup);
    this._addContactShadow(1.72, -0.22, 0.72);
  }

  _applyRoastLighting() {
    const pal = ROAST_SCENE_PALETTES[this.roast] || ROAST_SCENE_PALETTES.dark;
    const warmthShift = (this.warmth / 10) * 0.05;

    const bgColor = new THREE.Color(pal.bg);
    bgColor.offsetHSL(warmthShift, 0, 0);

    this.scene.background = bgColor;
    if (this.scene.fog) {
      this.scene.fog.color.copy(bgColor);
      this.scene.fog.density = 0.04 + this.steam * 0.032;
    }

    this.keyLight.color.setHex(pal.keyColor).offsetHSL(warmthShift, 0, 0);
    this.keyLight.intensity = pal.keyIntensity;
    this.hemiLight.color.setHex(pal.hemiSky);
    this.hemiLight.groundColor.setHex(pal.hemiGround);
    this.hemiLight.intensity = pal.hemiIntensity;
    this.rimLight.color.setHex(pal.rimColor);
    this.rimLight.intensity = pal.rimIntensity;
    this.renderer.toneMappingExposure = pal.exposure;

    if (this.steamMat) {
      this.steamMat.opacity = Math.min(0.45, 0.08 + this.steam * 0.24);
    }
    if (this.windowGlassMat) {
      const isLight = this.roast === 'light';
      this.windowGlassMat.color.setHex(isLight ? 0xeae2d2 : 0xffffff);
      this.windowGlassMat.opacity = isLight
        ? Math.min(0.65, 0.36 + this.steam * 0.22)
        : Math.min(0.92, 0.56 + this.steam * 0.26);
    }

    this.requestRender();
  }

  syncOpticalState({ roast, warmth, steam }) {
    if (roast && ROAST_SCENE_PALETTES[roast]) this.roast = roast;
    if (typeof warmth === 'number') this.warmth = warmth;
    if (typeof steam === 'number') this.steam = steam;
    this._applyRoastLighting();
  }

  setCameraPreset(presetName) {
    const preset = CAMERA_PRESETS[presetName];
    if (!preset) return;
    this.activePreset = presetName;
    if (this.isSoftwareGl) {
      this.camera.position.copy(preset.pos);
      this.controls.target.copy(preset.target);
      this.controls.update();
      this.cameraGoalPos = null;
      this.cameraGoalTarget = null;
      this.requestRender();
    } else {
      this.cameraGoalPos = preset.pos.clone();
      this.cameraGoalTarget = preset.target.clone();
      this.requestRender();
    }
  }

  setExploded(amount) {
    this.explodedTarget = Math.max(0, Math.min(1, Number(amount) || 0));
    if (this.isSoftwareGl) {
      this.explodedCurrent = this.explodedTarget;
      this._applyExplodedPositions(this.explodedCurrent);
    }
    this.requestRender();
  }

  _applyExplodedPositions(t) {
    if (this.cupBodyAssembly) {
      this.cupBodyAssembly.position.y = 0.06 + t * 0.42;
    }
    if (this.cremaAssembly) {
      this.cremaAssembly.position.y = t * 0.26;
    }
    if (this.dripperAssembly) {
      this.dripperAssembly.position.y = t * 0.46;
    }
    if (this.filterAssembly) {
      this.filterAssembly.position.y = t * 0.32;
    }
    if (this.foliageAssembly) {
      this.foliageAssembly.position.y = t * 0.34;
    }
  }

  _afterDraw(cb) {
    const gl = this.renderer.getContext();
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  requestRender() {
    if (this.disposed) return;
    if (this.renderBusy) {
      this.renderDirty = true;
      return;
    }
    this.renderBusy = true;
    this.frameId = requestAnimationFrame((now) => {
      if (this.disposed) return;
      this.renderDirty = false;
      const dt = this.lastTime ? Math.min((now - this.lastTime) / 1000, 0.05) : 1 / 60;
      this.lastTime = now;
      this.elapsed += dt;

      let stillAnimating = false;

      // Smooth exponential damping for camera preset transition
      if (this.cameraGoalPos && this.cameraGoalTarget) {
        const k = 1 - Math.exp(-7.5 * dt);
        this.camera.position.lerp(this.cameraGoalPos, k);
        this.controls.target.lerp(this.cameraGoalTarget, k);
        if (
          this.camera.position.distanceTo(this.cameraGoalPos) < 0.01 &&
          this.controls.target.distanceTo(this.cameraGoalTarget) < 0.01
        ) {
          this.camera.position.copy(this.cameraGoalPos);
          this.controls.target.copy(this.cameraGoalTarget);
          this.cameraGoalPos = null;
          this.cameraGoalTarget = null;
        } else {
          stillAnimating = true;
        }
      }

      // Smooth exploded-view interpolation
      if (Math.abs(this.explodedTarget - this.explodedCurrent) > 0.002) {
        this.explodedCurrent = THREE.MathUtils.damp(this.explodedCurrent, this.explodedTarget, 8, dt);
        this._applyExplodedPositions(this.explodedCurrent);
        stillAnimating = true;
      } else if (this.explodedCurrent !== this.explodedTarget) {
        this.explodedCurrent = this.explodedTarget;
        this._applyExplodedPositions(this.explodedCurrent);
      }

      this._updatingControls = true;
      this.controls.update();
      this._updatingControls = false;
      this.renderer.render(this.scene, this.camera);

      const finish = () => {
        this.renderBusy = false;
        if (this.disposed) return;
        if (stillAnimating || this.renderDirty) {
          this.requestRender();
        }
      };

      if (this.isSoftwareGl) {
        this._afterDraw(finish);
      } else {
        finish();
      }
    });
  }

  _bindEvents() {
    this._onResize = () => {
      if (this.disposed || !this.mountEl) return;
      const w = Math.max(300, this.mountEl.clientWidth);
      const h = Math.max(260, this.mountEl.clientHeight);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.requestRender();
    };

    this._onContextLost = (e) => {
      e.preventDefault();
      this.renderBusy = false;
    };
    this._onContextRestored = () => {
      this.requestRender();
    };

    window.addEventListener('resize', this._onResize, { passive: true });
    this.renderer.domElement.addEventListener('webglcontextlost', this._onContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this._onContextRestored);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this._onResize);
    this.renderer.domElement.removeEventListener('webglcontextlost', this._onContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this._onContextRestored);
    this.controls.dispose();

    for (const g of this.disposables.geometries) g.dispose();
    for (const m of this.disposables.materials) m.dispose();
    for (const t of this.disposables.textures) t.dispose();
    this.renderer.dispose();
  }
}
