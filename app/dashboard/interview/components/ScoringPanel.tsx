'use client';

import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Brain,
  MessageSquare,
  Users,
  Target,
  Award
} from 'lucide-react';
import { useInterviewStore } from '@/lib/store';
import { cn, getScoreColor, getScoreGradient, getSkillLevelColor } from '@/lib/utils';

export default function ScoringPanel() {
  const { scores, realtimeAnalysis } = useInterviewStore();

  // Mock scoring data for demonstration
  const mockScores = {
    overall: 72,
    technical: {
      overall: 75,
      dsa: 70,
      system_design: 80,
      domain_knowledge: 75,
      problem_solving: 70,
    },
    communication: {
      overall: 68,
      clarity: 70,
      structure: 65,
      active_listening: 70,
      articulation: 68,
    },
    cultural_fit: {
      overall: 70,
      ownership: 75,
      bias_for_action: 70,
      customer_obsession: 65,
      learning_agility: 72,
    },
    confidence: {
      overall: 72,
      consistency: 75,
      authenticity: 70,
      self_awareness: 72,
    },
  };

  const displayScores = scores || mockScores;

  return (
    <div className="space-y-4">
      {/* Overall Score */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold flex items-center gap-2">
            <Award className="w-5 h-5 text-ai" />
            Live Score
          </h3>
          <div className={cn(
            'px-3 py-1 rounded-full text-sm font-bold',
            `bg-gradient-to-r ${getScoreGradient(displayScores.overall)} text-white`
          )}>
            {displayScores.overall}%
          </div>
        </div>

        {/* Overall Progress */}
        <div className="relative h-4 bg-glass-light rounded-full overflow-hidden">
          <motion.div
            className={cn(
              'absolute inset-y-0 left-0 rounded-full bg-gradient-to-r',
              getScoreGradient(displayScores.overall)
            )}
            initial={{ width: 0 }}
            animate={{ width: `${displayScores.overall}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </div>
      </motion.div>

      {/* Score Categories */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-6"
      >
        <h3 className="font-semibold mb-4">Score Breakdown</h3>
        
        <div className="space-y-4">
          <ScoreCategory
            icon={<Brain className="w-4 h-4" />}
            label="Technical"
            score={displayScores.technical.overall}
            color="from-purple-500 to-purple-600"
          />
          <ScoreCategory
            icon={<MessageSquare className="w-4 h-4" />}
            label="Communication"
            score={displayScores.communication.overall}
            color="from-blue-500 to-blue-600"
          />
          <ScoreCategory
            icon={<Users className="w-4 h-4" />}
            label="Cultural Fit"
            score={displayScores.cultural_fit.overall}
            color="from-green-500 to-green-600"
          />
          <ScoreCategory
            icon={<Target className="w-4 h-4" />}
            label="Confidence"
            score={displayScores.confidence.overall}
            color="from-ai to-ai-accent"
          />
        </div>
      </motion.div>

      {/* Risk Flags */}
      {realtimeAnalysis.risk_flags.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6"
        >
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-red-400" />
            Risk Flags
          </h3>
          <div className="space-y-2">
            {realtimeAnalysis.risk_flags.map((flag, index) => (
              <div
                key={index}
                className="flex items-start gap-2 p-3 glass-light rounded-lg"
              >
                <span className={cn(
                  'w-2 h-2 rounded-full mt-1.5',
                  flag.severity === 'high' ? 'bg-red-400' :
                  flag.severity === 'medium' ? 'bg-yellow-400' : 'bg-gray-400'
                )} />
                <div>
                  <p className="text-sm font-medium text-gray-300">{flag.type.replace(/_/g, ' ')}</p>
                  <p className="text-xs text-gray-500">{flag.description}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Confidence Indicators */}
      {realtimeAnalysis.confidence_indicators.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-green-400" />
            Confidence Signals
          </h3>
          <div className="space-y-2">
            {realtimeAnalysis.confidence_indicators.map((indicator, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 glass-light rounded-lg"
              >
                <span className="text-sm text-gray-300 capitalize">
                  {indicator.type.replace(/_/g, ' ')}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">{indicator.count}</span>
                  <span className={cn(
                    'w-2 h-2 rounded-full',
                    indicator.severity === 'high' ? 'bg-red-400' :
                    indicator.severity === 'medium' ? 'bg-yellow-400' : 'bg-gray-400'
                  )} />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Empty State */}
      {realtimeAnalysis.risk_flags.length === 0 && realtimeAnalysis.confidence_indicators.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6"
        >
          <div className="text-center py-4">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-green-500/20 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-400" />
            </div>
            <p className="text-sm text-gray-400">No risk flags detected yet</p>
            <p className="text-xs text-gray-500 mt-1">Keep up the good work!</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}

// Score Category Component
function ScoreCategory({
  icon,
  label,
  score,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  score: number;
  color: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-gray-400">{icon}</span>
          <span className="text-sm text-gray-300">{label}</span>
        </div>
        <span className={cn('text-sm font-medium', getScoreColor(score))}>
          {score}%
        </span>
      </div>
      <div className="h-2 bg-glass-light rounded-full overflow-hidden">
        <motion.div
          className={cn('h-full rounded-full bg-gradient-to-r', color)}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}

// Mini Score Card for compact display
export function MiniScoreCard({ score }: { score: number }) {
  return (
    <div className={cn(
      'w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold',
      `bg-gradient-to-br ${getScoreGradient(score)} text-white`
    )}>
      {score}
    </div>
  );
}

// Skill Score Badge
export function SkillScoreBadge({ skill, score, level }: { skill: string; score: number; level: string }) {
  return (
    <div className={cn(
      'px-3 py-1.5 rounded-full text-sm border',
      getSkillLevelColor(level)
    )}>
      <span className="font-medium">{skill}</span>
      <span className="ml-2 opacity-70">{score}%</span>
    </div>
  );
}
