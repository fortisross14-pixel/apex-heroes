/**
 * Apex Genesis power system data: 4 strains, 24 tomes (9 playable now), branching nodes and hybrids.
 * Every node mutates a compiled Kit that the engine reads. No node is cosmetic-only.
 */

export type StrainId = 'physical' | 'mind' | 'elemental' | 'magic';

export type TomeId =
  // Physical
  | 'might' | 'velocity' | 'fortitude' | 'regeneration' | 'flight' | 'mutation'
  // Mind
  | 'telekinesis' | 'telepathy' | 'illusion' | 'precognition' | 'psionics' | 'domination'
  // Elemental
  | 'fire' | 'frost' | 'lightning' | 'earth' | 'water' | 'storms'
  // Magic
  | 'space' | 'energy' | 'gravity' | 'matter' | 'shadow' | 'light';

export interface StatusApply {
  /** Chill buildup (0-100). At 100 a target freezes if the hero knows how to freeze. */
  chill?: number;
  wet?: number;
  burn?: number;
  burnDur?: number;
  stun?: number;
  lift?: number;
  fear?: number;
  confuse?: number;
  turned?: number;
  exposed?: number;
  banish?: number;
  weaken?: number;
  interrupt?: boolean;
  /** Pull targets toward the effect centre with this strength */
  pull?: number;
}

export type ActiveKind =
  | 'bolt'
  | 'nova'
  | 'blink'
  | 'heal'
  | 'shield'
  | 'buff'
  | 'throw'
  | 'command'
  | 'zone'
  | 'dive'
  | 'charge'
  | 'gate';

export type ZoneType = 'damage' | 'trap' | 'pull' | 'heal' | 'fear' | 'prison' | 'dome' | 'wall';

export interface ZoneSpec {
  type: ZoneType;
  tickDmg: number;
  status: StatusApply;
  follow?: boolean;
  energyRegen?: number;
  shieldOnEnter?: number;
}

export interface BuffMods {
  dmgMul?: number;
  dr?: number;
  speedMul?: number;
  meleeMul?: number;
  meleeShock?: boolean;
  meleeStatus?: StatusApply;
  auraDps?: number;
  auraRadius?: number;
  noMelee?: boolean;
  projShield?: boolean;
  pushField?: number;
  throwMul?: number;
  freeCasts?: boolean;
}

export interface ActiveSpec {
  id: string;
  name: string;
  /** Button label, max ~6 chars */
  short: string;
  tome: TomeId;
  color: string;
  kind: ActiveKind;
  cost: number;
  cd: number;
  dmg: number;
  radius: number;
  range: number;
  count: number;
  spread: number;
  speed: number;
  pierce: number;
  splash: number;
  homing: boolean;
  heavy: boolean;
  knock: number;
  cone: boolean;
  status: StatusApply;
  heal: number;
  regen: number;
  shield: number;
  duration: number;
  targets: number;
  charges: number;
  zone?: ZoneSpec;
  buff?: BuffMods;
  /** Engine hook for one-off behaviour */
  special?: string;
  /** Damage/heal multiplier (strain affinity) */
  potency: number;
  /** Command abilities: only works below this HP ratio (non-bosses) */
  hpBelow?: number;
}

export interface Passives {
  meleeMul: number;
  meleeRange: number;
  propMul: number;
  meleeStatus: StatusApply;
  finisherStatus: StatusApply;
  finisherStun: number;
  shatterMul: number;
  shatterAny: boolean;
  frostExecute: boolean;
  canFreeze: boolean;
  dr: number;
  hpBonus: number;
  energyBonus: number;
  hpRegen: number;
  energyRegenMul: number;
  jumpMul: number;
  doubleJump: boolean;
  hover: boolean;
  canFly: boolean;
  flySpeedMul: number;
  flightDrainMul: number;
  airDash: boolean;
  aerialPursuit: boolean;
  airMeleeMul: number;
  landingShock: number;
  controlledLanding: boolean;
  evasiveFlight: boolean;
  skyGuardian: boolean;
  dashCdMul: number;
  flameDash: boolean;
  flowStep: boolean;
  liftClass: 0 | 1 | 2;
  auraDps: number;
  auraRadius: number;
  combustion: boolean;
  spreadFlames: boolean;
  forceCatch: boolean;
  repulse: boolean;
  energyCatch: boolean;
  capacitor: boolean;
  reactor: boolean;
  disarm: boolean;
  neuralDisrupt: boolean;
  compulsion: boolean;
  turncoat: boolean;
  commandRangeMul: number;
  commandCdMul: number;
  terrorGrip: boolean;
  fearMul: number;
  iceArmorChill: number;
  shieldBreakNova: boolean;
  shieldEnergyRegen: boolean;
  wetOnShieldHit: boolean;
  shatterPunch: boolean;
  meteorSlam: boolean;
  possessedMul: number;
  possessionMax: number;
  exposedWhilePossessing: boolean;
  gateHeal: boolean;
  gateBlast: boolean;
  gateHaste: boolean;
  phaseEscape: boolean;
  blinkShock: boolean;
  steam: boolean;
}

export interface Kit {
  actives: Record<string, ActiveSpec>;
  passives: Passives;
}

export type NodeKind = 'active' | 'passive' | 'upgrade';

export interface NodeDef {
  id: string;
  name: string;
  desc: string;
  kind: NodeKind;
  apply: (k: Kit) => void;
}

export interface BranchDef {
  id: string;
  name: string;
  role: string;
  nodes: [NodeDef, NodeDef, NodeDef, NodeDef];
}

export interface TomeDef {
  id: TomeId;
  strain: StrainId;
  name: string;
  roles: string[];
  blurb: string;
  color: string;
  icon: string;
  available: boolean;
  foundation?: NodeDef;
  branches?: [BranchDef, BranchDef, BranchDef];
}

export interface StrainDef {
  id: StrainId;
  name: string;
  tagline: string;
  color: string;
  icon: string;
}

export interface HybridDef {
  id: string;
  name: string;
  desc: string;
  tomes: [TomeId, TomeId];
  /** Each inner array is "any of" */
  requires: string[][];
  cost: number;
  apply: (k: Kit) => void;
}

export const STRAINS: StrainDef[] = [
  { id: 'physical', name: 'Physical', tagline: 'Your body becomes the weapon.', color: '#f59e0b', icon: '✊' },
  { id: 'elemental', name: 'Elemental', tagline: 'Fire, ice and water obey you.', color: '#f97316', icon: '🔥' },
  { id: 'magic', name: 'Magic', tagline: 'Bend raw energy and space.', color: '#a855f7', icon: '✦' },
  { id: 'mind', name: 'Mind', tagline: 'Move things. Move people.', color: '#ec4899', icon: '◉' },
];

