import { getGeminiModel } from "./client";
import type { WordAnalysis, PhoneticBreakdown } from "./types";
import { getWordFromDB, saveWordToDB, convertWordRecordToAnalysis } from "../supabase/words";
import { generateWordAudio } from "../elevenlabs/generateAudio";

export async function analyzeWord(word: string, accent: string, userCountry: string): 
    Promise<WordAnalysis | null> {

    try{
        const cachedWord = await getWordFromDB(word, accent)
        if(cachedWord){
            console.log("use exiting cached word");
            
            const hasCountryData = 
                cachedWord.common_mistakes[userCountry] &&
                cachedWord.difficulty_scores[userCountry]
            
            if(hasCountryData){
                // full cache hit
                return convertWordRecordToAnalysis(cachedWord, userCountry);
            } else{
                // partial cache hit (no country specific stuff)
                const countryData = await fetchCountrySpecificData(word, accent, userCountry);

                if(countryData){
                    const fullAnalysis: WordAnalysis = {
                        word: cachedWord.word,
                        accent: cachedWord.accent,
                        ipa: cachedWord.ipa,
                        definition: cachedWord.definition,
                        exampleSentence: cachedWord.example_sentence,
                        spellingBreakdown: cachedWord.spelling_breakdown,
                        commonMistakes: countryData.commonMistakes,
                        difficultyScore: countryData.difficultyScore,
                        fullAudioUrl: cachedWord.full_audio_url || undefined
                    };

                    await saveWordToDB(fullAnalysis, userCountry);
                    return fullAnalysis;
                }

                return convertWordRecordToAnalysis(cachedWord, userCountry);
            }
        }

        const model = getGeminiModel();
        const prompt = 
`You are a pronunciation expert. Analyze the English word "${word}" with "${accent}" accent for a learner from ${userCountry}.

Provide a detailed analysis in the following JSON format (respond ONLY with valid JSON, no markdown. And, generate the 'definition' and 'commonMistakes' part in ${userCountry} language:

{
"word": "${word}",
"accent": "${accent}",
"ipa": "full IPA transcription",
"definition": "concise definition in one sentence",
"exampleSentence": "one natural example sentence using the word",
"spellingBreakdown": [
    {
    "syllable": "readable syllable",
    "ipa": "IPA for this syllable",
    "viseme": "viseme code (0-20 based on standard viseme chart, Microsoft SAPI Viseme Set atau Oculus LipSync Visemes)"
    }
],
"commonMistakes": "specific pronunciation mistakes ${userCountry} speakers commonly make with this word, 2-3 sentences that's not too long",
"difficultyScore": number from 1-10
}

IMPORTANT:
- IPA must be accurate would be better you refer it straight from sources like dictionary.cambridge.org
- Break down the word into pronounceable syllables
- Viseme codes should follow standard viseme mapping (0=silence, 1-20=mouth shapes)
- Difficulty score should consider ${userCountry} native language phonology
- Be precise and concise`

        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text();

        const cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const analysis: WordAnalysis = JSON.parse(cleanText);

        // HERE?

        // generate audio
        const audioResult = await generateWordAudio(
            analysis.word,
            analysis.spellingBreakdown,
            accent
        );

        if(audioResult){
            analysis.fullAudioUrl = audioResult.fullAudioUrl;
            analysis.spellingBreakdown = analysis.spellingBreakdown.map((breakdown, index) => ({
                ...breakdown,
                audioUrl: audioResult.syllableAudios[index]?.audioUrl
            }));
        }

        await saveWordToDB(analysis, userCountry);

        return analysis;

    } catch(err){
        console.log('Error while analyzing word: ', err);
        return null;
    }
}


async function fetchCountrySpecificData(
    word: string,
    accent: string,
    country: string
): Promise<{commonMistakes: string; difficultyScore: number} | null>{
    
    try{

        const model = getGeminiModel();
        const prompt = 
`For the English word "${word}" with "${accent}" accent, provide pronunciation analysis for learners from ${country}.Respond ONLY with valid JSON (no markdown):
{}
  "commonMistakes": "specific pronunciation mistakes ${country} speakers commonly make with this word, 2-3 sentences",
  "difficultyScore": number from 1-10 based on ${country} native language phonology
}`
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();;

        return JSON.parse(cleanText);

    } catch(err){
        console.log("error while fetching country specific data from gemini: ", err);
        return null;
    }
}