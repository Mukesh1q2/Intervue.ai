'use client';

import { motion } from 'framer-motion';
import { Loader2, Brain, FileText, Mic, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'ai' | 'white';
  className?: string;
}

export function LoadingSpinner({ 
  size = 'md', 
  color = 'primary',
  className 
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  const colorClasses = {
    primary: 'text-primary',
    ai: 'text-ai',
    white: 'text-white'
  };

  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      className={cn(sizeClasses[size], colorClasses[color], className)}
    >
      <Loader2 className="w-full h-full" />
    </motion.div>
  );
}

interface LoadingDotsProps {
  color?: 'primary' | 'ai' | 'white';
  className?: string;
}

export function LoadingDots({ color = 'primary', className }: LoadingDotsProps) {
  const colorClasses = {
    primary: 'bg-primary',
    ai: 'bg-ai',
    white: 'bg-white'
  };

  return (
    <div className={cn('flex gap-1', className)}>
      {[0, 1, 2].map((index) => (
        <motion.div
          key={index}
          className={cn('w-2 h-2 rounded-full', colorClasses[color])}
          animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
          transition={{
            duration: 1,
            repeat: Infinity,
            delay: index * 0.2
          }}
        />
      ))}
    </div>
  );
}

interface LoadingBarProps {
  progress?: number;
  indeterminate?: boolean;
  showPercentage?: boolean;
  className?: string;
}

export function LoadingBar({ 
  progress = 0, 
  indeterminate = true,
  showPercentage = false,
  className 
}: LoadingBarProps) {
  return (
    <div className={cn('w-full', className)}>
      <div className="h-2 bg-glass-light rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-primary to-ai"
          initial={{ width: indeterminate ? '0%' : `${progress}%` }}
          animate={{ 
            width: indeterminate ? ['20%', '80%', '20%'] : `${progress}%` 
          }}
          transition={{
            duration: indeterminate ? 1.5 : 0.3,
            repeat: indeterminate ? Infinity : 0,
            ease: 'easeInOut'
          }}
        />
      </div>
      {showPercentage && (
        <div className="flex justify-end mt-1">
          <span className="text-xs text-gray-400">{Math.round(progress)}%</span>
        </div>
      )}
    </div>
  );
}

interface LoadingCardProps {
  type?: 'avatar' | 'text' | 'list' | 'form';
  className?: string;
}

export function LoadingCard({ type = 'text', className }: LoadingCardProps) {
  const variants = {
    avatar: (
      <div className="flex flex-col items-center">
        <div className="w-24 h-24 rounded-full bg-glass-light animate-pulse mb-4" />
        <div className="w-32 h-4 bg-glass-light rounded animate-pulse" />
      </div>
    ),
    text: (
      <div className="space-y-3">
        <div className="h-6 bg-glass-light rounded animate-pulse w-3/4" />
        <div className="h-4 bg-glass-light rounded animate-pulse w-full" />
        <div className="h-4 bg-glass-light rounded animate-pulse w-5/6" />
      </div>
    ),
    list: (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-glass-light animate-pulse" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-glass-light rounded animate-pulse w-1/2" />
              <div className="h-3 bg-glass-light rounded animate-pulse w-1/3" />
            </div>
          </div>
        ))}
      </div>
    ),
    form: (
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="h-4 bg-glass-light rounded animate-pulse w-1/4" />
          <div className="h-12 bg-glass-light rounded animate-pulse" />
        </div>
        <div className="space-y-2">
          <div className="h-4 bg-glass-light rounded animate-pulse w-1/4" />
          <div className="h-32 bg-glass-light rounded animate-pulse" />
        </div>
      </div>
    )
  };

  return (
    <div className={cn('glass-card p-6', className)}>
      {variants[type]}
    </div>
  );
}

interface ProcessingOverlayProps {
  title: string;
  subtitle?: string;
  progress?: number;
  steps?: string[];
  currentStep?: number;
}

export function ProcessingOverlay({
  title,
  subtitle,
  progress,
  steps = [],
  currentStep = 0
}: ProcessingOverlayProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card p-8 max-w-md w-full mx-4 text-center"
      >
        {/* Animated Icon */}
        <div className="w-20 h-20 mx-auto mb-6 relative">
          <motion.div
            className="absolute inset-0 rounded-full bg-gradient-to-br from-ai/20 to-ai-accent/20"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
          <div className="relative w-full h-full rounded-full bg-gradient-to-br from-ai to-ai-accent flex items-center justify-center">
            <Brain className="w-10 h-10 text-white" />
          </div>
        </div>

        <h2 className="text-xl font-bold mb-2">{title}</h2>
        {subtitle && <p className="text-gray-400 mb-6">{subtitle}</p>}

        {progress !== undefined && (
          <div className="mb-6">
            <LoadingBar progress={progress} showPercentage />
          </div>
        )}

        {steps.length > 0 && (
          <div className="space-y-2 text-left">
            {steps.map((step, index) => (
              <motion.div
                key={step}
                initial={{ opacity: 0, x: -10 }}
                animate={{ 
                  opacity: index <= currentStep ? 1 : 0.4,
                  x: 0
                }}
                className={cn(
                  'flex items-center gap-2 text-sm',
                  index < currentStep ? 'text-green-400' :
                  index === currentStep ? 'text-primary' : 'text-gray-500'
                )}
              >
                {index < currentStep ? (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center"
                  >
                    <svg className="w-3 h-3 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </motion.div>
                ) : index === currentStep ? (
                  <LoadingSpinner size="sm" color="primary" />
                ) : (
                  <div className="w-5 h-5 rounded-full border border-gray-600" />
                )}
                <span>{step}</span>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular';
  width?: string | number;
  height?: string | number;
}

export function Skeleton({
  className,
  variant = 'text',
  width,
  height
}: SkeletonProps) {
  const variantClasses = {
    text: 'rounded',
    circular: 'rounded-full',
    rectangular: 'rounded-lg'
  };

  return (
    <motion.div
      className={cn('bg-glass-light animate-pulse', variantClasses[variant], className)}
      style={{ width, height }}
      initial={{ opacity: 0.5 }}
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 1.5, repeat: Infinity }}
    />
  );
}

export default {
  LoadingSpinner,
  LoadingDots,
  LoadingBar,
  LoadingCard,
  ProcessingOverlay,
  Skeleton
};
