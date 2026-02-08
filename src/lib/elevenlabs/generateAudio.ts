import { uploadAudio } from '../supabase/storage';

interface AudioGenerationResult {
  fullAudioUrl: string;
  syllableAudios: { syllable: string; audioUrl: string }[];
}

export async function generateWordAudio(
  word: string,
  syllables: { syllable: string }[],
  accent: string
): Promise<AudioGenerationResult | null> {
  try {
    const voiceId = getVoiceId(accent);
    
    // Generate full word audio via API
    const fullAudioBuffer = await callAudioAPI(word, voiceId);
    const fullAudioUrl = await uploadAudio(
      `words/${word.toLowerCase()}_${accent.toLowerCase()}_full.mp3`,
      fullAudioBuffer
    );

    if (!fullAudioUrl) {
      throw new Error('Failed to upload full audio');
    }

    // Generate syllable audios
    const syllableAudios = await Promise.all(
      syllables.map(async (syllable, index) => {
        const audioBuffer = await callAudioAPI(syllable.syllable, voiceId);
        const audioUrl = await uploadAudio(
          `words/${word.toLowerCase()}_${accent.toLowerCase()}_syllable_${index}.mp3`,
          audioBuffer
        );

        return {
          syllable: syllable.syllable,
          audioUrl: audioUrl || ''
        };
      })
    );

    return {
      fullAudioUrl,
      syllableAudios
    };

  } catch (error) {
    console.error('Error generating audio:', error);
    return null;
  }
}

async function callAudioAPI(text: string, voiceId: string): Promise<Buffer> {
  const response = await fetch('/api/generate-audio', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voiceId })
  });

  if (!response.ok) {
    throw new Error(`API call failed: ${response.status}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

function getVoiceId(accent: string): string {
  const voiceMap: Record<string, string> = {
    'USA': 'pNInz6obpgDQGcFmaJgB',
    'UK': 'XB0fDUnXU5powFXDhCwa'
  };

  return voiceMap[accent.toUpperCase()] || voiceMap['USA'];
}