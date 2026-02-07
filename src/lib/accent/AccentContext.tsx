'use client'

import { create } from "domain";
import { useContext, createContext, useState, ReactNode } from "react"

type Accent = 'USA' | 'UK';

interface AccentContextType {
    accent: Accent;
    setAccent: (accent: Accent) => void;
}

const AccentContext = createContext<AccentContextType | undefined>(undefined);

export function AccentProvider({children}: {children: ReactNode}){
    const [accent, setAccent] =useState<Accent>('USA');

    return(
        <AccentContext.Provider value={{accent, setAccent}}>
            {children}
        </AccentContext.Provider>
    );
}

export function useAccent(){
    const context = useContext(AccentContext);
    if(!context){
        throw new Error('useAccent must be used within AccentProvider');
    }
    return context;
}