'use client';

import { useState, useEffect } from 'react';
import { Info, CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ConfidenceSignal } from '@/lib/types';

interface DebouncedInputProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    type?: string;
    delay?: number;
    tip?: string;
    confidence?: ConfidenceSignal;
    fieldName?: string;
}

export default function DebouncedInput({
    label,
    value,
    onChange,
    placeholder,
    type = 'text',
    delay = 500,
    tip,
    confidence
}: DebouncedInputProps) {
    const [localValue, setLocalValue] = useState(value);

    // Sync local value when prop value changes (e.g. from undo/redo or initial load)
    useEffect(() => {
        setLocalValue(value);
    }, [value]);

    useEffect(() => {
        const handler = setTimeout(() => {
            // Only call parent onChange if value is different
            if (localValue !== value) {
                onChange(localValue);
            }
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [localValue, delay, onChange, value]);

    // Confidence indicator styling
    const getConfidenceStyles = () => {
        if (!confidence) return {};

        switch (confidence.level) {
            case 'strong':
                return {
                    border: 'border-green-500/30 focus:border-green-500/50',
                    icon: <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
                };
            case 'moderate':
                return {
                    border: 'border-yellow-500/30 focus:border-yellow-500/50',
                    icon: <AlertTriangle className="w-3.5 h-3.5 text-yellow-400" />
                };
            case 'weak':
                return {
                    border: 'border-orange-500/30 focus:border-orange-500/50',
                    icon: <AlertCircle className="w-3.5 h-3.5 text-orange-400" />
                };
            case 'vague':
                return {
                    border: 'border-red-500/30 focus:border-red-500/50',
                    icon: <AlertCircle className="w-3.5 h-3.5 text-red-400" />
                };
            default:
                return {};
        }
    };

    const confidenceStyles = getConfidenceStyles();
    const isEmpty = !localValue || localValue.trim() === '';

    return (
        <div>
            <div className="flex items-center gap-2 mb-1">
                <label className="text-sm font-medium text-gray-400">{label}</label>

                {/* Confidence Indicator */}
                {confidence && (
                    <div className="group relative">
                        {confidenceStyles.icon}
                        {(confidence.reason || confidence.suggestion) && (
                            <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-xs w-52 shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
                                {confidence.reason && (
                                    <p className="text-gray-300">{confidence.reason}</p>
                                )}
                                {confidence.suggestion && (
                                    <p className="text-primary mt-1 pt-1 border-t border-gray-700">
                                        💡 {confidence.suggestion}
                                    </p>
                                )}
                                <div className="absolute left-1/2 -translate-x-1/2 top-full w-2 h-2 bg-gray-900 border-r border-b border-gray-700 transform rotate-45"></div>
                            </div>
                        )}
                    </div>
                )}

                {/* Original Tip */}
                {tip && (
                    <div className="group relative">
                        <Info className="w-3.5 h-3.5 text-gray-500 hover:text-primary cursor-help" />
                        <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-xs text-gray-200 w-48 shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 text-center">
                            {tip}
                            <div className="absolute left-1/2 -translate-x-1/2 top-full w-2 h-2 bg-gray-900 border-r border-b border-gray-700 transform rotate-45"></div>
                        </div>
                    </div>
                )}
            </div>
            <div className="relative">
                <input
                    type={type}
                    value={localValue}
                    onChange={(e) => setLocalValue(e.target.value)}
                    placeholder={placeholder}
                    className={cn(
                        'input-field w-full',
                        confidenceStyles.border,
                        isEmpty && confidence?.level === 'vague' && 'border-red-500/50 bg-red-500/5'
                    )}
                />
                {/* Empty field indicator for vague confidence */}
                {isEmpty && confidence?.level === 'vague' && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-red-400">
                        Required
                    </span>
                )}
            </div>
        </div>
    );
}

