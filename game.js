import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as CANNON from 'cannon-es';

// ---------------- AUDIO ENGINE (Procedural Web Audio SFX) ----------------
class SoundEngine {
  constructor() {
    this.ctx = null;
  }

  ensure() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playSmash(intensity = 1) {
    this.ensure();
    const now = this.ctx.currentTime;

    // Low punchy thud
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140 * Math.min(1.4, intensity), now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.18);
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);

    // Crisp noise crunch
    const bufSize = Math.floor(this.ctx.sampleRate * 0.14);
    const buffer = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.35));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400 + Math.random() * 800;

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.38, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    noise.connect(filter).connect(nGain).connect(this.ctx.destination);
    noise.start(now);
  }

  playLaser() {
    this.ensure();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.22);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  playShockwave() {
    this.ensure();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.45);
    gain.gain.setValueAtTime(0.55, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.47);
  }

  playBlackHole() {
    this.ensure();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(55, now);
    osc.frequency.linearRampToValueAtTime(125, now + 0.6);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.3);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.72);
  }

  playMusicBeat(isZen) {
    this.ensure();
    const now = this.ctx.currentTime;
    if (!isZen) {
      // Heavy Rage Phonk/Bass pulse
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      const notes = [55, 55, 65.4, 73.4];
      const freq = notes[Math.floor(Math.random() * notes.length)];
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 380;

      osc.connect(filter).connect(gain).connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    } else {
      // Calm Lo-Fi warm pad chord note
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const notes = [261.6, 329.6, 392.0, 493.9];
      osc.frequency.setValueAtTime(notes[Math.floor(Math.random() * notes.length)], now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.07, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.95);
    }
  }
}

const sfx = new SoundEngine();

// ---------------- SCENE & RENDERER SETUP ----------------
const canvas = document.getElementById('game-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111422);
scene.fog = new THREE.Fog(0x111422, 18, 48);

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 8.5, 14.5);

// OrbitControls: Right-drag to rotate, Scroll to zoom, Left-click free for weapons
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI / 2 - 0.05;
controls.minDistance = 5;
controls.maxDistance = 28;
controls.mouseButtons = {
  LEFT: null,
  MIDDLE: THREE.MOUSE.DOLLY,
  RIGHT: THREE.MOUSE.ROTATE,
};
controls.target.set(0, 1.5, 0);

// Lights
const ambientLight = new THREE.AmbientLight(0xdbe4ff, 0.65);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1.35);
dirLight.position.set(9, 16, 10);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(2048, 2048);
dirLight.shadow.camera.near = 1;
dirLight.shadow.camera.far = 45;
const d = 14;
dirLight.shadow.camera.left = -d;
dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d;
dirLight.shadow.camera.bottom = -d;
scene.add(dirLight);

const accentLight = new THREE.PointLight(0xff4757, 1.2, 22);
accentLight.position.set(-6, 5, -5);
scene.add(accentLight);

// Floor & Room Grid
const floorGeo = new THREE.BoxGeometry(24, 1, 24);
const floorMat = new THREE.MeshStandardMaterial({ color: 0x1a1f33, roughness: 0.75, metalness: 0.1 });
const floorMesh = new THREE.Mesh(floorGeo, floorMat);
floorMesh.position.y = -0.5;
floorMesh.receiveShadow = true;
scene.add(floorMesh);

const grid = new THREE.GridHelper(24, 24, 0x3b4466, 0x252b42);
grid.position.y = 0.01;
scene.add(grid);

// ---------------- PHYSICS WORLD ----------------
const world = new CANNON.World({
  gravity: new CANNON.Vec3(0, -18, 0),
});
world.broadphase = new CANNON.SAPBroadphase(world);
world.allowSleep = true;

const defaultMat = new CANNON.Material('default');
const contactMat = new CANNON.ContactMaterial(defaultMat, defaultMat, {
  friction: 0.4,
  restitution: 0.42,
});
world.addContactMaterial(contactMat);

// Static Floor & Invisible Room Walls
function addStaticBox(x, y, z, w, h, d) {
  const body = new CANNON.Body({
    mass: 0,
    material: defaultMat,
    shape: new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2)),
    position: new CANNON.Vec3(x, y, z),
  });
  world.addBody(body);
}

addStaticBox(0, -0.5, 0, 24, 1, 24); // Floor
addStaticBox(0, 6, -12, 24, 14, 1); // Back wall
addStaticBox(0, 6, 12, 24, 14, 1);  // Front wall
addStaticBox(-12, 6, 0, 1, 14, 24); // Left wall
addStaticBox(12, 6, 0, 1, 14, 24);  // Right wall

// ---------------- GAME STATE ----------------
let dynamicObjects = []; // { mesh, body, hp, destructible, isShard, color, size, scale, isBot, isBoss, botTimer }
let particles = [];
let blackHoles = [];
let tornados = [];
let drones = [];
let activeWeapon = 'hammer';
let currentScenario = 'office';
let customTargetText = 'MONDAY';
let customTargetTexture = null;
let antiGravity = false;
let slowMo = false;
let musicOn = false;
let musicTimer = 0;
let bossSpawnTimer = 0;
let grabbedObj = null;
let grabDist = 8;
let grabTargetPoint = new THREE.Vector3();
let prevGrabPoint = new THREE.Vector3();
let challengeActive = false;
let challengeTimer = 0;
let bestScore = Number(localStorage.getItem('rageSmashBest30') || 0);
let isPointerDown = false;
let lastPointerX = window.innerWidth / 2;
let lastPointerY = window.innerHeight / 2;
let cannonCooldown = 0;
let quakeTimer = 0;
let stormTimer = 0;
let stormBoltCooldown = 0;
let flameCooldown = 0;
let customVoiceUrl = null;
let magnetPoint = new THREE.Vector3(0, 2, 0);
let customBgmAudio = null;
let confettiMode = false;
const ALL_BADGES = [
  ['first_smash', 'First Blood (1 Smash)'],
  ['destroyer', 'Office Destroyer (25 Smashes)'],
  ['combo_king', 'Combo King (5x Combo)'],
  ['blackhole', 'Black Hole Master'],
  ['ice_age', 'Ice Age (Freeze Ray)'],
  ['zen_guru', 'Zen Guru (0% Rage)'],
];
const unlockedAchievements = new Set(JSON.parse(localStorage.getItem('rageSmashBadges') || '[]'));
const achievementToast = document.getElementById('achievement-toast');

function unlockAchievement(id, title) {
  if (unlockedAchievements.has(id)) return;
  unlockedAchievements.add(id);
  localStorage.setItem('rageSmashBadges', JSON.stringify([...unlockedAchievements]));
  achievementToast.textContent = `🏆 UNLOCKED: ${title}`;
  achievementToast.classList.remove('hidden');
  clearTimeout(unlockAchievement._t);
  unlockAchievement._t = setTimeout(() => achievementToast.classList.add('hidden'), 3200);
}

function vibrate(ms) {
  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    navigator.vibrate(ms);
  }
}
let ragePercent = 100;
let smashCount = 0;
let comboCount = 0;
let comboTimer = 0;
let hitStopTimer = 0;
let shakeIntensity = 0;
let zenAchieved = false;

