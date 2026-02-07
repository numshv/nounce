'use client';

import { useEffect, useState } from "react";
import { getUserAttempts, type Attempt } from "@/lib/supabase/attempts";

interface PastAttemptsProps {
  onSelectAttempt: (attempt: Attempt) => void;
  refreshTrigger?: number;
}

export default function PastAttempts({
  onSelectAttempt,
  refreshTrigger = 0
}: PastAttemptsProps) {

  const[attempts, setAttempts] = useState<Attempt[]>([]);
  const[loading, setLoading] = useState(true);
  const[selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    loadAttempts();
  }, [refreshTrigger]);

  const loadAttempts = async () => {
    setLoading(true);

    try{
      const data = await getUserAttempts(10);
      setAttempts(data);
    } catch(err) {
      console.log("Error while fetching attempts: ", err)      
    } finally{
      setLoading(false);
    }
  };


  const handleAttemptClick = (attempt: Attempt) => {
    setSelectedId(attempt.id);
    onSelectAttempt(attempt);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    return `${day}/${month}/${year}  ${hours}:${minutes}:${seconds}`;
  };

  const getScoreColor = (score: number | null) => {
    if(score == null) return 'text-gray-400';
    if(score >= 90) return 'text-green-600';
    if(score >= 70) return 'text-yellow-500';
    return 'text-red-500';
  };

  if(loading){
    return(
      <div className="bg-white rounded-[10px] border-2 border-foreground p-6">
        <h3 className="text-base font-bold text-black mb-4">Past Attempts</h3>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-foreground"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-[10px] border-2 border-foreground p-6">
      <h3 className="text-base font-bold text-black mb-4">Past Attempts</h3>
      {attempts.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-sm text-gray-400">No attempts yet</p>
          <p className="text-xs text-gray-400 mt-1">Record your first pronunciation!</p>
        </div>
      ) : (
        <div className="space-y-0 max-h-64 overflow-y-auto">
          {attempts.map((attempt, index) => (
            <div
              key={attempt.id}
              onClick={() => handleAttemptClick(attempt)}
              className={`flex justify-between items-end py-1 border-b border-black cursor-pointer hover:bg-gray-50 transition-colors px-2 -mx-2 ${
                selectedId === attempt.id ? 'bg-yellow-50' : ''
              }`}
            >
              <div className="flex items-end gap-6">
                <span className="text-xs font-semibold text-black">
                  {attempt.word.toUpperCase()} #{attempts.length - index}
                </span>
                <span className="text-[10px] font-medium text-gray-400">
                  {formatDate(attempt.created_at)}
                </span>
              </div>
              <span className={`text-[13px] font-extrabold ${getScoreColor(attempt.overall_score)}`}>
                {attempt.overall_score ?? '--'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}