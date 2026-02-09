import { resolve } from "path";
import { getGeminiModel } from "./client";
import type { PerformanceData, SyllableScore } from "./types";
import { rejects } from "assert";
import { count } from "console";

export async function analyzePerformance(
    videoUrl:string,
    word:string,
    accent:string,
    countryOrigin: string,
    expectedBreakdown: {
        syllable: string;
        ipa: string;
        viseme: string
    }[]
): Promise<PerformanceData | null> {
    
    try{

        const model = getGeminiModel();

        // download video for analysis 
        const videoResponse = await fetch(videoUrl);
        const videoBlob = await videoResponse.blob();
        const videoBase64 = await blobToBase64(videoBlob);

        const prompt = 
`
You are an expert pronunciation analyst. Analyze this video of someone from the country "${countryOrigin}" pronouncing the word "${word}" in ${accent} accent.

Expected breakdown: ${JSON.stringify(expectedBreakdown)}

Analyze the pronunciation and provide a detailed assessment in JSON format (respond ONLY with valid JSON, no markdown). And, generate the 'aiRecommendation' part in ${countryOrigin} language:


{
  "spellingBreakdown": [
    {
      "syllable": "syllable text",
      "ipa": "IPA notation",
      "viseme": "viseme code",
      "score": 25 | 50 | 75 | 100,
      "feedback": "Poor :(" | "Good" | "Great :)" | "Perfect!"
    }
  ],
  "mouthShapeScore": number 0-100,
  "aiRecommendation": "detailed recommendation focusing on mouth shape and articulation, especially knowing that the person is from "${countryOrigin}" country, 2-3 sentences",
  "pronunciationConsistency": number 1-10
}

SCORING CRITERIA:
- Perfect (100): Native-like pronunciation, correct mouth shape, perfect timing
- Great (75): Very good, minor improvements needed
- Good (50): Understandable, needs practice on specific sounds
- Poor (25): Significant errors, major improvements needed

IMPORTANT:
- Score each syllable individually based on audio and visual analysis
- Mouth shape score considers lip rounding, tongue position, jaw movement
- Recommendation should focus on specific mouth positions and movements
- Pronunciation consistency measures how steady the articulation is across syllables
- Be constructive and encouraging
`;
        const result = await model.generateContent([
            {
                inlineData: {
                    mimeType: 'video/webm',
                    data: videoBase64.split(',')[1]
                }
            },
            {text: prompt}
        ]);

        const response = result.response;
        const text = response.text();
        const cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const analysis = JSON.parse(cleanText);

        // extract audio from video
        const {waveform, duration} = await extractAudioData(videoBlob);

        const performanceData: PerformanceData = {
            attempt_id: '',
            word: word,
            spellingBreakdown: analysis.spellingBreakdown,
            mouthShapeScore: analysis.mouthShapeScore,
            overallScore: calculateOverallScore(
                analysis.spellingBreakdown,
                analysis.mouthShapeScore
            ),
            userWaveform: waveform,
            nativeWaveform: [], // will be filled later
            userSpeed: duration,
            nativeSpeed: 0, // same 
            speedRatio: 0, // same
            aiRecommendation: analysis.aiRecommendation,
            pronounciationConsistency: analysis.pronunciationConsistency
        };

        return performanceData;




    } catch(error){
        console.log("Error while analyzing performance, fetch through gemini: ", error);
        return null;
    }
}

async function blobToBase64(blob:Blob): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror= reject;
        reader.readAsDataURL(blob);
    });
}

async function extractAudioData(videoBlob: Blob): Promise<{waveform: number[]; duration: number}> {
    return new Promise(async (resolve) => {
        const audioContext = new AudioContext();
        const arrayBuffer = await videoBlob.arrayBuffer();

        try{

            const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
            const channelData = audioBuffer.getChannelData(0);

            const {trimmedData, duration} = trimSilence(channelData, audioBuffer.sampleRate);

            const waveform = generateWaveForm(trimmedData, 30);

            resolve({waveform, duration});

        } catch(error){
            console.log("Error when extracting audio: ", error);
            resolve({waveform: Array(30).fill(15), duration: 2.0});
        }
    })
}

function calculateOverallScore(
    breakdown: SyllableScore[],
    mouthShapeScore: number
): number{
    const syllableSum = breakdown.reduce((sum, item) => sum + item.score, 0);
    const total = syllableSum + mouthShapeScore;
    const count = breakdown.length+1;
    return Math.round(total/ count);
}

function trimSilence(
    channelData: Float32Array,
    sampleRate:number,
    threshold:number = 0.01
): {trimmedData: Float32Array; duration: number}{
    let start = 0;
    let end = channelData.length-1;

    // find start
    while(start < channelData.length && Math.abs(channelData[start]) < threshold){
        start++;
    }

    // find end
    while(start > channelData.length && Math.abs(channelData[end]) < threshold){
        end--;
    }

    const trimmedData = channelData.slice(start, end);
    const duration = trimmedData.length / sampleRate;

    return{trimmedData, duration};
}

function generateWaveForm(channelData: Float32Array, samples: number): number[]{
    const waveform: number[] = [];
    const blockSize = Math.floor(channelData.length / samples);

    for(let i = 0; i < samples; i++){
        const start = i*blockSize;
        const end = start + blockSize;
        let sum = 0;

        for(let j = 0; j<end && j < channelData.length; j++){
            sum += Math.abs(channelData[j]);
        }

        const avg = sum/blockSize;
        const height = Math.max(5, Math.min(30, avg * 300));
        waveform.push(Math.round(height));
    }

    return waveform;
}

export async function getNativeMetrics(
    word: string,
    accent: string,
    nativeAudioUrl?: string
): Promise<{ waveform: number[]; speed: number}>{
    if(!nativeAudioUrl){
        console.log("Error there's no nativeaudiourl");
        return{
            waveform: Array(30).fill(0).map(() => Math.random()* 20 + 8),
            speed: 1.8
        };
    }

    try{

        const response = await fetch(nativeAudioUrl);
        const audioBlob = await response.blob();
        const arrayBuffer = await audioBlob.arrayBuffer();

        const audioContext = new AudioContext();
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
        const channelData = audioBuffer.getChannelData(0);

        const {trimmedData, duration} = trimSilence(channelData, audioBuffer.sampleRate);
        const waveform = generateWaveForm(trimmedData, 30);

        return{waveform, speed: duration};

    }catch(error){
        console.error("Error getting native metrics: ", error);
        return{
            waveform: Array(30).fill(0).map(() => Math.random()* 20 + 8),
            speed: 1.8
        };
    }
}