// UI Elements
const rageBarFill = document.getElementById('rage-bar-fill');
const ragePercentEl = document.getElementById('rage-percent');
const moodTextEl = document.getElementById('mood-text');
const smashCountEl = document.getElementById('smash-count');
const bestScoreEl = document.getElementById('best-score');
const challengeBtn = document.getElementById('btn-challenge');
bestScoreEl.textContent = bestScore;
const rageVignette = document.getElementById('rage-vignette');
const zenBanner = document.getElementById('zen-banner');
const targetInput = document.getElementById('target-input');
const screenCrack = document.getElementById('screen-crack');
const comboPopup = document.getElementById('combo-popup');
const photoInput = document.getElementById('target-photo-input');
const clearPhotoBtn = document.getElementById('btn-clear-photo');

// ---------------- DYNAMIC TEXTURE FOR CUSTOM TARGET ----------------
function createTargetTexture(label) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Red/orange bullseye background
  ctx.fillStyle = '#ff4757';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.arc(256, 256, 210, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#181b28';
  ctx.fillRect(36, 185, 440, 142);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText((label || 'STRESS').toUpperCase().slice(0, 14), 256, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

// ---------------- SPAWN HELPERS ----------------
function spawnBox({ x, y, z, w, h, d, color, mass = 2, hp = 1, destructible = true, isCustomTarget = false }) {
  const geo = new THREE.BoxGeometry(w, h, d);
  let mat;
  if (isCustomTarget) {
    mat = new THREE.MeshStandardMaterial({
      map: customTargetTexture || createTargetTexture(customTargetText),
      roughness: 0.4,
      metalness: 0.1,
    });
  } else {
    mat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.45,
      metalness: 0.15,
    });
  }

  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.position.set(x, y, z);
  scene.add(mesh);

  const body = new CANNON.Body({
    mass,
    material: defaultMat,
    shape: new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2)),
    position: new CANNON.Vec3(x, y, z),
  });
  world.addBody(body);

  const item = {
    mesh,
    body,
    hp,
    destructible,
    isShard: false,
    color: color || 0xff4757,
    size: { w, h, d },
    scale: 1,
    isBot: false,
    isBoss: false,
    isBomb: false,
    balloons: 0,
    botTimer: Math.random() * 2,
  };
  dynamicObjects.push(item);
  return item;
}

function createSpeechSprite(text) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 80;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(8, 8, 240, 64, 16);
  ctx.fill();
  ctx.fillStyle = '#ff4757';
  ctx.font = 'bold 26px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 40);

  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.SpriteMaterial({ map: tex });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.2, 0.7, 1);
  sprite.position.set(0, 1.1, 0);
  return sprite;
}

function spawnBot(x, z, phrase) {
  const bot = spawnBox({ x, y: 1.0, z, w: 0.9, h: 1.1, d: 0.9, color: 0xff4757, mass: 1.5, hp: 1 });
  bot.isBot = true;
  bot.mesh.add(createSpeechSprite(phrase));
  return bot;
}

function triggerScreenCrack() {
  screenCrack.classList.remove('hidden');
  screenCrack.classList.add('active');
  clearTimeout(triggerScreenCrack._t);
  triggerScreenCrack._t = setTimeout(() => {
    screenCrack.classList.remove('active');
  }, 450);
}

function registerCombo() {
  comboCount += 1;
  comboTimer = 2.2;
  if (comboCount >= 2) {
    const label = comboCount >= 8 ? '🔥 GODLIKE RAGE!' : comboCount >= 4 ? '💥 MEGA RAGE!' : '⚡ SMASH COMBO!';
    comboPopup.textContent = `${label} x${comboCount}`;
    comboPopup.classList.remove('hidden');
    comboPopup.style.animation = 'none';
    comboPopup.offsetHeight; // reflow
    comboPopup.style.animation = '';
  }
  if (comboCount >= 4) {
    triggerScreenCrack();
  }
}

