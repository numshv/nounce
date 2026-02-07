'use client';

interface AccentSelectorProps {
  accent: 'usa' | 'uk';
  setAccent: (accent: 'usa' | 'uk') => void;
}

export default function AccentSelector({ accent, setAccent }: AccentSelectorProps) {
  return (
    <div className="bg-[#DABDFF] rounded-[28px] border border-foreground p-2 flex gap-1">
      <button
        onClick={() => setAccent('usa')}
        className={`px-6 py-1 rounded-[20px] text-xs font-semibold transition-all ${
          accent === 'usa'
            ? 'bg-[#FCCC46] border border-foreground text-black'
            : 'text-black'
        }`}
      >
        USA Accent
      </button>
      <button
        onClick={() => setAccent('uk')}
        className={`px-6 py-1 rounded-[20px] text-xs font-semibold transition-all ${
          accent === 'uk'
            ? 'bg-[#FCCC46] border border-foreground text-black'
            : 'text-black'
        }`}
      >
        UK Accent
      </button>
    </div>
  );
}