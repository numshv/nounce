'use client';

import { HelpCircle } from 'lucide-react';
import AccentSelector from '@/components/AccentSelector';
import { useAccent } from '@/lib/accent/AccentContext';

export default function Navbar() {
  const {accent, setAccent} = useAccent();

  return (
    <div className="sticky w-full top-0 z-100 mx-auto py-4 px-4 border-b-2 mb-4 border-foreground max-h-max bg-background">
      <div className="flex justify-between items-center">
        <h1 className="text-[20px] font-rubik-mono text-foreground">
          NOUNCE!
        </h1>
        <div className="flex gap-2 items-center">
            <AccentSelector accent={accent} setAccent={setAccent} />
            <button className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors">
                <HelpCircle className="w-6 h-6" />
            </button>
        </div>
      </div>
    </div>
  );
}