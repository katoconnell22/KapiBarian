import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const PAL = { cream:'#FBF3E4', ink:'#3B2A20', yuzu:'#F4A72C', yuzu2:'#E8862E', maple:'#D9603B', meadow:'#8DBF5A', pine:'#3F7A4F', teal:'#7FCFC4', river:'#2F6F8F', sakura:'#F2A7BE', caramel:'#C98A55', glitch:'#8B5CF6' };

const loader = new GLTFLoader();
const U = p => p.replace(/\.glb$/, '.json');   // models are stored as glTF JSON
const texLoader = new THREE.TextureLoader();
const cache = new Map();
const texCache = new Map();
// Lil Gator look: two-tone cel shading, no outlines
const gradTex = (() => { const t = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 255, 255, 255, 255]), 2, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
export function toon(m) {
  const t = new THREE.MeshToonMaterial({ color: m.color ? m.color.clone() : 0xffffff, map: m.map || null, gradientMap: gradTex, transparent: m.transparent, opacity: m.opacity, side: m.side });
  t.name = m.name; return t;
}
export const colliders = [];   // {x,z,r}
export const animated = [];    // functions(t,dt)

function prepKenney(root) {
  root.traverse(o => {
    if (o.isMesh) {
      o.castShadow = true; o.receiveShadow = true;
      const m = o.material;
      if (m) { if (m.map) { m.map.magFilter = THREE.NearestFilter; m.map.minFilter = THREE.NearestFilter; m.map.generateMipmaps = false; } o.material = toon(m); }
    }
  });
}

// Models are stored as {"glb": base64} JSON so they load as same-origin data (the page host blocks data: URLs).
async function loadModel(p, tries = 3) {
  let r; try { r = await fetch(U(p)); } catch (e) { r = null; }
  if (!r || !r.ok) { if (tries > 1) { await new Promise(s => setTimeout(s, 600)); return loadModel(p, tries - 1); } throw new Error('model ' + p); }
  const b64 = (await r.json()).glb, bin = atob(b64), buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  return new Promise((res, rej) => loader.parse(buf.buffer, p.substring(0, p.lastIndexOf('/') + 1), res, rej));
}
export async function preload(paths, onProgress) {
  let done = 0;
  // a model that still fails after retries is skipped (place() then returns an empty group), so one bad file never blocks the game
  await Promise.all(paths.map(async p => { try { const g = await loadModel(p); prepKenney(g.scene); cache.set(p, g.scene); } catch (e) { console.warn('[kapi] skipped', p); } done++; onProgress && onProgress(done / paths.length); }));
}

function variantTex(path) {
  if (!texCache.has(path)) {
    const t = texLoader.load(path);
    t.flipY = false; t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
    texCache.set(path, t);
  }
  return texCache.get(path);
}

// place a Kenney model. opts: x,z,y,ry,s (uniform or [x,y,z]), tex: variant colormap name, col: collider radius
export function place(scene, path, o = {}) {
  const src = cache.get(path);
  if (!src) { console.warn('not loaded', path); const g = new THREE.Group(); scene.add(g); return g; }
  const m = src.clone(true);
  const s = o.s ?? 1;
  if (Array.isArray(s)) m.scale.set(...s); else m.scale.setScalar(s);
  m.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0);
  m.rotation.y = o.ry ?? 0;
  if (o.tex) {
    const dir = path.substring(0, path.lastIndexOf('/'));
    const t = variantTex(`${dir}/Textures/colormap-${o.tex}.png`);
    m.traverse(c => { if (c.isMesh) { c.material = c.material.clone(); c.material.map = t; } });
  }
  if (o.tint) m.traverse(c => { if (c.isMesh) { c.material = c.material.clone(); c.material.color.set(o.tint); } });
  if (o.noShadow) m.traverse(c => { if (c.isMesh) c.castShadow = false; });
  scene.add(m);
  if (o.col) colliders.push({ x: m.position.x, z: m.position.z, r: o.col });
  return m;
}

