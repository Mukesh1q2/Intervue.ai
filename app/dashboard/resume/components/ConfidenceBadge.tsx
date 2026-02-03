'use client';

import { AlertCircle, CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ConfidenceSignal } from '@/lib/types';

interface ConfidenceBadgeProps {
    level: ConfidenceSignal['level'] | 'unknown';
    reason?: string;
    suggestion?: string;
    showTooltip?: boolean;
    size?: 'sm' | 'md';
}

export default function ConfidenceBadge({
    level,
    reason,
    suggestion,
    showTooltip = true,
    size = 'sm'
}: ConfidenceBadgeProps) {
    const config = {
        strong: {
            icon: CheckCircle2,
            color: 'text-green-400',
            bg: 'bg-green-500/10',
            border: 'border-green-500/30',
            label: 'High Confidence'
        },
        moderate: {
            icon: AlertTriangle,
            color: 'text-yellow-400',
            bg: 'bg-yellow-500/10',
            border: 'border-yellow-500/30',
            label: 'Verify'
        },
        weak: {
            icon: AlertCircle,
            color: 'text-orange-400',
            bg: 'bg-orange-500/10',
            border: 'border-orange-500/30',
            label: 'Low Confidence'
        },
        vague: {
            icon: AlertCircle,
            color: 'text-red-400',
            bg: 'bg-red-500/10',
            border: 'border-red-500/30',
            label: 'Needs Attention'
        },
        unknown: {
            icon: HelpCircle,
            color: 'text-gray-400',
            bg: 'bg-gray-500/10',
            border: 'border-gray-500/30',
            label: 'Not Analyzed'
        }
    };

    const { icon: Icon, color, bg, border, label } = config[level] || config.unknown;

    const iconSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';

    return (
        <div className="relative group inline-flex items-center">
            <div
                className={cn(
                    'flex items-center gap-1 rounded-full px-2 py-0.5',
                    bg,
                    border,
                    'border',
                    'cursor-help'
                )}
            >
                <Icon className={cn(iconSize, color)} />
                {size === 'md' && (
                    <span className={cn('text-xs font-medium', color)}>{label}</span>
                )}
            </div>

            {/* Tooltip */}
            {showTooltip && (reason || suggestion) && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                    <div className="bg-slate-900 border border-slate-700 rounded-lg p-3 shadow-xl min-w-[200px] max-w-[280px]">
                        {reason && (
                            <p className="text-xs text-gray-300 mb-1">{reason}</p>
                        )}
                        {suggestion && (
                            <p className="text-xs text-primary mt-1.5 pt-1.5 border-t border-slate-700">
                                💡 {suggestion}
                            </p>
                        )}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px">
                            <div className="border-8 border-transparent border-t-slate-900"></div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// Helper component for showing field-level confidence
export function FieldConfidenceIndicator({
    fieldName,
    confidenceMap,
    className
}: {
    fieldName: string;
    confidenceMap?: Record<string, ConfidenceSignal>;
    className?: string;
}) {
    if (!confidenceMap) return null;

    const signal = confidenceMap[fieldName];
    if (!signal) return null;

    return (
        <div className={cn('inline-flex', className)}>
            <ConfidenceBadge
                level={signal.level}
                reason={signal.reason}
                suggestion={signal.suggestion}
            />
        </div>
    );
}

// Summary banner for overall confidence
export function ConfidenceSummaryBanner({
    confidenceMap
}: {
    confidenceMap?: Record<string, ConfidenceSignal>;
}) {
    if (!confidenceMap) return null;

    const stats = confidenceMap['__stats__'];
    if (!stats) return null;

    let parsed: { strong: number; moderate: number; weak: number; vague: number; overall: number } | null = null;
    try {
        parsed = JSON.parse(stats.reason);
    } catch {
        return null;
    }

    if (!parsed) return null;

    const needsAttention = parsed.weak + parsed.vague;

    if (needsAttention === 0) {
        return (
            <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/30 rounded-lg">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                <span className="text-sm text-green-400">
                    All fields look good! AI confidence: {parsed.overall}%
                </span>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-2 px-4 py-2 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-yellow-400" />
            <span className="text-sm text-yellow-400">
                {needsAttention} field{needsAttention > 1 ? 's' : ''} may need your attention. Review highlighted items.
            </span>
        </div>
    );
}
