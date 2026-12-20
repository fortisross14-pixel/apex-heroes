import React, { useEffect, useRef, useState } from 'react';
import { DoorOpen } from 'lucide-react';

/**
 * Story opening: your apartment on a normal morning. TV news in the background,
 * your phone buzzing with a rush job that will change everything.
 */
interface HomeSceneProps {
  onHeadOut: () => void;
}

type Msg = { from: 'mom' | 'jules' | 'me'; text: string };

const NEWS = [
  'GENESIS LAB: Dr. Aris Thorne promises "a cure for everything" by spring',
  'HARBORFRONT: Third cargo theft this month. Police point to the Vektor crew',
  'WEATHER: Sunny over New Meridian, 22°C',
  'MIDTOWN: Vektor Dynamics CEO Director Voss buys another tower',
];

const SCRIPT: Msg[] = [
  { from: 'mom', text: 'Morning! Did you eat? Rent is due Friday ❤️' },
  { from: 'jules', text: 'You up? RUSH JOB 🚨' },
  { from: 'jules', text: 'Parcel at Bell’s Market → Genesis Lab. Pays double.' },
];

const REPLIES = [
  { me: 'On my way 🏃', jules: 'Legend. Lab says it’s fragile. Don’t shake it 😅' },
  { me: 'Double? Give me 5 min', jules: 'You have 3. Lab says it’s fragile, so no tricks 😅' },
];

const NAMES = { mom: 'Mom', jules: 'Jules · Swift Couriers', me: 'You' } as const;

export const HomeScene: React.FC<HomeSceneProps> = ({ onHeadOut }) => {
  const [shown, setShown] = useState(0);
  const [reply, setReply] = useState<number | null>(null);
  const [newsIdx, setNewsIdx] = useState(0);
  const chatRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (shown >= SCRIPT.length) return;
    const t = window.setTimeout(() => setShown((n) => n + 1), shown === 0 ? 700 : 1200);
    return () => window.clearTimeout(t);
  }, [shown]);

  useEffect(() => {
    const t = window.setInterval(() => setNewsIdx((i) => (i + 1) % NEWS.length), 3800);
    return () => window.clearInterval(t);
  }, []);

  const messages: Msg[] = SCRIPT.slice(0, shown);
  if (reply !== null) {
    messages.push({ from: 'me', text: REPLIES[reply].me }, { from: 'jules', text: REPLIES[reply].jules });
  }

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages.length]);

  const readyToReply = shown >= SCRIPT.length && reply === null;

  return (
    <div className="fixed inset-0 z-40 overflow-hidden bg-[#1a1410]">
      {/* Apartment backdrop */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#3b2a1e] via-[#2a1f17] to-[#120d0a]" />
      {/* Window with skyline */}
      <div className="absolute left-[6%] top-[12%] h-[38%] w-[34%] sm:w-[22%] overflow-hidden rounded-md border-[6px] border-[#5b4332] bg-gradient-to-b from-sky-300 to-amber-100 shadow-2xl">
        <div className="absolute bottom-0 left-[5%] h-[55%] w-[16%] bg-slate-500" />
        <div className="absolute bottom-0 left-[24%] h-[80%] w-[12%] bg-slate-600" />
        <div className="absolute bottom-0 left-[40%] h-[45%] w-[20%] bg-slate-400" />
        <div className="absolute bottom-0 left-[64%] h-[95%] w-[10%] bg-indigo-900/80" />
        <div className="absolute bottom-0 left-[78%] h-[60%] w-[18%] bg-slate-500" />
        <div className="absolute inset-x-0 top-1/2 h-[6px] bg-[#5b4332]" />
        <div className="absolute inset-y-0 left-1/2 w-[6px] bg-[#5b4332]" />
      </div>
      {/* TV with news */}
      <div className="absolute right-[5%] top-[8%] w-[40%] max-w-[420px] sm:left-[31%] sm:right-auto sm:w-[24%] rounded-lg border-4 border-black bg-black shadow-2xl">
        <div className="aspect-video overflow-hidden rounded bg-gradient-to-br from-blue-900 to-slate-900 p-2">
          <div className="text-[10px] font-black uppercase tracking-widest text-red-400">● Live · NMN News</div>
          <div className="mt-1 font-display text-[11px] font-bold leading-tight text-white ">{NEWS[newsIdx]}</div>
        </div>
        <div className="truncate bg-red-600 px-2 py-0.5 text-[9px] font-bold text-white">{NEWS[(newsIdx + 1) % NEWS.length]}</div>
      </div>
      {/* Floor and couch */}
      <div className="absolute inset-x-0 bottom-0 h-[22%] bg-[#4a3526]" />
      <div className="absolute bottom-[14%] left-[8%] h-[14%] w-[40%] rounded-t-3xl bg-[#6b4f8a] opacity-80" />

      {/* Time caption */}
      <div className="absolute left-3 top-3 rounded-md bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-amber-200">
        Tuesday 7:42 AM · Your apartment, Old Brick Quarter
      </div>

      {/* Phone */}
      <div className="absolute inset-x-0 bottom-0 flex justify-center p-3 sm:inset-y-0 sm:items-center sm:justify-end sm:pr-[3%]">
        <div className="flex h-[min(78dvh,560px)] w-full max-w-[340px] flex-col overflow-hidden rounded-[28px] border-[6px] border-slate-900 bg-[#0b111e] shadow-2xl">
          <div className="flex items-center justify-between bg-[#080d17] px-4 py-2 text-[11px] text-slate-400">
            <span>7:42</span>
            <span className="font-semibold text-slate-200">Messages</span>
            <span>87%</span>
          </div>
          <div ref={chatRef} className="flex-1 space-y-2 overflow-y-auto p-3">
            {messages.map((m, i) => (
              <div key={i} className={`flex flex-col ${m.from === 'me' ? 'items-end' : 'items-start'}`}>
                {m.from !== 'me' && <span className="mb-0.5 text-[10px] text-slate-500">{NAMES[m.from]}</span>}
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                    m.from === 'me' ? 'rounded-br-sm bg-cyan-500 text-slate-950' : m.from === 'mom' ? 'rounded-bl-sm bg-rose-900/60 text-rose-50' : 'rounded-bl-sm bg-slate-700 text-white'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {shown < SCRIPT.length && <div className="text-xs text-slate-500">typing…</div>}
          </div>
          <div className="space-y-2 border-t border-white/10 bg-[#080d17] p-3">
            {readyToReply &&
              REPLIES.map((r, i) => (
                <button key={i} type="button" onClick={() => setReply(i)} className="w-full rounded-xl border border-cyan-400/50 py-2.5 text-sm font-semibold text-cyan-200">
                  {r.me}
                </button>
              ))}
            {reply !== null && (
              <button
                type="button"
                onClick={onHeadOut}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3 font-display text-base font-bold text-slate-950"
              >
                <DoorOpen className="h-5 w-5" />
                Head out
              </button>
            )}
            {!readyToReply && reply === null && <div className="py-2 text-center text-xs text-slate-500">Your phone buzzes…</div>}
          </div>
        </div>
      </div>
    </div>
  );
};