// ---------- capybaras ----------
const CAPY = 'assets/capybara.glb';
const KAPI = 'assets/kapi_agent.glb';
const HERO = 'assets/kapi_hero.glb';   /* 28 Nov: Kapi in the super suit (Kat's model: banana hat, red glasses, cape, purple jacket, AF star) */   // Kapi the agent (new model, 27 Nov): navy jacket, shirt, ID card, banana badge
const MONKEY = 'assets/monkey_agent.glb';   // Mr. Monkey (new model drawn by the team, 28 Nov): overalls, goggles, banana tie
export async function loadCapy() {
  const [g, k, m, h] = await Promise.all([loadModel(CAPY), loadModel(KAPI).catch(() => null), loadModel(MONKEY).catch(() => null), loadModel(HERO).catch(() => null)]);
  cache.set(CAPY, g.scene); if (k) cache.set(KAPI, k.scene); if (m) cache.set(MONKEY, m.scene); if (h) cache.set(HERO, h.scene);
}
export const monkeyModel = () => cache.get(MONKEY) || null;
// split the feet off a mesh (triangles whose centre is below y0) so they can swing when walking
function splitFeet(mesh, y0, parent, limbs) {
  const g = mesh.geometry, P = g.attributes.position, I = g.index.array, keep = [], L = [], R = [];
  for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2]; const cy = (P.getY(a) + P.getY(b) + P.getY(c)) / 3, cx = (P.getX(a) + P.getX(b) + P.getX(c)) / 3;
    (cy < y0 ? (cx < 0 ? L : R) : keep).push(a, b, c); }
  if (!L.length || !R.length) return;
  g.setIndex(keep);
  [[L, 'legL', -1], [R, 'legR', 1]].forEach(([ix, key, sx]) => { const gg = g.clone(); gg.setIndex(ix); gg.computeBoundingBox();
    const bb = gg.boundingBox, piv = new THREE.Group(); piv.position.set((bb.min.x + bb.max.x) / 2, y0 + 0.04, (bb.min.z + bb.max.z) / 2); parent.add(piv);
    const m = new THREE.Mesh(gg, mesh.material); m.position.copy(piv.position).negate(); m.castShadow = true; piv.add(m); limbs[key] = piv; });
}
function makeKapiAgent(look) {
  const inner = cache.get(KAPI).clone(true), limbs = {};
  const recol = { jacket: look.polo, cuff: look.trim, trim: look.trim };
  inner.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = false;
    const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gradTex });
    m.name = o.material.name === 'eye' ? 'Eye' : o.material.name;
    if (recol[o.material.name]) { m.vertexColors = false; m.color.set(recol[o.material.name]); }
    o.material = m; });
  if (look.hideCard) ['card', 'card_frame', 'clip', 'card_strip', 'bban_brown', 'bban_y1', 'bban_y2', 'bban_hl'].forEach(n => { const o = inner.getObjectByName(n); if (o) o.visible = false; });
  const fur = inner.getObjectByName('fur'); if (fur) { fur.geometry = fur.geometry.clone(); splitFeet(fur, 0.13, inner, limbs); }
  const root = new THREE.Group(), body = new THREE.Group(); body.add(inner); root.add(body);
  inner.scale.setScalar((look.scale ?? 1) * 1.0);
  const fb = new THREE.Box3().setFromObject(inner);
  root.userData = { limbs, body, phase: Math.random() * 6, walk: 0, height: fb.max.y, inner, kapi: true };
  return root;
}

