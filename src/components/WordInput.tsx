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
  const [isValidating, setIsValidating] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  useEffect(() => {
    setTempWord(word);
  }, [word]);

  const validateWord = async (wordToValidate: string): Promise<boolean> => {
    if (!wordToValidate || wordToValidate.length < 2) {
      setValidationError('Word too short');
      return false;
    }
    
    setIsValidating(true);
    try {
      const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${wordToValidate.toLowerCase()}`);
      
      if (response.ok) {
        setValidationError(null);
        setSuggestions([]);
        return true;
      } else {
        // Fetch suggestions
        const sugResponse = await fetch(`https://api.datamuse.com/sug?s=${wordToValidate}`);
        const sugData = await sugResponse.json();
        const suggestionWords = sugData.slice(0, 5).map((item: any) => item.word);
        setSuggestions(suggestionWords);
        setValidationError('Word not found');
        return false;
      }
    } catch (error) {
      console.error('Word validation error:', error);
      setValidationError('Validation failed');
      return false;
    } finally {
      setIsValidating(false);
    }
  };

  const handleSubmit = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (tempWord.trim()) {
        const newWord = tempWord.trim();
        const isValid = await validateWord(newWord);
        
        if (isValid) {
          const upperWord = newWord.toUpperCase();
          setWord(upperWord);
          onWordChange(upperWord);
          setIsEditing(false);
        }
        // If invalid, keep editing mode open to show error
      }
    } else if (e.key === 'Escape') {
      setTempWord(word);
      setIsEditing(false);
      setValidationError(null);
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    const upperWord = suggestion.toUpperCase();
    setWord(upperWord);
    setTempWord(upperWord);
    onWordChange(upperWord);
    setIsEditing(false);
    setValidationError(null);
    setSuggestions([]);
  };

  return (
    <div className="flex flex-col items-center gap-1 relative">
      <p className="text-xs font-semibold text-foreground">The word is :</p>
      {isEditing ? (
        <div className="flex flex-col items-center">
          <div className={`bg-[#FCCC46] border-2 rounded-[10px] px-26.5 py-2 ${
            validationError ? 'border-red-500' : 'border-foreground'
          }`}>
            <input
              type="text"
              value={tempWord}
              onChange={(e) => setTempWord(e.target.value)}
              onKeyDown={handleSubmit}
              onBlur={() => {
                setTimeout(() => {
                  setTempWord(word);
                  setIsEditing(false);
                  setValidationError(null);
                  setSuggestions([]);
                }, 200);
              }}
              autoFocus
              className="text-sm font-extrabold text-foreground bg-transparent outline-none text-center uppercase w-full"
            />
          </div>
          
          {isValidating && (
            <p className="text-[10px] text-gray-500 mt-1">Checking...</p>
          )}
          
          {validationError && !isValidating && (
            <p className="text-[10px] text-red-500 mt-1">{validationError}</p>
          )}

          {suggestions.length > 0 && (
            <div className="absolute top-full mt-2 bg-white border-2 border-foreground rounded-lg shadow-lg z-50 min-w-50">
              <p className="text-[10px] font-semibold px-3 py-2 border-b border-gray-200">
                Did you mean:
              </p>
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="w-full text-left px-3 py-2 hover:bg-gray-100 text-xs font-medium uppercase"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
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