function fractureObject(obj, impactDir) {
  if (obj.isBomb) {
    detonateBomb(obj);
    return;
  }

  if (customVoiceUrl && obj.hp >= 2) {
    const audio = new Audio(customVoiceUrl);
    audio.play().catch(() => {});
  }

  // Remove original
  scene.remove(obj.mesh);
  world.removeBody(obj.body);
  dynamicObjects = dynamicObjects.filter((o) => o !== obj);

  smashCount += 1;
  smashCountEl.textContent = smashCount;
  reduceRage(8);
  registerCombo();

  if (smashCount === 1) unlockAchievement('first_smash', 'First Blood');
  if (smashCount >= 25) unlockAchievement('destroyer', 'Office Destroyer (25 Smashes)');
  if (comboCount >= 5) unlockAchievement('combo_king', 'Combo King (5x)');

  const pos = obj.body.position;
  const shardCount = Math.min(12, Math.max(6, Math.floor((obj.size.w + obj.size.h + obj.size.d) * 2)));
  const shardSize = Math.max(0.22, Math.min(0.55, (obj.size.w + obj.size.h) / 5));

  for (let i = 0; i < shardCount; i++) {
    const geo = new THREE.BoxGeometry(
      shardSize * (0.6 + Math.random() * 0.7),
      shardSize * (0.6 + Math.random() * 0.7),
      shardSize * (0.6 + Math.random() * 0.7)
    );
    const mat = new THREE.MeshStandardMaterial({
      color: zenAchieved ? 0x2ed573 : obj.color,
      roughness: 0.4,
      emissive: zenAchieved ? 0x104427 : 0x000000,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;

    const ox = pos.x + (Math.random() - 0.5) * obj.size.w * 0.7;
    const oy = Math.max(0.4, pos.y + (Math.random() - 0.5) * obj.size.h * 0.7);
    const oz = pos.z + (Math.random() - 0.5) * obj.size.d * 0.7;
    mesh.position.set(ox, oy, oz);
    scene.add(mesh);

    const body = new CANNON.Body({
      mass: 0.5,
      material: defaultMat,
      shape: new CANNON.Box(new CANNON.Vec3(shardSize * 0.4, shardSize * 0.4, shardSize * 0.4)),
      position: new CANNON.Vec3(ox, oy, oz),
    });

    const spread = new CANNON.Vec3(
      (Math.random() - 0.5) * 14 + (impactDir ? impactDir.x * 10 : 0),
      4 + Math.random() * 10,
      (Math.random() - 0.5) * 14 + (impactDir ? impactDir.z * 10 : 0)
    );
    body.velocity.copy(spread);
    body.angularVelocity.set(
      (Math.random() - 0.5) * 18,
      (Math.random() - 0.5) * 18,
      (Math.random() - 0.5) * 18
    );
    world.addBody(body);

    dynamicObjects.push({
      mesh,
      body,
      hp: 1,
      destructible: false,
      isShard: true,
      color: obj.color,
      size: { w: shardSize, h: shardSize, d: shardSize },
    });
  }

  // Cap max shards for smooth 60fps
  const shards = dynamicObjects.filter((o) => o.isShard);
  if (shards.length > 90) {
    const oldest = shards[0];
    scene.remove(oldest.mesh);
    world.removeBody(oldest.body);
    dynamicObjects = dynamicObjects.filter((o) => o !== oldest);
  }

  spawnSparks(pos.x, pos.y, pos.z, obj.color);
}

function spawnSparks(x, y, z, color) {
  const count = confettiMode ? 24 : 14;
  const palette = [0xff4757, 0xffa502, 0x2ed573, 0x1e90ff, 0xa55eea, 0xfeca57];
  for (let i = 0; i < count; i++) {
    const c = confettiMode ? palette[i % palette.length] : (zenAchieved ? 0x2ed573 : color);
    const geo = confettiMode ? new THREE.BoxGeometry(0.16, 0.04, 0.16) : new THREE.SphereGeometry(0.08, 6, 6);
    const mat = new THREE.MeshBasicMaterial({ color: c });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    particles.push({
      mesh,
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * (confettiMode ? 14 : 10),
        Math.random() * (confettiMode ? 11 : 8) + 2,
        (Math.random() - 0.5) * (confettiMode ? 14 : 10)
      ),
      life: confettiMode ? 1.1 : 0.65,
    });
  }
}

// ---------------- SCENARIO BUILDERS ----------------
function clearRoom() {
  for (const obj of dynamicObjects) {
    scene.remove(obj.mesh);
    world.removeBody(obj.body);
  }
  dynamicObjects = [];

  for (const bh of blackHoles) {
    scene.remove(bh.mesh);
  }
  blackHoles = [];

  for (const t of tornados) {
    scene.remove(t.mesh);
  }
  tornados = [];

  for (const dr of drones) {
    scene.remove(dr.mesh);
  }
  drones = [];
}

function buildScenario(type) {
  clearRoom();
  currentScenario = type;

  // Giant Custom Target Cube in center
  spawnBox({
    x: 0,
    y: 2.2,
    z: -1.5,
    w: 2.6,
    h: 2.6,
    d: 2.6,
    mass: 6,
    hp: 2,
    isCustomTarget: true,
  });

  if (type === 'office') {
    // Office Desks, Monitors, Printers, Coffee Mugs, Wi-Fi Router
    const deskPositions = [
      [-4.5, -2],
      [4.5, -2],
      [-4.5, 3.5],
      [4.5, 3.5],
    ];
    for (const [dx, dz] of deskPositions) {
      // Desk
      spawnBox({ x: dx, y: 0.8, z: dz, w: 2.8, h: 1.4, d: 1.5, color: 0x8d6e63, mass: 5 });
      // Monitor
      spawnBox({ x: dx, y: 2.1, z: dz - 0.2, w: 1.4, h: 0.9, d: 0.15, color: 0x2f3542, mass: 1.5 });
      // Coffee Mug
      spawnBox({ x: dx + 0.9, y: 1.75, z: dz + 0.3, w: 0.3, h: 0.35, d: 0.3, color: 0xff6b81, mass: 0.6 });
    }
    // Jammed Printer Stack
    spawnBox({ x: 0, y: 0.7, z: 3.5, w: 1.6, h: 1.2, d: 1.3, color: 0xdfe4ea, mass: 4 });
    spawnBox({ x: 0, y: 1.7, z: 3.5, w: 1.1, h: 0.5, d: 0.9, color: 0xff4757, mass: 1.5 });
  } else if (type === 'traffic') {
    // Traffic Jam Cars & Red Lights
    const carColors = [0xff4757, 0x1e90ff, 0xffa502, 0x2ed573, 0xeccc68, 0x70a1ff];
    let idx = 0;
    for (let row = -5; row <= 5; row += 3.4) {
      for (let col = -5; col <= 5; col += 5) {
        if (Math.abs(row + 1.5) < 1.5 && Math.abs(col) < 2) continue;
        const c = carColors[idx++ % carColors.length];
        // Car body
        spawnBox({ x: col, y: 0.7, z: row, w: 1.8, h: 0.9, d: 3.0, color: c, mass: 4.5 });
        // Car cabin
        spawnBox({ x: col, y: 1.4, z: row, w: 1.4, h: 0.65, d: 1.6, color: 0xc8d6e5, mass: 1.5 });
      }
    }
    // Traffic Light Tower
    spawnBox({ x: -6.5, y: 2.0, z: -5.5, w: 0.5, h: 4.0, d: 0.5, color: 0x57606f, mass: 3 });
    spawnBox({ x: -6.5, y: 4.4, z: -5.5, w: 0.9, h: 1.5, d: 0.9, color: 0xff4757, mass: 1.5 });
  } else if (type === 'exam') {
    // Tall Book Towers & Giant Alarm Clocks
    for (let side of [-4.5, 4.5]) {
      for (let i = 0; i < 6; i++) {
        spawnBox({
          x: side,
          y: 0.4 + i * 0.65,
          z: 1.5,
          w: 1.8 - i * 0.1,
          h: 0.55,
          d: 1.4,
          color: i % 2 === 0 ? 0x3742fa : 0xff6348,
          mass: 1.6,
        });
      }
    }
    // Alarm Clocks
    for (let ax of [-3, 0, 3]) {
      spawnBox({ x: ax, y: 0.7, z: 4.5, w: 1.1, h: 1.1, d: 0.6, color: 0xffa502, mass: 1.8 });
    }
  } else if (type === 'boss') {
    // Mega Printer Boss
    const boss = spawnBox({
      x: 0,
      y: 2.0,
      z: 3.5,
      w: 3.4,
      h: 2.6,
      d: 2.6,
      color: 0xd63031,
      mass: 14,
      hp: 5,
    });
    boss.isBoss = true;
    boss.mesh.add(createSpeechSprite('PAPER JAM! 🖨️'));
  }

  // Spawn 3 Annoyance Bots in every scenario
  const phrases = ['1% BATTERY!', 'NO WI-FI!', 'UPDATE NOW!', 'REPLY FAST!'];
  spawnBot(-6, 5, phrases[0]);
  spawnBot(6, 5, phrases[1]);
  spawnBot(0, -6, phrases[2]);
}

// ---------------- RAGE METER LOGIC ----------------
function reduceRage(amount) {
  ragePercent = Math.max(0, ragePercent - amount);
  rageBarFill.style.width = `${ragePercent}%`;
  ragePercentEl.textContent = `${Math.round(ragePercent)}%`;

  const alpha = (ragePercent / 100) * 0.55;
  rageVignette.style.boxShadow =
    ragePercent > 0
      ? `inset 0 0 120px rgba(255, 45, 85, ${alpha.toFixed(2)})`
      : `inset 0 0 90px rgba(46, 213, 115, 0.35)`;

  if (ragePercent === 0 && !zenAchieved) {
    zenAchieved = true;
    moodTextEl.textContent = '😌 ZEN / CALM';
    zenBanner.classList.remove('hidden');
    unlockAchievement('zen_guru', 'Zen Guru (0% Rage)');
    launchFireworks();
  }
}

function resetRage() {
  ragePercent = 100;
  zenAchieved = false;
  smashCount = 0;
  smashCountEl.textContent = '0';
  moodTextEl.textContent = '😡 RAGE LEVEL';
  zenBanner.classList.add('hidden');
  reduceRage(0);
}

// ---------------- WEAPONS & ACTIONS ----------------
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

function getHit(clientX, clientY) {
  mouse.x = (clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);

  const meshes = dynamicObjects.map((o) => o.mesh);
  const hits = raycaster.intersectObjects(meshes, false);
  if (hits.length > 0) {
    const hitMesh = hits[0].object;
    const obj = dynamicObjects.find((o) => o.mesh === hitMesh);
    return { obj, point: hits[0].point, dir: raycaster.ray.direction.clone() };
  }

  // Fallback: intersect floor plane y=0
  const floorHits = raycaster.intersectObject(floorMesh, false);
  if (floorHits.length > 0) {
    return { obj: null, point: floorHits[0].point, dir: raycaster.ray.direction.clone() };
  }
  return null;
}

function triggerShockwave(center = new THREE.Vector3(0, 1, 0), power = 26) {
  sfx.playShockwave();
  vibrate([40, 20, 60]);
  shakeIntensity = Math.max(shakeIntensity, 0.45);
  hitStopTimer = 0.04;

  // Visual ring
  const ringGeo = new THREE.RingGeometry(0.4, 0.9, 32);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffa502, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(center.x, 0.15, center.z);
  scene.add(ring);
  particles.push({ mesh: ring, vel: new THREE.Vector3(0, 0, 0), life: 0.45, isRing: true });

  const toFracture = [];
  for (const obj of dynamicObjects) {
    const p = obj.body.position;
    const dx = p.x - center.x;
    const dy = p.y - center.y + 0.5;
    const dz = p.z - center.z;
    const dist = Math.max(1, Math.sqrt(dx * dx + dy * dy + dz * dz));

    if (dist < 14) {
      const force = (power * (1 - dist / 15)) / Math.max(0.6, obj.body.mass * 0.25);
      obj.body.wakeUp();
      obj.body.applyImpulse(
        new CANNON.Vec3((dx / dist) * force * 4, Math.max(4, (dy / dist) * force * 3 + 5), (dz / dist) * force * 4)
      );
      if (obj.destructible && dist < 6.5) {
        toFracture.push({ obj, dir: new THREE.Vector3(dx / dist, 0.5, dz / dist) });
      }
    }
  }
  for (const f of toFracture) {
    fractureObject(f.obj, f.dir);
  }
}

function spawnBlackHole(point) {
  sfx.playBlackHole();
  const geo = new THREE.SphereGeometry(0.75, 24, 24);
  const mat = new THREE.MeshBasicMaterial({ color: 0x05050a });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(point.x, Math.max(2.2, point.y + 1.5), point.z);
  scene.add(mesh);

  const auraGeo = new THREE.TorusGeometry(1.15, 0.08, 12, 32);
  const auraMat = new THREE.MeshBasicMaterial({ color: 0xa55eea });
  const aura = new THREE.Mesh(auraGeo, auraMat);
  mesh.add(aura);

  blackHoles.push({ mesh, life: 2.2 });
  unlockAchievement('blackhole', 'Black Hole Master');
}

function detonateBomb(bombObj) {
  if (!dynamicObjects.includes(bombObj)) return;
  const pos = bombObj.body.position.clone();
  fractureObject(bombObj, new THREE.Vector3(0, 1, 0));
  triggerShockwave(new THREE.Vector3(pos.x, pos.y, pos.z), 34);
  triggerScreenCrack();

  // Chain reaction on nearby bombs
  const nearbyBombs = dynamicObjects.filter(
    (o) => o.isBomb && o.body.position.distanceTo(pos) < 7.5
  );
  nearbyBombs.forEach((b, idx) => {
    setTimeout(() => detonateBomb(b), 140 * (idx + 1));
  });
}

function spawnBomb(point) {
  const bomb = spawnBox({
    x: point.x,
    y: Math.max(0.8, point.y + 0.6),
    z: point.z,
    w: 1.0,
    h: 1.0,
    d: 1.0,
    color: 0xff2e43,
    mass: 2.2,
    hp: 1,
  });
  bomb.isBomb = true;
  bomb.mesh.material.emissive = new THREE.Color(0x881122);
  bomb.mesh.add(createSpeechSprite('💣 BOOM!'));
}

function spawnTornado(point) {
  sfx.playBlackHole();
  const group = new THREE.Group();
  group.position.set(point.x, 0, point.z);

  for (let i = 0; i < 6; i++) {
    const r = 0.6 + i * 0.48;
    const ringGeo = new THREE.TorusGeometry(r, 0.07, 8, 28);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x70a1ff, transparent: true, opacity: 0.7 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.5 + i * 1.1;
    group.add(ring);
  }
  scene.add(group);

  tornados.push({
    mesh: group,
    life: 4.5,
    vel: new THREE.Vector3((Math.random() - 0.5) * 4, 0, (Math.random() - 0.5) * 4),
  });
}

function scaleObject(obj, factor) {
  const newScale = Math.max(0.35, Math.min(2.8, (obj.scale || 1) * factor));
  obj.scale = newScale;
  obj.mesh.scale.setScalar(newScale);

  const hw = (obj.size.w * newScale) / 2;
  const hh = (obj.size.h * newScale) / 2;
  const hd = (obj.size.d * newScale) / 2;
  obj.body.shapes = [];
  obj.body.addShape(new CANNON.Box(new CANNON.Vec3(hw, hh, hd)));
  obj.body.mass = Math.max(0.3, obj.body.mass * factor);
  obj.body.updateMassProperties();
  obj.body.wakeUp();

  sfx.playLaser();
  spawnSparks(obj.body.position.x, obj.body.position.y, obj.body.position.z, 0x70a1ff);
}

function shootFlame(clientX, clientY) {
  mouse.x = (clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);

  const start = camera.position.clone().addScaledVector(raycaster.ray.direction, 1.4);
  const geo = new THREE.SphereGeometry(0.28, 8, 8);
  const mat = new THREE.MeshBasicMaterial({ color: Math.random() > 0.4 ? 0xff6348 : 0xffa502 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(start);
  scene.add(mesh);

  const vel = raycaster.ray.direction.clone().multiplyScalar(22);
  particles.push({ mesh, vel, life: 0.42, isFlame: true });

  // Ignite nearby destructibles
  const hit = getHit(clientX, clientY);
  if (hit && hit.obj && Math.random() < 0.28) {
    hit.obj.body.wakeUp();
    if (hit.obj.destructible) {
      fractureObject(hit.obj, hit.dir);
    } else {
      hit.obj.body.applyImpulse(new CANNON.Vec3(hit.dir.x * 14, 6, hit.dir.z * 14));
    }
  }
}

function fireCannonball(clientX, clientY) {
  mouse.x = (clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);

  const start = camera.position.clone().addScaledVector(raycaster.ray.direction, 1.5);
  const ball = spawnBox({
    x: start.x,
    y: start.y,
    z: start.z,
    w: 0.55,
    h: 0.55,
    d: 0.55,
    color: 0xffa502,
    mass: 3.5,
    hp: 1,
    destructible: false,
  });
  ball.isShard = true; // Auto-capped with debris
  const dir = raycaster.ray.direction;
  ball.body.velocity.set(dir.x * 42, dir.y * 42 + 2, dir.z * 42);
  sfx.playSmash(0.9);
  vibrate(20);
}

function strikeLightning() {
  const targets = dynamicObjects.filter((o) => !o.isShard);
  const target = targets[Math.floor(Math.random() * targets.length)];
  const hitPos = target
    ? new THREE.Vector3(target.body.position.x, target.body.position.y, target.body.position.z)
    : new THREE.Vector3((Math.random() - 0.5) * 12, 0.5, (Math.random() - 0.5) * 12);

  // Jagged lightning bolt
  const pts = [new THREE.Vector3(hitPos.x + (Math.random() - 0.5) * 2, 16, hitPos.z + (Math.random() - 0.5) * 2)];
  for (let i = 1; i <= 4; i++) {
    pts.push(
      new THREE.Vector3(
        hitPos.x + (Math.random() - 0.5) * 1.6,
        16 - i * 3.5,
        hitPos.z + (Math.random() - 0.5) * 1.6
      )
    );
  }
  pts.push(hitPos);
  const boltGeo = new THREE.BufferGeometry().setFromPoints(pts);
  const boltMat = new THREE.LineBasicMaterial({ color: 0x70a1ff });
  const bolt = new THREE.Line(boltGeo, boltMat);
  scene.add(bolt);
  particles.push({ mesh: bolt, vel: new THREE.Vector3(), life: 0.18 });

  sfx.playLaser();
  triggerShockwave(hitPos, 24);
}

canvas.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return; // Left click only
  sfx.ensure();
  isPointerDown = true;
  lastPointerX = e.clientX;
  lastPointerY = e.clientY;

  if (activeWeapon === 'cannon') {
    fireCannonball(e.clientX, e.clientY);
    cannonCooldown = 0.12;
    return;
  }
  if (activeWeapon === 'flame') {
    shootFlame(e.clientX, e.clientY);
    flameCooldown = 0.08;
    return;
  }

  const hit = getHit(e.clientX, e.clientY);
  if (!hit) return;

  if (activeWeapon === 'hammer') {
    sfx.playSmash(1.2);
    shakeIntensity = 0.35;
    if (hit.obj) {
      hit.obj.body.wakeUp();
      hit.obj.hp -= 1;
      if (hit.obj.destructible && hit.obj.hp <= 0) {
        hitStopTimer = 0.045;
        triggerScreenCrack();
        fractureObject(hit.obj, hit.dir);
      } else {
        hit.obj.body.applyImpulse(new CANNON.Vec3(hit.dir.x * 38, 14, hit.dir.z * 38));
        spawnSparks(hit.point.x, hit.point.y, hit.point.z, 0xffa502);
        reduceRage(3);
      }
    } else {
      triggerShockwave(hit.point, 18);
    }
  } else if (activeWeapon === 'blackhole') {
    spawnBlackHole(hit.point);
  } else if (activeWeapon === 'laser') {
    sfx.playLaser();
    shakeIntensity = 0.25;
    // Draw laser beam from camera-ish offset to hit point
    const start = camera.position.clone().add(new THREE.Vector3(0, -0.6, 0));
    const beamGeo = new THREE.BufferGeometry().setFromPoints([start, hit.point]);
    const beamMat = new THREE.LineBasicMaterial({ color: 0x00d2d3 });
    const line = new THREE.Line(beamGeo, beamMat);
    scene.add(line);
    particles.push({ mesh: line, vel: new THREE.Vector3(), life: 0.14 });

    triggerShockwave(hit.point, 22);
  } else if (activeWeapon === 'tornado') {
    spawnTornado(hit.point);
  } else if (activeWeapon === 'shrink' && hit.obj) {
    scaleObject(hit.obj, 0.6);
  } else if (activeWeapon === 'giant' && hit.obj) {
    scaleObject(hit.obj, 1.6);
  } else if (activeWeapon === 'grab' && hit.obj) {
    grabbedObj = hit.obj;
    grabDist = camera.position.distanceTo(hit.point);
    grabTargetPoint.copy(hit.point);
    prevGrabPoint.copy(hit.point);
    grabbedObj.body.wakeUp();
  } else if (activeWeapon === 'bomb') {
    spawnBomb(hit.point);
  } else if (activeWeapon === 'freeze' && hit.obj) {
    hit.obj.body.mass = 0;
    hit.obj.body.velocity.set(0, 0, 0);
    hit.obj.body.angularVelocity.set(0, 0, 0);
    hit.obj.body.updateMassProperties();
    hit.obj.mesh.material.color.setHex(0x74b9ff);
    hit.obj.mesh.material.emissive = new THREE.Color(0x0984e3);
    hit.obj.hp = 1;
    sfx.playLaser();
    spawnSparks(hit.point.x, hit.point.y, hit.point.z, 0x74b9ff);
    unlockAchievement('ice_age', 'Ice Age (Freeze Ray)');
  } else if (activeWeapon === 'balloon' && hit.obj) {
    hit.obj.balloons += 1;
    const bGeo = new THREE.SphereGeometry(0.45, 12, 12);
    const bMat = new THREE.MeshStandardMaterial({
      color: [0xff4757, 0xffa502, 0x2ed573, 0x1e90ff, 0xa55eea][hit.obj.balloons % 5],
      roughness: 0.25,
    });
    const bMesh = new THREE.Mesh(bGeo, bMat);
    bMesh.position.set((Math.random() - 0.5) * 0.6, hit.obj.size.h * 0.7 + 0.6, (Math.random() - 0.5) * 0.6);
    hit.obj.mesh.add(bMesh);
    hit.obj.body.wakeUp();
    sfx.playLaser();
  } else if (activeWeapon === 'clone' && hit.obj) {
    const p = hit.obj.body.position;
    const cloned = spawnBox({
      x: p.x + (Math.random() - 0.5) * 1.5,
      y: p.y + 1.8,
      z: p.z + (Math.random() - 0.5) * 1.5,
      w: hit.obj.size.w,
      h: hit.obj.size.h,
      d: hit.obj.size.d,
      color: hit.obj.color,
      mass: hit.obj.body.mass || 2,
      hp: 1,
      destructible: hit.obj.destructible,
      isCustomTarget: Boolean(hit.obj.mesh.material?.map),
    });
    cloned.isBomb = hit.obj.isBomb;
    sfx.playLaser();
    spawnSparks(p.x, p.y + 1.5, p.z, 0x70a1ff);
  } else if (activeWeapon === 'bowling') {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const start = camera.position.clone().addScaledVector(raycaster.ray.direction, 2.2);
    const geo = new THREE.SphereGeometry(1.15, 20, 20);
    const mat = new THREE.MeshStandardMaterial({ color: 0x222f3e, roughness: 0.2, metalness: 0.6, emissive: 0x1e272e });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.position.copy(start);
    scene.add(mesh);
    const body = new CANNON.Body({
      mass: 24,
      material: defaultMat,
      shape: new CANNON.Sphere(1.15),
      position: new CANNON.Vec3(start.x, start.y, start.z),
    });
    const dir = raycaster.ray.direction;
    body.velocity.set(dir.x * 32, dir.y * 16, dir.z * 32);
    world.addBody(body);
    dynamicObjects.push({
      mesh,
      body,
      hp: 99,
      destructible: false,
      isShard: true,
      color: 0x222f3e,
      size: { w: 2.3, h: 2.3, d: 2.3 },
      scale: 1,
      isBot: false,
      isBoss: false,
      isBomb: false,
      balloons: 0,
      botTimer: 0,
    });
    sfx.playSmash(1.4);
    vibrate(45);
  }
});

canvas.addEventListener('pointermove', (e) => {
  lastPointerX = e.clientX;
  lastPointerY = e.clientY;
  if (isPointerDown && activeWeapon === 'magnet') {
    const hit = getHit(e.clientX, e.clientY);
    if (hit) magnetPoint.copy(hit.point).add(new THREE.Vector3(0, 2.2, 0));
  }
  if (!grabbedObj) return;
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  prevGrabPoint.copy(grabTargetPoint);
  raycaster.ray.at(grabDist, grabTargetPoint);
  grabTargetPoint.y = Math.max(0.8, grabTargetPoint.y);
});

window.addEventListener('pointerup', () => {
  isPointerDown = false;
  if (!grabbedObj) return;
  const fling = grabTargetPoint.clone().sub(prevGrabPoint).multiplyScalar(32);
  grabbedObj.body.velocity.set(fling.x, Math.max(3, fling.y), fling.z);
  grabbedObj = null;
});

// ---------------- MIC SCREAM MODE ----------------
let micActive = false;
let micStream = null;
let micAnalyser = null;
let micCooldown = 0;
const micBtn = document.getElementById('btn-mic');
const micIndicator = document.getElementById('mic-indicator');
const micBarFill = document.getElementById('mic-bar-fill');

async function toggleMic() {
  if (micActive) {
    micActive = false;
    micBtn.classList.remove('toggle-on');
    micIndicator.classList.add('hidden');
    if (micStream) micStream.getTracks().forEach((t) => t.stop());
    return;
  }

  try {
    sfx.ensure();
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const source = sfx.ctx.createMediaStreamSource(micStream);
    micAnalyser = sfx.ctx.createAnalyser();
    micAnalyser.fftSize = 256;
    source.connect(micAnalyser);
    micActive = true;
    micBtn.classList.add('toggle-on');
    micIndicator.classList.remove('hidden');
  } catch {
    alert('Microphone permission denied or unavailable. Press SPACEBAR anytime for Sonic Shockwave!');
  }
}

// ---------------- UI EVENT LISTENERS ----------------
document.querySelectorAll('.weapon-btn[data-weapon]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.weapon-btn[data-weapon]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activeWeapon = btn.dataset.weapon;
  });
});

