import { createClient } from "./client";
import type { WordAnalysis } from "../gemini/types";

export interface WordRecord {
  id: string;
  word: string;
  accent: string;
  ipa: string;
  definition: string;
  example_sentence: string;
  spelling_breakdown: any[];
  common_mistakes: Record<string, string>; // country -> mistakes
  difficulty_scores: Record<string, number>; // country -> score
  full_audio_url: string | null;
  created_at: string;
  updated_at: string;
}

export async function getWordFromDB(word: string, accent: string): Promise<WordRecord | null> {
  const supabase = createClient();

  try {
    const { data, error } = await supabase
      .from('words')
      .select('*')
      .eq('word', word.toUpperCase())
      .eq('accent', accent.toUpperCase())
      .maybeSingle();

    if (error) {
      if (error.code === 'PGRST116') {
        // No rows found
        return null;
      }
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error fetching word from DB:", error);
    return null;
  }
}

export async function saveWordToDB(
  analysis: WordAnalysis,
  country: string
): Promise<WordRecord | null> {
  const supabase = createClient();

  try {
    // Check if word exists
    const existing = await getWordFromDB(analysis.word, analysis.accent);

    // IDK, apakah perlu diupdate? apa pembelaannya?
    if (existing) {
      // Update with new country data
      const updatedMistakes = {
        ...existing.common_mistakes,
        [country]: analysis.commonMistakes
      };

      const updatedScores = {
        ...existing.difficulty_scores,
        [country]: analysis.difficultyScore
      };

      const { data, error } = await supabase
        .from('words')
        .update({
          common_mistakes: updatedMistakes,
          difficulty_scores: updatedScores,
          updated_at: new Date().toISOString()
        })
        .eq('id', existing.id)
        .select()
        .maybeSingle();

      if (error) throw error;
      return data;
    } else {
      // Insert new word
      const { data, error } = await supabase
        .from('words')
        .insert({
          word: analysis.word.toUpperCase(),
          ipa: analysis.ipa,
          definition: analysis.definition,
          example_sentence: analysis.exampleSentence,
          spelling_breakdown: analysis.spellingBreakdown,
          common_mistakes: { [country]: analysis.commonMistakes },
          difficulty_scores: { [country]: analysis.difficultyScore },
          full_audio_url: analysis.fullAudioUrl || null
        })
        .select()
        .maybeSingle();

      if (error) throw error;
      return data;
    }
  } catch (error) {
    console.error("Error saving word to DB:", error);
    return null;
  }
}

export function convertWordRecordToAnalysis(
  record: WordRecord,
  country: string
): WordAnalysis {
  return {
    word: record.word,
    accent: record.accent,
    ipa: record.ipa,
    definition: record.definition,
    exampleSentence: record.example_sentence,
    spellingBreakdown: record.spelling_breakdown,
    commonMistakes: record.common_mistakes[country] || 
      `No specific data for ${country} speakers yet.`,
    difficultyScore: record.difficulty_scores[country] || 5,
    fullAudioUrl: record.full_audio_url || undefined
  };
}