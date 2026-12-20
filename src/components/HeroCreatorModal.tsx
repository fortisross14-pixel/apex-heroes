import React, { useState } from 'react';
import { ArrowLeft, Play } from 'lucide-react';
import { HeroBuild, HeroOrigin, HeroProfile } from '../types/game';

interface HeroCreatorModalProps {
  initialProfile: HeroProfile;
  onPreviewChange: (profile: HeroProfile) => void;
  onConfirmNewHero: (profile: HeroProfile) => void;
  onBack: () => void;
}

const ORIGINS: { id: HeroOrigin; title: string; bonus: string; desc: string }[] = [
  {
    id: 'street',
    title: 'Street Catalyst',
    bonus: '+12% Melee Impact',
    desc: 'Forged in neighborhood brawls before the Genesis surge.',
  },
  {
    id: 'lab',
    title: 'Genesis Lab Subject',
    bonus: '+20 Meta Energy',
    desc: 'Direct exposure to the experimental capacitor core.',
  },
  {
    id: 'vanguard',
    title: 'Vanguard Cadet',
    bonus: '+25 Max Vitality',
    desc: 'Trained in New Meridian civil defense armor drills.',
  },
];

const BUILDS: { id: HeroBuild; label: string }[] = [
  { id: 'slim', label: 'Agile Frame' },
  { id: 'athletic', label: 'Athletic Frame' },
  { id: 'heavy', label: 'Heavy Frame' },
];

const SKIN_TONES = ['#f3cfb6', '#e6b89c', '#c68b65', '#8d5524', '#5c3818'];
const HAIR_COLORS = ['#1e293b', '#451a03', '#b45309', '#e2e8f0', '#991b1b'];
const ACCENT_COLORS = ['#38bdf8', '#f59e0b', '#ef4444', '#10b981', '#a855f7'];

export const HeroCreatorModal: React.FC<HeroCreatorModalProps> = ({
  initialProfile,
  onPreviewChange,
  onConfirmNewHero,
  onBack,
}) => {
  const [profile, setProfile] = useState<HeroProfile>(initialProfile);

  const update = (patch: Partial<HeroProfile>) => {
    const next = { ...profile, ...patch };
    setProfile(next);
    onPreviewChange(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = profile.name.trim() || 'Nova Vanguard';
    onConfirmNewHero({ ...profile, name: trimmed });
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-gradient-to-r from-[#070b13]/95 via-[#070b13]/82 to-transparent p-3 sm:justify-start sm:p-6 md:p-12">
      <form
        onSubmit={handleSubmit}
        className="flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-white/15 bg-[#0b111e]/95 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div>
            <h2 className="font-display text-xl font-bold text-white">Create Your Meta-Human</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Preview updates live on your 3D hero in New Meridian.
            </p>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back</span>
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Hero Name */}
          <div>
            <label htmlFor="hero-name" className="block text-xs font-semibold text-slate-300">
              Hero Alias / Name
            </label>
            <input
              id="hero-name"
              type="text"
              maxLength={24}
              value={profile.name}
              onChange={(e) => update({ name: e.target.value })}
              placeholder="e.g. Solar Titan, Volt Striker"
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-slate-900 px-3.5 py-2.5 text-sm font-medium text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          {/* Origin Story */}
          <div>
            <div className="text-xs font-semibold text-slate-300">Genesis Origin</div>
            <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {ORIGINS.map((orig) => {
                const active = profile.origin === orig.id;
                return (
                  <button
                    key={orig.id}
                    type="button"
                    onClick={() => update({ origin: orig.id })}
                    className={`rounded-lg border p-3 text-left transition-colors ${
                      active
                        ? 'border-cyan-400 bg-cyan-950/35'
                        : 'border-white/10 bg-slate-900/70 hover:border-white/25'
                    }`}
                  >
                    <div className="font-display text-xs font-bold text-white">{orig.title}</div>
                    <div className="mt-0.5 text-[11px] font-semibold text-cyan-300">
                      {orig.bonus}
                    </div>
                    <div className="mt-1 text-[11px] leading-snug text-slate-400">{orig.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Body Build */}
          <div>
            <div className="text-xs font-semibold text-slate-300">Physique Build</div>
            <div className="mt-2 flex gap-2">
              {BUILDS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => update({ build: b.id })}
                  className={`flex-1 rounded-lg border py-2 text-xs font-semibold transition-colors ${
                    profile.build === b.id
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-white/10 bg-slate-900/70 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          {/* Color Customizers */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <div className="text-xs font-semibold text-slate-300">Skin Tone</div>
              <div className="mt-2 flex gap-2">
                {SKIN_TONES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => update({ skinTone: c })}
                    className={`h-7 w-7 rounded-md border-2 transition-transform ${
                      profile.skinTone === c ? 'scale-110 border-white' : 'border-white/20'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-300">Hair Color</div>
              <div className="mt-2 flex gap-2">
                {HAIR_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => update({ hairColor: c })}
                    className={`h-7 w-7 rounded-md border-2 transition-transform ${
                      profile.hairColor === c ? 'scale-110 border-white' : 'border-white/20'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-300">Starter Energy</div>
              <div className="mt-2 flex gap-2">
                {ACCENT_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => update({ starterAccent: c })}
                    className={`h-7 w-7 rounded-md border-2 transition-transform ${
                      profile.starterAccent === c ? 'scale-110 border-white' : 'border-white/20'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 bg-[#080d17] px-6 py-4">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-400 px-6 py-3 font-display text-sm font-bold tracking-wide text-slate-950 hover:bg-cyan-300 transition-colors"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Launch Into New Meridian</span>
          </button>
        </div>
      </form>
    </div>
  );
};