/* the super suit model: same size as Kapi, toon shaded, outline shells kept black, shoes on pivots so the feet swing when walking */
function makeKapiHero(look) {
  const inner = cache.get(HERO).clone(true), limbs = {};
  inner.traverse(o => { if (!o.isMesh) return; const om = o.material, n = om.name || '';
    if (/contour/.test(n) || /contour/.test(o.name)) { o.material = new THREE.MeshBasicMaterial({ color: om.color || 0x000000, side: om.side }); o.castShadow = false; return; }
    const m = new THREE.MeshToonMaterial({ color: om.color, map: om.map || null, vertexColors: !!o.geometry.attributes.color, gradientMap: gradTex, side: om.side, transparent: om.opacity < 1 || om.transparent && /glass/.test(n), opacity: om.opacity, depthWrite: !(om.opacity < 1) });
    if (om.emissive) m.emissive = om.emissive; m.name = n === 'eye' ? 'Eye' : n; o.material = m; o.castShadow = true; o.receiveShadow = false; });
  const root = new THREE.Group(), body = new THREE.Group(); body.add(inner); root.add(body);
  // fit to Kapi's height, feet on the ground
  inner.updateMatrixWorld(true); let bb = new THREE.Box3().setFromObject(inner);
  const kh = cache.has(KAPI) ? new THREE.Box3().setFromObject(cache.get(KAPI)).max.y : 1.56;
  inner.scale.multiplyScalar(kh * 1.1 * (look.scale ?? 1) / (bb.max.y - bb.min.y)); inner.updateMatrixWorld(true); bb = new THREE.Box3().setFromObject(inner);
  inner.position.y -= bb.min.y; inner.position.x -= (bb.min.x + bb.max.x) / 2; inner.updateMatrixWorld(true);
  // shoes (shoe, sole, laces, collar and their outlines): one pivot per foot at the ankle
  const feet = { '-1': [], '1': [] }; inner.traverse(o => { const mm = o.isMesh && /^(shoe|sole|lace|shoe_collar)_(-?1)(_|$)/.exec(o.name); if (mm) feet[mm[2]].push(o); });
  [['-1', 'legL'], ['1', 'legR']].forEach(([k, key]) => { if (!feet[k].length) return; const b = new THREE.Box3(); feet[k].forEach(o => b.expandByObject(o));
    const piv = new THREE.Group(); piv.position.set((b.min.x + b.max.x) / 2, b.max.y, (b.min.z + b.max.z) / 2); body.add(piv); piv.updateMatrixWorld(true);
    feet[k].forEach(o => piv.attach(o)); limbs[key] = piv; });
  /* 28 Nov: when a camera is right behind Kapi's head (talk and battle shots), it sits inside the cape and shows its lining
     as a strip; hide the cape for that camera only. The check runs on a body mesh that is always drawn. */
  const capeM = [], wp = new THREE.Vector3(); let torso = null;
  inner.traverse(o => { if (!o.isMesh) return; if (/cape/.test(o.name) || /cape/.test(o.material.name)) capeM.push(o); else if (!torso && /torso|jacket/.test(o.name + o.material.name)) torso = o; });
  if (torso && capeM.length) torso.onBeforeRender = (r, sc, cam) => { root.getWorldPosition(wp); wp.y += 0.9; const show = cam.position.distanceTo(wp) > 1.9; capeM.forEach(o => { o.visible = show; }); };
  const fb = new THREE.Box3().setFromObject(root);
  root.userData = { limbs, body, phase: Math.random() * 6, walk: 0, height: fb.max.y, inner, kapi: true, hero: true };
  return root;
}

const BACKPACK = ['Backpack', 'Backpack flap', 'Backpack pocket', 'Backpack handle', 'Shoulder straps', 'Backpack clasp'];   // the left paw ('Strap holding paw') stays: it is the only paw on that arm
const CREST = ['Agency chest crest', 'Chest crest sun', 'Chest crest rays'];

