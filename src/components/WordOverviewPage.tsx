import { Play, Pause } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { analyzeWord } from '@/lib/gemini/wordAnalysis';
import type { WordAnalysis } from '@/lib/gemini/types';

interface WordOverviewProps {
  word: string,
  accent: string,  
  userCountry: string
}

export default function WordOverview({word, accent, userCountry}: WordOverviewProps) {

  const[analysis, setAnalysis] = useState<WordAnalysis | null>(null);
  const[loading, setLoading] = useState(false);
  const[error, setError] = useState<string | null>(null);

  const[isPlayingFull, setIsPlayingFull] = useState(false);
  const[playbackSpeed, setPlaybackSpeed] = useState(1);
  const[currentTime, setCurrentTime] = useState(0);
  const[duration, setDuration] = useState(0);
  const[playingSyllableIndex, setPlayingSyllableIndex] = useState<number | null>(null);

  const audioRef = useRef<HTMLAudioElement>(null);
  const syllableAudioRefs = useRef<(HTMLAudioElement | null)[]>([]);

  useEffect(() => {
    const fetchAnalysis = async () => {
      setLoading(true);
      setError(null);

      const result = await analyzeWord(word, accent, userCountry);

      if(result) setAnalysis(result);
      else setError("failed to analyze word");

      setLoading(false);

    };

    fetchAnalysis();
  },[word, accent, userCountry]);

  useEffect(() => {
    const audio = audioRef.current;
    if(!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => setIsPlayingFull(false);

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);      
    }
  }, [analysis]);

  const toggleFullAudio = () => {
    if (!audioRef.current) return;

    if (isPlayingFull) {
      audioRef.current.pause();
      setIsPlayingFull(false);
    } else {
      audioRef.current.play();
      setIsPlayingFull(true);
    }
  };

  const toggleSyllableAudio = (index: number) => {
    const audio = syllableAudioRefs.current[index];
    if (!audio) return;

    if (playingSyllableIndex === index) {
      audio.pause();
      audio.currentTime = 0;
      setPlayingSyllableIndex(null);
    } else {
      // Stop other syllables
      syllableAudioRefs.current.forEach((a, i) => {
        if (a && i !== index) {
          a.pause();
          a.currentTime = 0;
        }
      });

      audio.play();
      setPlayingSyllableIndex(index);

      audio.onended = () => setPlayingSyllableIndex(null);
    }
  };

  const changeSpeed = () => {
    const speeds = [0.5, 0.75, 1];
    const currentIdx = speeds.indexOf(playbackSpeed);
    const nextSpeed = speeds[(currentIdx + 1) % speeds.length];

    setPlaybackSpeed(nextSpeed);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextSpeed;
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  if (loading) {
    return (
      <div className="bg-white rounded-[10px] border-2 border-foreground p-5 min-h-47.5 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-foreground mx-auto"></div>
          <p className="mt-3 text-sm text-gray-600">Analyzing word...</p>
        </div>
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="bg-white rounded-[10px] border-2 border-foreground p-5 min-h-47.5 flex items-center justify-center">
        <p className="text-red-500">{error || "Failed to load word analysis"}</p>
      </div>
    );
  }

  return (
    <>
      {/* Word Definition */}
      <div className="bg-white rounded-[10px] border-2 border-foreground p-5 min-h-47.5">
        <div className="space-y-7">
          <div className="space-y-1">
            <div className="flex items-end gap-3">
              <h2 className="text-[30px] font-extrabold text-[#FC5832]">{analysis.word.toUpperCase()}</h2>
              <span className="text-sm text-foreground pb-1">/{analysis.ipa}/</span>
            </div>
            <p className="text-base font-medium text-black">
              {analysis.definition}
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-bold text-black">Example in a sentence:</p>
            <p className="text-sm font-medium text-black">
              {analysis.exampleSentence}
            </p>
          </div>
        </div>
      </div>

      {/* Audio Player and Spelling Breakdown Row */}
      <div className="flex gap-5">
        {/* mouth shape gif/animation player + its sound */}
        <div className="bg-white rounded-[10px] border-2 border-black w-40.75 h-40.75 flex items-center justify-center">
        <div className="flex flex-col justify-center items-center gap-2">
          {/* Hidden audio element */}
          {analysis.fullAudioUrl && (
            <audio ref={audioRef} src={analysis.fullAudioUrl}/>
          )}
          <div className="relative w-28">
            <div className="h-px bg-black"></div>
            <div className="w-1.5 h-1.5 bg-[#FCCC46] rounded-full absolute left-0 -top-[2.5px]"
            style={{left: `${progressPercentage}%`}}></div>
          </div>
          <div className="flex justify-between w-28 text-[10px]">
            <span>{formatTime(currentTime)}</span>
            <span> {formatTime(duration)} </span>
          </div>
          <div className="flex items-center gap-2 mt-2">
             <button 
                onClick={toggleFullAudio}
                disabled={!analysis.fullAudioUrl}
                className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                  analysis.fullAudioUrl 
                    ? 'bg-foreground hover:bg-[#4a464a]' 
                    : 'bg-gray-300 cursor-not-allowed'
                }`}
              >
                {isPlayingFull ? (
                  <Pause className="w-4 h-4 text-white fill-white" />
                ) : (
                  <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                )}
              </button>
              <button 
                onClick={changeSpeed}
                disabled={!analysis.fullAudioUrl}
                className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-semibold transition-colors ${
                  analysis.fullAudioUrl
                    ? 'bg-foreground hover:bg-[#4a464a]'
                    : 'bg-gray-300 cursor-not-allowed'
                }`}
              >
                {playbackSpeed}x
              </button>
          </div>
        </div>
        </div>

        {/* Spelling Breakdown */}
        <div className="flex-1">
          <div className="bg-white rounded-[10px] border-2 border-black h-40.75 p-4">
            <h3 className="text-[20px] font-bold text-foreground mb-4">
              Spelling Breakdown
            </h3>
            <div className="flex justify-between px-1">
              {analysis.spellingBreakdown.map((item, index) => (
                <div key={index} className="flex flex-col items-center gap-2">
                  {/* Hidden audio element for each syllable */}
                  {item.audioUrl && (
                    <audio 
                      ref={el =>{
                        syllableAudioRefs.current[index] = el;
                      }}
                      src={item.audioUrl}
                    />
                  )}

                  <div className="flex items-end gap-1">
                    <span className="text-[20px] font-semibold text-black">
                      {item.syllable}
                    </span>
                    <span className="text-xs text-gray-400">{item.ipa}</span>
                  </div>
                  <div className="w-full h-0.5 bg-black"></div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => toggleSyllableAudio(index)}
                      disabled={!item.audioUrl}
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                        item.audioUrl
                          ? playingSyllableIndex === index
                            ? 'bg-foreground'
                            : 'bg-gray-400 hover:bg-gray-500'
                          : 'bg-gray-300 cursor-not-allowed'
                      }`}
                    >
                      {playingSyllableIndex === index ? (
                        <Pause className="w-3 h-3 text-white fill-white" />
                      ) : (
                        <Play className="w-3 h-3 text-white fill-white ml-0.5" />
                      )}
                    </button>
                    <span className="text-[10px] text-gray-400">
                      V:{item.viseme}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Common Mistakes and Difficulty Rate */}
      <div className="flex gap-5">
        <div className="bg-white rounded-[10px] border-2 border-black flex-1 p-5">
          <h3 className="text-[20px] font-bold text-black mb-3">
            Common Mistakes For {userCountry} Speakers
          </h3>
          <div className="border-t border-black pt-3">
            <p className="text-xs font-medium text-black">
              {analysis.commonMistakes}
            </p>
          </div>
        </div>
        <div className="bg-white rounded-[10px] border-2 border-black w-32.25 flex flex-col items-center justify-center p-4">
          <p className="text-sm font-bold text-black text-center mb-2">
            Difficulty Rate for {userCountry} Speakers
          </ p>
          <div className="flex items-end justify-center">
            <span className="text-[45px] font-bold text-[#FC5832] leading-none">{analysis.difficultyScore}</span>
            <span className="text-[25px] font-semibold text-gray-400 leading-none">
              / 10
            </span>
          </div>
        </div>
      </div>
    </>
  );
}