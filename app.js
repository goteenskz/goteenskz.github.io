// Пробник Xmas Party Go Teens: 3D-сцена (модели из Blender) + анимации GSAP/ScrollTrigger
import * as THREE from 'three';
import { GLTFLoader } from './lib/loaders/GLTFLoader.js';

{
const gsap = window.gsap, ST = window.ScrollTrigger;
gsap.registerPlugin(ST);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
const $ = s => document.querySelector(s);
// облегчённый режим для телефонов: меньше частиц, проще материалы, без закреплённой ленты
const lite = mobile;
// Android сильно отличаются по мощности, поэтому для каждого телефона выбираем свой уровень.
// Главное, по чему судим, это видеочип (его название отдаёт сам браузер), потом память и ядра.
const android = lite && /Android/i.test(navigator.userAgent);
const gpu = (() => {
  if (!android) return '';
  try {
    const gl = document.createElement('canvas').getContext('webgl'); if (!gl) return '';
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
    const lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    return name;
  } catch (e) { return ''; }
})();
const tier = (() => {
  const q = (location.search.match(/[?&]q=(low|mid|high)/) || [])[1]; // ?q=low для проверки вручную
  if (q) return q;
  if (!android) return lite ? 'high' : 'desk';
  const mem = navigator.deviceMemory || 4, cores = navigator.hardwareConcurrency || 8;
  // слабые: старые и бюджетные видеочипы (Mali-G52, G57, Adreno 610, PowerVR и т. п.)
  if (mem <= 2 || /Adreno\D*([1-5]\d\d|61[0-3])\b|Mali-(4\d\d|T\d+|G(31|51|52|57))\b|PowerVR|SwiftShader|llvmpipe/i.test(gpu)) return 'low';
  // мощные: флагманские видеочипы последних лет
  if (/Adreno\D*(6[4-9]\d|7[3-9]\d|8\d\d)|Mali-G(71[05]|720|9\d\d)|Immortalis|Xclipse/i.test(gpu)) return 'high';
  // средние: видеочип известен, но не из двух списков
  if (gpu) return mem >= 4 ? 'mid' : 'low';
  // видеочип не назвался: судим по памяти и ядрам, как раньше
  return mem <= 4 || cores <= 6 ? 'low' : 'mid';
})();
const low = tier === 'low';
document.documentElement.dataset.q = tier;
if (lite) document.documentElement.classList.add('lite');
ST.config({ ignoreMobileResize: true });

// ---------- зерно плёнки (один раз, статично) ----------
{
  const c = document.createElement('canvas'); c.width = c.height = 220;
  const x = c.getContext('2d'), d = x.createImageData(220, 220);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0);
  $('#grain').style.backgroundImage = `url(${c.toDataURL()})`;
}

// ---------- обратный отсчёт ----------
const party = new Date('2027-01-09T17:00:00+05:00').getTime();
const pad = n => String(n).padStart(2, '0');
const tick = () => {
  let s = Math.max(0, Math.floor((party - Date.now()) / 1000));
  $('#cd').textContent = pad(Math.floor(s / 86400)); s %= 86400;
  $('#ch').textContent = pad(Math.floor(s / 3600)); s %= 3600;
  $('#cm').textContent = pad(Math.floor(s / 60));
  $('#cs').textContent = pad(s % 60);
};
tick(); setInterval(tick, 1000);

// ---------- разбивка текста для анимаций ----------
const h1spans = [...document.querySelectorAll('h1 span')];
h1spans.forEach(s => { s.innerHTML = [...s.textContent].map(c => `<span class="ch">${c}</span>`).join(''); });

// =====================================================================
// 3D
// =====================================================================
const canvas = $('#gl');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !low, alpha: true, powerPreference: 'high-performance' });
  // прозрачный холст: если браузер на миг покажет пустой кадр, под ним будет тёмно-зелёный фон, а не чёрный
  renderer.setClearColor(0x06231a, 1);
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
} catch (e) { document.documentElement.classList.add('fallback'); }

