'use client';

import { useState, useEffect } from 'react';

interface WordInputProps {
  initialWord?: string;
  onWordChange: (word: string) => void;
}

export default function WordInput({ initialWord = 'INEXPLICABLE', onWordChange }: WordInputProps) {
  const [word, setWord] = useState(initialWord);
  const [isEditing, setIsEditing] = useState(false);
  const [tempWord, setTempWord] = useState(word);

  useEffect(() => {
    setTempWord(word);
  }, [word]);

  const handleSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (tempWord.trim()) {
        const newWord = tempWord.trim().toUpperCase();
        setWord(newWord);
        onWordChange(newWord);
      }
      setIsEditing(false);
    } else if (e.key === 'Escape') {
      setTempWord(word);
      setIsEditing(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <p className="text-xs font-semibold text-foreground">The word is :</p>
      {isEditing ? (
        <div className="bg-[#FCCC46] border border-foreground rounded-[10px] px-26.5 py-2">
          <input
            type="text"
            value={tempWord}
            onChange={(e) => setTempWord(e.target.value)}
            onKeyDown={handleSubmit}
            onBlur={() => {
              setTempWord(word);
              setIsEditing(false);
            }}
            autoFocus
            className="text-sm font-extrabold text-foreground bg-transparent outline-none text-center uppercase w-full"
          />
        </div>
      ) : (
        <div
          onClick={() => setIsEditing(true)}
          className="bg-[#FCCC46] border border-foreground rounded-[10px] px-26.5 py-2 cursor-pointer hover:bg-[#fcd966] transition-colors"
        >
          <span className="text-sm font-extrabold text-foreground">{word.toUpperCase()}</span>
        </div>
      )}
    </div>
  );
}