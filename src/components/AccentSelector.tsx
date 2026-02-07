'use client';

interface AccentSelectorProps {
  accent: 'USA' | 'UK';
  setAccent: (accent: 'USA' | 'UK') => void;
}

export default function AccentSelector({ accent, setAccent }: AccentSelectorProps) {
  return (
    <div className="bg-[#DABDFF] rounded-[28px] border border-foreground p-2 flex gap-1">
      <button
        onClick={() => setAccent('USA')}
        className={`px-6 py-1 rounded-[20px] text-xs font-semibold transition-all ${
          accent === 'USA'
            ? 'bg-[#FCCC46] border border-foreground text-black'
            : 'text-black'
        }`}
      >
        USA Accent
      </button>
      <button
        onClick={() => setAccent('UK')}
        className={`px-6 py-1 rounded-[20px] text-xs font-semibold transition-all ${
          accent === 'UK'
            ? 'bg-[#FCCC46] border border-foreground text-black'
            : 'text-black'
        }`}
      >
        UK Accent
      </button>
    </div>
  );
}