
import React from 'react';
import { X, Trophy, Flame, Medal } from 'lucide-react';

interface LeaderboardModalProps {
    onClose: () => void;
}

export function LeaderboardModal({ onClose }: LeaderboardModalProps) {
    const leaderboardData = [
        { rank: 1, name: 'AlgoMaster99', streak: 45, score: 2850 },
        { rank: 2, name: 'CodeNinja_X', streak: 32, score: 2720 },
        { rank: 3, name: 'DevSarah', streak: 12, score: 2680 },
        { rank: 4, name: 'You', streak: 5, score: 1450, isUser: true },
        { rank: 5, name: 'ByteWizard', streak: 21, score: 1420 },
    ];

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
            <div className="bg-[#1e1e1e] border border-white/10 rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-300">
                <div className="flex items-center justify-between p-4 border-b border-white/10 bg-[#252526]">
                    <div className="flex items-center gap-2">
                        <Trophy className="w-5 h-5 text-yellow-500" />
                        <h2 className="text-lg font-medium text-white">Leaderboard</h2>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6">
                    {/* User Stats Summary */}
                    <div className="flex items-center justify-between mb-6 p-4 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
                        <div className="text-center">
                            <div className="text-xs text-slate-400 uppercase tracking-wide mb-1">Rank</div>
                            <div className="text-xl font-bold text-white">#4</div>
                        </div>
                        <div className="text-center">
                            <div className="text-xs text-slate-400 uppercase tracking-wide mb-1">Streak</div>
                            <div className="flex items-center justify-center gap-1 text-xl font-bold text-orange-400">
                                <Flame className="w-5 h-5 fill-orange-400" /> 5
                            </div>
                        </div>
                        <div className="text-center">
                            <div className="text-xs text-slate-400 uppercase tracking-wide mb-1">Solved</div>
                            <div className="text-xl font-bold text-emerald-400">12</div>
                        </div>
                    </div>

                    {/* Leaderboard List */}
                    <div className="space-y-2">
                        {leaderboardData.map((user) => (
                            <div key={user.rank} className={`flex items-center justify-between p-3 rounded-lg border ${user.isUser ? 'bg-slate-800 border-indigo-500/50' : 'bg-slate-800/50 border-transparent hover:border-white/5'}`}>
                                <div className="flex items-center gap-3">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                                        ${user.rank === 1 ? 'bg-yellow-500/20 text-yellow-500' :
                                            user.rank === 2 ? 'bg-slate-400/20 text-slate-300' :
                                                user.rank === 3 ? 'bg-amber-700/20 text-amber-600' : 'bg-slate-700 text-slate-400'}`}>
                                        {user.rank}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className={`text-sm font-medium ${user.isUser ? 'text-indigo-400' : 'text-slate-200'}`}>{user.name} {user.isUser && '(You)'}</span>
                                        <span className="text-[10px] text-slate-500 flex items-center gap-1">
                                            <Flame className="w-3 h-3 text-orange-400/70" /> {user.streak} day streak
                                        </span>
                                    </div>
                                </div>
                                <div className="text-sm font-mono text-slate-300">
                                    {user.score}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