const BG = new THREE.Color('#06231a');
const GOLD = new THREE.Color('#e9bd5f');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 140);
const clock = new THREE.Timer(); clock.connect?.(document);

// звёзды на небе и снег: мягкая точка с canvas
const dotTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
// свечение звезды: лучи + ореол
const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(255,236,190,.95)'); r.addColorStop(.18, 'rgba(255,205,120,.45)'); r.addColorStop(.5, 'rgba(226,150,60,.12)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    g.save(); g.translate(128, 128); g.rotate(i * Math.PI / 4);
    const len = i % 2 ? 70 : 126, l = g.createLinearGradient(0, -len, 0, len);
    l.addColorStop(0, 'rgba(255,220,150,0)'); l.addColorStop(.5, 'rgba(255,235,190,.55)'); l.addColorStop(1, 'rgba(255,220,150,0)');
    g.fillStyle = l; g.fillRect(-1.6, -len, 3.2, len * 2); g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();

// окружение для металла и стекла: тёплые «гирлянды» и зелёная ночь
function makeEnv() {
  const env = new THREE.Scene();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, vertexColors: true }));
  const pos = sky.geometry.attributes.position, col = [];
  const top = new THREE.Color('#4a3416'), bot = new THREE.Color('#04140d');
  for (let i = 0; i < pos.count; i++) { const t = (pos.getY(i) / 20 + 1) / 2; const c = bot.clone().lerp(top, t); col.push(c.r, c.g, c.b); }
  sky.geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  env.add(sky);
  const panel = (w, h, color, x, y, z, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  panel(10, 3, '#fff1d6', 0, 14, 6, 6);
  panel(4, 8, '#ffc874', -14, 4, 2, 4);
  panel(3, 6, '#ff5a4a', 14, 2, -4, 3);
  panel(6, 2, '#ffe2a8', 6, 8, -12, 4);
  panel(20, 2, '#2b7a5a', 0, -6, 0, 0.8);
  panel(5, 5, '#ffd28a', 0, 2, 16, 3);
  panel(3, 10, '#ffb85c', 12, 6, 10, 2.5);
  return env;
}

let star, starGlow, starLight, gift, giftLid, giftLight, giftGlow, baubles = [], snow, sky;
const state = { p: 0, cam: new THREE.Vector3(0, 2, 9.5), look: new THREE.Vector3(0, 2.6, 0), star: new THREE.Vector3(0, 2.9, 0), s: 1.45, open: 0 };
const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
let spin = 0, keys = []; const flip = { y: 0 };

// модели из Blender лежат в models.json (base64 от .glb), чтобы грузиться и по публичной ссылке
async function loadModels(onProgress) {
  const res = await fetch('models.json');
  const total = +res.headers.get('Content-Length') || 360000;
  const reader = res.body.getReader(); const parts = []; let got = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); got += value.length; onProgress(Math.min(0.98, got / total)); }
  const data = JSON.parse(await new Blob(parts).text());
  const loader = new GLTFLoader(), out = {};
  await Promise.all(Object.entries(data).map(async ([name, b64]) => {
    const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    out[name] = await new Promise((ok, no) => loader.parse(bin.buffer, '', ok, no));
  }));
  return out;
}

// на телефоне вместо «физических» материалов (лак, бархат) обычные: выглядит почти так же, считается в разы легче
function phys(o) {
  if (!lite) return new THREE.MeshPhysicalMaterial(o);
  const { clearcoat, clearcoatRoughness, sheen, sheenColor, ...rest } = o;
  return new THREE.MeshStandardMaterial(rest);
}
function firstMesh(root) { let m; root.traverse(o => { if (!m && o.isMesh && o.geometry.attributes.color) m = o; }); return m; }

