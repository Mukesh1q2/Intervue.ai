'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Trophy,
  ChevronRight,
  Sparkles,
  Target,
  Zap
} from 'lucide-react';
import { useInterviewStore, useResumeStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { MCQQuestion } from '@/lib/types';
import { QUESTION_BANK } from '@/lib/data/question-bank';

// Fallback questions if AI hasn't generated any
const FALLBACK_MCQS: MCQQuestion[] = [
  {
    id: '1',
    skill: 'General',
    difficulty: 'medium',
    question: 'Which HTTP method is idempotent?',
    options: [
      { id: 1, text: 'POST', is_correct: false },
      { id: 2, text: 'PUT', is_correct: true },
      { id: 3, text: 'PATCH', is_correct: false },
      { id: 4, text: 'CONNECT', is_correct: false },
    ],
    correct_answer: 2,
    explanation: 'PUT is idempotent because multiple identical requests should have the same effect as a single request.',
    time_limit: 30,
  },
  {
    id: '2',
    skill: 'Database',
    difficulty: 'easy',
    question: 'What does ACID stand for in databases?',
    options: [
      { id: 1, text: 'Atomicity, Consistency, Isolation, Durability', is_correct: true },
      { id: 2, text: 'Association, Class, Inheritance, Design', is_correct: false },
      { id: 3, text: 'Access, Control, Integration, Distribution', is_correct: false },
      { id: 4, text: 'Automated, Centralized, Integrated, Distributed', is_correct: false },
    ],
    correct_answer: 1,
    explanation: 'ACID properties ensure reliable processing of database transactions.',
    time_limit: 30,
  },
  {
    id: '3',
    skill: 'Javascript',
    difficulty: 'medium',
    question: 'What is the output of "typeof null"?',
    options: [
      { id: 1, text: '"null"', is_correct: false },
      { id: 2, text: '"undefined"', is_correct: false },
      { id: 3, text: '"object"', is_correct: true },
      { id: 4, text: '"number"', is_correct: false },
    ],
    correct_answer: 3,
    explanation: 'In JavaScript, typeof null returns "object" due to a legacy bug.',
    time_limit: 20,
  }
];

interface MCQEngineProps {
  onComplete: () => void;
}

export default function MCQEngine({ onComplete }: MCQEngineProps) {
  const { resumeData } = useResumeStore();
  const { submitMCQAnswer, endMCQ, isPracticeMode, selectedRole } = useInterviewStore();

  // Determine questions source
  let questions = FALLBACK_MCQS;
  if (isPracticeMode && selectedRole && QUESTION_BANK[selectedRole]?.mcq) {
    questions = QUESTION_BANK[selectedRole].mcq;
  } else if (resumeData?.intelligence_profile?.question_bank?.mcq_set) {
    questions = resumeData.intelligence_profile.question_bank.mcq_set;
  }

  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(questions[0]?.time_limit || 30);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [isStarted, setIsStarted] = useState(false);

  // Anti-Cheat State
  const [focusWarnings, setFocusWarnings] = useState(0);

  // Anti-Cheat: Focus Detection
  useEffect(() => {
    if (!isStarted) return;

    const handleVisibilityChange = () => {
      if (document.hidden) setFocusWarnings(prev => prev + 1);
    };
    const handleBlur = () => {
      setFocusWarnings(prev => prev + 1);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
    };
  }, [isStarted]);

  const currentQuestion = questions[currentIndex];
  // Safety check if questions array is empty
  if (!currentQuestion) {
    return <div>Error loading questions.</div>;
  }

  const progress = ((currentIndex) / questions.length) * 100;

  // Timer
  useEffect(() => {
    if (!isStarted || showResult) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          // Time's up - auto submit
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isStarted, showResult]);

  const handleSubmit = useCallback(() => {
    if (selectedAnswer === null && timeRemaining > 0) return; // Prevent accidental submits if time left

    const isCorrect = selectedAnswer === currentQuestion.correct_answer;

    submitMCQAnswer(
      currentQuestion.id,
      selectedAnswer || -1, // -1 for timeout/no answer
      isCorrect,
      currentQuestion.time_limit - timeRemaining
    );

    setShowResult(true);
    setScore(prev => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
    }));

    // Show result for 2 seconds then move to next
    setTimeout(() => {
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(prev => prev + 1);
        setTimeRemaining(questions[currentIndex + 1].time_limit || 30);
        setSelectedAnswer(null);
        setShowResult(false);
      } else {
        // MCQ complete
        endMCQ();
        onComplete();
      }
    }, 2000);
  }, [selectedAnswer, currentQuestion, timeRemaining, currentIndex, submitMCQAnswer, endMCQ, onComplete, questions]);

  if (!isStarted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto"
      >
        <div className="glass-card p-8 text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-yellow-500/20 to-orange-500/20 flex items-center justify-center">
            <Zap className="w-10 h-10 text-yellow-400" />
          </div>

          <h2 className="text-2xl font-bold mb-2">
            <span className="text-white">MCQ Round</span>
          </h2>
          <p className="text-gray-400 mb-6">
            Test your knowledge with {questions.length} rapid-fire questions.
          </p>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="glass-light p-4 rounded-xl">
              <Target className="w-6 h-6 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold">{questions.length}</p>
              <p className="text-sm text-gray-400">Questions</p>
            </div>
            <div className="glass-light p-4 rounded-xl">
              <Clock className="w-6 h-6 text-ai mx-auto mb-2" />
              <p className="text-2xl font-bold">~{Math.ceil(questions.length * 0.5)}m</p>
              <p className="text-sm text-gray-400">Time Limit</p>
            </div>
            <div className="glass-light p-4 rounded-xl">
              <Trophy className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
              <p className="text-2xl font-bold">Live</p>
              <p className="text-sm text-gray-400">Scoring</p>
            </div>
          </div>

          <button
            onClick={() => setIsStarted(true)}
            className="btn-glow w-full py-4 flex items-center justify-center gap-2"
          >
            <Sparkles className="w-5 h-5" />
            Start MCQ Round
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto relative">
      {/* Anti-Cheat Banner */}
      {focusWarnings > 0 && (
        <div className="absolute -top-12 left-0 right-0 z-50 bg-red-500/10 border-b border-red-500/20 text-red-500 text-center py-1 text-xs font-bold uppercase tracking-widest animate-pulse rounded-t-xl">
          ⚠️ Focus Lost — Anti-Cheat Active ({focusWarnings})
        </div>
      )}

      {/* Progress */}
      <div className="glass-card p-4 mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">
            Question {currentIndex + 1} of {questions.length}
          </span>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-400" />
            <span className={cn(
              'text-sm font-mono font-medium',
              timeRemaining <= 10 ? 'text-red-400' :
                timeRemaining <= 20 ? 'text-yellow-400' : 'text-gray-400'
            )}>
              {timeRemaining}s
            </span>
          </div>
        </div>
        <div className="h-2 bg-glass-light rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-primary to-ai"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Question Card */}
      <motion.div
        key={currentQuestion.id}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="glass-card p-6 mb-6"
      >
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
            {currentQuestion.skill}
          </span>
          <span className={cn(
            'text-xs px-2 py-1 rounded-full border',
            currentQuestion.difficulty === 'easy' && 'bg-green-500/10 text-green-400 border-green-500/30',
            currentQuestion.difficulty === 'medium' && 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
            currentQuestion.difficulty === 'hard' && 'bg-red-500/10 text-red-400 border-red-500/30',
          )}>
            {currentQuestion.difficulty}
          </span>
        </div>

        <h3 className="text-xl font-medium mb-6">{currentQuestion.question}</h3>

        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => (
            <motion.button
              key={option.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => !showResult && setSelectedAnswer(option.id)}
              disabled={showResult}
              className={cn(
                'w-full p-4 rounded-xl text-left transition-all',
                'border',
                showResult
                  ? option.is_correct
                    ? 'bg-green-500/10 border-green-500/30'
                    : selectedAnswer === option.id
                      ? 'bg-red-500/10 border-red-500/30'
                      : 'bg-glass-light border-glass-border opacity-50'
                  : selectedAnswer === option.id
                    ? 'bg-primary/10 border-primary/30'
                    : 'bg-glass-light border-glass-border hover:border-primary/30',
              )}
            >
              <div className="flex items-center gap-3">
                <span className={cn(
                  'w-8 h-8 rounded-lg flex items-center justify-center text-sm font-medium',
                  showResult
                    ? option.is_correct
                      ? 'bg-green-500/20 text-green-400'
                      : selectedAnswer === option.id
                        ? 'bg-red-500/20 text-red-400'
                        : 'bg-glass-heavy text-gray-500'
                    : selectedAnswer === option.id
                      ? 'bg-primary/20 text-primary'
                      : 'bg-glass-heavy text-gray-400'
                )}>
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="flex-1">{option.text}</span>
                {showResult && option.is_correct && (
                  <CheckCircle className="w-5 h-5 text-green-400" />
                )}
                {showResult && selectedAnswer === option.id && !option.is_correct && (
                  <XCircle className="w-5 h-5 text-red-400" />
                )}
              </div>
            </motion.button>
          ))}
        </div>

        {/* Result Feedback */}
        <AnimatePresence>
          {showResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={cn(
                'mt-6 p-4 rounded-xl border',
                selectedAnswer === currentQuestion.correct_answer
                  ? 'bg-green-500/10 border-green-500/30'
                  : 'bg-red-500/10 border-red-500/30'
              )}
            >
              <div className="flex items-center gap-2 mb-2">
                {selectedAnswer === currentQuestion.correct_answer ? (
                  <>
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    <span className="font-medium text-green-400">Correct!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-red-400" />
                    <span className="font-medium text-red-400">Incorrect</span>
                  </>
                )}
              </div>
              <p className="text-sm text-gray-400">{currentQuestion.explanation}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Actions */}
      {!showResult && (
        <div className="flex justify-end">
          <button
            onClick={handleSubmit}
            disabled={selectedAnswer === null}
            className="btn-primary flex items-center gap-2"
          >
            Submit Answer
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Live Score */}
      <div className="mt-6 glass-card p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-400" />
          <span className="text-sm text-gray-400">Your Score</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-400" />
            <span className="font-medium text-green-400">{score.correct}</span>
          </div>
          <div className="flex items-center gap-2">
            <XCircle className="w-4 h-4 text-red-400" />
            <span className="font-medium text-red-400">{score.total - score.correct}</span>
          </div>
          <div className="px-3 py-1 rounded-full bg-ai/10 border border-ai/30">
            <span className="text-lg font-bold text-ai">
              {Math.round((score.correct / Math.max(score.total, 1)) * 100)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
