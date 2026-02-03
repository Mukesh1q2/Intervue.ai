'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, ChevronRight, Clock, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuestionDisplayProps {
  question?: string;
  isActive?: boolean;
  showTyping?: boolean;
  className?: string;
}

export default function QuestionDisplay({
  question,
  isActive = true,
  showTyping = true,
  className
}: QuestionDisplayProps) {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Typing effect for questions
  useEffect(() => {
    if (question && showTyping) {
      setIsTyping(true);
      setDisplayedText('');

      let currentIndex = 0;
      const typingSpeed = 30; // ms per character

      const typeNextChar = () => {
        if (currentIndex < question.length) {
          setDisplayedText(question.slice(0, currentIndex + 1));
          currentIndex++;
          setTimeout(typeNextChar, typingSpeed);
        } else {
          setIsTyping(false);
        }
      };

      typeNextChar();

      return () => {
        setDisplayedText(question);
        setIsTyping(false);
      };
    } else if (question) {
      setDisplayedText(question);
    }
  }, [question, showTyping]);

  if (!question) {
    return (
      <div className={cn('text-center py-8', className)}>
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="flex items-center justify-center gap-2 text-muted-foreground"
        >
          <Sparkles className="w-5 h-5" />
          <span>Waiting for next question...</span>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={cn('mt-6', className)}>
      <AnimatePresence mode="wait">
        {/* Question Label */}
        <motion.div
          key="label"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="flex items-center gap-2 mb-3"
        >
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-ai/10 border border-ai/30">
            <MessageSquare className="w-3 h-3 text-ai" />
            <span className="text-xs text-ai font-medium">Interviewer</span>
          </div>
          {isTyping && (
            <motion.div
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              className="flex gap-1"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-ai/50" />
              <span className="w-1.5 h-1.5 rounded-full bg-ai/50" />
              <span className="w-1.5 h-1.5 rounded-full bg-ai/50" />
            </motion.div>
          )}
        </motion.div>

        {/* Question Text */}
        <motion.div
          key="question"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="glass-card-light p-6"
        >
          <p className="text-lg text-foreground leading-relaxed">
            {displayedText}
            {isTyping && (
              <motion.span
                className="inline-block w-0.5 h-5 ml-1 bg-ai align-middle"
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 0.5, repeat: Infinity }}
              />
            )}
          </p>

          {/* Follow-up indicator */}
          {isActive && !isTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex items-center gap-2 mt-4 pt-4 border-t border-glass-border"
            >
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Take your time to think, then respond clearly.
              </span>
            </motion.div>
          )}
        </motion.div>

        {/* Response placeholder */}
        {isActive && !isTyping && (
          <motion.div
            key="placeholder"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mt-6 p-4 glass-card-light border border-dashed border-glass-border"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Your response will appear here</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Click the microphone button and start speaking
                </p>
              </div>
              <div className="flex items-center gap-2">
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Compact Question Display for sidebar
export function CompactQuestionDisplay({ question }: { question?: string }) {
  if (!question) return null;

  return (
    <div className="p-3 glass-light rounded-lg">
      <p className="text-sm text-muted-foreground line-clamp-3">{question}</p>
    </div>
  );
}

// Question History Component
interface QuestionHistoryProps {
  questions: Array<{
    id: string;
    question: string;
    answered: boolean;
  }>;
  currentIndex: number;
}

export function QuestionHistory({ questions, currentIndex }: QuestionHistoryProps) {
  return (
    <div className="space-y-2">
      {questions.map((q, index) => (
        <motion.div
          key={q.id}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className={cn(
            'p-3 rounded-lg text-sm transition-colors',
            index === currentIndex
              ? 'bg-primary/10 border border-primary/30'
              : q.answered
                ? 'bg-glass-light opacity-60'
                : 'bg-glass-light'
          )}
        >
          <p className={cn(
            index === currentIndex ? 'text-primary' : 'text-muted-foreground'
          )}>
            {index + 1}. {q.question.slice(0, 50)}...
          </p>
        </motion.div>
      ))}
    </div>
  );
}