function build(M) {
  scene.background = BG;
  scene.fog = new THREE.FogExp2(BG, mobile ? 0.05 : 0.044);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(makeEnv(), 0.03).texture;

  scene.add(new THREE.HemisphereLight('#3d7d64', '#06140e', 1.1));
  const moon = new THREE.DirectionalLight('#bcd9ff', 1.1); moon.position.set(-6, 12, 4); scene.add(moon);

  // земля: снежные холмы
  const gGeo = new THREE.PlaneGeometry(140, 140, low ? 24 : lite ? 40 : 90, low ? 24 : lite ? 40 : 90); gGeo.rotateX(-Math.PI / 2);
  const gp = gGeo.attributes.position;
  for (let i = 0; i < gp.count; i++) {
    const x = gp.getX(i), z = gp.getZ(i);
    const path = Math.exp(-(x * x) / 12) * 0.25;
    gp.setY(i, Math.sin(x * 0.35) * Math.cos(z * 0.27) * 0.32 + Math.sin(x * 1.1 + z * 0.7) * 0.07 + Math.abs(x) * 0.03 - path);
  }
  gGeo.computeVertexNormals();
  scene.add(new THREE.Mesh(gGeo, new THREE.MeshLambertMaterial({ color: '#b9cdc6', flatShading: true })));

  // ёлки: инстансы двух моделей из Blender
  const treeMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const spots = [];
  const ok = (x, z) => { if (Math.abs(x) < 2.4 && z > -27 && z < 11) return false; if (Math.abs(x) < 4.2 && z > 3) return false; if (Math.hypot(x, z + 24) < 4.6) return false; return spots.every(([a, b, r]) => Math.hypot(a - x, b - z) > r * 1.25); };
  let tries = 0; const want = low ? 28 : lite ? 46 : 120;
  while (spots.length < want && tries++ < 6000) {
    const x = (Math.random() - .5) * 46, z = 14 - Math.random() * 62, s = 0.7 + Math.random() * 1.1;
    if (ok(x, z)) spots.push([x, z, s]);
  }
  ['tree_a', 'tree_b'].forEach((name, k) => {
    const mesh = firstMesh(M[name].scene);
    const geo = mesh.geometry.clone(); if (geo.attributes.color_1) { geo.setAttribute('color', geo.attributes.color_1); geo.deleteAttribute('color_1'); }
    const list = spots.filter((_, i) => i % 2 === k);
    const im = new THREE.InstancedMesh(geo, treeMat, list.length);
    const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), e = new THREE.Euler();
    list.forEach(([x, z, s], i) => {
      e.set((Math.random() - .5) * .06, Math.random() * 6.28, (Math.random() - .5) * .06); qq.setFromEuler(e);
      m4.compose(new THREE.Vector3(x, -0.05, z), qq, new THREE.Vector3(s, s * (0.9 + Math.random() * .35), s)); im.setMatrixAt(i, m4);
    });
    scene.add(im);
  });

  // звезда
  star = new THREE.Group();
  M.star.scene.traverse(o => {
    if (!o.isMesh) return;
    o.material = o.name === 'core'
      ? new THREE.MeshBasicMaterial({ color: '#fff4d8' })
      : phys({ color: GOLD, metalness: 1, roughness: 0.14, flatShading: true, envMap: envTex, envMapIntensity: 2.2, clearcoat: 0.6, clearcoatRoughness: 0.15, emissive: '#7a5210', emissiveIntensity: 0.45 });
  });
  const st = M.star.scene; st.rotation.x = Math.PI / 2; // в Blender звезда лежала, ставим «лицом» к нам
  star.add(st);
  starGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  starGlow.scale.setScalar(5.2); star.add(starGlow);
  starLight = new THREE.PointLight('#ffc874', 30, 14, 1.6); star.add(starLight);
  scene.add(star);

  // шары
  const ballSrc = M.bauble.scene;
  const tints = [['#c4141d', '#e2b85c'], ['#d9a640', '#fff0c8'], ['#0f4a35', '#e2b85c'], ['#c4141d', '#e2b85c'], ['#e9e3d4', '#c4141d'], ['#d9a640', '#c4141d'], ['#c4141d', '#e2b85c']];
  const where = [[-1.6, 3.9, 2.2], [2.3, 1.7, 1.2], [1.3, 3.4, -4.5], [-1.9, 2.3, -7.5], [1.7, 2.6, -11.5], [-1.4, 3.2, -15], [-2.6, 3.1, -20.5]];
  where.forEach((p, i) => {
    if (low && i % 2) return;
    const b = ballSrc.clone(true);
    const [c1, c2] = tints[i];
    b.traverse(o => {
      if (!o.isMesh) return;
      o.material = o.material.name === 'glass'
        ? phys({ color: c1, metalness: 0.35, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, envMap: envTex, envMapIntensity: 1.3 })
        : phys({ color: c2, metalness: 1, roughness: 0.25, envMap: envTex });
    });
    const s = 0.42 + (i % 3) * 0.12; b.scale.setScalar(s);
    b.position.set(...p); b.userData = { base: new THREE.Vector3(...p), ph: i * 1.7, sp: 0.4 + (i % 4) * 0.12 };
    scene.add(b); baubles.push(b);
  });

  // подарок на поляне
  gift = new THREE.Group();
  const g = M.gift.scene; g.rotation.y = Math.PI; // петля крышки назад
  g.traverse(o => {
    if (!o.isMesh) return;
    o.material = o.material.name === 'ribbon'
      ? phys({ color: '#d21a22', roughness: 0.32, sheen: 1, sheenColor: new THREE.Color('#ff8a7a'), envMap: envTex, envMapIntensity: .7 })
      : new THREE.MeshStandardMaterial({ color: '#0f4a35', roughness: 0.5, metalness: 0.1, envMap: envTex, envMapIntensity: .6 });
  });
  giftLid = g.getObjectByName('giftLid'); giftLid.userData.y = giftLid.position.y;
  gift.add(g); gift.scale.setScalar(1.25); gift.position.set(0, 0, -24); gift.rotation.y = -0.35;
  giftLight = new THREE.PointLight('#ffcf80', 0, 5, 1.5); giftLight.position.set(0, 0.7, 0); gift.add(giftLight);
  giftGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: '#ffd58a', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
  giftGlow.position.set(0, 0.95, 0); giftGlow.scale.setScalar(2.2); gift.add(giftGlow);
  scene.add(gift);

  // небо: мерцающие звёзды
  {
    const n = low ? 120 : lite ? 220 : 500, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, e = 0.15 + Math.random() * 1.2, r = 80; pos.set([Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r * 0.6 + 6, Math.sin(a) * Math.cos(e) * r - 20], i * 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sky = new THREE.Points(geo, new THREE.PointsMaterial({ map: dotTex, size: 0.9, color: '#fff2cf', transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    scene.add(sky);
  }

  // снег: падает в шейдере, без нагрузки на процессор
  {
    const n = low ? 140 : lite ? 320 : 2200, pos = new Float32Array(n * 3), rnd = new Float32Array(n);
    for (let i = 0; i < n; i++) { pos.set([(Math.random() - .5) * 30, Math.random() * 12, 12 - Math.random() * 46], i * 3); rnd[i] = Math.random(); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('r', new THREE.BufferAttribute(rnd, 1));
    snow = new THREE.Points(geo, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { t: { value: 0 }, map: { value: dotTex }, px: { value: Math.min(devicePixelRatio, 2) } },
      vertexShader: `attribute float r;uniform float t;uniform float px;varying float a;
        void main(){vec3 p=position;p.y=mod(p.y-t*(0.35+r*0.5),12.0)-0.5;p.x+=sin(t*0.6+r*20.0)*0.35;p.z+=cos(t*0.4+r*12.0)*0.2;
        vec4 mv=modelViewMatrix*vec4(p,1.0);gl_PointSize=min((12.0+r*20.0)*px/(-mv.z),28.0*px);a=clamp(1.0-(-mv.z)/26.0,0.0,1.0)*(0.45+r*0.55);gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `uniform sampler2D map;varying float a;void main(){vec4 c=texture2D(map,gl_PointCoord);gl_FragColor=vec4(vec3(1.0,0.98,0.94),c.a*a);}`
    }));
    scene.add(snow);
  }
}

// ---------- ключевые кадры камеры по секциям ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const plan = [
  { id: 'hero',  cam: V(0, 2.0, 9.5),   look: V(0, 2.7, 0),   star: V(0, 2.9, 0),     s: 1.45, open: 0 },
  { id: 'story', cam: V(1.2, 1.7, 3.6), look: V(-.5, 3.4, -8), star: V(-1.6, 4.9, -10), s: 1.0, open: 0 },
  { id: 'what',  cam: V(-.6, 1.5, -2.5), look: V(0, 2.5, -14), star: V(1.9, 4.3, -15),  s: 1.0, open: 0 },
  { id: 'count', cam: V(.3, 1.8, -8.5), look: V(0, 4.0, -17),  star: V(0, 4.6, -16.5), s: 1.5, open: 0 },
  { id: 'where', cam: V(2.6, 2.5, -16), look: V(-.2, 1.0, -24), star: V(-.4, 3.5, -24), s: .9, open: 0 },
  { id: 'gift',  cam: V(0, 2.5, -18.2), look: V(0, 0.75, -24),  star: V(0, 3.6, -24.4), s: .7, open: 0 },
  { id: 'end',   cam: V(0, 2.55, -18.5), look: V(0, 0.95, -24), star: V(0, 2.75, -24.1), s: .55, open: 1 },
];
function measure() {
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  keys = plan.map(k => {
    if (k.id === 'end') { const r = document.getElementById('reg'); return r ? Math.min(1, (r.getBoundingClientRect().top + scrollY) / max) : 1; }
    const el = document.getElementById(k.id);
    const box = el.parentElement.classList.contains('pin-spacer') ? el.parentElement : el;
    return Math.min(1, (box.getBoundingClientRect().top + scrollY) / max);
  });
  keys[keys.length - 2] = Math.min(keys[keys.length - 2], keys[keys.length - 1] - 0.01);
}
const ease = t => t * t * (3 - 2 * t);
function sample(p, out) {
  let i = 0; while (i < keys.length - 2 && p > keys[i + 1]) i++;
  const a = plan[i], b = plan[i + 1];
  const t = ease(THREE.MathUtils.clamp((p - keys[i]) / Math.max(1e-4, keys[i + 1] - keys[i]), 0, 1));
  out.cam.lerpVectors(a.cam, b.cam, t); out.look.lerpVectors(a.look, b.look, t); out.star.lerpVectors(a.star, b.star, t);
  out.s = a.s + (b.s - a.s) * t; out.open = a.open + (b.open - a.open) * t;
  return out;
}
const target = { cam: V(0, 0, 0), look: V(0, 0, 0), star: V(0, 0, 0), s: 1, open: 0 };

let dpr = Math.min(devicePixelRatio, low ? 1 : tier === 'mid' ? 1.15 : lite ? 1.35 : 2);
let frameMs = low ? 31 : 15; // 30 или 60 кадров в секунду
// холст по размеру «большого» экрана (100lvh): когда Safari прячет и показывает адресную строку,
// размер не меняется, буфер не очищается, и чёрной вспышки нет
let cw = 0, ch = 0;
function resize(force) {
  if (!renderer) return;
  const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
  if (!force && w === cw && h === ch) return;
  cw = w; ch = h;
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.fov = w / h < 0.8 ? 60 : w / h < 1.2 ? 50 : 42; camera.updateProjectionMatrix();
  if (star && keys.length) frame(); // сразу рисуем кадр, чтобы очищенный буфер не успел показаться
  // на широком экране звезда справа от заголовка, на телефоне по центру
  const wide = w / h > 1.1;
  plan[0].star.set(wide ? 3.3 : 0, wide ? 3.2 : 2.9, 0); plan[0].look.set(wide ? 0.9 : 0, 2.7, 0);
  // на узком экране звезда уходит выше текста, чтобы не мешать читать цитату и отсчёт
  plan[1].star.set(wide ? -1.6 : 1.3, wide ? 4.9 : 6.3, -10); plan[3].star.set(0, wide ? 4.6 : 6.4, -16.5);
}

const look = V(0, 0, 0);
function frame() {
  clock.update(); const dt = Math.min(clock.getDelta(), 0.05), t = clock.getElapsed();
  sample(state.p, target);
  const k = reduce ? 1 : 1 - Math.pow(0.0015, dt); // мягкое догоняние
  state.cam.lerp(target.cam, k); state.look.lerp(target.look, k); state.star.lerp(target.star, k);
  state.s += (target.s - state.s) * k; state.open += (target.open - state.open) * k;
  pointer.sx += (pointer.x - pointer.sx) * (1 - Math.pow(0.02, dt)); pointer.sy += (pointer.y - pointer.sy) * (1 - Math.pow(0.02, dt));

  camera.position.copy(state.cam).add(V(pointer.sx * 0.35, -pointer.sy * 0.2, 0));
  look.copy(state.look); camera.lookAt(look);

  spin += dt * (reduce ? 0 : 0.18);
  star.position.copy(state.star); star.position.y += Math.sin(t * 1.1) * 0.08;
  star.scale.setScalar(state.s);
  star.rotation.set(-pointer.sy * 0.3, Math.sin(t * 0.55) * 0.42 + pointer.sx * 0.45 + flip.y, spin);
  starGlow.material.opacity = 0.85 + Math.sin(t * 2.3) * 0.12;

  baubles.forEach(b => { const u = b.userData; b.position.y = u.base.y + Math.sin(t * u.sp + u.ph) * 0.18; b.rotation.y = t * u.sp * 0.6 + u.ph; b.rotation.z = Math.sin(t * u.sp + u.ph) * 0.12; });

  const o = state.open;
  // крышка подпрыгивает вверх и чуть наклоняется, а не улетает за коробку
  giftLid.position.y = giftLid.userData.y + o * 0.75;
  giftLid.rotation.x = -o * 0.38; giftLid.rotation.z = o * 0.12;
  giftLight.intensity = o * 9; giftGlow.material.opacity = o * 0.9;

  snow.material.uniforms.t.value = reduce ? 0 : t;
  sky.material.opacity = 0.75 + Math.sin(t * 0.8) * 0.15;
  renderer.render(scene, camera);
}

// ---------- запуск ----------
const pct = $('#pct'), loadPath = $('#load path');
const setP = f => { pct.textContent = Math.round(f * 100) + '%'; loadPath.style.setProperty('--d', 120 * (1 - f)); };

async function start() {
  let models = null;
  if (renderer) {
    try { models = await loadModels(setP); build(models); }
    catch (e) { console.error(e); document.documentElement.classList.add('fallback'); renderer = null; }
  }
  setP(1);
  resize();
  setupScroll();
  $('#load').classList.add('done');
  intro();
  if (renderer) {
    renderer.compile(scene, camera);
    let run = true;
    document.addEventListener('visibilitychange', () => { if (document.documentElement.classList.contains('fallback')) return; run = !document.hidden; if (run) { clock.update(); last = 0; requestAnimationFrame(loop); } });
    // на 120-герцовых экранах рисуем не чаще 60 раз в секунду; качество само подстраивается под скорость
    let last = 0, bad = 0, slow = 0, steps = 0; const gaps = [];
    let target = lite ? (low ? 33.3 : 16.7) : 16.7;
    const loop = now => {
      if (!run) return;
      requestAnimationFrame(loop);
      if (lite && now - last < frameMs) return;
      if (last) gaps.push(now - last);
      last = now; frame();
      // качество только понижаем и не чаще двух раз: частые переключения давали мигание.
      // Берём медиану, чтобы паузы самого браузера при прокрутке не сбивали замер.
      if (gaps.length === 60) {
        const med = gaps.sort((a, b) => a - b)[30]; gaps.length = 0;
        bad = med > target * 1.45 ? bad + 1 : 0;
        slow = low && med > 90 ? slow + 1 : 0; // выключаем 3D только на слабых Android и только если меньше ~11 кадров
        if (bad >= 2 && steps < 2 && dpr > 0.8) { bad = 0; steps++; dpr = Math.max(0.8, dpr - 0.2); resize(true); }
        // всё ещё не успевает: ровные 30 кадров лучше рваных 40–60, так фон не дёргается
        else if (bad >= 2 && lite && frameMs < 31) { bad = 0; frameMs = 31; target = 33.3; }
        else if (slow >= 3) { // совсем слабый телефон: выключаем 3D, остаётся красивый статичный фон
          run = false; document.documentElement.classList.add('fallback');
        }
      }
    };
    requestAnimationFrame(loop);
  }
}

function intro() {
  if (reduce) return;
  gsap.from('h1 .ch', { yPercent: 110, rotate: 8, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.045, delay: 0.15 });
  gsap.from(['.kick', '.sub', '.hero-cta', 'header'], { y: 24, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.12, delay: 0.55 });
}

function setupScroll() {
  ST.create({ start: 0, end: 'max', onUpdate: s => { state.p = s.progress; } });
  if (!reduce) {
    // заголовок уходит вверх с разной скоростью букв
    // на телефоне текст едет вместе со страницей без дополнительных сдвигов: так он не дрожит при прокрутке
    if (!lite) gsap.to('h1 .ch', { yPercent: i => -40 - (i % 4) * 25, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
    if (!lite) gsap.to('.sub, .kick, .hero-cta', { opacity: 0, y: -40, ease: 'none', scrollTrigger: { trigger: '#hero', start: '35% top', end: '85% top', scrub: true } });
    gsap.from('.two p', { y: 50, opacity: 0, stagger: 0.15, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.two', start: 'top 85%' } });
    // «Что будет»: горизонтальная лента, закреплённая на экране
  }
  if (!reduce && !lite) {
    const track = $('#track');
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#what', start: 'top top', end: () => '+=' + (dist() + innerHeight * 0.4), pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 } });
    gsap.utils.toArray('.card').forEach((c, i) => gsap.from(c, { rotate: 4 - i * 1.5, y: 60, ease: 'none', scrollTrigger: { trigger: '#what', start: 'top 80%', end: 'top top', scrub: true } }));
  }
  if (!reduce) {
    // цифры отсчёта и дата
    gsap.from('.clock div', { y: 80, opacity: 0, stagger: 0.08, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '#count', start: 'top 65%' } });
    gsap.from('.date', { xPercent: -12, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '#where', start: 'top 70%' } });
    gsap.from('.addr > *', { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '#where', start: 'top 60%' } });
    // «Кто мы» и вопросы: спокойное появление
    gsap.from('.ab-top', { clipPath: 'inset(0 100% 0 0)', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '#about', start: 'top 80%' } });
    gsap.from('.ab-big', { y: 70, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.ab-big', start: 'top 85%' } });
    gsap.from('.ab-txt, .ab-facts li', { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.ab-row', start: 'top 88%' } });
    gsap.from('.qa li', { y: 34, opacity: 0, stagger: 0.07, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.qa', start: 'top 85%' } });
  }
  ST.addEventListener('refresh', measure);
  ST.refresh();
  measure();
  addEventListener('resize', () => resize());
}

// после регистрации звезда делает оборот
addEventListener('gt:reg', () => { if (star) { gsap.to(flip, { y: '+=' + Math.PI * 4, duration: 2.4, ease: 'expo.out' }); } });
// указатель: камера и звезда следуют за ним; тап по звезде раскручивает её
addEventListener('pointermove', e => { pointer.x = e.clientX / innerWidth * 2 - 1; pointer.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });
const ray = new THREE.Raycaster();
addEventListener('pointerdown', e => {
  if (!star || e.target.closest('a,button')) return;
  ray.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: -(e.clientY / innerHeight * 2 - 1) }, camera);
  if (ray.intersectObject(star, true).length) { gsap.to(flip, { y: '+=' + Math.PI * 2, duration: 1.6, ease: 'expo.out' }); gsap.fromTo(starGlow.scale, { x: 8, y: 8 }, { x: 5.2, y: 5.2, duration: 1.2, ease: 'elastic.out(1,0.4)' }); }
});

// кнопки слегка тянутся к курсору
if (!mobile && !reduce) document.querySelectorAll('.btn').forEach(b => {
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4 }); });
  b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,0.4)' }));
});

start();
}
