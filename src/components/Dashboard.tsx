import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { UserAttempt } from '../lib/database.types';
import { TrendingUp, Target, Clock, Award, BarChart3 } from 'lucide-react';

interface Stats {
  totalAttempts: number;
  correctAnswers: number;
  averageTime: number;
  accuracyByDifficulty: {
    easy: { correct: number; total: number };
    medium: { correct: number; total: number };
    hard: { correct: number; total: number };
  };
  recentPerformance: { correct: number; total: number };
}

export function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    totalAttempts: 0,
    correctAnswers: 0,
    averageTime: 0,
    accuracyByDifficulty: {
      easy: { correct: 0, total: 0 },
      medium: { correct: 0, total: 0 },
      hard: { correct: 0, total: 0 },
    },
    recentPerformance: { correct: 0, total: 0 },
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const { data: attempts } = await supabase
        .from('user_attempts')
        .select('*')
        .order('created_at', { ascending: false });

      if (attempts && attempts.length > 0) {
        const totalAttempts = attempts.length;
        const correctAnswers = attempts.filter((a) => a.is_correct).length;
        const averageTime = Math.round(
          attempts.reduce((sum, a) => sum + a.time_taken, 0) / totalAttempts
        );

        const accuracyByDifficulty = {
          easy: {
            correct: attempts.filter((a) => a.difficulty === 'easy' && a.is_correct).length,
            total: attempts.filter((a) => a.difficulty === 'easy').length,
          },
          medium: {
            correct: attempts.filter((a) => a.difficulty === 'medium' && a.is_correct).length,
            total: attempts.filter((a) => a.difficulty === 'medium').length,
          },
          hard: {
            correct: attempts.filter((a) => a.difficulty === 'hard' && a.is_correct).length,
            total: attempts.filter((a) => a.difficulty === 'hard').length,
          },
        };

        const recentAttempts = attempts.slice(0, 10);
        const recentPerformance = {
          correct: recentAttempts.filter((a) => a.is_correct).length,
          total: recentAttempts.length,
        };

        setStats({
          totalAttempts,
          correctAnswers,
          averageTime,
          accuracyByDifficulty,
          recentPerformance,
        });
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const overallAccuracy = stats.totalAttempts > 0
    ? Math.round((stats.correctAnswers / stats.totalAttempts) * 100)
    : 0;

  const recentAccuracy = stats.recentPerformance.total > 0
    ? Math.round((stats.recentPerformance.correct / stats.recentPerformance.total) * 100)
    : 0;

  const getAccuracyPercentage = (correct: number, total: number) =>
    total > 0 ? Math.round((correct / total) * 100) : 0;

  if (loading) {
    return (
      <div className="w-full max-w-5xl mx-auto p-8">
        <div className="text-center text-slate-600">Loading statistics...</div>
      </div>
    );
  }

  if (stats.totalAttempts === 0) {
    return (
      <div className="w-full max-w-5xl mx-auto p-8">
        <div className="bg-white rounded-lg shadow-lg p-12 text-center">
          <BarChart3 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-900 mb-2">No Data Yet</h3>
          <p className="text-slate-600">Start practicing to see your performance statistics</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto p-8">
      <h2 className="text-3xl font-bold text-slate-900 mb-8">Performance Dashboard</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Target className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-sm font-medium text-slate-600">Overall Accuracy</span>
          </div>
          <div className="text-3xl font-bold text-slate-900">{overallAccuracy}%</div>
          <div className="text-sm text-slate-500 mt-1">
            {stats.correctAnswers} of {stats.totalAttempts} correct
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <span className="text-sm font-medium text-slate-600">Recent Performance</span>
          </div>
          <div className="text-3xl font-bold text-slate-900">{recentAccuracy}%</div>
          <div className="text-sm text-slate-500 mt-1">Last 10 questions</div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-amber-100 rounded-lg">
              <Clock className="w-6 h-6 text-amber-600" />
            </div>
            <span className="text-sm font-medium text-slate-600">Avg. Time</span>
          </div>
          <div className="text-3xl font-bold text-slate-900">{stats.averageTime}s</div>
          <div className="text-sm text-slate-500 mt-1">Per question</div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <Award className="w-6 h-6 text-red-600" />
            </div>
            <span className="text-sm font-medium text-slate-600">Total Questions</span>
          </div>
          <div className="text-3xl font-bold text-slate-900">{stats.totalAttempts}</div>
          <div className="text-sm text-slate-500 mt-1">Attempted</div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-8">
        <h3 className="text-xl font-semibold text-slate-900 mb-6">Accuracy by Difficulty</h3>
        <div className="space-y-6">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-slate-700">Easy</span>
              <span className="text-sm font-semibold text-slate-900">
                {getAccuracyPercentage(
                  stats.accuracyByDifficulty.easy.correct,
                  stats.accuracyByDifficulty.easy.total
                )}%
                <span className="text-slate-500 font-normal ml-1">
                  ({stats.accuracyByDifficulty.easy.correct}/{stats.accuracyByDifficulty.easy.total})
                </span>
              </span>
            </div>
            <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500 transition-all"
                style={{
                  width: `${getAccuracyPercentage(
                    stats.accuracyByDifficulty.easy.correct,
                    stats.accuracyByDifficulty.easy.total
                  )}%`,
                }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-slate-700">Medium</span>
              <span className="text-sm font-semibold text-slate-900">
                {getAccuracyPercentage(
                  stats.accuracyByDifficulty.medium.correct,
                  stats.accuracyByDifficulty.medium.total
                )}%
                <span className="text-slate-500 font-normal ml-1">
                  ({stats.accuracyByDifficulty.medium.correct}/{stats.accuracyByDifficulty.medium.total})
                </span>
              </span>
            </div>
            <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 transition-all"
                style={{
                  width: `${getAccuracyPercentage(
                    stats.accuracyByDifficulty.medium.correct,
                    stats.accuracyByDifficulty.medium.total
                  )}%`,
                }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-slate-700">Hard</span>
              <span className="text-sm font-semibold text-slate-900">
                {getAccuracyPercentage(
                  stats.accuracyByDifficulty.hard.correct,
                  stats.accuracyByDifficulty.hard.total
                )}%
                <span className="text-slate-500 font-normal ml-1">
                  ({stats.accuracyByDifficulty.hard.correct}/{stats.accuracyByDifficulty.hard.total})
                </span>
              </span>
            </div>
            <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-red-500 transition-all"
                style={{
                  width: `${getAccuracyPercentage(
                    stats.accuracyByDifficulty.hard.correct,
                    stats.accuracyByDifficulty.hard.total
                  )}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
