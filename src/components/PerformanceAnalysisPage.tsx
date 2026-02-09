'use client';

import { useEffect, useState } from "react";
import type { PerformanceData, SyllableScore } from "@/lib/gemini/types";

interface PerformanceAnalysisProps{
  attemptId: string | null;
  performanceData: PerformanceData | null;
  loading?: boolean;
}

export default function PerformanceAnalysis(
{  attemptId,
  performanceData,
  loading=false}: PerformanceAnalysisProps
) {

  const getScoreColor = (score: number) => {
    if(score == 100) return 'text-green-600';
    if(score == 75) return 'text-yellow-500';
    if(score == 50) return 'text-orange-500';
    return 'text-red-500';
  }

  if (loading) {
    return (
      <div className="bg-white rounded-[10px] border-2 border-foreground p-8 flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-foreground mx-auto"></div>
          <p className="mt-4 text-gray-600">Analyzing performance...</p>
        </div>
      </div>
    );
  }

  if (!performanceData) {
    return (
      <div className="bg-white rounded-[10px] border-2 border-foreground p-8 flex items-center justify-center min-h-96">
        <div className="text-center">
          <p className="text-gray-400 text-lg">Record a pronunciation to see analysis</p>
          <p className="text-sm text-gray-400 mt-2">Your performance metrics will appear here</p>
        </div>
      </div>
    );
  }

  const highScore = 100; // TODO: Get from user's history
  const avgScore = 75; // TODO: Calculate from user's histor

  return (
    <>

      {/* Your Spelling Breakdown */}
      <div className="bg-white rounded-[10px] border-2 border-black p-5">
        <div className="flex items-center gap-1 mb-4">
          <img src="/redflower.svg" />
          <h3 className="text-[20px] font-bold text-foreground ml-1">
            Your Spelling Breakdown
          </h3>
        </div>
        <div className="flex justify-between px-1">
          {performanceData.spellingBreakdown.map((item, index) => (
            <div key={index} className="flex flex-col items-center gap-2">
              <div className="flex items-end gap-1">
                <span className={`text-[20px] font-semibold ${getScoreColor(item.score)}`}>
                  {item.syllable}
                </span>
                <span className="text-xs text-gray-400">{item.ipa}</span>
              </div>
              <div className="w-full h-0.5 bg-black"></div>
              <span className="text-sm font-semibold text-black">{item.feedback}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Left side / Score Cards */}
      <div className="flex flex-row gap-5">
        <div className="-space-y-4 w-[40%]">
          <div className="bg-white rounded-[10px] border-2 border-black p-4">
            <div className="flex flex-row w-full justify-between">
              <div>
                <p className="text-base font-bold text-black">Current Score</p>
                <p className={`text-[28px] font-extrabold ${getScoreColor(performanceData.overallScore)}`}>{performanceData.overallScore}</p>
              </div>
              <div className="flex flex-col items-center gap-2">
                <img src="/star.svg" />
                <div className="w-px h-[50%] bg-black"></div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[10px] border-2 border-black p-4">
            <div className="flex flex-row w-full justify-between">
              <div>
                <p className="text-base font-bold text-black">High Score</p>
                <p className="text-[28px] font-extrabold text-[#FCCC46]">{highScore}</p>
              </div>
              <div className="flex flex-col items-center gap-2">
                <img src="/star.svg" />
                <div className="w-px h-[50%] bg-black"></div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[10px] border-2 border-black p-4">
            <div className="flex flex-row w-full justify-between">
              <div>
                <p className="text-base font-bold text-black">Avg Score</p>
                <p className="text-[28px] font-extrabold text-[#FC5832]">{avgScore}</p>
              </div>
              <div className="flex flex-col items-center gap-2">
                <img src="/star.svg" />
                <div className="w-px h-[50%] bg-black"></div>
              </div>
            </div>
          </div>
        </div>


        {/* Right side */}
        <div className="flex-1 flex flex-col h-full justify-between gap-5">
          <div className="bg-white rounded-[10px] border-2 border-black p-5 flex-1">
            <div className="flex items-center gap-1 mb-3">
              <img src="/redflower.svg" />
              <h3 className="text-[20px] font-bold text-foreground ml-1">
                Waveform Comparison
              </h3>
            </div>
              <div className="relative flex items-end justify-between h-24 px-1">
              {/* Native waveform (background - gray) */}
              {performanceData.nativeWaveform.map((height, index) => (
                <div
                  key={`native-${index}`}
                  className="w-0.75 bg-gray-300 absolute"
                  style={{ 
                    height: `${height}px`,
                    left: `${(index / performanceData.nativeWaveform.length) * 100}%`
                  }}
                ></div>
              ))}
              {/* User waveform (foreground - black) */}
              {performanceData.userWaveform.map((height, index) => (
                <div
                  key={`user-${index}`}
                  className="w-0.75 bg-black relative z-10"
                  style={{ height: `${height}px` }}
                ></div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-[10px] border-2 border-black p-5 flex-1">
            <div className="flex items-center gap-1 mb-3">
              <img src="/redflower.svg" />
              <h3 className="text-[20px] font-bold text-foreground ml-1">
                Speaking Speed
              </h3>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-black">Your speed:</span>
                <span className="text-sm font-bold text-[#FC5832]">{performanceData.userSpeed.toFixed(1)}s</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-black">Native speed:</span>
                <span className="text-sm font-bold text-green-600">{performanceData.nativeSpeed.toFixed(1)}s</span>
              </div>
              <div className="w-full h-px rounded-2xl bg-black"></div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-black">Speed ratio:</span>
                <span className="text-sm font-bold text-[#FCCC46]">{performanceData.speedRatio}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Recommendation */}
      <div className="flex flex-row gap-5 h-fit">

        <div className="bg-white rounded-[10px] border-2 border-black p-5 flex-1h-fit">
          <h3 className="text-[20px] font-bold text-black mb-3">AI Recommendation</h3>
          <div className="flex items-center gap-4">
            <img src='aibot.svg' />
            <p className="text-xs font-medium text-black">
              {performanceData.aiRecommendation}
            </p>
          </div>
        </div>

        {/* Difficulty Rate */}
        <div className="bg-white rounded-[10px] border-2 border-black w-fit flex flex-col items-center justify-center p-4 mx-auto h-full">
          <p className="text-sm text-left font-bold text-black mb-2">
            Pronounciation Consistency
          </p>
          <div className="flex items-end justify-center">
            <span className="text-[45px] font-bold text-[#FC5832] leading-none">{performanceData.pronounciationConsistency}</span>
            <span className="text-[25px] font-semibold text-gray-400 leading-none">
              / 10
            </span>
          </div>
        </div>

      </div>
    </>
  );
}