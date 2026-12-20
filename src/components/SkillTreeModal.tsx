import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Lock, Sparkles, X } from 'lucide-react';
import { ARCHETYPE_META, SKILL_TREE } from '../data/skills';
import { canUpgrade, lockReason, nextUnlockHint, TIER_RULES } from '../game/progression';
import { PlayerProgression, SkillArchetype, SkillId, SkillNode } from '../types/game';

interface SkillTreeModalProps {
  progression: PlayerProgression;
  onUpgradeSkill: (skillId: SkillId) => void;
  onClose: () => void;
}

const MOBILE_BRANCHES: { id: SkillArchetype; label: string; accent: string }[] = [
  { id: 'juggernaut', label: 'Juggernaut', accent: '#f59e0b' },
  { id: 'stratos', label: 'Stratos', accent: '#06b6d4' },
  { id: 'solaris', label: 'Solaris', accent: '#ef4444' },
  { id: 'synergy', label: 'Synergies', accent: '#a855f7' },
];

export const SkillTreeModal: React.FC<SkillTreeModalProps> = ({
  progression,
  onUpgradeSkill,
  onClose,
}) => {
  const [selectedId, setSelectedId] = useState<SkillId>('jug_strength');
  const [mobileView, setMobileView] = useState<'list' | 'web'>('list');
  const [mobileBranch, setMobileBranch] = useState<SkillArchetype>('juggernaut');

  const nodeMap = useMemo(() => {
    const map = new Map<SkillId, SkillNode>();
    for (const node of SKILL_TREE) map.set(node.id, node);
    return map;
  }, []);

  const getRank = (id: SkillId) => progression.skillRanks[id] ?? 0;

  // "Open" = only points stand in the way (tier, strain and prerequisites are met)
  const isPrereqMet = (node: SkillNode) => {
    const reason = lockReason(node, progression);
    return reason === null || reason === 'Maxed' || /^Needs \d+ points?$/.test(reason);
  };

  const selectedNode = nodeMap.get(selectedId) ?? SKILL_TREE[0];
  const selectedRank = getRank(selectedNode.id);
  const selectedPrereqMet = isPrereqMet(selectedNode);
  const selectedMaxed = selectedRank >= selectedNode.maxRank;
  const canUpgradeSelected = canUpgrade(selectedNode, progression);
  const selectedLock = lockReason(selectedNode, progression);

  const branchTotals = useMemo(() => {
    let jug = 0;
    let str = 0;
    let sol = 0;
    let syn = 0;
    for (const n of SKILL_TREE) {
      const r = progression.skillRanks[n.id] ?? 0;
      if (n.archetype === 'juggernaut') jug += r;
      else if (n.archetype === 'stratos') str += r;
      else if (n.archetype === 'solaris') sol += r;
      else if (n.archetype === 'synergy') syn += r;
    }
    return { jug, str, sol, syn };
  }, [progression.skillRanks]);

  const mobileBranchNodes = useMemo(
    () => SKILL_TREE.filter((n) => n.archetype === mobileBranch),
    [mobileBranch],
  );

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-2 sm:p-4 lg:p-6">
      <div className="flex h-[94dvh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-white/15 bg-[#0b111e] shadow-2xl lg:h-[90dvh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2 sm:px-6 sm:py-3">
          <div className="min-w-0">
            <h2 className="truncate font-display text-lg font-bold text-white sm:text-xl">Powers</h2>
            <p className="mt-0.5 truncate text-[11px] text-slate-400">Next: {nextUnlockHint(progression)}</p>
          </div>
          <div className="flex shrink-0 items-center gap-3 sm:gap-5">
            <div className="hidden items-center gap-4 text-xs md:flex">
              <span className="font-semibold text-amber-400">
                Juggernaut <strong className="font-mono-num">{branchTotals.jug}</strong>
              </span>
              <span className="font-semibold text-cyan-400">
                Stratos <strong className="font-mono-num">{branchTotals.str}</strong>
              </span>
              <span className="font-semibold text-rose-400">
                Solaris <strong className="font-mono-num">{branchTotals.sol}</strong>
              </span>
              <span className="font-semibold text-purple-400">
                Synergy <strong className="font-mono-num">{branchTotals.syn}/2</strong>
              </span>
            </div>
            <div className="rounded-lg border border-cyan-400/40 bg-cyan-950/30 px-3 py-1 text-right sm:px-3.5 sm:py-1.5">
              <div className="text-[9px] font-semibold uppercase tracking-wider text-cyan-300 sm:text-[10px]">
                Points
              </div>
              <div className="font-mono-num text-base font-bold leading-none text-white sm:text-lg">
                {progression.skillPoints}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Mobile View Switcher (Phone/Tablet < 1024px) */}
        <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#080d17] px-3 py-2 lg:hidden">
          <div className="flex gap-1.5 overflow-x-auto">
            {mobileView === 'list' &&
              MOBILE_BRANCHES.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setMobileBranch(b.id);
                    const first = SKILL_TREE.find((n) => n.archetype === b.id);
                    if (first) setSelectedId(first.id);
                  }}
                  style={
                    mobileBranch === b.id
                      ? { backgroundColor: b.accent, color: '#090e1a' }
                      : undefined
                  }
                  className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                    mobileBranch === b.id
                      ? ''
                      : 'bg-white/5 text-slate-300'
                  }`}
                >
                  {b.label}
                  {progression.heroProfile.strain === b.id ? ' ★' : ''}
                </button>
              ))}
          </div>
          <button
            type="button"
            onClick={() => setMobileView((v) => (v === 'list' ? 'web' : 'list'))}
            className="shrink-0 rounded-md border border-white/20 bg-white/10 px-2.5 py-1.5 text-[11px] font-bold text-white"
          >
            {mobileView === 'list' ? 'Web Map' : 'Branch List'}
          </button>
        </div>

        {/* Main Content */}
        <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
          {/* Phone Branch List Mode (fast thumb navigation on Android) */}
          {mobileView === 'list' && (
            <div className="flex-1 space-y-2.5 overflow-y-auto bg-[#070b13] p-3 lg:hidden">
              {mobileBranchNodes.map((node) => {
                const rank = getRank(node.id);
                const maxed = rank >= node.maxRank;
                const prereqMet = isPrereqMet(node);
                const isSelected = selectedId === node.id;
                const canAfford = prereqMet && !maxed && progression.skillPoints >= node.costPerRank;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedId(node.id)}
                    style={{
                      borderColor: isSelected
                        ? '#ffffff'
                        : rank > 0
                          ? node.accentHex
                          : 'rgba(255,255,255,0.1)',
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 p-3 text-left transition-colors ${
                      isSelected ? 'bg-[#121d33]' : 'bg-[#0d1424]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-display text-sm font-bold text-white">
                          {node.name}
                        </span>
                        {node.isCapstone && (
                          <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                            CAPSTONE
                          </span>
                        )}
                        {node.isSynergy && (
                          <span className="rounded bg-purple-400/20 px-1.5 py-0.5 text-[9px] font-bold text-purple-300">
                            SYNERGY
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-300">
                        {node.gameplaySummary}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span
                        className="font-mono-num text-xs font-bold"
                        style={{ color: rank > 0 ? node.accentHex : '#94a3b8' }}
                      >
                        {rank}/{node.maxRank}
                      </span>
                      {!prereqMet && rank === 0 ? (
                        <Lock className="h-4 w-4 text-slate-500" />
                      ) : maxed ? (
                        <Check className="h-4 w-4 text-emerald-400" />
                      ) : canAfford ? (
                        <span className="rounded bg-cyan-400 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                          {node.costPerRank} pt
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500">{node.costPerRank} pt</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Interactive SVG Web Canvas (Always shown on desktop; toggleable on mobile) */}
          <div
            className={`relative flex-1 overflow-auto bg-[#070b13] p-4 ${
              mobileView === 'list' ? 'hidden lg:block' : 'block'
            }`}
          >
            <div className="pointer-events-none absolute left-5 top-4 z-10 text-xs font-bold uppercase tracking-wider text-amber-400/90">
              Juggernaut · Kinetic Force
            </div>
            <div className="pointer-events-none absolute left-1/2 top-4 z-10 -translate-x-1/2 text-xs font-bold uppercase tracking-wider text-cyan-400/90">
              Stratos · Velocity &amp; Phase
            </div>
            <div className="pointer-events-none absolute right-5 top-4 z-10 text-xs font-bold uppercase tracking-wider text-rose-400/90">
              Solaris · Fire &amp; Mending
            </div>

            <div className="relative mx-auto aspect-[1000/620] min-w-[680px] w-full max-w-[820px]">
              <svg
                viewBox="0 0 1000 620"
                className="h-full w-full"
                aria-label="Skill Tree Connections"
              >
                <circle
                  cx="500"
                  cy="330"
                  r="165"
                  fill="none"
                  stroke="rgba(148,163,184,0.1)"
                  strokeDasharray="4 6"
                />
                <circle
                  cx="500"
                  cy="330"
                  r="315"
                  fill="none"
                  stroke="rgba(148,163,184,0.08)"
                  strokeDasharray="4 8"
                />

                {SKILL_TREE.map((node) =>
                  node.requires.map((req) => {
                    const parent = nodeMap.get(req.id);
                    if (!parent) return null;
                    const parentMet = getRank(req.id) >= req.minRank;
                    const childActive = getRank(node.id) > 0;
                    const isSynergyEdge = Boolean(node.isSynergy);
                    const strokeColor = childActive
                      ? node.accentHex
                      : parentMet
                        ? 'rgba(226,232,240,0.45)'
                        : 'rgba(100,116,139,0.28)';

                    return (
                      <line
                        key={`${req.id}-${node.id}`}
                        x1={parent.x}
                        y1={parent.y}
                        x2={node.x}
                        y2={node.y}
                        stroke={strokeColor}
                        strokeWidth={childActive ? 3.2 : parentMet ? 2.2 : 1.6}
                        strokeDasharray={isSynergyEdge || !parentMet ? '6 5' : undefined}
                      />
                    );
                  }),
                )}
              </svg>

              {SKILL_TREE.map((node) => {
                const rank = getRank(node.id);
                const maxed = rank >= node.maxRank;
                const prereqMet = isPrereqMet(node);
                const isSelected = selectedId === node.id;
                const isCore = node.id === 'genesis_core';
                const canAfford = prereqMet && !maxed && progression.skillPoints >= node.costPerRank;

                const sizeClass = isCore
                  ? 'h-16 w-16'
                  : node.isCapstone || node.isSynergy
                    ? 'h-14 w-14'
                    : 'h-12 w-12';

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedId(node.id)}
                    style={{
                      left: `${(node.x / 1000) * 100}%`,
                      top: `${(node.y / 620) * 100}%`,
                      borderColor: isSelected
                        ? '#ffffff'
                        : rank > 0
                          ? node.accentHex
                          : canAfford
                            ? 'rgba(226,232,240,0.55)'
                            : 'rgba(100,116,139,0.35)',
                      boxShadow:
                        rank > 0 || isSelected
                          ? `0 0 18px ${node.accentHex}45`
                          : undefined,
                    }}
                    className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center rounded-xl border-2 transition-transform hover:scale-108 ${sizeClass} ${
                      rank > 0
                        ? 'bg-[#121c30] text-white'
                        : prereqMet
                          ? 'bg-[#0e1525] text-slate-200'
                          : 'bg-[#0a0f1a] text-slate-500'
                    }`}
                  >
                    {node.hotkey && (
                      <span className="absolute -right-2 -top-2 rounded bg-slate-950 px-1.5 py-0.5 font-mono-num text-[9px] font-bold text-slate-200 border border-white/20">
                        {node.hotkey}
                      </span>
                    )}

                    {!prereqMet && rank === 0 ? (
                      <Lock className="h-4 w-4 text-slate-500" />
                    ) : node.isSynergy ? (
                      <Sparkles className="h-5 w-5" style={{ color: node.accentHex }} />
                    ) : maxed ? (
                      <Check className="h-5 w-5" style={{ color: node.accentHex }} />
                    ) : (
                      <span
                        className="font-display text-xs font-extrabold uppercase"
                        style={{ color: rank > 0 ? node.accentHex : '#e2e8f0' }}
                      >
                        {node.name
                          .split(' ')
                          .map((w) => w[0])
                          .join('')
                          .slice(0, 2)}
                      </span>
                    )}

                    {!isCore && (
                      <span className="mt-0.5 font-mono-num text-[10px] font-bold leading-none text-slate-300">
                        {rank}/{node.maxRank}
                      </span>
                    )}

                    <span
                      className={`pointer-events-none absolute top-full mt-1.5 whitespace-nowrap rounded bg-[#070b13]/90 px-1.5 py-0.5 text-[10px] font-semibold ${
                        isSelected ? 'text-white' : rank > 0 ? 'text-slate-200' : 'text-slate-400'
                      }`}
                    >
                      {node.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right/Bottom Node Inspector Panel */}
          <div className="flex w-full shrink-0 flex-col justify-between overflow-y-auto border-t border-white/10 bg-[#0d1424] p-4 sm:w-80 sm:border-l sm:border-t-0 sm:p-5 lg:w-88 lg:p-6">
            <div className="max-h-[26dvh] space-y-3 overflow-y-auto lg:max-h-none lg:space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className="text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: selectedNode.accentHex }}
                  >
                    {ARCHETYPE_META[selectedNode.archetype].title}
                    {` · ${TIER_RULES[selectedNode.tier].label}`}
                    {selectedNode.isCapstone ? ' · Capstone' : ''}
                    {selectedNode.isSynergy ? ' · Cross-Branch' : ''}
                  </span>
                  {selectedNode.hotkey && (
                    <span className="rounded border border-white/20 bg-white/5 px-2 py-0.5 font-mono-num text-[11px] font-bold text-slate-200">
                      [{selectedNode.hotkey}]
                    </span>
                  )}
                </div>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-white sm:text-2xl">
                    {selectedNode.name}
                  </h3>
                  <span className="font-mono-num text-xs font-semibold text-slate-300">
                    Rank {selectedRank}/{selectedNode.maxRank}
                  </span>
                </div>
                <div className="mt-1.5 flex gap-1">
                  {Array.from({ length: selectedNode.maxRank }).map((_, idx) => (
                    <span
                      key={idx}
                      className="h-1.5 w-6 rounded-sm"
                      style={{
                        backgroundColor:
                          idx < selectedRank
                            ? selectedNode.accentHex
                            : 'rgba(148,163,184,0.22)',
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-white/10 bg-[#080d17] p-3">
                <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
                  {selectedNode.gameplaySummary}
                </p>
                <p className="mt-1.5 font-mono-num text-[11px] font-semibold text-cyan-300 sm:text-xs">
                  {selectedNode.rankScaleSummary}
                </p>
              </div>

              <div className="rounded-lg border border-white/10 bg-[#080d17] p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  3D Visual Evolution
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
                  {selectedNode.appearanceSummary}
                </p>
              </div>

              {selectedNode.requires.length > 0 && (
                <div className="rounded-lg border border-white/10 bg-[#080d17] p-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Requirements
                  </div>
                  <ul className="mt-1 space-y-1">
                    {selectedNode.requires.map((req) => {
                      const reqNode = nodeMap.get(req.id);
                      const met = getRank(req.id) >= req.minRank;
                      return (
                        <li
                          key={req.id}
                          className={`flex items-center justify-between text-xs ${
                            met ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          <span>{reqNode?.name ?? req.id}</span>
                          <span className="font-mono-num font-bold">
                            {getRank(req.id)}/{req.minRank}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>

            <div className="mt-3 pt-3 border-t border-white/10 lg:mt-5 lg:pt-4">
              {selectedMaxed ? (
                <div className="flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-400/40 bg-emerald-950/30 py-3 text-sm font-bold text-emerald-300">
                  <Check className="h-4 w-4" />
                  <span>Mastered (Max Rank)</span>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!canUpgradeSelected}
                  onClick={() => onUpgradeSkill(selectedNode.id)}
                  className={`flex w-full items-center justify-center gap-2 rounded-lg py-3 font-display text-sm font-bold transition-colors ${
                    canUpgradeSelected
                      ? 'bg-cyan-400 text-slate-950 active:scale-98 hover:bg-cyan-300'
                      : 'cursor-not-allowed bg-slate-800 text-slate-500'
                  }`}
                >
                  {!canUpgradeSelected && selectedLock ? (
                    <>
                      <Lock className="h-4 w-4" />
                      <span>{selectedLock}</span>
                    </>
                  ) : (
                    <>
                      <span>
                        {selectedRank === 0 ? 'Unlock Power' : `Upgrade to Rank ${selectedRank + 1}`} (
                        {selectedNode.costPerRank} pt)
                      </span>
                      <ArrowUpRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