document.querySelectorAll('.scenario-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.scenario-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    buildScenario(btn.dataset.scene);
  });
});

function toggleAntiGravity() {
  antiGravity = !antiGravity;
  world.gravity.set(0, antiGravity ? 1.6 : -18, 0);
  document.getElementById('btn-antigrav').classList.toggle('toggle-on', antiGravity);
  for (const obj of dynamicObjects) obj.body.wakeUp();
}

function toggleSlowMo() {
  slowMo = !slowMo;
  document.getElementById('btn-slowmo').classList.toggle('toggle-on', slowMo);
}

function toggleMusic() {
  musicOn = !musicOn;
  if (musicOn) sfx.ensure();
  document.getElementById('btn-music').classList.toggle('toggle-on', musicOn);
}

document.getElementById('btn-quake').addEventListener('click', () => {
  sfx.ensure();
  quakeTimer = 3.0;
  sfx.playShockwave();
});

document.getElementById('btn-storm').addEventListener('click', () => {
  sfx.ensure();
  stormTimer = 4.0;
  stormBoltCooldown = 0;
});

function spawnDrone() {
  sfx.ensure();
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0x00d2d3, emissive: 0x005566 })
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.06, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  ring.rotation.x = Math.PI / 2;
  group.add(body, ring);
  group.position.set(0, 6.5, 0);
  scene.add(group);
  drones.push({ mesh: group, life: 10, fireCooldown: 0.4, angle: Math.random() * Math.PI * 2 });
}

