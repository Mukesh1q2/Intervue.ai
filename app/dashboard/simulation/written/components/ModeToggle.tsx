
import { Zap } from 'lucide-react';

interface ModeToggleProps {
    isLeetCodeMode: boolean;
    onToggle: (enabled: boolean) => void;
}

export function ModeToggle({ isLeetCodeMode, onToggle }: ModeToggleProps) {
    return (
        <div className="flex items-center gap-2 bg-slate-800/50 p-1 rounded-lg border border-white/5">
            <button
                onClick={() => onToggle(false)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${!isLeetCodeMode
                    ? 'bg-slate-700 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-300'
                    }`}
            >
                Standard
            </button>
            <button
                onClick={() => onToggle(true)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all ${isLeetCodeMode
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/20'
                    : 'text-slate-400 hover:text-slate-300'
                    }`}
            >
                <Zap className="w-3 h-3" />
                LeetCode Mode
            </button>
        </div>
    );
}
