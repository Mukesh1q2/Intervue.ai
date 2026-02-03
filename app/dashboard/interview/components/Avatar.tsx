'use client';

import { motion } from 'framer-motion';
import { Brain, Sparkles, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { InterviewPhase } from '@/lib/types';

interface AvatarProps {
  isSpeaking?: boolean;
  isListening?: boolean;
  isThinking?: boolean;
  phase?: InterviewPhase;
  audioLevel?: number; // 0-255
  className?: string;
}

export default function Avatar({
  isSpeaking = false,
  isListening = false,
  isThinking = false,
  phase = 'INIT',
  audioLevel = 0,
  className
}: AvatarProps) {
  // normalize audio level to scale factor (1.0 to 1.5)
  const scaleFactor = 1 + (audioLevel / 255) * 0.5;
  return (
    <div className={cn('relative flex flex-col items-center', className)}>
      {/* Pulse Ring */}
      {isSpeaking && (
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-ai/30"
          animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}

      {/* Main Avatar */}
      <motion.div
        className="relative w-32 h-32 rounded-full bg-gradient-to-br from-ai via-primary to-ai-accent p-1"
        animate={{
          scale: isSpeaking ? [1, 1.02, 1] : isListening ? scaleFactor : 1,
        }}
        transition={{
          duration: isSpeaking ? 0.5 : 0.1, // Faster response for listening
          repeat: isSpeaking ? Infinity : 0,
        }}
      >
        {/* Inner Glow */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-ai/50 to-ai-accent/50 blur-lg" />

        {/* Avatar Content */}
        <div className="relative w-full h-full rounded-full bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center overflow-hidden">
          {/* Animated Background */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-br from-ai/20 to-ai-accent/20"
            animate={{
              rotate: [0, 360],
            }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          />

          {/* Brain Icon with Pulse */}
          <motion.div
            animate={{
              scale: isThinking ? [1, 1.1, 1] : isSpeaking ? [1, 1.05, 1] : 1,
              opacity: isThinking ? [0.8, 1, 0.8] : 1,
            }}
            transition={{
              duration: isThinking ? 1 : isSpeaking ? 0.3 : 2,
              repeat: Infinity,
            }}
          >
            <Brain
              className={cn(
                'w-16 h-16',
                isSpeaking ? 'text-ai animate-pulse' :
                  isListening ? 'text-primary animate-pulse' :
                    'text-gray-400'
              )}
            />
          </motion.div>

          {/* Status Indicator */}
          <motion.div
            className="absolute bottom-2 right-2 w-4 h-4 rounded-full"
            animate={{
              backgroundColor: isSpeaking ? '#8b5cf6' :
                isListening ? '#3b82f6' :
                  isThinking ? '#f59e0b' :
                    '#10b981',
              boxShadow: isSpeaking ? '0 0 10px #8b5cf6' :
                isListening ? '0 0 10px #3b82f6' :
                  isThinking ? '0 0 10px #f59e0b' :
                    '0 0 10px #10b981',
            }}
          />
        </div>
      </motion.div>

      {/* Floating Elements */}
      {isSpeaking && (
        <>
          <motion.div
            className="absolute top-0 right-8 w-2 h-2 rounded-full bg-ai"
            animate={{
              y: [-20, -40, -20],
              opacity: [1, 0, 1],
            }}
            transition={{ duration: 1, repeat: Infinity }}
          />
          <motion.div
            className="absolute top-4 left-8 w-1 h-1 rounded-full bg-ai-accent"
            animate={{
              y: [-15, -30, -15],
              opacity: [1, 0, 1],
            }}
            transition={{ duration: 0.8, repeat: Infinity, delay: 0.3 }}
          />
          <motion.div
            className="absolute top-8 right-16 w-1.5 h-1.5 rounded-full bg-primary"
            animate={{
              y: [-25, -45, -25],
              opacity: [1, 0, 1],
            }}
            transition={{ duration: 1.2, repeat: Infinity, delay: 0.6 }}
          />
        </>
      )}

      {/* Thinking Animation */}
      {isThinking && (
        <div className="absolute -top-8 flex gap-1">
          <motion.div
            className="w-2 h-2 rounded-full bg-yellow-400"
            animate={{ y: [0, -5, 0], opacity: [1, 0.5, 1] }}
            transition={{ duration: 0.5, repeat: Infinity }}
          />
          <motion.div
            className="w-2 h-2 rounded-full bg-yellow-400"
            animate={{ y: [0, -5, 0], opacity: [1, 0.5, 1] }}
            transition={{ duration: 0.5, repeat: Infinity, delay: 0.15 }}
          />
          <motion.div
            className="w-2 h-2 rounded-full bg-yellow-400"
            animate={{ y: [0, -5, 0], opacity: [1, 0.5, 1] }}
            transition={{ duration: 0.5, repeat: Infinity, delay: 0.3 }}
          />
        </div>
      )}

      {/* Phase Label */}
      <motion.div
        className="mt-4 px-4 py-1.5 rounded-full bg-glass-light border border-glass-border"
        animate={{ opacity: 0.8 }}
      >
        <span className="text-sm text-gray-400">
          {isSpeaking ? 'Speaking...' :
            isListening ? 'Listening...' :
              isThinking ? 'Thinking...' :
                'Ready'}
        </span>
      </motion.div>
    </div>
  );
}

// Simplified Avatar for compact display
export function CompactAvatar({ state = 'idle' }: { state?: 'idle' | 'speaking' | 'listening' | 'thinking' }) {
  const stateConfig = {
    idle: { color: 'text-gray-400', label: 'Ready' },
    speaking: { color: 'text-ai', label: 'Speaking' },
    listening: { color: 'text-primary', label: 'Listening' },
    thinking: { color: 'text-yellow-400', label: 'Thinking' },
  };

  const config = stateConfig[state];

  return (
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-ai to-ai-accent flex items-center justify-center">
        <Brain className="w-4 h-4 text-white" />
      </div>
      <span className={cn('text-sm', config.color)}>{config.label}</span>
    </div>
  );
}

// AI Status Badge
export function AIStatusBadge({ phase }: { phase: InterviewPhase }) {
  const phaseLabels: Record<InterviewPhase, string> = {
    INIT: 'Initializing',
    INTRO: 'Introduction',
    TECH_DEEP_DIVE: 'Technical Deep Dive',
    MCQ_ROUND: 'MCQ Round',
    BAR_RAISER: 'Bar Raiser',
    EVALUATION: 'Evaluating',
    END: 'Complete',
  };

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-ai/10 border border-ai/30">
      <Sparkles className="w-4 h-4 text-ai" />
      <span className="text-sm text-ai">{phaseLabels[phase]}</span>
    </div>
  );
}
