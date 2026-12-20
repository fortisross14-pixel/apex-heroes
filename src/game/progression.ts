import { SKILL_TREE } from '../data/skills';
import { PlayerProgression, SkillNode } from '../types/game';

export const SAVE_VERSION = 4;
export const MAX_LEVEL = 30;

/** XP needed to go from `level` to `level + 1`. */
export function xpForLevel(level: number): number {
  return Math.round(80 + 40 * Math.pow(level, 1.4));
}

/** Adds XP (and bonus points) and resolves level-ups. Returns the new state and levels gained. */
export function applyXp(
  prev: PlayerProgression,
  xpDelta: number,
  spDelta = 0,
): { next: PlayerProgression; levelsGained: number } {
  let level = prev.level;
  let xp = prev.xp + xpDelta;
  let skillPoints = prev.skillPoints + spDelta;
  let levelsGained = 0;
  while (level < MAX_LEVEL && xp >= xpForLevel(level)) {
    xp -= xpForLevel(level);
    level += 1;
    skillPoints += 1;
    levelsGained += 1;
  }
  if (level >= MAX_LEVEL) xp = Math.min(xp, xpForLevel(level));
  return {
    next: { ...prev, level, xp, xpToNext: xpForLevel(level), skillPoints },
    levelsGained,
  };
}

export const TIER_RULES: Record<1 | 2 | 3 | 4, { chapters: number; level: number; label: string }> = {
  1: { chapters: 0, level: 1, label: 'Tier I' },
  2: { chapters: 1, level: 4, label: 'Tier II' },
  3: { chapters: 2, level: 10, label: 'Tier III' },
  4: { chapters: 4, level: 18, label: 'Tier IV' },
};

export function isTierOpen(tier: 1 | 2 | 3 | 4, prog: PlayerProgression): boolean {
  const r = TIER_RULES[tier];
  return prog.completedMainChapters >= r.chapters && prog.level >= r.level;
}

export function tierRequirementText(tier: 1 | 2 | 3 | 4): string {
  const r = TIER_RULES[tier];
  const parts: string[] = [];
  if (r.chapters > 0) parts.push(`finish Ch. ${r.chapters}`);
  if (r.level > 1) parts.push(`reach Lv ${r.level}`);
  return parts.join(' and ');
}

/** Off-strain branches stop at Tier II; synergies need your strain as one parent. */
export function isNodeAllowedByStrain(node: SkillNode, prog: PlayerProgression): boolean {
  const strain = prog.heroProfile.strain;
  if (!strain) return true;
  if (node.archetype === 'core') return true;
  if (node.archetype === 'synergy') {
    return node.requires.some((req) => {
      const parent = SKILL_TREE.find((n) => n.id === req.id);
      return parent?.archetype === strain;
    });
  }
  if (node.archetype === strain) return true;
  return node.tier <= 2;
}

/** Why a node can't be ranked up right now (null = it can). */
export function lockReason(node: SkillNode, prog: PlayerProgression): string | null {
  const rank = prog.skillRanks[node.id] ?? 0;
  if (rank >= node.maxRank) return 'Maxed';
  if (!isNodeAllowedByStrain(node, prog)) return 'Not in your strain';
  if (!isTierOpen(node.tier, prog)) return `Opens: ${tierRequirementText(node.tier)}`;
  const missing = node.requires.find((req) => (prog.skillRanks[req.id] ?? 0) < req.minRank);
  if (missing && rank === 0) {
    const parent = SKILL_TREE.find((n) => n.id === missing.id);
    return `Needs ${parent?.name ?? missing.id} ${missing.minRank}`;
  }
  if (prog.skillPoints < node.costPerRank) return `Needs ${node.costPerRank} point${node.costPerRank > 1 ? 's' : ''}`;
  return null;
}

export function canUpgrade(node: SkillNode, prog: PlayerProgression): boolean {
  return lockReason(node, prog) === null;
}

/** Short hint for the next thing to aim for. */
export function nextUnlockHint(prog: PlayerProgression): string {
  for (const tier of [2, 3, 4] as const) {
    if (!isTierOpen(tier, prog)) {
      return `${TIER_RULES[tier].label}: ${tierRequirementText(tier)}`;
    }
  }
  return 'All tiers open';
}