function toggleConfetti() {
  confettiMode = !confettiMode;
  document.getElementById('btn-confetti').classList.toggle('toggle-on', confettiMode);
}

document.getElementById('btn-confetti').addEventListener('click', toggleConfetti);

const badgesModal = document.getElementById('badges-modal');
const badgesList = document.getElementById('badges-list');
document.getElementById('btn-badges').addEventListener('click', () => {
  badgesList.innerHTML = ALL_BADGES.map(([id, title]) => {
    const ok = unlockedAchievements.has(id);
    return `<div class="badge-item ${ok ? 'unlocked' : ''}"><span>${ok ? '🏆' : '🔒'} ${title}</span><span>${ok ? 'DONE' : 'LOCKED'}</span></div>`;
  }).join('');
  badgesModal.classList.remove('hidden');
});
document.getElementById('btn-close-badges').addEventListener('click', () => badgesModal.classList.add('hidden'));

function spawnMeteorRain() {
  sfx.ensure();
  sfx.playShockwave();
  const colors = [0xff4757, 0xffa502, 0x1e90ff, 0x2ed573, 0xa55eea];
  for (let i = 0; i < 12; i++) {
    setTimeout(() => {
      const m = spawnBox({
        x: (Math.random() - 0.5) * 14,
        y: 12 + Math.random() * 5,
        z: (Math.random() - 0.5) * 14,
        w: 0.9 + Math.random() * 0.7,
        h: 0.9 + Math.random() * 0.7,
        d: 0.9 + Math.random() * 0.7,
        color: colors[i % colors.length],
        mass: 2.5,
      });
      m.body.velocity.set((Math.random() - 0.5) * 6, -12, (Math.random() - 0.5) * 6);
    }, i * 110);
  }
}

