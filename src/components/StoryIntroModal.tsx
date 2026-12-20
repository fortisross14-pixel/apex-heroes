import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Compass, Flame, Shield, Sparkles } from 'lucide-react';
import { HeroProfile } from '../types/game';

interface StoryIntroModalProps {
  profile: HeroProfile;
  touchMode: boolean;
  onComplete: () => void;
}

export const StoryIntroModal: React.FC<StoryIntroModalProps> = ({
  profile,
  touchMode,
  onComplete,
}) => {
  const [sceneIdx, setSceneIdx] = useState(0);

  const originBeat =
    profile.origin === 'street'
      ? {
          eyebrow: 'Origin · Street Catalyst',
          heading: `${profile.name} Awakens`,
          body: `You were delivering supplies across Old Brick Quarter when Vektor Syndicate’s stolen Genesis reactor ruptured overhead. The shockwave should have leveled the block—instead, your muscles absorbed the kinetic surge, turning an ordinary New Meridian local into something extraordinary.`,
          accent: '#f59e0b',
          icon: Flame,
          tag: 'Bonus Power: Super Strength (Rank 1)',
        }
      : profile.origin === 'lab'
        ? {
            eyebrow: 'Origin · Genesis Lab Subject',
            heading: `${profile.name} Breaks Free`,
            body: `You volunteered for Dr. Aris Thorne’s cellular regeneration trials before Vektor Syndicate raided the facility and stole the Genesis Core. During last night’s containment breach, your bio-capacitor ignited—giving you raw meta-energy control and a narrow escape into Old Brick Quarter.`,
            accent: '#38bdf8',
            icon: Sparkles,
            tag: 'Bonus Power: Meta Capacitor (Rank 1)',
          }
        : {
            eyebrow: 'Origin · Vanguard Cadet',
            heading: `${profile.name} Holds the Line`,
            body: `As a Metro Defense cadet guarding the Midtown perimeter during last night’s Genesis blast, you dove in front of trapped commuters to shield them from the fallout. You walked out of the smoke unharmed—your cells hardened with meta-human resilience.`,
            accent: '#10b981',
            icon: Shield,
            tag: 'Bonus Power: Resilience (Rank 1)',
          };

  const scenes = [
    {
      eyebrow: 'Prologue · Last Night in New Meridian',
      heading: 'The Genesis Incident',
      body: 'A rogue tech syndicate called Vektor hijacked Dr. Aris Thorne’s experimental Genesis Core in Midtown, triggering a sky-splitting energy surge across all five districts. By sunrise, Vektor crews flooded the streets to lock down the neighborhoods and hunt anyone awakened by the blast.',
      accent: '#38bdf8',
      icon: Sparkles,
      tag: '5 Districts · 6 Story Chapters · Evolving Meta-Human Powers',
    },
    originBeat,
    {
      eyebrow: 'Prologue · Morning in Old Brick Quarter',
      heading: 'Trouble at Bell’s Corner Market',
      body: `Dawn breaks over sunlit Old Brick Quarter. No one is attacking you yet—for a moment, the block is quiet. Then you hear shouting just across the street outside Bell’s Corner Market. Shop owner Marcus Bell is waving toward you beside a golden marker.`,
      accent: '#f59e0b',
      icon: Compass,
      tag: touchMode
        ? 'First Objective: Walk forward & tap Talk to Marcus Bell'
        : 'First Objective: Walk forward & press [T] to speak with Marcus Bell',
    },
  ];

  const current = scenes[sceneIdx];
  const Icon = current.icon;
  const isLast = sceneIdx === scenes.length - 1;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-[#060a14]/80 p-3 sm:items-center sm:p-6">
      <div className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0b111e] shadow-2xl">
        {/* Top Progress Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#080d17] px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15"
              style={{ backgroundColor: `${current.accent}22`, color: current.accent }}
            >
              <Icon className="h-4 w-4" />
            </div>
            <span
              className="text-[11px] font-bold uppercase tracking-wider"
              style={{ color: current.accent }}
            >
              {current.eyebrow}
            </span>
          </div>

          <button
            type="button"
            onClick={onComplete}
            className="text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            Skip Prologue
          </button>
        </div>

        {/* Narrative Body */}
        <div className="overflow-y-auto px-5 py-6 sm:px-8 sm:py-8">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {current.heading}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-200 sm:text-base sm:leading-relaxed">
            {current.body}
          </p>

          <div
            className="mt-5 rounded-lg border px-4 py-3 text-xs font-semibold"
            style={{
              borderColor: `${current.accent}45`,
              backgroundColor: `${current.accent}14`,
              color: '#f8fafc',
            }}
          >
            {current.tag}
          </div>

          {/* Scene Dots */}
          <div className="mt-6 flex items-center gap-2">
            {scenes.map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all ${
                  idx === sceneIdx
                    ? 'w-8 bg-amber-400'
                    : idx < sceneIdx
                      ? 'w-4 bg-amber-400/50'
                      : 'w-4 bg-slate-700'
                }`}
              />
            ))}
            <span className="ml-2 font-mono-num text-[11px] text-slate-400">
              Scene {sceneIdx + 1} of {scenes.length}
            </span>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="flex items-center justify-between border-t border-white/10 bg-[#080d17] px-5 py-4 sm:px-6">
          <button
            type="button"
            disabled={sceneIdx === 0}
            onClick={() => setSceneIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-300 disabled:opacity-35 hover:bg-white/10 hover:text-white transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          {!isLast ? (
            <button
              type="button"
              onClick={() => setSceneIdx((i) => Math.min(scenes.length - 1, i + 1))}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-5 py-2.5 font-display text-xs font-bold text-slate-950 hover:bg-cyan-300 transition-colors"
            >
              <span>Next Scene</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onComplete}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-5 py-2.5 font-display text-xs font-bold text-slate-950 hover:bg-amber-300 transition-colors"
            >
              <Compass className="h-4 w-4" />
              <span>Step Into Old Brick Quarter</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
