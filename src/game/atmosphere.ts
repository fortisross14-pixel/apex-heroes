/**
 * Day/night cycle, sky, city lights at night and small ambient effects (steam vents).
 * One full day lasts DAY_SECONDS of play. Night is moonlit, never pitch black, so phones stay readable.
 */
import * as THREE from 'three';

export const DAY_SECONDS = 16 * 60;

interface Key {
  t: number;
  skyTop: string;
  skyHorizon: string;
  sun: string;
  sunI: number;
  hemiSky: string;
  hemiGround: string;
  hemiI: number;
  exposure: number;
  night: number;
}

// t: 0 = midnight, 0.25 = sunrise, 0.5 = noon, 0.75 = sunset
const KEYS: Key[] = [
  { t: 0.0, skyTop: '#060b1f', skyHorizon: '#1e2a4f', sun: '#8fb4ff', sunI: 0.35, hemiSky: '#4a62a8', hemiGround: '#141226', hemiI: 0.32, exposure: 1.0, night: 1 },
  { t: 0.2, skyTop: '#0b1535', skyHorizon: '#2b3566', sun: '#8fb4ff', sunI: 0.35, hemiSky: '#4a62a8', hemiGround: '#141226', hemiI: 0.32, exposure: 1.0, night: 1 },
  { t: 0.27, skyTop: '#3b5aa6', skyHorizon: '#f9a26c', sun: '#ffb27a', sunI: 1.3, hemiSky: '#a7c4f0', hemiGround: '#6b4f4f', hemiI: 0.75, exposure: 1.1, night: 0.35 },
  { t: 0.34, skyTop: '#4a9be0', skyHorizon: '#bfe3fb', sun: '#fff2d6', sunI: 2.0, hemiSky: '#bbe6ff', hemiGround: '#6b7280', hemiI: 0.95, exposure: 1.08, night: 0 },
  { t: 0.66, skyTop: '#4a9be0', skyHorizon: '#bfe3fb', sun: '#fff2d6', sunI: 2.05, hemiSky: '#bbe6ff', hemiGround: '#6b7280', hemiI: 0.95, exposure: 1.08, night: 0 },
  { t: 0.74, skyTop: '#5161b0', skyHorizon: '#ff9a5c', sun: '#ff9b54', sunI: 1.45, hemiSky: '#c9a4c8', hemiGround: '#5b3d45', hemiI: 0.75, exposure: 1.12, night: 0.3 },
  { t: 0.8, skyTop: '#1b2350', skyHorizon: '#7a3f6e', sun: '#9aa9ff', sunI: 0.55, hemiSky: '#6a74b8', hemiGround: '#2a2238', hemiI: 0.45, exposure: 1.05, night: 0.8 },
  { t: 0.86, skyTop: '#060b1f', skyHorizon: '#1e2a4f', sun: '#8fb4ff', sunI: 0.35, hemiSky: '#4a62a8', hemiGround: '#141226', hemiI: 0.32, exposure: 1.0, night: 1 },
  { t: 1.0, skyTop: '#060b1f', skyHorizon: '#1e2a4f', sun: '#8fb4ff', sunI: 0.35, hemiSky: '#4a62a8', hemiGround: '#141226', hemiI: 0.32, exposure: 1.0, night: 1 },
];

const _a = new THREE.Color();
const _b = new THREE.Color();
function lerpColor(out: THREE.Color, a: string, b: string, k: number) {
  return out.copy(_a.set(a)).lerp(_b.set(b), k);
}

/** Warm "lit windows" emissive map made from a facade texture: glassy pixels light up, window by window. */
export function litWindowsMap(src: THREE.Texture): THREE.Texture | null {
  const img = src.image as HTMLCanvasElement | HTMLImageElement | undefined;
  if (!img || !('width' in img) || !img.width) return null;
  const w = img.width;
  const h = img.height;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(img as CanvasImageSource, 0, 0);
  let data: ImageData;
  try {
    data = ctx.getImageData(0, 0, w, h);
  } catch {
    return null;
  }
  const px = data.data;
  const cell = Math.max(16, Math.round(w / 8));
  let seed = 1337;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  const lit: number[] = [];
  for (let i = 0; i < cols * rows; i++) lit.push(rnd() < 0.3 ? 0.55 + rnd() * 0.45 : 0);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const r = px[i];
      const g = px[i + 1];
      const b = px[i + 2];
      const glassy = b > 110 && b > r + 18 && g > r - 10;
      const k = glassy ? lit[Math.floor(y / cell) * cols + Math.floor(x / cell)] : 0;
      px[i] = 255 * k;
      px[i + 1] = 205 * k;
      px[i + 2] = 130 * k;
      px[i + 3] = 255;
    }
  }
  ctx.putImageData(data, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = src.wrapS;
  t.wrapT = src.wrapT;
  t.repeat.copy(src.repeat);
  t.offset.copy(src.offset);
  return t;
}

function glowTexture(): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.4, 'rgba(255,255,255,0.45)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  return t;
}

export interface AtmosphereLights {
  hemi: THREE.HemisphereLight;
  sun: THREE.DirectionalLight;
  fill: THREE.DirectionalLight;
}