export const RANK_COST = [0, 0, 1, 2, 3, 4] as const; // index = rank
export const RANK_TITLES = ['', 'Awakened', 'Enhanced', 'Ascendant', 'Legendary', 'Apex'] as const;

// ---------------------------------------------------------------------------
// Builders
// ---------------------------------------------------------------------------

function mk(tome: TomeId, color: string, p: Partial<ActiveSpec> & Pick<ActiveSpec, 'id' | 'name' | 'short' | 'kind'>): ActiveSpec {
  return {
    tome,
    color,
    cost: 10,
    cd: 1,
    dmg: 0,
    radius: 0,
    range: 0,
    count: 1,
    spread: 0,
    speed: 48,
    pierce: 0,
    splash: 0,
    homing: false,
    heavy: false,
    knock: 0,
    cone: false,
    status: {},
    heal: 0,
    regen: 0,
    shield: 0,
    duration: 0,
    targets: 1,
    charges: 1,
    potency: 1,
    ...p,
  };
}

const n = (id: string, name: string, kind: NodeKind, desc: string, apply: (k: Kit) => void): NodeDef => ({
  id,
  name,
  kind,
  desc,
  apply,
});

const up = (activeId: string, f: (a: ActiveSpec) => void) => (k: Kit) => {
  const a = k.actives[activeId];
  if (a) f(a);
};

/** Adds a fresh copy (kits are recompiled often, so never share mutable specs). */
const add = (a: ActiveSpec) => (k: Kit) => {
  k.actives[a.id] = JSON.parse(JSON.stringify(a)) as ActiveSpec;
};

const pas = (f: (p: Passives) => void) => (k: Kit) => f(k.passives);

// ---------------------------------------------------------------------------
// PHYSICAL
// ---------------------------------------------------------------------------

const MIGHT_C = '#f59e0b';
const might = (p: Parameters<typeof mk>[2]) => mk('might', MIGHT_C, p);

const MIGHT: TomeDef = {
  id: 'might',
  strain: 'physical',
  name: 'Might',
  roles: ['Offense', 'Control', 'Utility'],
  blurb: 'Super strength. Huge punches, lift and throw heavy things.',
  color: MIGHT_C,
  icon: '✊',
  available: true,
  foundation: n('might_f', 'Power Punch', 'active', 'Charged punch: 55 dmg, big knockback, breaks shields. Punches +20%.', (k) => {
    k.passives.meleeMul += 0.2;
    k.passives.liftClass = Math.max(k.passives.liftClass, 1) as 1;
    add(might({ id: 'power_punch', name: 'Power Punch', short: 'Punch', kind: 'nova', cone: true, cost: 10, cd: 2.4, dmg: 55, radius: 3.4, knock: 2.2, heavy: true }))(k);
  }),
  branches: [
    {
      id: 'might_a',
      name: 'Brawler',
      role: 'Offense',
      nodes: [
        n('might_a2', 'Heavy Blow', 'upgrade', 'Power Punch deals 60% more and staggers for 1s.', up('power_punch', (a) => { a.dmg *= 1.6; a.status.stun = 1; })),
        n('might_a3', 'Crushing Grip', 'passive', 'Every 3rd punch grabs the foe: held for 1.5s.', pas((p) => { p.finisherStun = Math.max(p.finisherStun, 1.5); })),
        n('might_a4', 'Seismic Punch', 'upgrade', 'Power Punch sends a shockwave cone 9m long.', up('power_punch', (a) => { a.radius = 9; })),
        n('might_a5', 'Colossal Strike', 'active', 'Apex blow: 260 dmg to one foe, exposes it 6s. 14s cooldown.', add(might({ id: 'colossal', name: 'Colossal Strike', short: 'Colos.', kind: 'nova', cone: true, cost: 35, cd: 14, dmg: 260, radius: 4, knock: 3, heavy: true, status: { exposed: 6, stun: 1.2 } }))),
      ],
    },
    {
      id: 'might_b',
      name: 'Wrecking Force',
      role: 'Control',
      nodes: [
        n('might_b2', 'Heavy Lifting', 'passive', 'Lift heavy props (barriers, cars). Double damage to objects.', pas((p) => { p.liftClass = 2; p.propMul *= 2; })),
        n('might_b3', 'Improvised Projectile', 'active', 'Grab the nearest object and hurl it: 90 dmg, 4m splash.', add(might({ id: 'hurl', name: 'Hurl Object', short: 'Hurl', kind: 'throw', cost: 14, cd: 3.5, dmg: 90, splash: 4, range: 9, speed: 34, heavy: true }))),
        n('might_b4', 'Ground Slam', 'active', 'Slam the ground: 90 dmg in 9m, knocks foes into the air.', add(might({ id: 'ground_slam', name: 'Ground Slam', short: 'Slam', kind: 'nova', cost: 24, cd: 4.5, dmg: 90, radius: 9, knock: 1.5, heavy: true, status: { lift: 0.8 } }))),
        n('might_b5', 'Faultbreaker', 'upgrade', 'Ground Slam reaches 15m, +50% dmg, stuns all hit 1.5s.', up('ground_slam', (a) => { a.radius = 15; a.dmg *= 1.5; a.status.stun = 1.5; a.cd += 2; })),
      ],
    },
    {
      id: 'might_c',
      name: 'Athletic Power',
      role: 'Utility',
      nodes: [
        n('might_c2', 'Enhanced Leap', 'passive', 'Jump 35% higher.', pas((p) => { p.jumpMul *= 1.35; })),
        n('might_c3', 'Forceful Landing', 'passive', 'Hard landings blast nearby foes for 45 dmg.', pas((p) => { p.landingShock = Math.max(p.landingShock, 45); })),
        n('might_c4', 'Unstoppable Charge', 'active', 'Charge 14m, can\'t be hurt, 70 dmg to everyone in your path.', add(might({ id: 'charge', name: 'Unstoppable Charge', short: 'Charge', kind: 'charge', cost: 18, cd: 5, dmg: 70, range: 14, knock: 2, heavy: true }))),
        n('might_c5', 'Monumental Might', 'active', '10s: punches x2 and shake the ground, take 40% less damage. 40s cooldown.', add(might({ id: 'monumental', name: 'Monumental Might', short: 'Titan', kind: 'buff', cost: 40, cd: 40, duration: 10, buff: { meleeMul: 2, throwMul: 2, dr: 0.4, meleeShock: true } }))),
      ],
    },
  ],
};

const FLIGHT_C = '#38bdf8';
const fl = (p: Parameters<typeof mk>[2]) => mk('flight', FLIGHT_C, p);