// look: {polo, trim, collar, scarf, bag, hideBag, hideCrest, hideScarf, scale}
export { gradTex };
export function makeCapy(look = {}) {
  if (look.hero && cache.has(HERO)) return makeKapiHero(look);
  if (look.kapi && cache.has(KAPI)) return makeKapiAgent(look);
  const src = cache.get(CAPY);
  const inner = src.clone(true);
  const recol = {
    'River polo': look.polo, 'Polo trim': look.trim, 'Logo navy': look.trim, 'Collar teal': look.collar, 'Mint piping': look.collar,
    'Zest': look.scarf, 'ZestDark': look.scarfDark, 'ZestLight': look.scarfLight,
    'Bag': look.bag, 'Flap': look.bagLight, 'BagPocket': look.bagLight, 'Pine': look.bag, 'DeepPine': look.bagDark, 'Webbing': look.bagDark,
    'Fur': look.fur, 'Muzzle': look.muzzle, 'Blush': look.blush ?? '#F58C96',
  };
  inner.traverse(o => {
    if (o.isMesh) {
      o.castShadow = true; o.receiveShadow = false;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      const nm = mats.map(m => { const c = toon(m); if (recol[m.name]) c.color.set(recol[m.name]); return c; });
      if (mats.some(m => m.name === 'Brown contour')) o.visible = false;
      o.material = Array.isArray(o.material) ? nm : nm[0];
    }
  });
  const hide = [...(look.hideBag ? BACKPACK : []), ...(look.hideCrest ? CREST : []), ...(look.hideScarf ? ['Scarf collar', 'Scarf bib', 'Scarf knot', 'Scarf tails'] : [])];
  const hideN = hide.map(n => n.replace(/\s/g, '_'));
  inner.traverse(o => { if (hide.includes(o.name) || hideN.includes(o.name)) o.visible = false; });

  // pivots for limbs
  const limbs = {};
  const mk = (names, key, topFrac) => {
    const nodes = names.map(n => inner.getObjectByName(n) || inner.getObjectByName(n.replace(/\s/g, '_'))).filter(Boolean);
    if (!nodes.length) return;
    const box = new THREE.Box3(); nodes.forEach(n => box.expandByObject(n));
    const c = box.getCenter(new THREE.Vector3());
    const piv = new THREE.Group(); piv.position.set(c.x, box.max.y - (box.max.y - box.min.y) * topFrac, c.z);
    nodes[0].parent.add(piv);
    nodes.forEach(n => { n.position.sub(piv.position); piv.add(n); });
    limbs[key] = piv;
  };
  mk(['Leg R'], 'legR', 0.15); mk(['Leg L'], 'legL', 0.15);
  mk(['Arm R'], 'armR', 0.12); mk(['Arm L', 'Strap holding paw'], 'armL', 0.12);

  // chibi proportions: bigger head, slightly smaller body (cuter)
  const headN = ['Head', 'Ears', 'Face', 'Crown_tuft', 'Snout', 'Snout_details'].map(n => inner.getObjectByName(n)).filter(Boolean);
  if (headN.length && look.chibi !== false) {
    const hb = new THREE.Box3(); headN.forEach(n => hb.expandByObject(n));
    const hc = hb.getCenter(new THREE.Vector3());
    const hp = new THREE.Group(); hp.position.set(hc.x, hb.min.y + (hb.max.y - hb.min.y) * 0.18, hc.z);
    headN[0].parent.add(hp); headN.forEach(n => { n.position.sub(hp.position); hp.add(n); });
    hp.scale.setScalar(look.head ?? 1.15); limbs.head = hp;
    const face = hp.getObjectByName('Face');
    if (face) { const fb2 = new THREE.Box3().setFromObject(face); const fc = fb2.getCenter(new THREE.Vector3()); hp.worldToLocal(fc);
      const fp = new THREE.Group(); fp.position.copy(fc); hp.add(fp); face.position.sub(fc); fp.add(face); fp.scale.setScalar(1.0); }
  }
  const root = new THREE.Group();
  const body = new THREE.Group(); body.add(inner); root.add(body);
  const sc = (look.scale ?? 1) * 0.72;
  inner.scale.setScalar(sc);
  const fb = new THREE.Box3().setFromObject(inner);
  root.userData = { limbs, body, phase: Math.random() * 6, walk: 0, height: fb.max.y, inner };
  return root;
}

export function animateCapy(c, dt, moving, t) {
  const u = c.userData;
  u.walk += (moving ? 1 : -1) * dt * 6; u.walk = Math.min(1, Math.max(0, u.walk));
  u.phase += dt * (moving ? 11 : 2);
  const sw = Math.sin(u.phase) * 0.7 * u.walk;
  const L = u.limbs;
  if (L.legR) L.legR.rotation.x = sw; if (L.legL) L.legL.rotation.x = -sw;
  if (L.armR) L.armR.rotation.x = -sw * 0.8; if (L.armL) L.armL.rotation.x = sw * 0.8;
  u.body.position.y = Math.abs(Math.sin(u.phase)) * 0.06 * u.walk;
  u.body.rotation.z = Math.sin(u.phase) * (u.kapi ? 0.07 : 0.04) * u.walk;
  if (L.head) L.head.rotation.z = Math.sin(t * 1.6 + u.phase) * 0.04 * (1 - u.walk) + Math.sin(u.phase) * 0.05 * u.walk;
  const br = 1 + Math.sin(t * 2 + u.phase) * 0.012 * (1 - u.walk);
  u.body.scale.set(1, br, 1);
}

export function hat(c, obj, y = 0.02, s = 1) {
  const u = c.userData;
  obj.position.set(0, u.height * 0.98 + y, -0.02);
  obj.scale.multiplyScalar(s);
  u.body.add(obj);
  return obj;
}

