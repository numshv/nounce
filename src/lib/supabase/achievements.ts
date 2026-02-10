import { createClient } from "./client";

export interface AchievementStats {
  // Streak
  currentStreak: number;
  longestStreak: number;
  
  // Score Milestones
  perfectScores: number; // 100
  greatScores: number; // 75+
  
  // Word Collection
  totalWords: number;
  latestMasteredWord: {
    word: string;
    score: number;
  } | null;
  
  // Total Attempts
  totalAttempts: number;
  
  // Personal Records
  highestScore: {
    score: number;
    word: string;
  } | null;
  fastestImprovement: {
    word: string;
    improvement: number;
    fromScore: number;
    toScore: number;
  } | null;
  mostImprovedWord: {
    word: string;
    improvement: number;
    avgBefore: number;
    avgAfter: number;
  } | null;
}

export async function getUserAchievements(): Promise<AchievementStats | null> {
  const supabase = createClient();
  
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    // Get all attempts
    const { data: attempts, error } = await supabase
      .from('attempts')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true });

    if (error) throw error;
    if (!attempts || attempts.length === 0) {
      return {
        currentStreak: 0,
        longestStreak: 0,
        perfectScores: 0,
        greatScores: 0,
        totalWords: 0,
        latestMasteredWord: null ,
        totalAttempts: 0,
        highestScore: {score: 0, word: ''},
        fastestImprovement: null,
        mostImprovedWord: null
      };
    }

    // Calculate streak
    const { currentStreak, longestStreak } = calculateStreaks(attempts);

    // Score milestones
    const perfectScores = attempts.filter(a => a.overall_score === 100).length;
    const greatScores = attempts.filter(a => a.overall_score && a.overall_score >= 75).length;

    // Word collection
    const wordStats = calculateWordStats(attempts);
    const totalWords = Object.keys(wordStats).length;
    let latestMasteredWord = null;
    for (let i = attempts.length - 1; i >= 0; i--) {
    if (attempts[i].overall_score && attempts[i].overall_score >= 90) {
        latestMasteredWord = {
        word: attempts[i].word,
        score: attempts[i].overall_score
        };
        break;
    }
    }

    // Total attempts
    const totalAttempts = attempts.length;

    // Highest score
    const highestScoreValue = Math.max(...attempts.map(a => a.overall_score || 0));
    const highestScoreAttempt = attempts.find(a => a.overall_score === highestScoreValue);
    const highestScore = {
        score: highestScoreValue,
        word: highestScoreAttempt?.word || ''
    }

    // Fastest improvement
    const fastestImprovement = calculateFastestImprovement(attempts);

    // Most improved word
    const mostImprovedWord = calculateMostImprovedWord(attempts);

    return {
      currentStreak,
      longestStreak,
      perfectScores,
      greatScores,
      totalWords,
      latestMasteredWord,
      totalAttempts,
      highestScore,
      fastestImprovement,
      mostImprovedWord
    };

  } catch (error) {
    console.error("Error fetching achievements:", error);
    return null;
  }
}

function calculateStreaks(attempts: any[]): { currentStreak: number; longestStreak: number } {
  const uniqueDates = [...new Set(
    attempts.map(a => new Date(a.created_at).toDateString())
  )].sort();

  if (uniqueDates.length === 0) return { currentStreak: 0, longestStreak: 0 };

  let currentStreak = 1;
  let longestStreak = 1;
  let tempStreak = 1;

  const today = new Date().toDateString();
  const yesterday = new Date(Date.now() - 86400000).toDateString();

  // Check if current streak is active
  if (uniqueDates[uniqueDates.length - 1] === today || uniqueDates[uniqueDates.length - 1] === yesterday) {
    for (let i = uniqueDates.length - 1; i > 0; i--) {
      const current = new Date(uniqueDates[i]);
      const previous = new Date(uniqueDates[i - 1]);
      const diffDays = Math.floor((current.getTime() - previous.getTime()) / 86400000);

      if (diffDays === 1) {
        currentStreak++;
      } else {
        break;
      }
    }
  } else {
    currentStreak = 0;
  }

  // Calculate longest streak
  for (let i = 1; i < uniqueDates.length; i++) {
    const current = new Date(uniqueDates[i]);
    const previous = new Date(uniqueDates[i - 1]);
    const diffDays = Math.floor((current.getTime() - previous.getTime()) / 86400000);

    if (diffDays === 1) {
      tempStreak++;
      longestStreak = Math.max(longestStreak, tempStreak);
    } else {
      tempStreak = 1;
    }
  }

  longestStreak = Math.max(longestStreak, currentStreak);

  return { currentStreak, longestStreak };
}

function calculateWordStats(attempts: any[]): Record<string, { latestScore: number; count: number }> {
  const wordMap: Record<string, any[]> = {};

  attempts.forEach(a => {
    if (a.overall_score) {
      if (!wordMap[a.word]) wordMap[a.word] = [];
      wordMap[a.word].push(a);
    }
  });

  const wordStats: Record<string, { latestScore: number; count: number }> = {};
  Object.entries(wordMap).forEach(([word, wordAttempts]) => {
    const latestAttempt = wordAttempts[wordAttempts.length - 1];
    wordStats[word] = {
      latestScore: latestAttempt.overall_score,
      count: wordAttempts.length
    };
  });

  return wordStats;
}

function calculateFastestImprovement(attempts: any[]): {
  word: string;
  improvement: number;
  fromScore: number;
  toScore: number;
} | null {
  let fastest = null;
  let maxImprovement = 0;

  for (let i = 1; i < attempts.length; i++) {
    const prev = attempts[i - 1];
    const curr = attempts[i];

    if (prev.overall_score && curr.overall_score) {
      const improvement = curr.overall_score - prev.overall_score;
      if (improvement > maxImprovement) {
        maxImprovement = improvement;
        fastest = {
          word: curr.word,
          improvement,
          fromScore: prev.overall_score,
          toScore: curr.overall_score
        };
      }
    }
  }

  return fastest;
}

function calculateMostImprovedWord(attempts: any[]): {
  word: string;
  improvement: number;
  avgBefore: number;
  avgAfter: number;
} | null {
  const wordAttempts: Record<string, any[]> = {};

  attempts.forEach(a => {
    if (!wordAttempts[a.word]) wordAttempts[a.word] = [];
    wordAttempts[a.word].push(a);
  });

  let mostImproved = null;
  let maxImprovement = 0;

  Object.entries(wordAttempts).forEach(([word, wordAtts]) => {
    if (wordAtts.length < 4) return; // Need at least 4 attempts

    const midpoint = Math.floor(wordAtts.length / 2);
    const firstHalf = wordAtts.slice(0, midpoint).filter(a => a.overall_score);
    const secondHalf = wordAtts.slice(midpoint).filter(a => a.overall_score);

    if (firstHalf.length === 0 || secondHalf.length === 0) return;

    const avgBefore = firstHalf.reduce((sum, a) => sum + a.overall_score, 0) / firstHalf.length;
    const avgAfter = secondHalf.reduce((sum, a) => sum + a.overall_score, 0) / secondHalf.length;
    const improvement = avgAfter - avgBefore;

    if (improvement > maxImprovement) {
      maxImprovement = improvement;
      mostImproved = { word, improvement, avgBefore, avgAfter };
    }
  });

  return mostImproved;
}