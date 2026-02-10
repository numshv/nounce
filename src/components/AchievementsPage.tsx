'use client';

import { useEffect, useState } from 'react';
import { getUserAchievements, type AchievementStats } from '@/lib/supabase/achievements';
import { Trophy, Target, TrendingUp, Award, Flame, Star } from 'lucide-react';

export default function AchievementsPage() {
  const [stats, setStats] = useState<AchievementStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      const data = await getUserAchievements();
      setStats(data);
      setLoading(false);
    };

    fetchStats();
  }, []);

  const getMilestoneBadge = (count: number, thresholds: number[]) => {
    if (count >= thresholds[3]) return { tier: 'Platinum', color: 'bg-purple-100 border-purple-500 text-purple-700' };
    if (count >= thresholds[2]) return { tier: 'Gold', color: 'bg-yellow-100 border-yellow-500 text-yellow-700' };
    if (count >= thresholds[1]) return { tier: 'Silver', color: 'bg-gray-100 border-gray-500 text-gray-700' };
    if (count >= thresholds[0]) return { tier: 'Bronze', color: 'bg-orange-100 border-orange-500 text-orange-700' };
    return { tier: 'None', color: 'bg-gray-50 border-gray-300 text-gray-400' };
  };

  const getAttemptTier = (count: number) => {
    if (count >= 100) return { name: 'Expert', color: 'text-purple-600' };
    if (count >= 50) return { name: 'Intermediate', color: 'text-yellow-600' };
    if (count >= 10) return { name: 'Beginner', color: 'text-green-600' };
    return { name: 'Novice', color: 'text-gray-400' };
  };

  if (loading) {
    return (
      <div className="bg-white rounded-[10px] border-2 border-foreground p-8 flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-foreground mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading achievements...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="bg-white rounded-[10px] border-2 border-foreground p-8 flex items-center justify-center min-h-96">
        <p className="text-red-500">Failed to load achievements</p>
      </div>
    );
  }

  const perfectBadge = getMilestoneBadge(stats.perfectScores, [1, 5, 10, 25]);
  const greatBadge = getMilestoneBadge(stats.greatScores, [10, 25, 50, 100]);
  const attemptTier = getAttemptTier(stats.totalAttempts);

  return (
    <>
      {/* Streak Tracker */}
      <div className="bg-white rounded-[10px] border-2 border-black p-5">
        <div className="flex items-center gap-2 mb-4">
          <Flame className="w-6 h-6 text-orange-500" />
          <h3 className="text-[20px] font-bold text-black">Practice Streak</h3>
        </div>
        <div className="flex gap-4">
          <div className="flex-1 bg-linear-to-br from-orange-50 to-red-50 border-2 border-orange-300 rounded-lg p-4">
            <p className="text-sm font-semibold text-gray-600 mb-1">Current Streak</p>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-extrabold text-orange-600">{stats.currentStreak}</span>
              <span className="text-lg font-semibold text-gray-500 pb-1">days</span>
            </div>
          </div>
          <div className="flex-1 bg-linear-to-br from-yellow-50 to-orange-50 border-2 border-yellow-300 rounded-lg p-4">
            <p className="text-sm font-semibold text-gray-600 mb-1">Longest Streak</p>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-extrabold text-yellow-600">{stats.longestStreak}</span>
              <span className="text-lg font-semibold text-gray-500 pb-1">days</span>
            </div>
          </div>
        </div>
      </div>

      {/* Score Milestones */}
      <div className="bg-white rounded-[10px] border-2 border-black p-5">
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="w-6 h-6 text-yellow-500" />
          <h3 className="text-[20px] font-bold text-black">Score Milestones</h3>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {/* Perfect Scores */}
          <div className={`border-2 rounded-lg p-4 ${perfectBadge.color}`}>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-bold">Perfect Scores (100)</p>
              <Star className="w-5 h-5" />
            </div>
            <p className="text-3xl font-extrabold mb-1">{stats.perfectScores}</p>
            <p className="text-xs font-semibold">{perfectBadge.tier} Badge</p>
            <div className="mt-2 text-xs text-gray-600">
              {stats.perfectScores < 1 && 'Get 1 for Bronze'}
              {stats.perfectScores >= 1 && stats.perfectScores < 5 && `${5 - stats.perfectScores} more for Silver`}
              {stats.perfectScores >= 5 && stats.perfectScores < 10 && `${10 - stats.perfectScores} more for Gold`}
              {stats.perfectScores >= 10 && stats.perfectScores < 25 && `${25 - stats.perfectScores} more for Platinum`}
              {stats.perfectScores >= 25 && 'Platinum achieved! 🎉'}
            </div>
          </div>

          {/* Great Scores */}
          <div className={`border-2 rounded-lg p-4 ${greatBadge.color}`}>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-bold">Great Scores (75+)</p>
              <Award className="w-5 h-5" />
            </div>
            <p className="text-3xl font-extrabold mb-1">{stats.greatScores}</p>
            <p className="text-xs font-semibold">{greatBadge.tier} Badge</p>
            <div className="mt-2 text-xs text-gray-600">
              {stats.greatScores < 10 && `${10 - stats.greatScores} more for Bronze`}
              {stats.greatScores >= 10 && stats.greatScores < 25 && `${25 - stats.greatScores} more for Silver`}
              {stats.greatScores >= 25 && stats.greatScores < 50 && `${50 - stats.greatScores} more for Gold`}
              {stats.greatScores >= 50 && stats.greatScores < 100 && `${100 - stats.greatScores} more for Platinum`}
              {stats.greatScores >= 100 && 'Platinum achieved! 🎉'}
            </div>
          </div>
        </div>
      </div>

      {/* Word Collection & Total Attempts */}
      <div className="flex gap-5">
        {/* Word Collection */}
        <div className="flex-1 bg-white rounded-[10px] border-2 border-black p-5">
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-6 h-6 text-blue-500" />
            <h3 className="text-[20px] font-bold text-black">Word Collection</h3>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-sm font-semibold text-gray-600">Total Words Practiced</p>
              <p className="text-3xl font-extrabold text-blue-600">{stats.totalWords}</p>
            </div>
            <div className="border-t border-gray-200 pt-3">
              <p className="text-sm font-semibold text-gray-600 mb-2">Latest Mastered Word</p>
              {!stats.latestMasteredWord? (
                <p className="text-xs text-gray-400">No mastered words yet. Keep practicing!</p>
              ) : (
                <div className="flex flex-wrap gap-3">
                  <span className="px-4 py-2 bg-green-100 border-2 border-green-500 rounded-full text-sm font-bold text-green-700">
                        {stats.latestMasteredWord.word.toUpperCase()}
                    </span>
                    <span className="text-xs text-gray-600 font-semibold">
                        Score: {stats.latestMasteredWord.score}
                    </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Total Attempts */}
        <div className="w-48 bg-white rounded-[10px] border-2 border-black p-5 flex flex-col items-center justify-center">
          <p className="text-sm font-bold text-black text-center mb-2">Total Attempts</p>
          <p className="text-5xl font-extrabold text-[#FC5832] mb-2">{stats.totalAttempts}</p>
          <p className={`text-lg font-bold ${attemptTier.color}`}>{attemptTier.name}</p>
          <div className="mt-3 text-xs text-center text-gray-600">
            {stats.totalAttempts < 10 && `${10 - stats.totalAttempts} more for Beginner`}
            {stats.totalAttempts >= 10 && stats.totalAttempts < 50 && `${50 - stats.totalAttempts} more for Intermediate`}
            {stats.totalAttempts >= 50 && stats.totalAttempts < 100 && `${100 - stats.totalAttempts} more for Expert`}
            {stats.totalAttempts >= 100 && 'Expert level! 🏆'}
          </div>
        </div>
      </div>

      {/* Personal Records */}
      <div className="bg-white rounded-[10px] border-2 border-black p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-6 h-6 text-green-500" />
          <h3 className="text-[20px] font-bold text-black">Personal Records</h3>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {/* Highest Score */}
          <div className="bg-linear-to-br from-purple-50 to-pink-50 border-2 border-purple-300 rounded-lg p-4">
            <p className="text-sm font-semibold text-gray-600 mb-1">Highest Score Ever</p>
            <p className="text-4xl font-extrabold text-purple-600">{stats.highestScore?.score}</p>
          </div>

          {/* Fastest Improvement */}
          <div className="bg-linear-to-br from-green-50 to-emerald-50 border-2 border-green-300 rounded-lg p-4">
            <p className="text-sm font-semibold text-gray-600 mb-1">Fastest Improvement</p>
            {stats.fastestImprovement ? (
              <>
                <p className="text-3xl font-extrabold text-green-600">+{stats.fastestImprovement.improvement}</p>
                <p className="text-xs text-gray-600 mt-1">
                  {stats.fastestImprovement.word}: {stats.fastestImprovement.fromScore} → {stats.fastestImprovement.toScore}
                </p>
              </>
            ) : (
              <p className="text-sm text-gray-400">Need more attempts</p>
            )}
          </div>

          {/* Most Improved Word */}
          <div className="bg-linear-to-br from-blue-50 to-cyan-50 border-2 border-blue-300 rounded-lg p-4">
            <p className="text-sm font-semibold text-gray-600 mb-1">Most Improved Word</p>
            {stats.mostImprovedWord ? (
              <>
                <p className="text-2xl font-extrabold text-blue-600">{stats.mostImprovedWord.word}</p>
                <p className="text-xs text-gray-600 mt-1">
                  +{stats.mostImprovedWord.improvement.toFixed(0)} avg ({stats.mostImprovedWord.avgBefore.toFixed(0)} → {stats.mostImprovedWord.avgAfter.toFixed(0)})
                </p>
              </>
            ) : (
              <p className="text-sm text-gray-400">Need 4+ attempts per word</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}