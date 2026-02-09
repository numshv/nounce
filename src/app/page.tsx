'use client';

import { useState, createContext, useContext, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import TabNavigation from '@/components/TabNav';
import VideoPlayer from '@/components/VideoPlayer';
import PastAttempts from '@/components/PastAttempts';
import WordOverview from '@/components/WordOverviewPage';
import PerformanceAnalysis from '@/components/PerformanceAnalysisPage';
import { getAttemptById, type Attempt } from '@/lib/supabase/attempts';
import { getUserProfile } from '@/lib/supabase/profile';
import { useAccent } from '@/lib/accent/AccentContext';
import { PerformanceData } from '@/lib/gemini/types';

export default function NouncePage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'performance' | 'achievements'>('overview');
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [selectedAttempt, setSelectedAttempt] = useState<Attempt | null>(null);
  const [currentWord, setCurrentWord] = useState('WELCOME');
  const [userCountry, setUserCountry] = useState('Indonesia');
  const [performanceData, setPerformanceData] = useState<PerformanceData | null>(null);
  const [analyzingPerformance, setAnalyzingPerformance] = useState(false);

  const router = useRouter();
  const supabase = createClient();
  const {accent} = useAccent();

  useEffect(() => {
    const checkUser = async () => {
      const {data: {user}} = await supabase.auth.getUser();
      if(!user){
        router.push('auth/login');
      } else{
        const profile = await getUserProfile();
        if(profile?.country){
          setUserCountry(profile.country);
        }
        setLoading(false);
      }
    };

    checkUser();
  }, [router, supabase.auth]);

  const handleWordChange = (newWord: string) =>{
    setCurrentWord(newWord);
    setActiveTab('overview');
    setSelectedAttempt(null);
    setPerformanceData(null);
  }

  const handleRecordingComplete = async (attemptId: string) => {
    setRefreshTrigger(prev => prev+1);
    setActiveTab('performance');
    
    const attempt = await getAttemptById(attemptId);
    if(attempt?.performance_data){
      setPerformanceData(attempt.performance_data);
      setSelectedAttempt(attempt);
    }

    setAnalyzingPerformance(false);
  }

  const handleSelectAttempt = (attempt: Attempt) => {
    setSelectedAttempt(attempt);
    setActiveTab('performance');

    if(attempt.performance_data){
      setPerformanceData(attempt.performance_data);
    }else{
      setPerformanceData(null);
    }
  }

  if (loading){
    return(
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-foreground mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
      <div className="flex flex-col-reverse lg:flex-row gap-5 h-full">

          {/* Left Column */}
          <div className="flex-1 flex flex-col min-h-0 min-w-0">
            {/* Tabs (non-scrollable) */}
            <div className="mb-5">
              <TabNavigation activeTab={activeTab} setActiveTab={setActiveTab} />
            </div>

            {/* Scrollable content (desktop only) */}
            <div className="flex-1 overflow-y-auto space-y-5 max-h-screen pb-4
                            scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent
                            hover:scrollbar-thumb-gray-400">
              {activeTab === 'overview' && <WordOverview word={currentWord} accent={accent} userCountry={userCountry} />}
              {activeTab === 'performance' && <PerformanceAnalysis 
                attemptId={selectedAttempt?.id || null}
                performanceData={performanceData}
                loading={analyzingPerformance}
              />}
              {activeTab === 'achievements' && (
                <div className="bg-white rounded-[10px] border-2 border-foreground p-8 min-h-100 flex items-center justify-center">
                  <p className="text-gray-400 text-lg">Coming Soon...</p>
                </div>
              )}
            </div>
          </div>


          {/* Right Column */}
          <div className="w-full lg:w-132.5 shrink-0 space-y-5
                lg:sticky lg:top-0 lg:self-start lg:h-[calc(100vh-120px)] lg:overflow-y-auto">
            <VideoPlayer
            word={currentWord}
            onRecordingComplete={handleRecordingComplete}
            selectedVideoUrl={selectedAttempt?.video_url}
            selectedAttemptScore={selectedAttempt?.overall_score}
            onWordChange={handleWordChange}
            userCountry={userCountry}
            accent={accent}
            />
            <PastAttempts
              onSelectAttempt={handleSelectAttempt}
              refreshTrigger={refreshTrigger}
            />
          </div>
        </div>
    </div>
      
  );
}