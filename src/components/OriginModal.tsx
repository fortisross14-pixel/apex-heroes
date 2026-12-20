import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { HeroBuild, HeroProfile, SkillId } from '../types/game';

type Strain = NonNullable<HeroProfile['strain']>;

export interface OriginChoice {
  profile: HeroProfile;
  starterPower: SkillId;
}

interface OriginModalProps {
  initialProfile: HeroProfile;
  onPreviewChange: (choice: OriginChoice) => void;
  onConfirm: (choice: OriginChoice) => void;
}

const STRAINS: {
  id: Strain;
  title: string;
  line: string;
  accent: string;
  powers: { id: SkillId; name: string; line: string }[];
}[] = [
  {
    id: 'juggernaut',
    title: 'Juggernaut',
    line: 'Strength and toughness',
    accent: '#f59e0b',
    powers: [
      { id: 'jug_slam', name: 'Seismic Slam', line: 'Smash the ground, hit everyone around you' },
      { id: 'jug_strength', name: 'Titan Strength', line: 'Every punch hits much harder' },
    ],
  },
  {
    id: 'stratos',
    title: 'Stratos',
    line: 'Speed and space',
    accent: '#06b6d4',
    powers: [
      { id: 'str_teleport', name: 'Phase Teleport', line: 'Blink forward through danger' },
      { id: 'str_velocity', name: 'Hyper Velocity', line: 'Run faster, dash farther' },
    ],
  },
  {
    id: 'solaris',
    title: 'Solaris',
    line: 'Fire and healing',
    accent: '#ef4444',
    powers: [
      { id: 'sol_flare', name: 'Solar Flare', line: 'Throw bolts of fire from range' },
      { id: 'sol_mending', name: 'Primal Mending', line: 'Heal yourself and push enemies back' },
    ],
  },
];

const BUILDS: { id: HeroBuild; label: string }[] = [
  { id: 'slim', label: 'Agile' },
  { id: 'athletic', label: 'Athletic' },
  { id: 'heavy', label: 'Heavy' },
];
const SKIN_TONES = ['#f3cfb6', '#e6b89c', '#c68b65', '#8d5524', '#5c3818'];
const HAIR_COLORS = ['#1e293b', '#451a03', '#b45309', '#e2e8f0', '#991b1b'];
const ACCENT_COLORS = ['#38bdf8', '#f59e0b', '#ef4444', '#10b981', '#a855f7'];

const STEPS = ['Your strain', 'First power', 'Who are you?'];

export const OriginModal: React.FC<OriginModalProps> = ({ initialProfile, onPreviewChange, onConfirm }) => {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<HeroProfile>({ ...initialProfile, strain: initialProfile.strain ?? 'juggernaut' });
  const [power, setPower] = useState<SkillId>('jug_slam');

  const strain = STRAINS.find((s) => s.id === profile.strain) ?? STRAINS[0];

  const push = (nextProfile: HeroProfile, nextPower: SkillId) => {
    setProfile(nextProfile);
    setPower(nextPower);
    onPreviewChange({ profile: nextProfile, starterPower: nextPower });
  };

  const chooseStrain = (id: Strain) => {
    const s = STRAINS.find((x) => x.id === id)!;
    push({ ...profile, strain: id, starterAccent: s.accent }, s.powers[0].id);
  };

  const finish = () => {
    const name = profile.name.trim() || 'Nova';
    onConfirm({ profile: { ...profile, name }, starterPower: power });
  };

  const swatches = (values: string[], current: string, key: 'skinTone' | 'hairColor' | 'starterAccent') => (
    <div className="flex gap-2">
      {values.map((c) => (
        <button
          key={c}
          type="button"
          aria-label={c}
          onClick={() => push({ ...profile, [key]: c }, power)}
          className={`h-10 w-10 rounded-lg border-2 ${current === c ? 'border-white' : 'border-white/20'}`}
          style={{ backgroundColor: c }}
        />
      ))}
    </div>
  );

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-gradient-to-t from-[#070b13]/95 via-[#070b13]/70 to-transparent p-3 sm:items-center sm:justify-start sm:bg-gradient-to-r sm:p-8">
      <div className="flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0b111e]/95 shadow-2xl">
        <div className="border-b border-white/10 px-5 py-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
            Genesis awakening · {step + 1}/3
          </div>
          <h2 className="font-display text-xl font-bold text-white">{STEPS[step]}</h2>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {step === 0 && (
            <>
              <p className="text-sm text-slate-300">Your strain grows all the way. Others stop at Tier II.</p>
              {STRAINS.map((s) => {
                const active = s.id === profile.strain;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => chooseStrain(s.id)}
                    className={`w-full rounded-xl border-2 p-4 text-left ${active ? 'bg-white/5' : 'border-white/10 bg-slate-900/70'}`}
                    style={active ? { borderColor: s.accent } : undefined}
                  >
                    <div className="font-display text-lg font-bold" style={{ color: s.accent }}>
                      {s.title}
                    </div>
                    <div className="text-sm text-slate-300">{s.line}</div>
                  </button>
                );
              })}
            </>
          )}

          {step === 1 &&
            strain.powers.map((p) => {
              const active = p.id === power;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => push(profile, p.id)}
                  className={`w-full rounded-xl border-2 p-4 text-left ${active ? 'bg-white/5' : 'border-white/10 bg-slate-900/70'}`}
                  style={active ? { borderColor: strain.accent } : undefined}
                >
                  <div className="font-display text-lg font-bold text-white">{p.name}</div>
                  <div className="text-sm text-slate-300">{p.line}</div>
                </button>
              );
            })}

          {step === 2 && (
            <>
              <input
                type="text"
                maxLength={20}
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                placeholder="Hero name"
                className="w-full rounded-xl border border-white/15 bg-slate-900 px-4 py-3 text-base font-semibold text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <div className="flex gap-2">
                {BUILDS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => push({ ...profile, build: b.id }, power)}
                    className={`flex-1 rounded-xl border py-3 text-sm font-semibold ${
                      profile.build === b.id ? 'border-amber-400 bg-amber-400/20 text-amber-200' : 'border-white/10 bg-slate-900/70 text-slate-300'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
              <div className="text-xs font-semibold text-slate-400">Skin</div>
              {swatches(SKIN_TONES, profile.skinTone, 'skinTone')}
              <div className="text-xs font-semibold text-slate-400">Hair</div>
              {swatches(HAIR_COLORS, profile.hairColor, 'hairColor')}
              <div className="text-xs font-semibold text-slate-400">Energy colour</div>
              {swatches(ACCENT_COLORS, profile.starterAccent, 'starterAccent')}
            </>
          )}
        </div>

        <div className="flex gap-2 border-t border-white/10 bg-[#080d17] p-3">
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="flex items-center justify-center rounded-xl border border-white/15 px-4 py-3 text-slate-300"
              aria-label="Back"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
          {step < 2 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-cyan-400 py-3 font-display text-base font-bold text-slate-950"
            >
              <span>Next</span>
              <ChevronRight className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={finish}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-cyan-400 py-3 font-display text-base font-bold text-slate-950"
            >
              <Play className="h-5 w-5 fill-current" />
              <span>Become {profile.name.trim() || 'a hero'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
