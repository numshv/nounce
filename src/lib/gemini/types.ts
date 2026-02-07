export interface PhoneticBreakdown {
  syllable: string;
  ipa: string;
  viseme: string; // viseme code for mouth shape
  audioUrl?: string; // will be generated
}

export interface WordAnalysis {
  word: string;
  accent: string;
  ipa: string;
  definition: string;
  exampleSentence: string;
  spellingBreakdown: PhoneticBreakdown[];
  commonMistakes: string;
  difficultyScore: number; // 1-10
  fullAudioUrl?: string; // will be generated
}