export class Atmosphere {
  /** 0..1, 0 = midnight */
  public time = 0.33;
  public paused = false;
  private sky: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;
  private stars: THREE.Points;
  private windowMats: { m: THREE.MeshStandardMaterial; base: number }[] = [];
  private lampMats: THREE.MeshStandardMaterial[] = [];
  private pools: THREE.InstancedMesh | null = null;
  private steam: { sprite: THREE.Sprite; life: number; vent: THREE.Vector3 }[] = [];
  private vents: THREE.Vector3[] = [];
  private steamTimer = 0;
  private fog: THREE.FogExp2;
  public night = 0;
  /** direction from the ground to the sun (or moon) */
  public sunDir = new THREE.Vector3(0.5, 0.8, 0.4).normalize();
  private cloudMats: THREE.MeshStandardMaterial[] = [];

  public setClouds(groups: THREE.Object3D[]) {
    for (const g of groups)
      g.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
        if (m?.isMeshStandardMaterial && !this.cloudMats.includes(m)) this.cloudMats.push(m);
      });
  }

  constructor(
    private scene: THREE.Scene,
    private renderer: THREE.WebGLRenderer,
    private lights: AtmosphereLights,
  ) {
    this.fog = scene.fog as THREE.FogExp2;
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        top: { value: new THREE.Color('#4a9be0') },
        horizon: { value: new THREE.Color('#bfe3fb') },
        sunDir: { value: new THREE.Vector3(0, 1, 0) },
        sunColor: { value: new THREE.Color('#fff2d6') },
      },
      vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform vec3 top; uniform vec3 horizon; uniform vec3 sunDir; uniform vec3 sunColor; varying vec3 vDir;
        void main(){
          float h = clamp(vDir.y, -0.2, 1.0);
          vec3 col = mix(horizon, top, pow(max(h, 0.0), 0.55));
          float s = max(dot(normalize(vDir), normalize(sunDir)), 0.0);
          col += sunColor * (pow(s, 600.0) * 1.6 + pow(s, 12.0) * 0.25);
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(320, 32, 16), this.skyMat);
    this.sky.renderOrder = -10;
    this.sky.frustumCulled = false;
    scene.add(this.sky);
    scene.background = null;

    const starPos: number[] = [];
    for (let i = 0; i < 700; i++) {
      const a = Math.random() * Math.PI * 2;
      const y = 0.12 + Math.random() * 0.88;
      const r = Math.sqrt(1 - y * y);
      starPos.push(Math.cos(a) * r * 300, y * 300, Math.sin(a) * r * 300);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#e0e7ff', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
    this.stars.frustumCulled = false;
    scene.add(this.stars);
  }

  /** Find facade materials (lit windows at night) and street lamps (glow at night) in the built city. */
  public scanCity(city: THREE.Object3D) {
    const seen = new Set<THREE.Material>();
    const byTex = new Map<string, THREE.Texture | null>();
    const lampSpots: THREE.Matrix4[] = [];
    city.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        const sm = m as THREE.MeshStandardMaterial;
        if (!sm.isMeshStandardMaterial || seen.has(sm)) continue;
        seen.add(sm);
        // lamp heads: warm emissive
        if (sm.emissive && sm.emissive.getHexString() === 'fde68a') {
          this.lampMats.push(sm);
          continue;
        }
        if (!sm.map || sm.emissiveMap) continue;
        const key = sm.map.uuid;
        if (!byTex.has(key)) byTex.set(key, litWindowsMap(sm.map));
        const em = byTex.get(key);
        if (!em) continue;
        sm.emissiveMap = em;
        sm.emissive = new THREE.Color('#ffffff');
        sm.emissiveIntensity = 0;
        sm.needsUpdate = true;
        this.windowMats.push({ m: sm, base: 1 });
      }
      // collect lamp-head instances for light pools
      const im = o as THREE.InstancedMesh;
      if (im.isInstancedMesh && (im.material as THREE.MeshStandardMaterial).emissive?.getHexString() === 'fde68a') {
        const mtx = new THREE.Matrix4();
        for (let i = 0; i < im.count; i++) {
          im.getMatrixAt(i, mtx);
          lampSpots.push(mtx.clone());
        }
      }
    });
    if (lampSpots.length) {
      const pools = new THREE.InstancedMesh(
        new THREE.CircleGeometry(4.2, 24),
        new THREE.MeshBasicMaterial({ map: glowTexture(), color: '#ffcf7a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }),
        lampSpots.length,
      );
      const d = new THREE.Object3D();
      const p = new THREE.Vector3();
      lampSpots.forEach((m, i) => {
        p.setFromMatrixPosition(m);
        d.position.set(p.x, 0.06, p.z);
        d.rotation.set(-Math.PI / 2, 0, 0);
        d.updateMatrix();
        pools.setMatrixAt(i, d.matrix);
      });
      pools.renderOrder = 2;
      this.pools = pools;
      city.add(pools);
      // steam vents near some lamps (manholes)
      lampSpots.forEach((m, i) => {
        if (i % 9 !== 0) return;
        p.setFromMatrixPosition(m);
        this.vents.push(new THREE.Vector3(p.x, 0.1, p.z));
      });
    }
  }

  public update(dt: number, camPos: THREE.Vector3, indoors: boolean, dim = 1) {
    if (!this.paused) this.time = (this.time + dt / DAY_SECONDS) % 1;
    const t = this.time;
    let i = 0;
    while (i < KEYS.length - 2 && KEYS[i + 1].t <= t) i++;
    const a = KEYS[i];
    const b = KEYS[i + 1];
    const k = (t - a.t) / Math.max(1e-6, b.t - a.t);
    const night = a.night + (b.night - a.night) * k;
    this.night = night;

    lerpColor(this.skyMat.uniforms.top.value, a.skyTop, b.skyTop, k);
    lerpColor(this.skyMat.uniforms.horizon.value, a.skyHorizon, b.skyHorizon, k);
    lerpColor(this.skyMat.uniforms.sunColor.value, a.sun, b.sun, k);
    this.fog.color.copy(this.skyMat.uniforms.horizon.value);

    // sun by day, moon by night (same light, opposite side of the sky)
    const ang = (t - 0.25) * Math.PI * 2;
    const elev = Math.sin(ang);
    const dir = new THREE.Vector3(Math.cos(ang) * 0.8, Math.max(0.25, Math.abs(elev)), 0.45).normalize();
    this.skyMat.uniforms.sunDir.value.set(Math.cos(ang) * 0.8, elev, 0.45).normalize();
    this.sunDir.copy(dir);
    this.lights.sun.position.copy(this.lights.sun.target.position).addScaledVector(dir, 120);
    lerpColor(this.lights.sun.color, a.sun, b.sun, k);
    lerpColor(this.lights.hemi.color, a.hemiSky, b.hemiSky, k);
    lerpColor(this.lights.hemi.groundColor, a.hemiGround, b.hemiGround, k);
    const sunI = a.sunI + (b.sunI - a.sunI) * k;
    const hemiI = a.hemiI + (b.hemiI - a.hemiI) * k;
    // indoors keeps daylight levels so rooms stay readable
    this.lights.sun.intensity = (indoors ? 2.05 : sunI) * dim;
    this.lights.hemi.intensity = (indoors ? 0.95 : hemiI) * dim;
    this.lights.fill.intensity = 0.45 * (1 - night * 0.5);
    this.renderer.toneMappingExposure = a.exposure + (b.exposure - a.exposure) * k;
    // the reflection environment would otherwise keep everything lit like noon
    this.scene.environmentIntensity = indoors ? 1 : 1 - night * 0.88;

    this.sky.position.copy(camPos);
    this.stars.position.copy(camPos);
    (this.stars.material as THREE.PointsMaterial).opacity = Math.max(0, night - 0.2) * 0.9;

    for (const m of this.cloudMats) lerpColor(m.color, '#ffffff', '#3b4466', night);
    for (const w of this.windowMats) w.m.emissiveIntensity = night * 1.1;
    for (const m of this.lampMats) m.emissiveIntensity = 0.5 + night * 2.2;
    if (this.pools) (this.pools.material as THREE.MeshBasicMaterial).opacity = night * 0.55;

    this.updateSteam(dt, camPos);
  }

  private steamTex: THREE.Texture | null = null;
  private updateSteam(dt: number, camPos: THREE.Vector3) {
    if (!this.vents.length) return;
    this.steamTimer -= dt;
    if (this.steamTimer <= 0 && this.steam.length < 40) {
      this.steamTimer = 0.18;
      // only vents near the camera puff
      const near = this.vents.filter((v) => Math.abs(v.x - camPos.x) < 60 && Math.abs(v.z - camPos.z) < 60);
      if (near.length) {
        const vent = near[Math.floor(Math.random() * near.length)];
        this.steamTex ??= glowTexture();
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.steamTex, color: '#e2e8f0', transparent: true, opacity: 0, depthWrite: false }));
        s.position.copy(vent);
        s.scale.setScalar(0.8);
        this.scene.add(s);
        this.steam.push({ sprite: s, life: 0, vent });
      }
    }
    for (let i = this.steam.length - 1; i >= 0; i--) {
      const p = this.steam[i];
      p.life += dt;
      const L = p.life / 3.2;
      p.sprite.position.y += dt * 1.1;
      p.sprite.position.x += Math.sin(p.life * 2 + i) * dt * 0.3;
      p.sprite.scale.setScalar(0.8 + L * 2.6);
      (p.sprite.material as THREE.SpriteMaterial).opacity = Math.sin(Math.min(1, L) * Math.PI) * 0.35;
      if (L >= 1) {
        this.scene.remove(p.sprite);
        p.sprite.material.dispose();
        this.steam.splice(i, 1);
      }
    }
  }

  /** "7:42 AM" style clock for the phone. */
  public clock(): string {
    const mins = Math.floor(this.time * 24 * 60);
    const h24 = Math.floor(mins / 60);
    const m = mins % 60;
    const h = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h}:${String(m).padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`;
  }
}
