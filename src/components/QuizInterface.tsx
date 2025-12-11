import { useState, useEffect } from 'react';
import { Timer } from './Timer';
import { Question, TableData } from '../lib/database.types';
import { ArrowRight, ArrowLeft, SkipForward } from 'lucide-react';

interface QuizInterfaceProps {
  question: Question;
  onNext: (selectedAnswer: number | null) => void;
  onPrevious?: () => void;
  onSkip?: () => void;
  questionNumber: number;
  totalQuestions: number;
  timeRemaining: number;
}

export function QuizInterface({
  question,
  onNext,
  onPrevious,
  onSkip,
  questionNumber,
  totalQuestions,
  timeRemaining,
}: QuizInterfaceProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);

  useEffect(() => {
    setSelectedAnswer(null);
  }, [question.id]);

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
  };

  const handleNext = () => {
    onNext(selectedAnswer);
  };

  const handlePrevious = () => {
    if (onPrevious) onPrevious();
  };

  const handleSkip = () => {
    if (onSkip) {
      onSkip();
    } else {
      onNext(null);
    }
  };

  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  const isTimeWarning = timeRemaining < 60;

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-600">
              Question {questionNumber} of {totalQuestions}
            </span>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
              question.difficulty === 'easy'
                ? 'bg-green-100 text-green-700'
                : question.difficulty === 'medium'
                ? 'bg-amber-100 text-amber-700'
                : 'bg-red-100 text-red-700'
            }`}>
              {question.difficulty.toUpperCase()}
            </span>
          </div>
          <div className="flex flex-col items-end">
            <div className={`text-2xl font-semibold tabular-nums ${isTimeWarning ? 'text-red-600' : 'text-slate-900'}`}>
              {minutes}:{seconds.toString().padStart(2, '0')}
            </div>
            <div className="text-xs text-slate-500">Time remaining</div>
          </div>
        </div>

        <div className="mb-8">
          <p className="text-lg text-slate-900 leading-relaxed">
            {question.question_text}
          </p>
          <p className="text-sm text-slate-500 mt-2">{question.category}</p>
        </div>

        {question.table_data && (
          <div className="mb-8 overflow-x-auto">
            <table className="w-full border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-100">
                  {question.table_data.headers.map((header, idx) => (
                    <th
                      key={idx}
                      className="border border-slate-300 px-4 py-2 text-left font-semibold text-slate-900"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {question.table_data.rows.map((row, rowIdx) => (
                  <tr key={rowIdx} className={rowIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                    {row.map((cell, cellIdx) => (
                      <td
                        key={cellIdx}
                        className="border border-slate-300 px-4 py-2 text-slate-700"
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="space-y-3 mb-8">
          {question.options.map((option, index) => {
            const isSelected = selectedAnswer === index;

            return (
              <button
                key={index}
                onClick={() => handleAnswerSelect(index)}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-slate-200 hover:border-blue-400 bg-white'
                }`}
              >
                <span className="text-slate-900">{option}</span>
              </button>
            );
          })}
        </div>

        <div className="flex gap-3">
          
          <button
            onClick={handleNext}
            className="flex-1 py-3 px-6 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
          >
            {questionNumber === totalQuestions ? 'Submit Test' : 'Next Question'}
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