function launchFireworks() {
  sfx.ensure();
  const palette = [0xff4757, 0xffa502, 0x2ed573, 0x1e90ff, 0xfeca57, 0xa55eea];
  for (let b = 0; b < 5; b++) {
    setTimeout(() => {
      const cx = (Math.random() - 0.5) * 12;
      const cy = 6 + Math.random() * 4;
      const cz = (Math.random() - 0.5) * 10;
      const color = palette[b % palette.length];
      sfx.playLaser();
      for (let i = 0; i < 26; i++) {
        const geo = new THREE.SphereGeometry(0.11, 6, 6);
        const mat = new THREE.MeshBasicMaterial({ color });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(cx, cy, cz);
        scene.add(mesh);
        particles.push({
          mesh,
          vel: new THREE.Vector3(
            (Math.random() - 0.5) * 16,
            (Math.random() - 0.5) * 14 + 3,
            (Math.random() - 0.5) * 16
          ),
          life: 1.0,
        });
      }
    }, b * 240);
  }
}

document.getElementById('btn-meteor').addEventListener('click', spawnMeteorRain);
document.getElementById('btn-fireworks').addEventListener('click', launchFireworks);

document.getElementById('btn-drone').addEventListener('click', spawnDrone);

document.getElementById('btn-slowmo').addEventListener('click', toggleSlowMo);
document.getElementById('btn-music').addEventListener('click', toggleMusic);
document.getElementById('btn-antigrav').addEventListener('click', toggleAntiGravity);
micBtn.addEventListener('click', toggleMic);

document.getElementById('btn-reset').addEventListener('click', () => {
  resetRage();
  buildScenario(currentScenario);
});

document.getElementById('btn-set-target').addEventListener('click', () => {
  customTargetText = targetInput.value.trim() || 'STRESS';
  customTargetTexture = null;
  clearPhotoBtn.classList.add('hidden');
  buildScenario(currentScenario);
});

photoInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      const tex = new THREE.Texture(img);
      tex.needsUpdate = true;
      customTargetTexture = tex;
      clearPhotoBtn.classList.remove('hidden');
      buildScenario(currentScenario);
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
});

clearPhotoBtn.addEventListener('click', () => {
  customTargetTexture = null;
  photoInput.value = '';
  clearPhotoBtn.classList.add('hidden');
  buildScenario(currentScenario);
});