// ---------- environment helpers ----------
export function path(scene, pts, w = 1.6, color = '#E8CFA0') {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1])));
  const N = pts.length * 14, pos = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = curve.getPoint(t), tg = curve.getTangent(t);
    const nx = -tg.z, nz = tg.x, ww = w * (0.92 + 0.08 * Math.sin(i * 1.7));
    pos.push(p.x + nx * ww / 2, 0.012, p.z + nz * ww / 2, p.x - nx * ww / 2, 0.012, p.z - nz * ww / 2);
    if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshToonMaterial({ color, gradientMap: gradTex, side: THREE.DoubleSide }));
  m.receiveShadow = true; scene.add(m);
  // round caps
  [pts[0], pts[pts.length - 1]].forEach(p => { const d = new THREE.Mesh(new THREE.CircleGeometry(w / 2, 20), m.material); d.rotation.x = -Math.PI / 2; d.position.set(p[0], 0.012, p[1]); d.receiveShadow = true; scene.add(d); });
  return m;
}

export function steam(scene, x, z, r) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const g = cv.getContext('2d'); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(cv);
  const puffs = [];
  for (let i = 0; i < 26; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 }));
    s.layers.set(1); scene.add(s);
    puffs.push({ s, t: Math.random() * 4, a: Math.random() * 6.28, d: Math.random() * r });
  }
  animated.push((t, dt) => puffs.forEach(p => {
    p.t += dt; if (p.t > 4) { p.t = 0; p.a = Math.random() * 6.28; p.d = Math.random() * r; }
    const k = p.t / 4;
    p.s.position.set(x + Math.cos(p.a) * p.d + Math.sin(t + p.a) * 0.2, 0.5 + k * 2.6, z + Math.sin(p.a) * p.d);
    const sc = 0.6 + k * 1.6; p.s.scale.set(sc, sc, sc);
    p.s.material.opacity = Math.sin(k * Math.PI) * 0.38;
  }));
}

