import { getElevenLabsClient } from "./client";
import { uploadAudio } from "../supabase/storage";
import { text } from "stream/consumers";

interface AudioGenerationResult {
    fullAudioUrl: string;
    syllableAudios: {
        syllable: string;
        audioUrl: string
    }[];
}

export async function generateWordAudio(
    word: string,
    syllables: {syllable: string}[],
    accent: string
): Promise<AudioGenerationResult | null>{

    try{
        const client = getElevenLabsClient();
        const voiceId = getVoiceId(accent);
        const modelId = "eleven_monolingual_v1"

        const fullAudio = await client.textToSpeech.convert(
            voiceId,
            {
                text: word,
                model_id: modelId
            }
        )

        const fullAudioBuffer = await streamToBuffer(fullAudio);
        const fullAudioUrl = await uploadAudio(
            `words/${word.toLowerCase()}_${accent.toLowerCase()}_full.mp3`,
            fullAudioBuffer
        );

        if(!fullAudioUrl) throw new Error('Failed to upload full audio');

        // generate the syllable audios

        const syllableAudios = await Promise.all(
            syllables.map(async (syllable, index) => {
                const audio = await client.textToSpeech.convert(
                    voiceId,
                    {
                        text: syllable.syllable,
                        model_id: modelId   
                    }
                );

                const audioBuffer = await streamToBuffer(audio);
                const audioUrl = await uploadAudio(
                    `words/${word.toLowerCase()}_${accent.toLowerCase()}_syllable_${index}.mp3`,
                    audioBuffer
                );

                return{
                    syllable: syllable.syllable,
                    audioUrl: audioUrl || ''
                };
            })
        );

        return{
            fullAudioUrl,
            syllableAudios
        }

    } catch(error){
        console.log("Error while generate audio: ", error);
        return null;
    }

}

function getVoiceId(accent: string): string{
    const voiceMap: Record<string, string> = {
        'USA': 'pNInz6obpgDQGcFmaJgB', // Adam - American male
        'UK': 'XB0fDUnXU5powFXDhCwa', // Charlotte - British female
    };

    return voiceMap[accent.toUpperCase()] || voiceMap['USA'];
}

async function streamToBuffer(stream: any):
    Promise<Buffer> {

    const chunks: Buffer[] = [];
    for await(const chunk of stream){
        chunks.push(chunk);
    }

    return Buffer.concat(chunks);
    
}