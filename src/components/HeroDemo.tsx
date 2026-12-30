import { useEffect, useState } from 'react';
import { FileText, Mic } from 'lucide-react';

const LINES = [
  'Welcome everyone, today we are going to talk about…',
  'the three habits that doubled our team’s productivity.',
  'First, record every meeting. Second, search instead of re-watching.',
  'Third, turn long videos into notes you can share in seconds.',
];

const BARS = 36;

/** Decorative product preview: an animated waveform and a transcript that types itself. */
export default function HeroDemo() {
  const [visible, setVisible] = useState(0);
  const [chars, setChars] = useState(0);

  useEffect(() => {
    const line = LINES[visible % LINES.length];
    if (chars < line.length) {
      const timer = setTimeout(() => setChars((c) => c + 1), 28);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => {
      setVisible((v) => v + 1);
      setChars(0);
    }, 1400);
    return () => clearTimeout(timer);
  }, [chars, visible]);

  const done = LINES.slice(0, visible % LINES.length);
  const current = LINES[visible % LINES.length].slice(0, chars);

  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-lg">
      <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-amber-400/30 to-fuchsia-500/20 blur-2xl" />
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0C0C0E]/90 shadow-2xl backdrop-blur">
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-400/15">
            <Mic className="h-4 w-4 text-amber-400" />
          </span>
          <div>
            <p className="text-sm font-semibold text-white">team-meeting.mp4</p>
            <p className="text-xs text-zinc-500">2 h 14 min · transcribing</p>
          </div>
          <span className="ms-auto rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-400">PANKAKA</span>
        </div>

        <div className="flex h-24 items-center justify-center gap-[3px] px-5">
          {Array.from({ length: BARS }).map((_, i) => (
            <span
              key={i}
              className="wave-bar w-[3px] rounded-full bg-gradient-to-t from-amber-500 to-amber-200"
              style={{ animationDelay: `${(i % 12) * 90}ms`, height: `${30 + ((i * 37) % 60)}%` }}
            />
          ))}
        </div>

        <div className="min-h-44 space-y-2 border-t border-white/10 px-5 py-5 text-sm leading-relaxed">
          <p className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            <FileText className="h-3.5 w-3.5" /> Transcript
          </p>
          {done.map((line) => (
            <p key={line} className="text-zinc-400">{line}</p>
          ))}
          <p className="text-white">
            {current}
            <span className="caret ms-0.5 inline-block h-4 w-[2px] translate-y-0.5 bg-amber-400" />
          </p>
        </div>
      </div>
    </div>
  );
}
