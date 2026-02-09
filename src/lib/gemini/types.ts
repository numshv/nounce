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

export interface SyllableScore{
  syllable: string;
  ipa: string;
  viseme: string;
  score: 25 | 50 | 75 | 100;
  feedback: 'Poor :(' | 'Good' | 'Great :)' | 'Perfect!';
  audioUrl?: string;
}

export interface PerformanceData{
  attempt_id: string;
  word: string;
  spellingBreakdown: SyllableScore[];
  mouthShapeScore: number; // 0-100
  overallScore: number; 
  userWaveform: number[]; 
  nativeWaveform: number[]; 
  userSpeed: number; // sec
  nativeSpeed: number; // sec
  speedRatio: number; //percentage
  aiRecommendation: string; 
  pronounciationConsistency: number; // 1-10
}