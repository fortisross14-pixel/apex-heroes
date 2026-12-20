/**
 * Loads Astra's rigged hero models (public/models/hero) and drives their animations.
 * The procedural hero in heroBuilder.ts stays as the fallback while files load or if they fail.
 */
import * as THREE from 'three';
import { GLTF, GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { HeroBuild } from '../types/game';

const BASE = `${import.meta.env.BASE_URL}models/hero/`;
/** The procedural hero is ~2.1m; Astra's is 1.82m. Keep gameplay sizes the same. */
export const HERO_MODEL_SCALE = 1.15;

export const ATTACHMENTS = {
  gauntlets: ['LeftHand', 'RightHand'],
  collar: ['Spine2'],
  pauldrons: ['LeftShoulder', 'RightShoulder'],
  exoframe: ['Spine'],
  titan_reactors: ['LeftShoulder', 'RightShoulder'],
  ankle_fins: ['LeftFoot', 'RightFoot'],
  conduits: ['LeftArm', 'RightArm', 'Spine2'],
  jetpack: ['Spine2'],
  wings_aero: ['Spine2'],
  phase_blades: ['Spine2'],
  visor: ['Head'],
  flare_orbs: ['Spine2'],
  ember_wings: ['Spine2'],
  shards: ['Spine'],
  halo: ['Head'],
} as const;
export type AttachmentId = keyof typeof ATTACHMENTS;

const cache = new Map<string, Promise<GLTF | null>>();
const ready = new Map<string, GLTF | null>();

function load(file: string): Promise<GLTF | null> {
  let p = cache.get(file);
  if (!p) {
    p = new GLTFLoader()
      .loadAsync(BASE + file)
      .then((g) => {
        ready.set(file, g);
        return g;
      })
      .catch(() => {
        ready.set(file, null);
        return null;
      });
    cache.set(file, p);
  }
  return p;
}

/** Start loading everything the hero can need. Resolves when the body files are in. */
export function preloadHeroModels(build: HeroBuild): Promise<boolean> {
  for (const id of Object.keys(ATTACHMENTS)) void load(`att_${id}.glb`);
  return load(`hero_${build}.glb`).then((g) => !!g);
}

export function isHeroModelReady(build: HeroBuild): boolean {
  return !!ready.get(`hero_${build}.glb`);
}

export interface HeroLook {
  build: HeroBuild;
  primary: string;
  secondary: string;
  accent: string;
  skin: string;
  hair: string;
  /** Before the Genesis accident the hero wears street clothes and has no glow */
  powered: boolean;
  attachments: AttachmentId[];
}

export type HeroAnim =
  | 'idle' | 'walk' | 'run' | 'sprint' | 'jump' | 'fall' | 'land' | 'glide' | 'fly_idle' | 'fly_fwd'
  | 'punch_1' | 'punch_2' | 'punch_3' | 'dodge' | 'slam' | 'cast_flare' | 'cast_heal' | 'teleport'
  | 'grab' | 'throw' | 'hit' | 'stagger' | 'death' | 'victory';

const ONE_SHOT = new Set<HeroAnim>(['punch_1', 'punch_2', 'punch_3', 'slam', 'cast_flare', 'cast_heal', 'teleport', 'grab', 'throw', 'hit', 'stagger', 'death', 'land', 'dodge']);

export class HeroModel {
  readonly root = new THREE.Group();
  private mixer: THREE.AnimationMixer;
  private actions = new Map<string, THREE.AnimationAction>();
  private current: THREE.AnimationAction | null = null;
  private currentName = '';
  private oneShotLeft = 0;

  constructor(look: HeroLook) {
    const g = ready.get(`hero_${look.build}.glb`)!;
    const body = cloneSkinned(g.scene);
    body.scale.setScalar(HERO_MODEL_SCALE);
    this.root.add(body);

    const mats = new Map<string, THREE.MeshStandardMaterial>();
    const tint = (m: THREE.Material): THREE.Material => {
      const src = m as THREE.MeshStandardMaterial;
      if (!mats.has(src.name)) {
        const c = src.clone();
        if (src.name === 'primary') c.color.set(look.primary);
        else if (src.name === 'secondary') c.color.set(look.secondary);
        else if (src.name === 'accent') {
          c.color.set(look.powered ? look.accent : '#475569');
          c.emissive = new THREE.Color(look.powered ? look.accent : '#000000');
          c.emissiveIntensity = look.powered ? 0.9 : 0;
        } else if (src.name === 'skin' || src.name === 'lip') c.color.set(look.skin);
        else if (src.name === 'hair') c.color.set(look.hair);
        mats.set(src.name, c);
      }
      return mats.get(src.name)!;
    };

    body.traverse((o) => {
      // outfits with several materials load as a group of meshes (outfit_courier, outfit_courier_1, …)
      if (o.name.startsWith('outfit_courier')) o.visible = !look.powered;
      if (o.name.startsWith('outfit_suit')) o.visible = look.powered;
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.frustumCulled = false;
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map(tint) : tint(mesh.material);
    });

    // Power attachments go on the matching bones
    const bones = new Map<string, THREE.Object3D>();
    body.traverse((o) => {
      if ((o as THREE.Bone).isBone) bones.set(o.name.replace(/^mixamorig:?/, ''), o);
    });
    for (const id of look.attachments) {
      const ag = ready.get(`att_${id}.glb`);
      if (!ag) continue;
      const targets = ATTACHMENTS[id];
      const parts = ag.scene.children.slice();
      parts.forEach((part, i) => {
        const boneName = targets.length === 1 ? targets[0] : part.name.endsWith('_l') ? targets[0] : part.name.endsWith('_r') ? targets[1] : targets[Math.min(i, targets.length - 1)];
        const bone = bones.get(boneName);
        if (!bone) return;
        const piece = part.clone(true);
        piece.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.isMesh) m.material = Array.isArray(m.material) ? m.material.map(tint) : tint(m.material);
        });
        // Bones live inside the scaled skeleton; attachment files are authored in metres
        bone.updateWorldMatrix(true, false);
        const s = new THREE.Vector3();
        bone.getWorldScale(s);
        piece.scale.divide(s).multiplyScalar(HERO_MODEL_SCALE);
        bone.add(piece);
      });
    }

    this.mixer = new THREE.AnimationMixer(body);
    for (const clip of g.animations) this.actions.set(clip.name, this.mixer.clipAction(clip));
    this.play('idle');
  }

  play(name: HeroAnim, speed = 1, fade = 0.15) {
    const next = this.actions.get(name);
    if (!next) return;
    if (this.currentName === name && !ONE_SHOT.has(name)) {
      next.timeScale = speed;
      return;
    }
    if (ONE_SHOT.has(name)) {
      next.reset();
      next.setLoop(THREE.LoopOnce, 1);
      next.clampWhenFinished = true;
      this.oneShotLeft = next.getClip().duration / Math.max(0.1, speed) - fade;
    } else {
      next.setLoop(THREE.LoopRepeat, Infinity);
    }
    next.timeScale = speed;
    next.enabled = true;
    next.setEffectiveWeight(1);
    next.play();
    if (this.current && this.current !== next) this.current.crossFadeTo(next, fade, false);
    this.current = next;
    this.currentName = name;
  }

  /** True while a one-shot (punch, cast...) should not be interrupted by locomotion */
  get busy(): boolean {
    return this.oneShotLeft > 0 && this.currentName !== 'death';
  }

  get playing(): string {
    return this.currentName;
  }

  update(dt: number) {
    this.oneShotLeft -= dt;
    this.mixer.update(dt);
  }

  dispose() {
    this.mixer.stopAllAction();
  }
}
