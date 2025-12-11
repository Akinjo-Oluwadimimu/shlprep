import { useState } from 'react';
import { Settings, Play } from 'lucide-react';

interface TestConfigProps {
  onStart: (config: TestConfiguration) => void;
}

export interface TestConfiguration {
  numberOfQuestions: number;
  difficulties: ('easy' | 'medium' | 'hard')[];
  timeLimit: number;
}

export function TestConfig({ onStart }: TestConfigProps) {
  const [numQuestions, setNumQuestions] = useState(10);
  const [selectedDifficulties, setSelectedDifficulties] = useState<('easy' | 'medium' | 'hard')[]>([
    'easy',
    'medium',
    'hard',
  ]);
  const [timeMinutes, setTimeMinutes] = useState(15);

  const toggleDifficulty = (difficulty: 'easy' | 'medium' | 'hard') => {
    setSelectedDifficulties((prev) =>
      prev.includes(difficulty) ? prev.filter((d) => d !== difficulty) : [...prev, difficulty]
    );
  };

  const handleStart = () => {
    if (selectedDifficulties.length === 0) {
      alert('Please select at least one difficulty level');
      return;
    }
    onStart({
      numberOfQuestions: numQuestions,
      difficulties: selectedDifficulties,
      timeLimit: timeMinutes * 60,
    });
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-8">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Settings className="w-6 h-6 text-blue-600" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900">Configure Your Test</h2>
        </div>

        <div className="space-y-8">
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-4">
              Number of Questions
            </label>
            <div className="flex items-center gap-6">
              <input
                type="range"
                min="1"
                max="20"
                value={numQuestions}
                onChange={(e) => setNumQuestions(parseInt(e.target.value))}
                className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="text-4xl font-bold text-blue-600 w-16 text-right">{numQuestions}</div>
            </div>
            <p className="text-xs text-slate-500 mt-2">Select 1-20 questions</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-4">
              Difficulty Levels
            </label>
            <div className="grid grid-cols-3 gap-4">
              {[
                { level: 'easy' as const, label: 'Easy' },
                { level: 'medium' as const, label: 'Medium' },
                { level: 'hard' as const, label: 'Hard' },
              ].map(({ level, label }) => {
                const isSelected = selectedDifficulties.includes(level);
                const colorClasses = {
                  easy: isSelected ? 'border-green-600 bg-green-50 text-green-700' : 'border-slate-200 bg-white text-slate-600 hover:border-green-300',
                  medium: isSelected ? 'border-amber-600 bg-amber-50 text-amber-700' : 'border-slate-200 bg-white text-slate-600 hover:border-amber-300',
                  hard: isSelected ? 'border-red-600 bg-red-50 text-red-700' : 'border-slate-200 bg-white text-slate-600 hover:border-red-300',
                };

                return (
                  <button
                    key={level}
                    onClick={() => toggleDifficulty(level)}
                    className={`p-4 rounded-lg border-2 transition-all ${colorClasses[level]}`}
                  >
                    <div className="font-semibold">{label}</div>
                    <div className="text-xs">
                      {isSelected ? '✓ Selected' : 'Not selected'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-4">
              Time Limit
            </label>
            <div className="flex items-center gap-6">
              <input
                type="range"
                min="1"
                max="60"
                value={timeMinutes}
                onChange={(e) => setTimeMinutes(parseInt(e.target.value))}
                className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="text-right">
                <div className="text-4xl font-bold text-blue-600 w-20">
                  {Math.floor(timeMinutes / 60)}:{(timeMinutes % 60).toString().padStart(2, '0')}
                </div>
                <div className="text-xs text-slate-500">minutes</div>
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-2">1-60 minutes</p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="text-sm text-blue-900">
              <p className="font-semibold mb-2">Test Summary:</p>
              <ul className="space-y-1 text-xs">
                <li>Questions: <span className="font-semibold">{numQuestions}</span></li>
                <li>Difficulties: <span className="font-semibold">{selectedDifficulties.join(', ')}</span></li>
                <li>Time: <span className="font-semibold">{timeMinutes} minutes</span></li>
                <li>Avg. time per question: <span className="font-semibold">{Math.round((timeMinutes * 60) / numQuestions)}s</span></li>
              </ul>
            </div>
          </div>

          <button
            onClick={handleStart}
            className="w-full bg-blue-600 text-white px-6 py-4 rounded-lg font-semibold text-lg hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
          >
            <Play className="w-6 h-6" />
            Start Test
          </button>
        </div>
      </div>
    </div>
  );
}