window.addEventListener('keydown', (e) => {
  if (document.activeElement === targetInput) return;
  if (e.key === '1') document.querySelector('[data-weapon="hammer"]').click();
  if (e.key === '2') document.querySelector('[data-weapon="blackhole"]').click();
  if (e.key === '3') document.querySelector('[data-weapon="laser"]').click();
  if (e.key === '4') document.querySelector('[data-weapon="tornado"]').click();
  if (e.key === '5') document.querySelector('[data-weapon="shrink"]').click();
  if (e.key === '6') document.querySelector('[data-weapon="giant"]').click();
  if (e.key === '7') document.querySelector('[data-weapon="grab"]').click();
  if (e.key === '8') document.querySelector('[data-weapon="bomb"]').click();
  if (e.key === '9') document.querySelector('[data-weapon="cannon"]').click();
  if (e.key === '0') document.querySelector('[data-weapon="flame"]').click();
  if (e.key.toLowerCase() === 'w') document.querySelector('[data-weapon="magnet"]').click();
  if (e.key.toLowerCase() === 'i') document.querySelector('[data-weapon="freeze"]').click();
  if (e.key.toLowerCase() === 'b') document.querySelector('[data-weapon="balloon"]').click();
  if (e.key.toLowerCase() === 'c') document.querySelector('[data-weapon="clone"]').click();
  if (e.key.toLowerCase() === 'v') document.querySelector('[data-weapon="bowling"]').click();
  if (e.key.toLowerCase() === 'p') toggleConfetti();
  if (e.key.toLowerCase() === 'y') spawnMeteorRain();
  if (e.key.toLowerCase() === 'f') launchFireworks();
  if (e.key.toLowerCase() === 'd') spawnDrone();
  if (e.key.toLowerCase() === 'e') document.getElementById('btn-quake').click();
  if (e.key.toLowerCase() === 'l') document.getElementById('btn-storm').click();
  if (e.key.toLowerCase() === 't') toggleSlowMo();
  if (e.key.toLowerCase() === 'm') toggleMusic();
  if (e.key.toLowerCase() === 'g') toggleAntiGravity();
  if (e.key.toLowerCase() === 'r') {
    resetRage();
    buildScenario(currentScenario);
  }
  if (e.code === 'Space') {
    e.preventDefault();
    triggerShockwave(new THREE.Vector3(0, 1, 0), 28);
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Theme Switcher
const themes = {
  dark: { bg: 0x111422, floor: 0x1a1f33, accent: 0xff4757 },
  neon: { bg: 0x090418, floor: 0x160b33, accent: 0x00d2d3 },
  sunset: { bg: 0x26111e, floor: 0x3b1b2b, accent: 0xffa502 },
};
document.querySelectorAll('.theme-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.theme-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const t = themes[btn.dataset.theme];
    scene.background.setHex(t.bg);
    scene.fog.color.setHex(t.bg);
    floorMat.color.setHex(t.floor);
    accentLight.color.setHex(t.accent);
  });
});

// 30s Speed-Smash Challenge
challengeBtn.addEventListener('click', () => {
  resetRage();
  buildScenario(currentScenario);
  challengeActive = true;
  challengeTimer = 30;
  challengeBtn.textContent = '⏱️ 30s';
});

// Custom 3s Voice Smash Recorder
const recVoiceBtn = document.getElementById('btn-rec-voice');
recVoiceBtn.addEventListener('click', async () => {
  if (recVoiceBtn.classList.contains('recording-pulse')) return;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const rec = new MediaRecorder(stream);
    const chunks = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      const blob = new Blob(chunks, { type: 'audio/webm' });
      customVoiceUrl = URL.createObjectURL(blob);
      recVoiceBtn.classList.remove('recording-pulse');
      recVoiceBtn.textContent = '✅ Voice Saved! (Smash Target)';
    };
    rec.start();
    recVoiceBtn.classList.add('recording-pulse');
    recVoiceBtn.textContent = '🔴 Recording 3s...';
    setTimeout(() => rec.stop(), 3000);
  } catch {
    alert('Microphone permission required to record custom voice.');
  }
});

// Custom MP3 Background Song
document.getElementById('bgm-input').addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  if (customBgmAudio) {
    customBgmAudio.pause();
  }
  customBgmAudio = new Audio(URL.createObjectURL(file));
  customBgmAudio.loop = true;
  customBgmAudio.volume = 0.55;
  customBgmAudio.play().catch(() => {});
});

// 1-Click Screenshot
document.getElementById('btn-snap').addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = `rage-smash-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
});

// 5-Second Clip Recorder
const recordBtn = document.getElementById('btn-record');
recordBtn.addEventListener('click', () => {
  if (recordBtn.classList.contains('recording-pulse')) return;
  try {
    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
    const chunks = [];
    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rage-smash-clip-${Date.now()}.webm`;
      a.click();
      URL.revokeObjectURL(url);
      recordBtn.classList.remove('recording-pulse');
      recordBtn.textContent = '🎥';
    };
    recorder.start();
    recordBtn.classList.add('recording-pulse');
    recordBtn.textContent = '🔴 5s';
    setTimeout(() => recorder.stop(), 5000);
  } catch {
    alert('Video recording is not supported in this browser.');
  }
});

// ---------------- MAIN LOOP ----------------
buildScenario('office');

const clock = new THREE.Clock();
const micData = new Uint8Array(128);

