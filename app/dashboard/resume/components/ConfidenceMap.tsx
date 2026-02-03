'use client';

import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle,
  Info,
  XCircle,
  TrendingUp,
  TrendingDown,
  Minus
} from 'lucide-react';
import { useResumeStore } from '@/lib/store';
import { cn, getConfidenceLevel, getSkillLevelColor } from '@/lib/utils';

export default function ConfidenceMap() {
  const { resumeData } = useResumeStore();

  if (!resumeData) {
    return (
      <div className="glass-card p-6">
        <h3 className="font-semibold mb-4">Confidence Map</h3>
        <p className="text-gray-400 text-sm">Upload a resume to see confidence analysis.</p>
      </div>
    );
  }

  // Filter out special entries and get skill entries
  const allEntries = Object.entries(resumeData.confidence_map);
  const confidenceEntries = allEntries.filter(([key]) => !key.startsWith('__'));
  const gapSignals = resumeData.gap_signals || [];

  // Try to use pre-calculated stats from parser, fallback to manual calculation
  const statsEntry = resumeData.confidence_map['__stats__'];
  const overallEntry = resumeData.confidence_map['__overall__'];

  let distribution: { strong: number; moderate: number; weak: number; vague: number };
  let averageConfidence: number;

  if (statsEntry && statsEntry.reason) {
    try {
      const stats = JSON.parse(statsEntry.reason);
      distribution = {
        strong: stats.strong || 0,
        moderate: stats.moderate || 0,
        weak: stats.weak || 0,
        vague: stats.vague || 0,
      };
      averageConfidence = stats.overall || 0;
    } catch {
      // Fallback to manual calculation
      distribution = {
        strong: confidenceEntries.filter(([_, entry]) => entry.level === 'strong').length,
        moderate: confidenceEntries.filter(([_, entry]) => entry.level === 'moderate').length,
        weak: confidenceEntries.filter(([_, entry]) => entry.level === 'weak').length,
        vague: confidenceEntries.filter(([_, entry]) => entry.level === 'vague').length,
      };
      const total = confidenceEntries.length || 1;
      averageConfidence = Math.round(
        ((distribution.strong * 100 + distribution.moderate * 70 + distribution.weak * 40 + distribution.vague * 20) / total)
      );
    }
  } else {
    // Manual calculation fallback
    distribution = {
      strong: confidenceEntries.filter(([_, entry]) => entry.level === 'strong').length,
      moderate: confidenceEntries.filter(([_, entry]) => entry.level === 'moderate').length,
      weak: confidenceEntries.filter(([_, entry]) => entry.level === 'weak').length,
      vague: confidenceEntries.filter(([_, entry]) => entry.level === 'vague').length,
    };
    const total = confidenceEntries.length || 1;
    averageConfidence = Math.round(
      ((distribution.strong * 100 + distribution.moderate * 70 + distribution.weak * 40 + distribution.vague * 20) / total)
    );
  }

  const total = confidenceEntries.length || 1;

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-semibold flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-ai" />
          Confidence Map
        </h3>
        <ConfidenceBadge level={getConfidenceLevel(averageConfidence)} score={averageConfidence} />
      </div>

      {/* Overall Score */}
      <div className="mb-6 p-4 glass-light rounded-xl border border-glass-border relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-ai/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        <div className="flex items-center justify-between mb-2 relative z-10">
          <span className="text-sm text-gray-400 font-medium">Overall Confidence Score</span>
          <span className={cn(
            'text-2xl font-bold',
            averageConfidence >= 80 ? 'text-green-400' :
              averageConfidence >= 60 ? 'text-yellow-400' :
                averageConfidence >= 40 ? 'text-orange-400' : 'text-red-400'
          )}>
            {averageConfidence}%
          </span>
        </div>

        <div className="h-4 bg-glass-heavy rounded-full overflow-hidden relative z-10 box-shadow-inner">
          <motion.div
            className={cn(
              'h-full rounded-full relative',
              averageConfidence >= 80 ? 'bg-gradient-to-r from-green-600 to-green-400' :
                averageConfidence >= 60 ? 'bg-gradient-to-r from-yellow-600 to-yellow-400' :
                  averageConfidence >= 40 ? 'bg-gradient-to-r from-orange-600 to-orange-400' : 'bg-gradient-to-r from-red-600 to-red-400'
            )}
            initial={{ width: 0 }}
            animate={{ width: `${averageConfidence}%` }}
            transition={{ duration: 1.5, ease: 'linear' }} // Slower, smoother
          >
            {/* Shimmer effect */}
            <motion.div
              className="absolute top-0 bottom-0 left-0 w-full bg-gradient-to-r from-transparent via-white/20 to-transparent"
              initial={{ x: '-100%' }}
              animate={{ x: '200%' }}
              transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            />
          </motion.div>
        </div>
        <p className="text-xs text-gray-500 mt-2 relative z-10">
          {averageConfidence >= 80 ? 'Your resume is ATS-ready! Excellent work.' :
            averageConfidence >= 60 ? 'Good shape, but needs some optimization.' :
              'Needs significant improvements to pass screening.'}
        </p>
      </div>

      {/* Distribution */}
      <div className="mb-6">
        <p className="text-sm text-gray-400 mb-3">Claim Distribution</p>
        <div className="grid grid-cols-2 gap-3">
          <ConfidenceStat
            label="Strong"
            count={distribution.strong}
            percentage={Math.round((distribution.strong / total) * 100)}
            color="green"
            icon={<CheckCircle className="w-4 h-4" />}
          />
          <ConfidenceStat
            label="Moderate"
            count={distribution.moderate}
            percentage={Math.round((distribution.moderate / total) * 100)}
            color="yellow"
            icon={<Info className="w-4 h-4" />}
          />
          <ConfidenceStat
            label="Weak"
            count={distribution.weak}
            percentage={Math.round((distribution.weak / total) * 100)}
            color="orange"
            icon={<AlertTriangle className="w-4 h-4" />}
          />
          <ConfidenceStat
            label="Vague"
            count={distribution.vague}
            percentage={Math.round((distribution.vague / total) * 100)}
            color="red"
            icon={<XCircle className="w-4 h-4" />}
          />
        </div>
      </div>

      {/* Individual Claims */}
      {confidenceEntries.length > 0 && (
        <div className="mb-6">
          <p className="text-sm text-gray-400 mb-3">Claim Analysis</p>
          <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
            {confidenceEntries.map(([claim, entry], index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="glass-light p-3 rounded-lg"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm flex-1">{claim}</p>
                  <ConfidenceBadge level={entry.level} score={0} small />
                </div>
                {entry.reason && (
                  <p className="text-xs text-gray-500 mt-1">{entry.reason}</p>
                )}
                {entry.suggestion && (
                  <p className="text-xs text-ai mt-1">
                    💡 {entry.suggestion}
                  </p>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Gap Signals */}
      {gapSignals.length > 0 && (
        <div>
          <p className="text-sm text-gray-400 mb-3">Gap Signals</p>
          <div className="space-y-2">
            {gapSignals.map((gap, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-start gap-2 text-sm text-orange-400"
              >
                <TrendingDown className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{gap}</span>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Confidence Stat Component
function ConfidenceStat({
  label,
  count,
  percentage,
  color,
  icon,
}: {
  label: string;
  count: number;
  percentage: number;
  color: string;
  icon: React.ReactNode;
}) {
  const colorClasses = {
    green: 'bg-green-500/20 text-green-400 border-green-500/30',
    yellow: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    orange: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    red: 'bg-red-500/20 text-red-400 border-red-500/30',
  };

  return (
    <div className={cn(
      'p-3 rounded-lg border',
      colorClasses[color as keyof typeof colorClasses]
    )}>
      <div className="flex items-center gap-2 mb-1">
        {icon}
        <span className="text-xs font-medium">{label}</span>
      </div>
      <div className="flex items-end justify-between">
        <span className="text-xl font-bold">{count}</span>
        <span className="text-xs opacity-70">{percentage}%</span>
      </div>
    </div>
  );
}

// Confidence Badge Component
function ConfidenceBadge({
  level,
  score,
  small = false,
}: {
  level: 'strong' | 'moderate' | 'weak' | 'vague';
  score: number;
  small?: boolean;
}) {
  const config = {
    strong: {
      bg: 'bg-green-500/20',
      text: 'text-green-400',
      border: 'border-green-500/30',
      label: 'Strong',
    },
    moderate: {
      bg: 'bg-yellow-500/20',
      text: 'text-yellow-400',
      border: 'border-yellow-500/30',
      label: 'Moderate',
    },
    weak: {
      bg: 'bg-orange-500/20',
      text: 'text-orange-400',
      border: 'border-orange-500/30',
      label: 'Weak',
    },
    vague: {
      bg: 'bg-red-500/20',
      text: 'text-red-400',
      border: 'border-red-500/30',
      label: 'Vague',
    },
  };

  const c = config[level];

  if (small) {
    return (
      <span className={cn(
        'px-2 py-0.5 rounded-full text-xs font-medium border',
        c.bg, c.text, c.border
      )}>
        {c.label}
      </span>
    );
  }

  return (
    <div className={cn(
      'px-3 py-1.5 rounded-full text-sm font-medium border',
      c.bg, c.text, c.border
    )}>
      {c.label} {score > 0 && `(${score}%)`}
    </div>
  );
}
