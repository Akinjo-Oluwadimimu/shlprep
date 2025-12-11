import { useState, useEffect, useCallback } from 'react';
import { supabase } from './lib/supabase';
import { Question } from './lib/database.types';
import { QuizInterface } from './components/QuizInterface';
import { Dashboard } from './components/Dashboard';
import { TestConfig, TestConfiguration } from './components/TestConfig';
import { TestResults } from './components/TestResults';
import { AdminUpload } from './components/AdminUpload';
import { Brain, BarChart3, Home, PlayCircle, Upload } from 'lucide-react';

type View = 'home' | 'testConfig' | 'quiz' | 'results' | 'dashboard' | 'admin';

interface TestAnswer {
  questionId: string;
  selectedAnswer: number | null;
}

interface TestSession {
  questions: Question[];
  answers: TestAnswer[];
  timeLimit: number;
  startTime: number;
}

function App() {
  const [view, setView] = useState<View>('home');
  const [testSession, setTestSession] = useState<TestSession | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadQuestionsForTest = async (config: TestConfiguration) => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('questions')
        .select('*')
        .in('difficulty', config.difficulties);

      if (data && data.length > 0) {
        const shuffled = [...data].sort(() => Math.random() - 0.5);
        const selectedQuestions = shuffled.slice(0, config.numberOfQuestions);

        const session: TestSession = {
          questions: selectedQuestions,
          answers: selectedQuestions.map((q) => ({ questionId: q.id, selectedAnswer: null })),
          timeLimit: config.timeLimit,
          startTime: Date.now(),
        };

        setTestSession(session);
        setCurrentQuestionIndex(0);
        setTimeRemaining(config.timeLimit);
        setView('quiz');
      }
    } catch (error) {
      console.error('Error loading questions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (view !== 'quiz' || !testSession) return;

    const timer = window.setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [view, testSession]);

  const handleAutoSubmit = useCallback(() => {
    if (testSession) {
      submitTest();
    }
  }, [testSession]);

  const handleAnswerSelect = (selectedAnswer: number | null) => {
    if (!testSession) return;

    const newSession = { ...testSession };
    newSession.answers[currentQuestionIndex].selectedAnswer = selectedAnswer;
    setTestSession(newSession);

    if (currentQuestionIndex < testSession.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      submitTest();
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSkip = () => {
    if (testSession && currentQuestionIndex < testSession.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const submitTest = async () => {
    if (!testSession) return;

    setView('results');

    const timeSpent = Math.round((Date.now() - testSession.startTime) / 1000);

    for (let i = 0; i < testSession.questions.length; i++) {
      const question = testSession.questions[i];
      const answer = testSession.answers[i];
      const isCorrect = answer.selectedAnswer === question.correct_answer;

      try {
        await supabase.from('user_attempts').insert({
          question_id: question.id,
          selected_answer: answer.selectedAnswer ?? -1,
          is_correct: isCorrect,
          time_taken: Math.round(timeSpent / testSession.questions.length),
          difficulty: question.difficulty,
        });
      } catch (error) {
        console.error('Error saving attempt:', error);
      }
    }
  };

  const handleStartTest = async (config: TestConfiguration) => {
    await loadQuestionsForTest(config);
  };

  const handleRestart = () => {
    setView('home');
    setTestSession(null);
    setCurrentQuestionIndex(0);
    setTimeRemaining(0);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <nav className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">SHL Deductive Reasoning</h1>
                <p className="text-xs text-slate-600">Professional Assessment Preparation</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setView('home')}
                className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                  view === 'home'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Home className="w-4 h-4" />
                Home
              </button>
              <button
                onClick={() => setView('dashboard')}
                className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                  view === 'dashboard'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                Dashboard
              </button>
              <button
                onClick={() => setView('admin')}
                className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                  view === 'admin'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Upload className="w-4 h-4" />
                Upload
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="py-12">
        {view === 'home' && (
          <div className="w-full max-w-4xl mx-auto p-8">
            <div className="bg-white rounded-xl shadow-xl p-12 text-center">
              <div className="p-4 bg-blue-100 rounded-full w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                <Brain className="w-12 h-12 text-blue-600" />
              </div>
              <h2 className="text-4xl font-bold text-slate-900 mb-4">
                SHL Deductive Reasoning Practice
              </h2>
              <p className="text-lg text-slate-600 mb-8 max-w-2xl mx-auto leading-relaxed">
                Prepare for your SHL assessment with professional-grade deductive reasoning questions.
                Track your performance, master logical thinking, and build confidence for test day.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <div className="p-6 bg-slate-50 rounded-lg">
                  <div className="text-3xl font-bold text-blue-600 mb-2">12+</div>
                  <div className="text-sm text-slate-600">Practice Questions</div>
                </div>
                <div className="p-6 bg-slate-50 rounded-lg">
                  <div className="text-3xl font-bold text-blue-600 mb-2">3</div>
                  <div className="text-sm text-slate-600">Difficulty Levels</div>
                </div>
                <div className="p-6 bg-slate-50 rounded-lg">
                  <div className="text-3xl font-bold text-blue-600 mb-2">100%</div>
                  <div className="text-sm text-slate-600">Detailed Feedback</div>
                </div>
              </div>
              <button
                onClick={() => setView('testConfig')}
                className="bg-blue-600 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl flex items-center gap-3 mx-auto"
              >
                <PlayCircle className="w-6 h-6" />
                Start Test
              </button>
            </div>
          </div>
        )}

        {view === 'testConfig' && <TestConfig onStart={handleStartTest} />}

        {view === 'quiz' && !loading && testSession && testSession.questions.length > 0 && (
          <QuizInterface
            question={testSession.questions[currentQuestionIndex]}
            onNext={handleAnswerSelect}
            onPrevious={handlePrevious}
            onSkip={handleSkip}
            questionNumber={currentQuestionIndex + 1}
            totalQuestions={testSession.questions.length}
            timeRemaining={timeRemaining}
          />
        )}

        {view === 'quiz' && loading && (
          <div className="w-full max-w-3xl mx-auto p-8 text-center">
            <div className="bg-white rounded-lg shadow-lg p-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
              <p className="text-slate-600">Loading questions...</p>
            </div>
          </div>
        )}

        {view === 'results' && testSession && (
          <TestResults
            results={testSession.questions.map((q, idx) => ({
              questionId: q.id,
              question: q,
              selectedAnswer: testSession.answers[idx].selectedAnswer,
              isCorrect: testSession.answers[idx].selectedAnswer === q.correct_answer,
            }))}
            timeSpent={Math.round((Date.now() - testSession.startTime) / 1000)}
            onRestart={handleRestart}
            onDashboard={() => setView('dashboard')}
          />
        )}

        {view === 'dashboard' && <Dashboard />}

        {view === 'admin' && <AdminUpload />}
      </main>

      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-6 py-6 text-center text-sm text-slate-600">
          Professional SHL-style deductive reasoning practice platform
        </div>
      </footer>
    </div>
  );
}

export default App;
