import { Question } from '../lib/database.types';
import { CheckCircle2, XCircle, HelpCircle, RotateCcw, BarChart3 } from 'lucide-react';

interface TestResult {
  questionId: string;
  question: Question;
  selectedAnswer: number | null;
  isCorrect: boolean;
}

interface TestResultsProps {
  results: TestResult[];
  timeSpent: number;
  onRestart: () => void;
  onDashboard: () => void;
}

export function TestResults({ results, timeSpent, onRestart, onDashboard }: TestResultsProps) {
  const correctCount = results.filter((r) => r.isCorrect).length;
  const accuracy = Math.round((correctCount / results.length) * 100);
  const minutes = Math.floor(timeSpent / 60);
  const seconds = timeSpent % 60;

  const easyCorrect = results.filter((r) => r.question.difficulty === 'easy' && r.isCorrect).length;
  const easyTotal = results.filter((r) => r.question.difficulty === 'easy').length;
  const mediumCorrect = results.filter((r) => r.question.difficulty === 'medium' && r.isCorrect).length;
  const mediumTotal = results.filter((r) => r.question.difficulty === 'medium').length;
  const hardCorrect = results.filter((r) => r.question.difficulty === 'hard' && r.isCorrect).length;
  const hardTotal = results.filter((r) => r.question.difficulty === 'hard').length;

  const getAccuracy = (correct: number, total: number) => (total > 0 ? Math.round((correct / total) * 100) : 0);

  return (
    <div className="w-full max-w-5xl mx-auto p-8">
      <div className="bg-gradient-to-br from-blue-50 to-slate-50 rounded-lg shadow-lg p-8 mb-8">
        <h2 className="text-4xl font-bold text-slate-900 mb-8">Test Results</h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-100 rounded-lg">
                <BarChart3 className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-xs font-medium text-slate-600">Overall Score</span>
            </div>
            <div className="text-4xl font-bold text-blue-600">{accuracy}%</div>
            <div className="text-sm text-slate-500 mt-1">
              {correctCount} of {results.length} correct
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
              <span className="text-xs font-medium text-slate-600">Correct</span>
            </div>
            <div className="text-4xl font-bold text-green-600">{correctCount}</div>
            <div className="text-sm text-slate-500 mt-1">Answered correctly</div>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-red-100 rounded-lg">
                <XCircle className="w-5 h-5 text-red-600" />
              </div>
              <span className="text-xs font-medium text-slate-600">Incorrect</span>
            </div>
            <div className="text-4xl font-bold text-red-600">{results.length - correctCount}</div>
            <div className="text-sm text-slate-500 mt-1">Answered incorrectly</div>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-amber-100 rounded-lg">
                <HelpCircle className="w-5 h-5 text-amber-600" />
              </div>
              <span className="text-xs font-medium text-slate-600">Time Spent</span>
            </div>
            <div className="text-4xl font-bold text-amber-600">
              {minutes}:{seconds.toString().padStart(2, '0')}
            </div>
            <div className="text-sm text-slate-500 mt-1">Avg: {Math.round(timeSpent / results.length)}s/q</div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-slate-200 mb-8">
          <h3 className="font-semibold text-slate-900 mb-6">Performance by Difficulty</h3>
          <div className="space-y-4">
            {easyTotal > 0 && (
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-slate-700">Easy</span>
                  <span className="text-sm font-semibold text-slate-900">
                    {getAccuracy(easyCorrect, easyTotal)}% ({easyCorrect}/{easyTotal})
                  </span>
                </div>
                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-500 transition-all"
                    style={{ width: `${getAccuracy(easyCorrect, easyTotal)}%` }}
                  />
                </div>
              </div>
            )}
            {mediumTotal > 0 && (
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-slate-700">Medium</span>
                  <span className="text-sm font-semibold text-slate-900">
                    {getAccuracy(mediumCorrect, mediumTotal)}% ({mediumCorrect}/{mediumTotal})
                  </span>
                </div>
                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 transition-all"
                    style={{ width: `${getAccuracy(mediumCorrect, mediumTotal)}%` }}
                  />
                </div>
              </div>
            )}
            {hardTotal > 0 && (
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-slate-700">Hard</span>
                  <span className="text-sm font-semibold text-slate-900">
                    {getAccuracy(hardCorrect, hardTotal)}% ({hardCorrect}/{hardTotal})
                  </span>
                </div>
                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-red-500 transition-all"
                    style={{ width: `${getAccuracy(hardCorrect, hardTotal)}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onRestart}
            className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            Take Another Test
          </button>
          <button
            onClick={onDashboard}
            className="flex-1 bg-slate-200 text-slate-700 px-6 py-3 rounded-lg font-semibold hover:bg-slate-300 transition-all flex items-center justify-center gap-2"
          >
            <BarChart3 className="w-5 h-5" />
            View Dashboard
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-2xl font-bold text-slate-900">Detailed Results</h3>
        {results.map((result, index) => (
          <div key={result.questionId} className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
            <div className="flex items-start gap-4 mb-4">
              <div className="flex-shrink-0 mt-1">
                {result.isCorrect ? (
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                ) : result.selectedAnswer === null ? (
                  <HelpCircle className="w-6 h-6 text-amber-600" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-600" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-lg font-semibold text-slate-900">Question {index + 1}</h4>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      result.question.difficulty === 'easy'
                        ? 'bg-green-100 text-green-700'
                        : result.question.difficulty === 'medium'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {result.question.difficulty.toUpperCase()}
                  </span>
                </div>

                <p className="text-slate-900 font-medium mb-4">{result.question.question_text}</p>

                {result.question.table_data && (
                  <div className="mb-4 overflow-x-auto">
                    <table className="w-full border-collapse border border-slate-300 text-sm">
                      <thead>
                        <tr className="bg-slate-100">
                          {result.question.table_data.headers.map((header, idx) => (
                            <th
                              key={idx}
                              className="border border-slate-300 px-3 py-2 text-left font-semibold text-slate-900"
                            >
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {result.question.table_data.rows.map((row, rowIdx) => (
                          <tr key={rowIdx} className={rowIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                            {row.map((cell, cellIdx) => (
                              <td key={cellIdx} className="border border-slate-300 px-3 py-2 text-slate-700">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="bg-slate-50 rounded-lg p-4 mb-4">
                  <p className="text-sm font-semibold text-slate-700 mb-3">Your Answer:</p>
                  {result.selectedAnswer !== null ? (
                    <div
                      className={`p-3 rounded-lg border-2 ${
                        result.isCorrect
                          ? 'border-green-200 bg-green-50 text-green-900'
                          : 'border-red-200 bg-red-50 text-red-900'
                      }`}
                    >
                      {result.question.options[result.selectedAnswer]}
                    </div>
                  ) : (
                    <div className="p-3 rounded-lg border-2 border-amber-200 bg-amber-50 text-amber-900">
                      Not answered
                    </div>
                  )}
                </div>

                {result.selectedAnswer !== result.question.correct_answer && (
                  <div className="bg-blue-50 rounded-lg p-4 mb-4">
                    <p className="text-sm font-semibold text-blue-900 mb-2">Correct Answer:</p>
                    <div className="p-3 rounded-lg border-2 border-blue-200 bg-white text-blue-900">
                      {result.question.options[result.question.correct_answer]}
                    </div>
                  </div>
                )}

                <div className="bg-slate-50 rounded-lg p-4">
                  <p className="text-sm font-semibold text-slate-700 mb-2">Explanation:</p>
                  <p className="text-sm text-slate-700 leading-relaxed">{result.question.explanation}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
