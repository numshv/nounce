'use client';

interface TabNavigationProps {
  activeTab: 'overview' | 'performance' | 'achievements';
  setActiveTab: (tab: 'overview' | 'performance' | 'achievements') => void;
}

export default function TabNavigation({ activeTab, setActiveTab }: TabNavigationProps) {
  return (
    <div className="bg-[#DABDFF] rounded-[20px] border border-foreground p-2.5 flex justify-between">
      <button
        onClick={() => setActiveTab('overview')}
        className={`w-40 py-2 rounded-[20px] text-sm font-semibold transition-all ${
          activeTab === 'overview'
            ? 'bg-[#FCCC46] border border-foreground text-black'
            : 'text-black'
        }`}
      >
        Word Overview
      </button>
      <button
        onClick={() => setActiveTab('performance')}
        className={`w-40 py-2 rounded-[20px] text-sm font-semibold transition-all ${
          activeTab === 'performance'
            ? 'bg-[#FCCC46] border border-foreground text-black'
            : 'text-black'
        }`}
      >
        Performance Analysis
      </button>
      <button
        onClick={() => setActiveTab('achievements')}
        className={`w-40 py-2 rounded-[20px] text-sm font-semibold transition-all ${
          activeTab === 'achievements'
            ? 'bg-[#FCCC46] border border-foreground text-black'
            : 'text-black'
        }`}
      >
        Achievements
      </button>
    </div>
  );
}