function animate() {
  requestAnimationFrame(animate);
  const rawDt = Math.min(clock.getDelta(), 0.05);
  const dt = rawDt * (slowMo ? 0.22 : 1.0);

  if (hitStopTimer > 0) {
    hitStopTimer -= rawDt;
    renderer.render(scene, camera);
    return;
  }

  // 30s Challenge Countdown
  if (challengeActive) {
    challengeTimer -= rawDt;
    challengeBtn.textContent = `⏱️ ${Math.ceil(Math.max(0, challengeTimer))}s`;
    if (challengeTimer <= 0) {
      challengeActive = false;
      challengeBtn.textContent = '⏱️ 30s Rush';
      if (smashCount > bestScore) {
        bestScore = smashCount;
        localStorage.setItem('rageSmashBest30', String(bestScore));
        bestScoreEl.textContent = bestScore;
      }
      comboPopup.textContent = `🏆 30s SCORE: ${smashCount} (BEST: ${bestScore})`;
      comboPopup.classList.remove('hidden');
      comboTimer = 3.5;
    }
  }

  // Combo decay
  if (comboTimer > 0) {
    comboTimer -= rawDt;
    if (comboTimer <= 0) {
      comboCount = 0;
      comboPopup.classList.add('hidden');
    }
  }

  // Mic Scream check
  if (micActive && micAnalyser) {
    micAnalyser.getByteFrequencyData(micData);
    let sum = 0;
    for (let i = 0; i < micData.length; i++) sum += micData[i];
    const avg = sum / micData.length;
    const pct = Math.min(100, (avg / 75) * 100);
    micBarFill.style.width = `${pct}%`;

    if (micCooldown > 0) micCooldown -= dt;
    if (avg > 45 && micCooldown <= 0) {
      triggerShockwave(new THREE.Vector3(0, 1, 0), 20 + avg * 0.35);
      micCooldown = 0.45;
    }
  }

  // Black hole physics pull + explosion
  for (let i = blackHoles.length - 1; i >= 0; i--) {
    const bh = blackHoles[i];
    bh.life -= dt;
    bh.mesh.rotation.y += dt * 6;
    bh.mesh.rotation.x += dt * 4;

    const bhPos = bh.mesh.position;
    for (const obj of dynamicObjects) {
      const p = obj.body.position;
      const dx = bhPos.x - p.x;
      const dy = bhPos.y - p.y;
      const dz = bhPos.z - p.z;
      const dist = Math.max(0.8, Math.sqrt(dx * dx + dy * dy + dz * dz));
      obj.body.wakeUp();
      obj.body.applyForce(new CANNON.Vec3((dx / dist) * 55, (dy / dist) * 55, (dz / dist) * 55), p);
    }

    if (bh.life <= 0) {
      scene.remove(bh.mesh);
      blackHoles.splice(i, 1);
      triggerShockwave(bhPos, 32);
    }
  }

  // Tornado physics swirl
  for (let i = tornados.length - 1; i >= 0; i--) {
    const t = tornados[i];
    t.life -= dt;
    t.mesh.position.addScaledVector(t.vel, dt);
    if (Math.abs(t.mesh.position.x) > 8) t.vel.x *= -1;
    if (Math.abs(t.mesh.position.z) > 8) t.vel.z *= -1;
    t.mesh.rotation.y += dt * 10;

    const tp = t.mesh.position;
    for (const obj of dynamicObjects) {
      const p = obj.body.position;
      const dx = tp.x - p.x;
      const dz = tp.z - p.z;
      const dist = Math.max(0.6, Math.sqrt(dx * dx + dz * dz));
      if (dist < 8.5) {
        obj.body.wakeUp();
        // Swirl + lift
        const pull = 35 * (1 - dist / 9);
        obj.body.applyForce(
          new CANNON.Vec3((dx / dist) * pull - (dz / dist) * 28, 28, (dz / dist) * pull + (dx / dist) * 28),
          p
        );
      }
    }

    if (t.life <= 0) {
      scene.remove(t.mesh);
      tornados.splice(i, 1);
    }
  }

  // Rapid-Fire Cannon
  if (isPointerDown && activeWeapon === 'cannon') {
    cannonCooldown -= rawDt;
    if (cannonCooldown <= 0) {
      fireCannonball(lastPointerX, lastPointerY);
      cannonCooldown = 0.12;
    }
  }

  // Flamethrower
  if (isPointerDown && activeWeapon === 'flame') {
    flameCooldown -= rawDt;
    if (flameCooldown <= 0) {
      shootFlame(lastPointerX, lastPointerY);
      flameCooldown = 0.08;
    }
  }

  // Wrecking-Ball Magnet
  if (isPointerDown && activeWeapon === 'magnet') {
    for (const obj of dynamicObjects) {
      const p = obj.body.position;
      const dx = magnetPoint.x - p.x;
      const dy = magnetPoint.y - p.y;
      const dz = magnetPoint.z - p.z;
      const dist = Math.max(0.5, Math.sqrt(dx * dx + dy * dy + dz * dz));
      obj.body.wakeUp();
      obj.body.applyForce(new CANNON.Vec3((dx / dist) * 48, (dy / dist) * 48, (dz / dist) * 48), p);
    }
  }

  // Earthquake Mode
  if (quakeTimer > 0) {
    quakeTimer -= rawDt;
    shakeIntensity = Math.max(shakeIntensity, 0.35);
    floorMesh.position.x = (Math.random() - 0.5) * 0.25;
    floorMesh.position.z = (Math.random() - 0.5) * 0.25;
    for (const obj of dynamicObjects) {
      obj.body.wakeUp();
      obj.body.applyImpulse(
        new CANNON.Vec3((Math.random() - 0.5) * 3.5, Math.random() * 2.5, (Math.random() - 0.5) * 3.5)
      );
    }
    if (quakeTimer <= 0) floorMesh.position.set(0, -0.5, 0);
  }

  // Lightning Storm
  if (stormTimer > 0) {
    stormTimer -= dt;
    stormBoltCooldown -= dt;
    if (stormBoltCooldown <= 0) {
      strikeLightning();
      stormBoltCooldown = 0.45;
    }
  }

  // Dynamic Rage-to-LoFi Music
  if (musicOn) {
    musicTimer -= rawDt;
    if (musicTimer <= 0) {
      sfx.playMusicBeat(zenAchieved);
      musicTimer = zenAchieved ? 0.85 : 0.32;
    }
  }

  // Grabbed object spring pull
  if (grabbedObj) {
    grabbedObj.body.wakeUp();
    const p = grabbedObj.body.position;
    grabbedObj.body.velocity.set(
      (grabTargetPoint.x - p.x) * 12,
      (grabTargetPoint.y - p.y) * 12,
      (grabTargetPoint.z - p.z) * 12
    );
  }

  // Running Annoyance Bots, Balloons & Mega Printer Boss
  for (const obj of dynamicObjects) {
    if (obj.balloons > 0 && obj.body.mass > 0) {
      obj.body.wakeUp();
      obj.body.applyForce(new CANNON.Vec3(0, obj.balloons * 24, 0), obj.body.position);
    }
    if (obj.isBot) {
      obj.botTimer -= dt;
      if (obj.botTimer <= 0) {
        obj.botTimer = 1.2 + Math.random() * 1.4;
        obj.body.wakeUp();
        obj.body.applyImpulse(
          new CANNON.Vec3((Math.random() - 0.5) * 14, 5.5, (Math.random() - 0.5) * 14)
        );
      }
    }
    if (obj.isBoss) {
      bossSpawnTimer -= dt;
      if (bossSpawnTimer <= 0) {
        bossSpawnTimer = 2.4;
        const p = obj.body.position;
        const paper = spawnBox({
          x: p.x + (Math.random() - 0.5) * 2,
          y: p.y + 1.8,
          z: p.z,
          w: 0.7,
          h: 0.15,
          d: 0.9,
          color: 0xffffff,
          mass: 0.4,
        });
        paper.body.velocity.set((Math.random() - 0.5) * 12, 8, (Math.random() - 0.5) * 12);
      }
    }
  }

  // Helper Laser Drones
  for (let i = drones.length - 1; i >= 0; i--) {
    const dr = drones[i];
    dr.life -= dt;
    dr.angle += dt * 1.8;
    dr.mesh.position.set(Math.cos(dr.angle) * 5.5, 6.2 + Math.sin(dr.angle * 2) * 0.6, Math.sin(dr.angle) * 5.5);

    dr.fireCooldown -= dt;
    if (dr.fireCooldown <= 0) {
      dr.fireCooldown = 0.75;
      const targets = dynamicObjects.filter((o) => !o.isShard);
      const t = targets[Math.floor(Math.random() * targets.length)];
      if (t) {
        const tp = new THREE.Vector3(t.body.position.x, t.body.position.y, t.body.position.z);
        const beamGeo = new THREE.BufferGeometry().setFromPoints([dr.mesh.position.clone(), tp]);
        const beam = new THREE.Line(beamGeo, new THREE.LineBasicMaterial({ color: 0x00d2d3 }));
        scene.add(beam);
        particles.push({ mesh: beam, vel: new THREE.Vector3(), life: 0.14 });
        sfx.playLaser();
        if (t.destructible) {
          fractureObject(t, tp.clone().sub(dr.mesh.position).normalize());
        } else {
          t.body.applyImpulse(new CANNON.Vec3((Math.random() - 0.5) * 14, 6, (Math.random() - 0.5) * 14));
        }
      }
    }

    if (dr.life <= 0) {
      scene.remove(dr.mesh);
      drones.splice(i, 1);
    }
  }

  // Step physics
  world.step(1 / 60, dt, 3);

  // Sync Three.js meshes with Cannon bodies
  for (const obj of dynamicObjects) {
    obj.mesh.position.copy(obj.body.position);
    obj.mesh.quaternion.copy(obj.body.quaternion);
  }

  // Update particles & rings
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.isRing) {
      p.mesh.scale.addScalar(dt * 18);
      p.mesh.material.opacity = Math.max(0, p.life * 2);
    } else if (p.isFlame) {
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.scale.addScalar(dt * 2.5);
    } else if (p.vel.lengthSq() > 0) {
      p.vel.y -= 18 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
    }
    if (p.life <= 0) {
      scene.remove(p.mesh);
      particles.splice(i, 1);
    }
  }

  // Camera shake
  controls.update();
  if (shakeIntensity > 0.01) {
    camera.position.x += (Math.random() - 0.5) * shakeIntensity;
    camera.position.y += (Math.random() - 0.5) * shakeIntensity;
    shakeIntensity *= 0.85;
  }

  renderer.render(scene, camera);
}

animate();