const FLIGHT: TomeDef = {
  id: 'flight',
  strain: 'physical',
  name: 'Flight',
  roles: ['Mobility', 'Utility', 'Offense'],
  blurb: 'Leap, hover, then fly free over the city.',
  color: FLIGHT_C,
  icon: '🪽',
  available: true,
  foundation: n('flight_f', 'Enhanced Leap', 'passive', 'Jump 25% higher and double-jump in mid-air.', pas((p) => { p.jumpMul *= 1.25; p.doubleJump = true; })),
  branches: [
    {
      id: 'flight_a',
      name: 'Aerial Travel',
      role: 'Mobility',
      nodes: [
        n('flight_a2', 'Hover', 'passive', 'Hold jump in the air to hover in place.', pas((p) => { p.hover = true; })),
        n('flight_a3', 'Free Flight', 'passive', 'Unlocks the Fly button: fly anywhere (uses energy).', pas((p) => { p.canFly = true; })),
        n('flight_a4', 'Aerial Endurance', 'passive', 'Flying costs 60% less energy and is 25% faster.', pas((p) => { p.flightDrainMul *= 0.4; p.flySpeedMul *= 1.25; })),
        n('flight_a5', 'Supersonic', 'passive', 'Fly 70% faster. Dashing in the air breaks the sound barrier.', pas((p) => { p.flySpeedMul *= 1.7; p.airDash = true; })),
      ],
    },
    {
      id: 'flight_b',
      name: 'Air Combat',
      role: 'Offense',
      nodes: [
        n('flight_b2', 'Air Dash', 'passive', 'Dashing in the air is free and goes farther.', pas((p) => { p.airDash = true; })),
        n('flight_b3', 'Dive Strike', 'active', 'Launch up and dive: 80 dmg in 6m where you land.', add(fl({ id: 'dive', name: 'Dive Strike', short: 'Dive', kind: 'dive', cost: 18, cd: 5, dmg: 80, radius: 6, heavy: true, knock: 1.4 }))),
        n('flight_b4', 'Aerial Pursuit', 'passive', 'In the air your punches lunge at foes up to 10m away and hit 30% harder.', pas((p) => { p.aerialPursuit = true; p.airMeleeMul *= 1.3; })),
        n('flight_b5', 'Meteor Dive', 'upgrade', 'Dive Strike deals double damage, 70% wider, stuns 1.2s.', up('dive', (a) => { a.dmg *= 2; a.radius *= 1.7; a.status.stun = 1.2; a.cd += 3; })),
      ],
    },
    {
      id: 'flight_c',
      name: 'Sky Guardian',
      role: 'Defense',
      nodes: [
        n('flight_c2', 'Controlled Landing', 'passive', 'Landing gives 1s of safety and resets your dash.', pas((p) => { p.controlledLanding = true; })),
        n('flight_c3', 'Updraft', 'active', 'Whirlwind lifts every foe within 7m into the air for 2.5s.', add(fl({ id: 'updraft', name: 'Updraft', short: 'Lift', kind: 'nova', cost: 20, cd: 7, dmg: 20, radius: 7, status: { lift: 2.5 } }))),
        n('flight_c4', 'Evasive Flight', 'passive', 'Take 35% less damage while airborne.', pas((p) => { p.evasiveFlight = true; })),
        n('flight_c5', 'Sky Guardian', 'passive', 'While airborne heal 3% HP per second.', pas((p) => { p.skyGuardian = true; })),
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// ELEMENTAL
// ---------------------------------------------------------------------------

const FIRE_C = '#f97316';
const fi = (p: Parameters<typeof mk>[2]) => mk('fire', FIRE_C, p);

const FIRE: TomeDef = {
  id: 'fire',
  strain: 'elemental',
  name: 'Fire',
  roles: ['Offense', 'Control'],
  blurb: 'Throw fire, set zones ablaze, become living flame.',
  color: FIRE_C,
  icon: '🔥',
  available: true,
  foundation: n('fire_f', 'Firebolt', 'active', 'Bolt: 34 dmg and sets foes burning (12/s for 4s).', add(fi({ id: 'firebolt', name: 'Firebolt', short: 'Fire', kind: 'bolt', cost: 12, cd: 0.45, dmg: 34, speed: 50, status: { burn: 12, burnDur: 4 } }))),
  branches: [
    {
      id: 'fire_a',
      name: 'Pyromancy',
      role: 'Offense',
      nodes: [
        n('fire_a2', 'Flame Jet', 'upgrade', 'Firebolt shoots 3 bolts in a spread.', up('firebolt', (a) => { a.count = 3; a.spread = 0.12; a.cost += 4; })),
        n('fire_a3', 'Combustion', 'passive', 'Fire hits on burning foes explode for 40 dmg in 4m.', pas((p) => { p.combustion = true; })),
        n('fire_a4', 'Fireball Barrage', 'active', '5 homing fireballs, 45 dmg each with splash.', add(fi({ id: 'barrage', name: 'Fireball Barrage', short: 'Barr.', kind: 'bolt', cost: 30, cd: 8, dmg: 45, count: 5, spread: 0.35, homing: true, splash: 3.5, speed: 30, status: { burn: 16, burnDur: 4 } }))),
        n('fire_a5', 'Inferno', 'active', 'Apex burst: 160 dmg in 14m and heavy burn. 18s cooldown.', add(fi({ id: 'inferno', name: 'Inferno', short: 'Infer.', kind: 'nova', cost: 50, cd: 18, dmg: 160, radius: 14, knock: 1.6, status: { burn: 30, burnDur: 5 } }))),
      ],
    },
    {
      id: 'fire_b',
      name: 'Area Denial',
      role: 'Control',
      nodes: [
        n('fire_b2', 'Fire Wall', 'active', 'Ring of fire at your aim for 8s: 20 dmg/s and burn.', add(fi({ id: 'firewall', name: 'Fire Wall', short: 'Wall', kind: 'zone', cost: 22, cd: 9, radius: 4.5, range: 18, duration: 8, zone: { type: 'damage', tickDmg: 20, status: { burn: 14, burnDur: 3 } } }))),
        n('fire_b3', 'Spreading Flames', 'passive', 'Burning foes set others within 4m on fire.', pas((p) => { p.spreadFlames = true; })),
        n('fire_b4', 'Scorched Zone', 'upgrade', 'Fire Wall 60% wider, lasts 12s, exposes foes inside.', up('firewall', (a) => { a.radius *= 1.6; a.duration = 12; if (a.zone) a.zone.status.exposed = 1; })),
        n('fire_b5', 'Firestorm', 'upgrade', 'Fire Wall hunts the nearest foe and deals double damage.', up('firewall', (a) => { if (a.zone) { a.zone.follow = true; a.zone.tickDmg *= 2; } a.duration += 2; })),
      ],
    },
    {
      id: 'fire_c',
      name: 'Flame Form',
      role: 'Defense',
      nodes: [
        n('fire_c2', 'Heat Resistance', 'passive', 'Take 15% less damage. Punches set foes on fire.', pas((p) => { p.dr += 0.15; p.meleeStatus.burn = Math.max(p.meleeStatus.burn ?? 0, 8); p.meleeStatus.burnDur = 3; })),
        n('fire_c3', 'Fiery Aura', 'passive', 'Foes within 3.5m burn for 10/s.', pas((p) => { p.auraDps = Math.max(p.auraDps, 10); p.auraRadius = Math.max(p.auraRadius, 3.5); })),
        n('fire_c4', 'Flame Dash', 'passive', 'Dash leaves a fire trail (25 dmg + burn). Dash recharges 30% faster.', pas((p) => { p.flameDash = true; p.dashCdMul *= 0.7; })),
        n('fire_c5', 'Living Flame', 'active', '12s: all damage +60%, 6m fire aura. 45s cooldown.', add(fi({ id: 'living_flame', name: 'Living Flame', short: 'Flame', kind: 'buff', cost: 40, cd: 45, duration: 12, buff: { dmgMul: 1.6, auraDps: 24, auraRadius: 6 } }))),
      ],
    },
  ],
};

const FROST_C = '#7dd3fc';
const fr = (p: Parameters<typeof mk>[2]) => mk('frost', FROST_C, p);

const FROST: TomeDef = {
  id: 'frost',
  strain: 'elemental',
  name: 'Frost',
  roles: ['Control', 'Defense', 'Offense'],
  blurb: 'Chill and freeze foes, then shatter them.',
  color: FROST_C,
  icon: '❄',
  available: true,
  foundation: n('frost_f', 'Ice Shard', 'active', 'Shard: 30 dmg, chills (slows) the target.', add(fr({ id: 'ice_shard', name: 'Ice Shard', short: 'Ice', kind: 'bolt', cost: 11, cd: 0.5, dmg: 30, speed: 54, status: { chill: 35 } }))),
  branches: [
    {
      id: 'frost_a',
      name: 'Control',
      role: 'Control',
      nodes: [
        n('frost_a2', 'Freeze', 'passive', 'Fully chilled foes freeze solid for 2.5s. Heavy hits shatter them for double damage.', (k) => { k.passives.canFreeze = true; up('ice_shard', (a) => { a.status.chill = (a.status.chill ?? 0) + 15; })(k); }),
        n('frost_a3', 'Ice Trap', 'active', 'Trap at your aim: the first foes to step in freeze.', add(fr({ id: 'ice_trap', name: 'Ice Trap', short: 'Trap', kind: 'zone', cost: 16, cd: 8, radius: 3.5, range: 18, duration: 15, zone: { type: 'trap', tickDmg: 30, status: { chill: 120 } } }))),
        n('frost_a4', 'Mass Freeze', 'active', 'Chill wave: +80 chill to everyone within 10m.', add(fr({ id: 'mass_freeze', name: 'Mass Freeze', short: 'Freeze', kind: 'nova', cost: 28, cd: 10, dmg: 25, radius: 10, status: { chill: 80 } }))),
        n('frost_a5', 'Absolute Zero', 'active', 'Apex: 12m freezing storm for 10s, +40 chill per second.', add(fr({ id: 'absolute_zero', name: 'Absolute Zero', short: 'Zero', kind: 'zone', cost: 50, cd: 30, radius: 12, range: 0, duration: 10, zone: { type: 'damage', tickDmg: 12, status: { chill: 40 } } }))),
      ],
    },
    {
      id: 'frost_b',
      name: 'Protection',
      role: 'Defense',
      nodes: [
        n('frost_b2', 'Ice Armor', 'active', 'Ice shield absorbs 60 damage for 8s. Melee attackers get chilled.', (k) => { k.passives.iceArmorChill = 25; add(fr({ id: 'ice_armor', name: 'Ice Armor', short: 'Armor', kind: 'shield', cost: 18, cd: 10, shield: 60, duration: 8 }))(k); }),
        n('frost_b3', 'Ice Wall', 'active', 'Wall of ice in front of you for 8s: blocks shots and foes.', add(fr({ id: 'ice_wall', name: 'Ice Wall', short: 'Wall', kind: 'zone', cost: 18, cd: 12, radius: 3.2, range: 4, duration: 8, zone: { type: 'wall', tickDmg: 0, status: { chill: 10 } } }))),
        n('frost_b4', 'Glacial Barrier', 'upgrade', 'Ice Armor absorbs 120, and when it breaks it chills all within 6m.', (k) => { k.passives.shieldBreakNova = true; up('ice_armor', (a) => { a.shield = 120; })(k); }),
        n('frost_b5', 'Glacial Form', 'active', '15s: take 60% less damage, punches chill, but move 25% slower.', add(fr({ id: 'glacial_form', name: 'Glacial Form', short: 'Glacier', kind: 'buff', cost: 35, cd: 40, duration: 15, buff: { dr: 0.6, speedMul: 0.75, meleeStatus: { chill: 30 } } }))),
      ],
    },
    {
      id: 'frost_c',
      name: 'Ice Weapons',
      role: 'Offense',
      nodes: [
        n('frost_c2', 'Ice Blade', 'passive', 'Punches +15% and chill.', pas((p) => { p.meleeMul += 0.15; p.meleeStatus.chill = (p.meleeStatus.chill ?? 0) + 15; })),
        n('frost_c3', 'Frost Strikes', 'passive', 'Every 3rd punch: +40 chill and exposes foe (+25% damage taken).', pas((p) => { p.finisherStatus.chill = (p.finisherStatus.chill ?? 0) + 40; p.finisherStatus.exposed = 3; })),
        n('frost_c4', 'Shattering Strike', 'passive', 'Any punch shatters frozen foes, for triple damage.', pas((p) => { p.shatterAny = true; p.shatterMul = Math.max(p.shatterMul, 3); })),
        n('frost_c5', 'Frost Execution', 'passive', 'Punching a chilled foe under 30% HP finishes it (bosses take double).', pas((p) => { p.frostExecute = true; })),
      ],
    },
  ],
};

const WATER_C = '#0ea5e9';
const wa = (p: Parameters<typeof mk>[2]) => mk('water', WATER_C, p);

const WATER: TomeDef = {
  id: 'water',
  strain: 'elemental',
  name: 'Water',
  roles: ['Healing', 'Control', 'Utility'],
  blurb: 'Heal yourself, push crowds, trap foes in water.',
  color: WATER_C,
  icon: '💧',
  available: true,
  foundation: n('water_f', 'Water Jet', 'active', 'Jet: 24 dmg, big push, soaks the foe (wet: chills faster, fire makes steam).', add(wa({ id: 'water_jet', name: 'Water Jet', short: 'Jet', kind: 'bolt', cost: 9, cd: 0.5, dmg: 24, speed: 46, knock: 2.4, status: { wet: 6 } }))),
  branches: [
    {
      id: 'water_a',
      name: 'Restoration',
      role: 'Healing',
      nodes: [
        n('water_a2', 'Cleansing Water', 'active', 'Heal 45 HP instantly.', add(wa({ id: 'cleanse', name: 'Cleansing Water', short: 'Heal', kind: 'heal', cost: 22, cd: 8, heal: 45 }))),
        n('water_a3', 'Healing Stream', 'upgrade', 'Cleansing Water also heals 8 HP/s for 6s.', up('cleanse', (a) => { a.regen = 8; a.duration = 6; })),
        n('water_a4', 'Restorative Pool', 'active', 'Pool at your feet for 12s: heals 10 HP/s while inside.', add(wa({ id: 'pool', name: 'Restorative Pool', short: 'Pool', kind: 'zone', cost: 26, cd: 20, radius: 5, range: 0, duration: 12, zone: { type: 'heal', tickDmg: 10, status: {} } }))),
        n('water_a5', 'Spring of Renewal', 'upgrade', 'Pool heals 22 HP/s, restores energy, shields you 40 on entering.', up('pool', (a) => { if (a.zone) { a.zone.tickDmg = 22; a.zone.energyRegen = 8; a.zone.shieldOnEnter = 40; } })),
      ],
    },
    {
      id: 'water_b',
      name: 'Hydrokinesis',
      role: 'Control',
      nodes: [
        n('water_b2', 'Water Whip', 'passive', 'Punches reach 1.5m farther and soak foes.', pas((p) => { p.meleeRange += 1.5; p.meleeStatus.wet = 4; })),
        n('water_b3', 'Whirlpool', 'active', 'Whirlpool at your aim for 6s pulls foes into its centre.', add(wa({ id: 'whirlpool', name: 'Whirlpool', short: 'Whirl', kind: 'zone', cost: 22, cd: 10, radius: 6, range: 18, duration: 6, zone: { type: 'pull', tickDmg: 8, status: { wet: 3, pull: 7 } } }))),
        n('water_b4', 'Water Prison', 'active', 'Trap one foe in water for 4s (bosses: brief stagger).', add(wa({ id: 'prison', name: 'Water Prison', short: 'Prison', kind: 'command', cost: 18, cd: 9, range: 20, status: { stun: 4, wet: 6 } }))),
        n('water_b5', 'Tidal Surge', 'active', 'Apex wave: 90 dmg in a 16m cone, huge push, soaks all.', add(wa({ id: 'tidal', name: 'Tidal Surge', short: 'Tide', kind: 'nova', cone: true, cost: 40, cd: 16, dmg: 90, radius: 16, knock: 4, status: { wet: 8, interrupt: true } }))),
      ],
    },
    {
      id: 'water_c',
      name: 'Fluidity',
      role: 'Defense',
      nodes: [
        n('water_c2', 'Water Shield', 'active', 'Water shield absorbs 50 for 8s and soaks attackers.', (k) => { k.passives.wetOnShieldHit = true; add(wa({ id: 'water_shield', name: 'Water Shield', short: 'Shield', kind: 'shield', cost: 16, cd: 10, shield: 50, duration: 8 }))(k); }),
        n('water_c3', 'Flow Step', 'passive', 'Dash recharges 35% faster and soaks/pushes foes you pass.', pas((p) => { p.flowStep = true; p.dashCdMul *= 0.65; })),
        n('water_c4', 'Deep Reserves', 'passive', '+25 max energy, energy refills 25% faster.', pas((p) => { p.energyBonus += 25; p.energyRegenMul *= 1.25; })),
        n('water_c5', 'Liquid Form', 'active', '8s: take 75% less damage and move 35% faster, but you can\'t punch.', add(wa({ id: 'liquid', name: 'Liquid Form', short: 'Liquid', kind: 'buff', cost: 30, cd: 35, duration: 8, buff: { dr: 0.75, speedMul: 1.35, noMelee: true } }))),
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// MAGIC
// ---------------------------------------------------------------------------

const ENERGY_C = '#a855f7';
const en = (p: Parameters<typeof mk>[2]) => mk('energy', ENERGY_C, p);

const ENERGY: TomeDef = {
  id: 'energy',
  strain: 'magic',
  name: 'Energy',
  roles: ['Offense', 'Defense', 'Utility'],
  blurb: 'Homing balls of magic, shields, stored power.',
  color: ENERGY_C,
  icon: '✦',
  available: true,
  foundation: n('energy_f', 'Energy Bolt', 'active', 'Homing magic orb: 30 dmg.', add(en({ id: 'energy_bolt', name: 'Energy Bolt', short: 'Orb', kind: 'bolt', cost: 10, cd: 0.42, dmg: 30, speed: 36, homing: true }))),
  branches: [
    {
      id: 'energy_a',
      name: 'Projection',
      role: 'Offense',
      nodes: [
        n('energy_a2', 'Concentrated Beam', 'upgrade', 'Energy Bolt +60% dmg and 40% faster.', up('energy_bolt', (a) => { a.dmg *= 1.6; a.speed *= 1.4; })),
        n('energy_a3', 'Piercing Ray', 'upgrade', 'Energy Bolt passes through up to 3 foes.', up('energy_bolt', (a) => { a.pierce = 3; })),
        n('energy_a4', 'Energy Barrage', 'active', '6 homing orbs at once, 35 dmg each.', add(en({ id: 'orb_barrage', name: 'Energy Barrage', short: 'Barr.', kind: 'bolt', cost: 30, cd: 7, dmg: 35, count: 6, spread: 0.5, homing: true, speed: 28 }))),
        n('energy_a5', 'Nova', 'active', 'Apex release: 200 dmg in 12m. 20s cooldown.', add(en({ id: 'nova', name: 'Nova', short: 'Nova', kind: 'nova', cost: 60, cd: 20, dmg: 200, radius: 12, knock: 2.5, status: { stun: 1 } }))),
      ],
    },
    {
      id: 'energy_b',
      name: 'Shielding',
      role: 'Defense',
      nodes: [
        n('energy_b2', 'Energy Shield', 'active', 'Shield absorbs 70 damage for 10s.', add(en({ id: 'energy_shield', name: 'Energy Shield', short: 'Shield', kind: 'shield', cost: 18, cd: 11, shield: 70, duration: 10 }))),
        n('energy_b3', 'Reinforced Shield', 'upgrade', 'Shield +60. While it holds, energy refills 50% faster.', (k) => { k.passives.shieldEnergyRegen = true; up('energy_shield', (a) => { a.shield += 60; })(k); }),
        n('energy_b4', 'Protective Dome', 'active', 'Dome for 8s: inside it you take 50% less and shots are destroyed.', add(en({ id: 'dome', name: 'Protective Dome', short: 'Dome', kind: 'zone', cost: 30, cd: 20, radius: 6, range: 0, duration: 8, zone: { type: 'dome', tickDmg: 0, status: {} } }))),
        n('energy_b5', 'Aegis', 'upgrade', 'Energy Shield absorbs 250 and lasts 14s.', up('energy_shield', (a) => { a.shield = 250; a.duration = 14; a.cd = 24; })),
      ],
    },
    {
      id: 'energy_c',
      name: 'Absorption',
      role: 'Utility',
      nodes: [
        n('energy_c2', 'Energy Catch', 'passive', 'Enemy shots that hit you while dashing or shielded refill 8 energy.', pas((p) => { p.energyCatch = true; })),
        n('energy_c3', 'Capacitor', 'passive', 'Your magic hits store charge (up to 100).', pas((p) => { p.capacitor = true; })),
        n('energy_c4', 'Redirect', 'active', 'Release stored charge in a cone: up to 250 dmg.', add(en({ id: 'discharge', name: 'Redirect', short: 'Release', kind: 'nova', cone: true, cost: 6, cd: 3, dmg: 0, radius: 12, knock: 2, special: 'discharge' }))),
        n('energy_c5', 'Reactor', 'passive', 'When charge is full: 6s of free casts and +50% damage.', pas((p) => { p.reactor = true; })),
      ],
    },
  ],
};

const SPACE_C = '#818cf8';
const sp = (p: Parameters<typeof mk>[2]) => mk('space', SPACE_C, p);

const SPACE: TomeDef = {
  id: 'space',
  strain: 'magic',
  name: 'Space',
  roles: ['Mobility', 'Control', 'Utility'],
  blurb: 'Teleport, portals, banish foes into a pocket dimension.',
  color: SPACE_C,
  icon: '◌',
  available: true,
  foundation: n('space_f', 'Blink', 'active', 'Teleport 14m in your aim direction (never into walls).', add(sp({ id: 'blink', name: 'Blink', short: 'Blink', kind: 'blink', cost: 15, cd: 3, range: 14 }))),
  branches: [
    {
      id: 'space_a',
      name: 'Personal Travel',
      role: 'Mobility',
      nodes: [
        n('space_a2', 'Extended Blink', 'upgrade', 'Blink range 24m.', up('blink', (a) => { a.range = 24; })),
        n('space_a3', 'Chain Blink', 'upgrade', 'Blink twice before it needs to recharge.', up('blink', (a) => { a.charges = 2; })),
        n('space_a4', 'Phase Escape', 'passive', 'Blink makes you untouchable 1.5s and erases nearby enemy shots.', pas((p) => { p.phaseEscape = true; })),
        n('space_a5', 'Dimensional Step', 'upgrade', 'Blink 36m, recharges 40% faster, arrival blast staggers (60 dmg).', (k) => { k.passives.blinkShock = true; up('blink', (a) => { a.range = 36; a.cd *= 0.6; })(k); }),
      ],
    },
    {
      id: 'space_b',
      name: 'Portalcraft',
      role: 'Utility',
      nodes: [
        n('space_b2', 'Small Portal', 'active', 'Tap: place a portal. Tap again: jump back to it.', add(sp({ id: 'gate', name: 'Portal', short: 'Portal', kind: 'gate', cost: 12, cd: 2, range: 160 }))),
        n('space_b3', 'Passage Portal', 'passive', 'Returning through your portal heals 15% HP.', pas((p) => { p.gateHeal = true; })),
        n('space_b4', 'Rift Return', 'passive', 'Returning detonates both portal ends: 70 dmg in 6m.', pas((p) => { p.gateBlast = true; })),
        n('space_b5', 'Gatebuilder', 'passive', 'Returning makes you untouchable 1s and 40% faster for 4s.', pas((p) => { p.gateHaste = true; })),
      ],
    },
    {
      id: 'space_c',
      name: 'Spatial Control',
      role: 'Control',
      nodes: [
        n('space_c2', 'Spatial Pull', 'active', 'Yank a foe to you and stun it 0.8s.', add(sp({ id: 'spatial_pull', name: 'Spatial Pull', short: 'Pull', kind: 'command', cost: 12, cd: 5, range: 24, special: 'pull', status: { stun: 0.8, interrupt: true } }))),
        n('space_c3', 'Rift Push', 'active', 'Cone 10m: hurls foes away and staggers them.', add(sp({ id: 'rift_push', name: 'Rift Push', short: 'Push', kind: 'nova', cone: true, cost: 16, cd: 6, dmg: 30, radius: 10, knock: 4, status: { stun: 0.8 } }))),
        n('space_c4', 'Banishment', 'active', 'Send a foe away for 5s; it returns dazed (bosses: stagger).', add(sp({ id: 'banish', name: 'Banishment', short: 'Banish', kind: 'command', cost: 22, cd: 12, range: 22, status: { banish: 5 } }))),
        n('space_c5', 'Spatial Prison', 'active', 'Apex: 7m prison for 6s. Foes inside slowed 70% and exposed.', add(sp({ id: 'spatial_prison', name: 'Spatial Prison', short: 'Prison', kind: 'zone', cost: 40, cd: 26, radius: 7, range: 18, duration: 6, zone: { type: 'prison', tickDmg: 10, status: { exposed: 1 } } }))),
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// MIND
// ---------------------------------------------------------------------------

const TK_C = '#ec4899';
const tk = (p: Parameters<typeof mk>[2]) => mk('telekinesis', TK_C, p);

const TELEKINESIS: TomeDef = {
  id: 'telekinesis',
  strain: 'mind',
  name: 'Telekinesis',
  roles: ['Control', 'Offense', 'Utility'],
  blurb: 'Move objects and people with your mind.',
  color: TK_C,
  icon: '◉',
  available: true,
  foundation: n('tk_f', 'Psychic Push', 'active', 'Cone 9m: 18 dmg and shoves foes back.', add(tk({ id: 'psy_push', name: 'Psychic Push', short: 'Push', kind: 'nova', cone: true, cost: 10, cd: 1.6, dmg: 18, radius: 9, knock: 3 }))),
  branches: [
    {
      id: 'tk_a',
      name: 'Object Manipulation',
      role: 'Offense',
      nodes: [
        n('tk_a2', 'Object Lift', 'active', 'Lift the nearest small object (14m) and launch it: 60 dmg.', (k) => { k.passives.liftClass = Math.max(k.passives.liftClass, 1) as 1; add(tk({ id: 'tk_throw', name: 'Object Lift', short: 'Throw', kind: 'throw', cost: 12, cd: 3, dmg: 60, range: 14, speed: 36, heavy: true }))(k); }),
        n('tk_a3', 'Remote Throw', 'upgrade', 'Throws reach 22m, home in on foes, +50% dmg.', up('tk_throw', (a) => { a.range = 22; a.homing = true; a.dmg *= 1.5; })),
        n('tk_a4', 'Heavy Object Control', 'passive', 'Lift heavy props too. Throws +60% dmg with 5m splash.', (k) => { k.passives.liftClass = 2; up('tk_throw', (a) => { a.dmg *= 1.6; a.splash = 5; })(k); }),
        n('tk_a5', 'Mass Telekinesis', 'upgrade', 'Throw launches up to 4 objects at once.', up('tk_throw', (a) => { a.count = 4; a.cd += 3; a.cost += 10; })),
      ],
    },
    {
      id: 'tk_b',
      name: 'Enemy Control',
      role: 'Control',
      nodes: [
        n('tk_b2', 'Psychic Grasp', 'active', 'Lift one foe helpless into the air for 2.5s.', add(tk({ id: 'grasp', name: 'Psychic Grasp', short: 'Grasp', kind: 'command', cost: 14, cd: 6, range: 22, status: { lift: 2.5 } }))),
        n('tk_b3', 'Disarm', 'passive', 'Your pushes and lifts interrupt attacks (cancels boss wind-ups).', pas((p) => { p.disarm = true; })),
        n('tk_b4', 'Suspension', 'upgrade', 'Grasp holds up to 3 foes for 4s.', up('grasp', (a) => { a.targets = 3; a.status.lift = 4; })),
        n('tk_b5', 'Psychic Lockdown', 'active', 'Apex: lift every foe within 10m for 3.5s.', add(tk({ id: 'lockdown', name: 'Psychic Lockdown', short: 'Lock', kind: 'nova', cost: 40, cd: 22, dmg: 30, radius: 10, status: { lift: 3.5, interrupt: true } }))),
      ],
    },
    {
      id: 'tk_c',
      name: 'Defensive Force',
      role: 'Defense',
      nodes: [
        n('tk_c2', 'Force Catch', 'passive', 'Enemy shots slow down near you and some drop harmlessly.', pas((p) => { p.forceCatch = true; })),
        n('tk_c3', 'Psychic Barrier', 'active', 'Barrier absorbs 60 for 8s.', add(tk({ id: 'barrier', name: 'Psychic Barrier', short: 'Barrier', kind: 'shield', cost: 16, cd: 10, shield: 60, duration: 8 }))),
        n('tk_c4', 'Repulsion Field', 'passive', 'Foes that crowd within 3m get pushed away.', pas((p) => { p.repulse = true; })),
        n('tk_c5', 'Sovereign Force', 'active', '10s: shots near you are destroyed and foes pushed out of 6m; you move 30% slower.', add(tk({ id: 'sovereign', name: 'Sovereign Force', short: 'Force', kind: 'buff', cost: 35, cd: 35, duration: 10, buff: { projShield: true, pushField: 6, speedMul: 0.7 } }))),
      ],
    },
  ],
};

const DOM_C = '#c084fc';
const dm = (p: Parameters<typeof mk>[2]) => mk('domination', DOM_C, p);

const DOMINATION: TomeDef = {
  id: 'domination',
  strain: 'mind',
  name: 'Domination',
  roles: ['Control', 'Utility'],
  blurb: 'Confuse, frighten and convince people. Turn foes to your side.',
  color: DOM_C,
  icon: '◈',
  available: true,
  foundation: n('dom_f', 'Confusion', 'active', 'One foe loses track of the fight for 4s (bosses: interrupted).', add(dm({ id: 'confuse', name: 'Confusion', short: 'Confuse', kind: 'command', cost: 12, cd: 5, range: 20, status: { confuse: 4, interrupt: true } }))),
  branches: [
    {
      id: 'dom_a',
      name: 'Fear',
      role: 'Control',
      nodes: [
        n('dom_a2', 'Intimidating Pulse', 'active', 'Everyone within 8m flees in fear for 3s.', add(dm({ id: 'fear_pulse', name: 'Intimidating Pulse', short: 'Fear', kind: 'nova', cost: 18, cd: 9, dmg: 0, radius: 8, status: { fear: 3 } }))),
        n('dom_a3', 'Terror Grip', 'passive', 'Frightened foes take 30% more damage.', pas((p) => { p.terrorGrip = true; })),
        n('dom_a4', 'Panic Spread', 'passive', 'Fear effects reach 60% farther and last 2s longer.', pas((p) => { p.fearMul *= 1.6; })),
        n('dom_a5', 'Dread Field', 'active', 'Apex: 9m field of dread for 10s; foes inside keep fleeing.', add(dm({ id: 'dread', name: 'Dread Field', short: 'Dread', kind: 'zone', cost: 40, cd: 30, radius: 9, range: 0, duration: 10, zone: { type: 'fear', tickDmg: 6, status: { fear: 1.2 } } }))),
      ],
    },
    {
      id: 'dom_b',
      name: 'Influence',
      role: 'Utility',
      nodes: [
        n('dom_b2', 'Compulsion', 'passive', 'Confused foes attack their own crew.', pas((p) => { p.compulsion = true; })),
        n('dom_b3', 'Suggestion', 'active', 'Talk a foe under 45% HP into surrendering (full reward). Others are stunned 1.5s.', add(dm({ id: 'suggest', name: 'Suggestion', short: 'Convince', kind: 'command', cost: 16, cd: 6, range: 18, special: 'surrender', hpBelow: 0.45, status: { stun: 1.5 } }))),
        n('dom_b4', 'Turncoat', 'passive', 'Confusion turns the foe into your ally for its duration.', pas((p) => { p.turncoat = true; })),
        n('dom_b5', 'Mass Command', 'upgrade', 'Suggestion works on everyone within 10m of the target.', up('suggest', (a) => { a.targets = 8; a.radius = 10; a.cd += 6; a.cost += 14; })),
      ],
    },
    {
      id: 'dom_c',
      name: 'Possession',
      role: 'Control',
      nodes: [
        n('dom_c2', 'Neural Disruption', 'passive', 'Punches interrupt attacks and weaken foes (-30% damage) for 4s.', pas((p) => { p.neuralDisrupt = true; })),
        n('dom_c3', 'Remote Influence', 'passive', 'Mind commands reach 60% farther and recharge 25% faster.', pas((p) => { p.commandRangeMul *= 1.6; p.commandCdMul *= 0.75; })),
        n('dom_c4', 'Possession', 'active', 'Take over a foe for 12s: it fights for you with double damage.', add(dm({ id: 'possess', name: 'Possession', short: 'Possess', kind: 'command', cost: 26, cd: 18, range: 20, status: { turned: 12 }, special: 'possess' }))),
        n('dom_c5', 'Sovereign Mind', 'passive', 'Possess 2 foes, 25s each. While possessing you take 20% more damage.', pas((p) => { p.possessionMax = 2; p.exposedWhilePossessing = true; p.possessedMul = 2.2; })),
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Coming-soon tomes (listed so players can see the full roster)
// ---------------------------------------------------------------------------

const soon = (id: TomeId, strain: StrainId, name: string, roles: string[], blurb: string, color: string, icon: string): TomeDef => ({
  id,
  strain,
  name,
  roles,
  blurb,
  color,
  icon,
  available: false,
});

export const TOMES: TomeDef[] = [
  MIGHT,
  FLIGHT,
  soon('velocity', 'physical', 'Velocity', ['Mobility', 'Offense'], 'Super speed and reflexes.', '#facc15', '⚡'),
  soon('fortitude', 'physical', 'Fortitude', ['Defense', 'Control'], 'Unbreakable body, counterattacks.', '#a3a3a3', '🛡'),
  soon('regeneration', 'physical', 'Regeneration', ['Healing', 'Defense'], 'Heal from anything.', '#22c55e', '✚'),
  soon('mutation', 'physical', 'Mutation', ['Specialist'], 'Reshape your body.', '#84cc16', '🧬'),
  FIRE,
  FROST,
  WATER,
  soon('lightning', 'elemental', 'Lightning', ['Offense', 'Mobility'], 'Chain lightning and spark dashes.', '#fde047', '⚡'),
  soon('earth', 'elemental', 'Earth', ['Defense', 'Control'], 'Stone armor, walls and quakes.', '#a16207', '⛰'),
  soon('storms', 'elemental', 'Storms', ['Control', 'Mobility'], 'Wind, gusts and tornadoes.', '#94a3b8', '🌪'),
  ENERGY,
  SPACE,
  soon('gravity', 'magic', 'Gravity', ['Control', 'Defense'], 'Wells, crushing force, floating.', '#6366f1', '◎'),
  soon('matter', 'magic', 'Matter', ['Specialist'], 'Transmute and harden materials.', '#14b8a6', '⬢'),
  soon('shadow', 'magic', 'Shadow', ['Specialist', 'Mobility'], 'Stealth and shadow strikes.', '#334155', '☾'),
  soon('light', 'magic', 'Light', ['Healing', 'Offense'], 'Radiant healing and beams.', '#fef08a', '☀'),
  TELEKINESIS,
  DOMINATION,
  soon('telepathy', 'mind', 'Telepathy', ['Utility', 'Support'], 'Read minds, find clues.', '#f472b6', '☍'),
  soon('illusion', 'mind', 'Illusion', ['Specialist', 'Control'], 'Decoys and false images.', '#e879f9', '◐'),
  soon('precognition', 'mind', 'Precognition', ['Defense', 'Utility'], 'See attacks before they land.', '#67e8f9', '◔'),
  soon('psionics', 'mind', 'Psionics', ['Offense', 'Defense'], 'Psychic blades and blasts.', '#d946ef', '✷'),
];

// ---------------------------------------------------------------------------
// Hybrids
// ---------------------------------------------------------------------------

export const HYBRIDS: HybridDef[] = [
  {
    id: 'hy_shatter_punch',
    name: 'Shattering Punch',
    desc: 'Power Punch deep-freezes its target; punching a frozen foe deals x4 and chills everyone within 5m.',
    tomes: ['might', 'frost'],
    requires: [['might_a2'], ['frost_a2']],
    cost: 2,
    apply: (k) => {
      k.passives.shatterPunch = true;
      up('power_punch', (a) => { a.status.chill = (a.status.chill ?? 0) + 60; })(k);
    },
  },
  {
    id: 'hy_meteor_slam',
    name: 'Meteor Slam',
    desc: 'Dive Strike lands with a full Ground Slam; the higher you fall from, the wider it gets (up to x2).',
    tomes: ['might', 'flight'],
    requires: [['might_b4'], ['flight_b3']],
    cost: 2,
    apply: (k) => {
      k.passives.meteorSlam = true;
    },
  },
  {
    id: 'hy_rift_grasp',
    name: 'Rift Grasp',
    desc: 'New power: rip a foe through space to right in front of you and hold it in the air for 2s.',
    tomes: ['space', 'telekinesis'],
    requires: [['space_a2'], ['tk_a2', 'tk_b2']],
    cost: 2,
    apply: add(mk('space', '#f0abfc', { id: 'rift_grasp', name: 'Rift Grasp', short: 'Rift', kind: 'command', cost: 18, cd: 8, range: 30, special: 'rift', status: { lift: 2, interrupt: true } })),
  },
  {
    id: 'hy_steam',
    name: 'Scalding Steam',
    desc: 'Firebolts on soaked foes burst into steam: 50 dmg in 5m and a 1.5s stun.',
    tomes: ['fire', 'water'],
    requires: [['fire_f'], ['water_a2', 'water_b2', 'water_c2']],
    cost: 2,
    apply: pas((p) => { p.steam = true; }),
  },
];

// ---------------------------------------------------------------------------
// Lookups
// ---------------------------------------------------------------------------

export interface NodeInfo {
  node: NodeDef;
  tome: TomeDef;
  /** -1 = foundation */
  branchIndex: number;
  rank: 1 | 2 | 3 | 4 | 5;
  prereq: string | null;
}

export const NODE_INDEX: Record<string, NodeInfo> = {};
for (const t of TOMES) {
  if (!t.foundation || !t.branches) continue;
  NODE_INDEX[t.foundation.id] = { node: t.foundation, tome: t, branchIndex: -1, rank: 1, prereq: null };
  t.branches.forEach((b, bi) => {
    b.nodes.forEach((node, ni) => {
      NODE_INDEX[node.id] = {
        node,
        tome: t,
        branchIndex: bi,
        rank: (ni + 2) as 2 | 3 | 4 | 5,
        prereq: ni === 0 ? t.foundation!.id : b.nodes[ni - 1].id,
      };
    });
  });
}

export const TOME_INDEX = Object.fromEntries(TOMES.map((t) => [t.id, t])) as Record<TomeId, TomeDef>;
export const HYBRID_INDEX = Object.fromEntries(HYBRIDS.map((h) => [h.id, h])) as Record<string, HybridDef>;
export const STRAIN_INDEX = Object.fromEntries(STRAINS.map((s) => [s.id, s])) as Record<StrainId, StrainDef>;

export function tomesOfStrain(strain: StrainId): TomeDef[] {
  return TOMES.filter((t) => t.strain === strain);
}