export function signBoard(scene, text, x, y, z, ry = 0, w = 2.4, bg = '#FBF3E4') {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
  const g = cv.getContext('2d');
  const draw = () => {
    g.fillStyle = bg; g.fillRect(0, 0, 512, 128);
    g.strokeStyle = PAL.ink; g.lineWidth = 12; g.strokeRect(6, 6, 500, 116);
    g.fillStyle = PAL.ink; g.font = '700 56px Mali, Sarabun, sans-serif'; const fs = Math.min(56, 56 * 450 / g.measureText(text).width); g.font = `700 ${fs}px Mali, Sarabun, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 256, 68); tex.needsUpdate = true;
  };
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  draw(); document.fonts && document.fonts.ready.then(draw);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshToonMaterial({ map: tex, gradientMap: gradTex, side: THREE.DoubleSide }));
  m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; scene.add(m);
  return m;
}

// ---------- ink outline post process ----------
export function makeOutline(renderer) {
  const rtC = new THREE.WebGLRenderTarget(1, 1, { samples: 4, type: THREE.HalfFloatType });
  const rtN = new THREE.WebGLRenderTarget(1, 1);
  rtN.depthTexture = new THREE.DepthTexture(1, 1); rtN.depthTexture.type = THREE.UnsignedIntType;
  const normalMat = new THREE.MeshNormalMaterial();
  const mat = new THREE.ShaderMaterial({
    uniforms: { tC: { value: rtC.texture }, tN: { value: rtN.texture }, tD: { value: rtN.depthTexture }, res: { value: new THREE.Vector2(1, 1) }, near: { value: 0.1 }, far: { value: 200 }, ink: { value: new THREE.Color(PAL.ink) }, px: { value: 1.4 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `
      uniform sampler2D tC,tN,tD; uniform vec2 res; uniform float near,far,px; uniform vec3 ink; varying vec2 vUv;
      float lin(float d){ float z=d*2.-1.; return (2.*near*far)/(far+near-z*(far-near)); }
      void main(){
        vec2 o=px/res; vec4 col=texture2D(tC,vUv);
        float d0=lin(texture2D(tD,vUv).x); vec3 n0=texture2D(tN,vUv).xyz*2.-1.;
        float de=0., ne=0.;
        vec2 offs[4]; offs[0]=vec2(o.x,0.); offs[1]=vec2(-o.x,0.); offs[2]=vec2(0.,o.y); offs[3]=vec2(0.,-o.y);
        for(int i=0;i<4;i++){ float d=lin(texture2D(tD,vUv+offs[i]).x); de=max(de,d0-d); vec3 n=texture2D(tN,vUv+offs[i]).xyz*2.-1.; ne=max(ne,1.-dot(n0,n)); }
        float e=max(smoothstep(0.035,0.07,de/d0), smoothstep(0.35,0.6,ne)*step(d0,far*0.9));
        vec3 c=col.rgb; float lu=dot(c,vec3(.299,.587,.114)); c=mix(vec3(lu),c,1.1)*1.02;
        gl_FragColor=vec4(mix(c,ink,e*0.82),1.);
        #include <colorspace_fragment>
      }`,
    depthTest: false, depthWrite: false,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  const qScene = new THREE.Scene(); qScene.add(quad);
  const qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  return {
    setSize(w, h, dpr) { rtC.setSize(w * dpr, h * dpr); rtN.setSize(w * dpr, h * dpr); rtN.depthTexture.image.width = w * dpr; rtN.depthTexture.image.height = h * dpr; mat.uniforms.res.value.set(w * dpr, h * dpr); mat.uniforms.px.value = 1.1 * dpr; },
    render(scene, camera) {
      mat.uniforms.near.value = camera.near; mat.uniforms.far.value = camera.far;
      const bg = scene.background; const fog = scene.fog;
      camera.layers.disable(1);
      scene.overrideMaterial = normalMat; scene.background = null;
      renderer.setRenderTarget(rtN); renderer.setClearColor(0x8080ff, 1); renderer.clear(); renderer.render(scene, camera);
      scene.overrideMaterial = null; scene.background = bg; scene.fog = fog;
      camera.layers.enable(1);
      renderer.shadowMap.needsUpdate = true;
      renderer.setRenderTarget(rtC); renderer.render(scene, camera);
      renderer.setRenderTarget(null); renderer.render(qScene, qCam);
    }
  };
}

// Painted sky dome + slow drifting clouds (gives outdoor scenes life; colours stay in the palette)
export function skyAndClouds(scene, top = '#8FD0E6', bottom = '#FFF1DC', n = 9, y = 16) {
  const cv = document.createElement('canvas'); cv.width = 8; cv.height = 256; const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.3, top); gr.addColorStop(0.42, bottom); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, 8, 256);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(110, 24, 16), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.renderOrder = -1; scene.add(dome);
  const M = new THREE.MeshToonMaterial({ color: '#FFFFFF', gradientMap: gradTex });
  const clouds = [];
  for (let i = 0; i < n; i++) {
    const c = new THREE.Group(); const k = 3 + (i % 3);
    for (let j = 0; j < k; j++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1.2 + ((i + j) % 3) * 0.5, 10, 8), M); s.position.set(j * 1.4 - k * 0.7, ((j * 7) % 3) * 0.3, ((j * 5) % 3) * 0.4); s.scale.y = 0.65; c.add(s); }
    const a = i / n * Math.PI * 2; c.position.set(Math.cos(a) * (30 + (i % 3) * 8), y + (i % 4) * 2.2, Math.sin(a) * (30 + (i % 3) * 8)); c.scale.setScalar(1.2 + (i % 3) * 0.4);
    scene.add(c); clouds.push({ c, a, r: 30 + (i % 3) * 8 });
  }
  return { dome, update: (t, center) => { dome.position.set(center.x, -38, center.z); clouds.forEach((o, i) => { const a = o.a + t * 0.006; o.c.position.x = center.x * 0.6 + Math.cos(a) * o.r; o.c.position.z = center.z * 0.6 + Math.sin(a) * o.r; }); } };
}

// ---------- Thai shophouse street kit (round 7: warmer, more Southeast Asian streets) ----------
// A row of 2-storey shophouses (ตึกแถว): roller shutters or open shop fronts, striped awnings, Thai shop signs,
// balconies with plants, AC units, and tangled power lines with bunting between poles.
const canvasTex = (w, h, paint) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); paint(g, w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
const tm = (c, map) => new THREE.MeshToonMaterial({ color: c, map: map || null, gradientMap: gradTex });
const SHUTTER = canvasTex(64, 128, (g, w, h) => { g.fillStyle = '#B9C2C4'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { g.fillStyle = '#9EA8AB'; g.fillRect(0, y, w, 3); } g.fillStyle = '#7E878A'; g.fillRect(28, h - 14, 8, 6); });
const AWN = cols => canvasTex(128, 32, (g, w, h) => { const n = 8; for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(i * w / n, 0, w / n, h); } });
const SHOPS = [['ร้านกาแฟโบราณ', '#3F7A4F'], ['ข้าวมันไก่', '#D9603B'], ['ร้านทอง', '#C9302C'], ['ร้านยา', '#2F6F8F'], ['ซ่อมมือถือ', '#E8862E'], ['ก๋วยเตี๋ยวเรือ', '#8A5A3B'], ['โชห่วย', '#6B4FA0'], ['ร้านตัดผม', '#2E8B7E'], ['ขนมไทย', '#D9487A'], ['ร้านผ้า', '#5B7DB1']];
const WALLS = ['#F3D9A8', '#E9B8A0', '#CFE0C3', '#F6E7C1', '#D8C3E0', '#BFD8E3', '#F2C48D', '#E6D4B8'];
function shopSign(text, col) {
  const map = canvasTex(512, 128, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = '#FFF6E0'; g.fillRect(8, 8, w - 16, h - 16); g.fillStyle = col; const fs = Math.min(70, 70 * 440 / Math.max(1, text.length * 34)); g.font = `700 ${fs}px Mali, Sarabun, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4); });
  document.fonts && document.fonts.ready.then(() => { const g = map.image.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, 512, 128); g.fillStyle = '#FFF6E0'; g.fillRect(8, 8, 496, 112); g.fillStyle = col; g.font = '700 64px Mali, Sarabun, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const fs = Math.min(64, 64 * 460 / g.measureText(text).width); g.font = `700 ${fs}px Mali, Sarabun, sans-serif`; g.fillText(text, 256, 68); map.needsUpdate = true; });
  return map;
}
export function shophouses(scene, { x = 0, z = 0, ry = 0, n = 5, seed = 1, w = 3.2 } = {}) {
  const row = new THREE.Group(); row.position.set(x, 0, z); row.rotation.y = ry; scene.add(row);
  let s = seed; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const box = (gw, gh, gd, mat, px, py, pz, parent = row) => { const m = new THREE.Mesh(new THREE.BoxGeometry(gw, gh, gd), mat); m.position.set(px, py, pz); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  for (let i = 0; i < n; i++) {
    const cx = (i - (n - 1) / 2) * w, wall = WALLS[Math.floor(rnd() * WALLS.length)], shop = SHOPS[Math.floor(rnd() * SHOPS.length)], open = rnd() < 0.55;
    box(w - 0.06, 5.0, 3, tm(wall), cx, 2.5, -1.5);                                       // body
    box(w, 0.25, 3.2, tm('#FFF6E0'), cx, 2.45, -1.5);                                       // floor ledge
    box(w + 0.02, 0.3, 3.1, tm('#EADBC0'), cx, 5.1, -1.5);                                  // parapet
    if (open) { box(w - 0.5, 2.1, 0.1, tm('#5A3E2E'), cx, 1.05, 0.02); box(w - 0.8, 0.7, 0.5, tm('#C98B54'), cx, 0.35, 0.35); for (let k = 0; k < 3; k++) box(0.28, 0.22, 0.28, tm(['#F4A72C', '#D9603B', '#8DBF5A'][k]), cx - 0.6 + k * 0.6, 0.82, 0.35); }
    else box(w - 0.5, 2.1, 0.08, tm('#ffffff', SHUTTER), cx, 1.05, 0.04);                      // roller shutter
    const aw = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, 0.9), new THREE.MeshToonMaterial({ map: AWN(rnd() < 0.5 ? ['#D9603B', '#FFF6E0'] : ['#3F7A4F', '#FFF6E0']), gradientMap: gradTex, side: THREE.DoubleSide }));
    aw.position.set(cx, 2.15, 0.42); aw.rotation.x = -1.0; aw.castShadow = true; row.add(aw);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.4, (w - 0.4) / 4), new THREE.MeshToonMaterial({ map: shopSign(shop[0], shop[1]), gradientMap: gradTex })); sg.position.set(cx, 2.82, 0.06); row.add(sg);
    // upper floor: window, balcony rail, plants, AC unit
    box(w - 1.2, 1.2, 0.06, tm('#7FB3C8'), cx, 3.8, 0.02); box(w - 1.0, 0.1, 0.1, tm('#FFF6E0'), cx, 4.45, 0.05);
    box(w - 0.4, 0.08, 0.55, tm('#EADBC0'), cx, 3.05, 0.27); for (let k = -3; k <= 3; k++) box(0.04, 0.45, 0.04, tm('#5E4030'), cx + k * (w - 0.5) / 6, 3.3, 0.52); box(w - 0.4, 0.05, 0.05, tm('#5E4030'), cx, 3.52, 0.52);
    if (rnd() < 0.7) for (let k = 0; k < 2; k++) { const px = cx + (k ? 0.7 : -0.8); box(0.26, 0.22, 0.26, tm('#C4693F'), px, 3.2, 0.3); const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 0), tm('#5E9E4A')); leaf.position.set(px, 3.45, 0.3); row.add(leaf); }
    if (rnd() < 0.6) { box(0.7, 0.45, 0.35, tm('#EDEDE6'), cx + w / 2 - 0.6, 4.6, 0.18); }
  }
  return row;
}
// power poles with sagging wires and triangle bunting (ธงราว) between two points
export function streetWires(scene, a, b, { y = 5.4, bunting = true, poles = true } = {}) {
  const A = new THREE.Vector3(a[0], y, a[1]), B = new THREE.Vector3(b[0], y, b[1]);
  if (poles) [A, B].forEach(p => { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, y + 0.4, 8), tm('#9A9A92')); pole.position.set(p.x, (y + 0.4) / 2, p.z); pole.castShadow = true; scene.add(pole); const arm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.06), tm('#7E7E76')); arm.position.set(p.x, y + 0.1, p.z); scene.add(arm); });
  const wire = (dy, sag, off) => { const pts = []; for (let i = 0; i <= 24; i++) { const k = i / 24; pts.push(new THREE.Vector3(A.x + (B.x - A.x) * k + off, y + dy - Math.sin(k * Math.PI) * sag, A.z + (B.z - A.z) * k)); } scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#2E2A26' }))); return pts; };
  wire(0.1, 0.5, -0.3); wire(0.1, 0.65, 0.3); wire(-0.1, 0.8, 0);
  if (!bunting) return;
  const pts = wire(-0.6, 0.7, 0), cols = ['#D9603B', '#F4A72C', '#7FCFC4', '#F2A7BE', '#8DBF5A', '#5B7DB1'];
  const tri = new THREE.Shape(); tri.moveTo(-0.13, 0); tri.lineTo(0.13, 0); tri.lineTo(0, -0.3); tri.lineTo(-0.13, 0);
  const flags = [];
  for (let i = 1; i < pts.length - 1; i++) { const f = new THREE.Mesh(new THREE.ShapeGeometry(tri), new THREE.MeshToonMaterial({ color: cols[i % cols.length], gradientMap: gradTex, side: THREE.DoubleSide })); f.position.copy(pts[i]); f.lookAt(f.position.x + (B.z - A.z), f.position.y, f.position.z - (B.x - A.x)); scene.add(f); flags.push(f); }
  animated.push(t => flags.forEach((f, i) => { f.rotation.z = Math.sin(t * 2.2 + i * 0.7) * 0.12; }));
}
// hanging red Chinese-Thai lanterns
export function lanterns(scene, a, b, y = 4.6, n = 6) {
  const out = [];
  for (let i = 1; i <= n; i++) { const k = i / (n + 1), x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k, yy = y - Math.sin(k * Math.PI) * 0.4;
    const g = new THREE.Group(); g.position.set(x, yy, z);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), new THREE.MeshToonMaterial({ color: '#D8342C', emissive: '#7A1410', gradientMap: gradTex })); body.scale.y = 0.8; g.add(body);
    [0.18, -0.18].forEach(dy => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 10), tm('#F4C542')); c.position.y = dy; g.add(c); });
    const tas = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.05, 0.22, 6), tm('#F4C542')); tas.position.y = -0.33; g.add(tas);
    scene.add(g); out.push(g); }
  const pts = [new THREE.Vector3(a[0], y + 0.2, a[1]), new THREE.Vector3(b[0], y + 0.2, b[1])]; scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#5E4030' })));
  animated.push(t => out.forEach((g, i) => { g.rotation.z = Math.sin(t * 1.6 + i) * 0.08; }));
}
