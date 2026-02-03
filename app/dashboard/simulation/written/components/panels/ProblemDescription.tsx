import React, { useState } from 'react';
import { List, Code2, Clock, ThumbsUp, ThumbsDown, Star, Share2, ArrowLeft, Trophy, Flame } from 'lucide-react';

interface ProblemDescriptionProps {
    currentQuestion: any;
    history?: Array<{ timestamp: number, status: string, runtime: string, code: string }>;
    onRestoreCode?: (code: string) => void;
    onShowLeaderboard?: () => void;
}

export function ProblemDescription({ currentQuestion, history = [], onRestoreCode, onShowLeaderboard }: ProblemDescriptionProps) {
    const [activeTab, setActiveTab] = useState<'description' | 'solutions' | 'submissions'>('description');
    const [selectedSolution, setSelectedSolution] = useState<any>(null);
    const [showHint, setShowHint] = useState(false);

    // ... (solutions mock data) ...
    const mockSolutions = [
        { id: 1, title: 'Clean O(n) Solution using Map', author: 'neetcode', votes: 1240, tags: ['Java', 'HashMap'], date: '2 days ago', code: 'class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        Map<Integer, Integer> map = new HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            int complement = target - nums[i];\n            if (map.containsKey(complement)) {\n                return new int[] { map.get(complement), i };\n            }\n            map.put(nums[i], i);\n        }\n        return new int[] {};\n    }\n}' },
        // ... (truncated for brevity in diff, but must be preserved)
        { id: 2, title: 'Python One Liner', author: 'guido', votes: 850, tags: ['Python', 'One-Liner'], date: '5 days ago', code: 'class Solution:\n    def twoSum(self, nums: List[int], target: int) -> List[int]:\n        seen = {}\n        for i, num in enumerate(nums):\n            if target - num in seen:\n                return [seen[target - num], i]\n            seen[num] = i' },
        { id: 3, title: 'Fastest 0ms Solution', author: 'speedracer', votes: 420, tags: ['C++', 'Optimized'], date: '1 week ago', code: 'class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        unordered_map<int, int> hash;\n        for (int i = 0; i < nums.size(); ++i) {\n            int diff = target - nums[i];\n            if (hash.count(diff)) return {hash[diff], i};\n            hash[nums[i]] = i;\n        }\n        return {};\n    }\n};' },
    ];
    // ...

    // ... (difficulty logic) ...
    // Parse Title and Body from "Title: Body" format
    const splitIndex = currentQuestion.question?.indexOf(':');
    const title = splitIndex > -1 ? currentQuestion.question.substring(0, splitIndex) : 'Problem';
    const body = splitIndex > -1 ? currentQuestion.question.substring(splitIndex + 1) : currentQuestion.question;

    // Pseudo-random difficulty based on ID/Length (Deterministic Mock)
    const getDifficulty = (id: string) => {
        const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        if (hash % 3 === 0) return { label: 'Hard', color: 'text-red-400 bg-red-400/10 border-red-400/20' };
        if (hash % 3 === 1) return { label: 'Medium', color: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20' };
        return { label: 'Easy', color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' };
    };

    const diff = getDifficulty(currentQuestion.id || '1');

    return (
        <div className="h-full flex flex-col bg-[#1e1e1e]">
            {/* Header with Stats (New) */}
            <div className="flex items-center justify-between p-2 border-b border-white/5 bg-[#252526]">
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => setActiveTab('description')}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-medium transition-colors ${activeTab === 'description' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                        <List className="w-3.5 h-3.5" />
                        Desc
                    </button>
                    <button
                        onClick={() => setActiveTab('solutions')}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-medium transition-colors ${activeTab === 'solutions' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                        <Code2 className="w-3.5 h-3.5" />
                        Sols
                    </button>
                    <button
                        onClick={() => setActiveTab('submissions')}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-medium transition-colors ${activeTab === 'submissions' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                        <Clock className="w-3.5 h-3.5" />
                        Subs
                    </button>
                </div>

                <div className="flex items-center gap-2 pr-1">
                    <div className="flex items-center gap-1 text-orange-400 bg-orange-400/10 px-2 py-0.5 rounded-full border border-orange-400/20" title="Daily Streak">
                        <Flame className="w-3 h-3 fill-orange-400" />
                        <span className="text-[10px] font-bold">5</span>
                    </div>
                    <button
                        onClick={onShowLeaderboard}
                        className="p-1.5 text-yellow-500 hover:bg-yellow-500/10 rounded-lg transition-colors"
                        title="Leaderboard"
                    >
                        <Trophy className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                {activeTab === 'description' ? (
                    <div className="space-y-6">
                        {/* Header */}
                        <div>
                            <div className="flex items-start justify-between mb-4">
                                <h1 className="text-xl font-medium text-white flex-1 mr-4">{title}</h1>
                            </div>

                            <div className="flex gap-2 mb-4 items-center flex-wrap">
                                <span className={`text-xs px-2.5 py-0.5 rounded-full border ${diff.color}`}>
                                    {diff.label}
                                </span>
                                {/* Company Mock Badge */}
                                <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center gap-1 cursor-pointer hover:bg-blue-500/20 transition-colors">
                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                                    Google
                                </span>

                                {currentQuestion.topic && (
                                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-700 text-slate-300 border border-white/10">
                                        {currentQuestion.topic}
                                    </span>
                                )}
                                <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-white/5 flex items-center gap-1 cursor-pointer hover:bg-slate-700 hover:text-white transition-colors">
                                    <Share2 className="w-3 h-3" />
                                    Share
                                </span>
                            </div>

                            {/* Description Body */}
                            <div className="prose prose-invert prose-sm max-w-none text-slate-300">
                                <p className="whitespace-pre-wrap leading-relaxed">{body.trim()}</p>
                            </div>

                            {/* Action Bar (Fake Interaction) */}
                            <div className="mt-8 pt-6 border-t border-white/10 flex items-center gap-6">
                                <button className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm">
                                    <ThumbsUp className="w-4 h-4" />
                                    <span>Like</span>
                                </button>
                                <button className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm">
                                    <ThumbsDown className="w-4 h-4" />
                                    <span>Dislike</span>
                                </button>
                                <button className="flex items-center gap-2 text-slate-400 hover:text-yellow-400 transition-colors text-sm ml-auto">
                                    <Star className="w-4 h-4" />
                                    <span>Add to List</span>
                                </button>
                            </div>

                            {/* AI Assistance (New) */}
                            <div className="mt-6 p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-lg">
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="text-sm font-medium text-indigo-300 flex items-center gap-2">
                                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                                        AI Assistant
                                    </h3>
                                    <button
                                        onClick={() => setShowHint(true)}
                                        className="text-xs bg-indigo-500 hover:bg-indigo-400 text-white px-3 py-1.5 rounded transition-colors flex items-center gap-1"
                                    >
                                        <span className="text-[10px]">✨</span> Get Hint
                                    </button>
                                </div>
                                {showHint ? (
                                    <div className="mt-2 text-xs text-slate-300 bg-indigo-500/20 p-2 rounded border border-indigo-500/30 animate-in fade-in slide-in-from-top-1">
                                        <p className="font-medium text-indigo-200 mb-1">Hint:</p>
                                        Try using a HashMap to store complements as you iterate through the array.
                                        This allows you to check if the target solution exists in O(1) time.
                                    </div>
                                ) : (
                                    <p className="text-xs text-slate-400">Stuck? Ask our AI for a gentle nudge in the right direction without revealing the full solution.</p>
                                )}
                            </div>

                            {/* Companies (Mock) */}
                            <div className="mt-6">
                                <div className="text-xs font-medium text-slate-500 mb-2 uppercase tracking-wide">Similar Questions</div>
                                <div className="flex gap-2 text-xs text-indigo-400 flex-wrap">
                                    {(currentQuestion.similarQuestions || ['Two Sum II', '3Sum', '4Sum']).map((q: string, i: number) => (
                                        <React.Fragment key={i}>
                                            <span className="hover:underline cursor-pointer">{q}</span>
                                            {i < (currentQuestion.similarQuestions?.length || 3) - 1 && <span className="text-slate-600">•</span>}
                                        </React.Fragment>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : activeTab === 'solutions' ? (
                    <div className="h-full flex flex-col">
                        {!selectedSolution ? (
                            <div className="space-y-3">
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="text-sm font-medium text-white">Top Solutions</h3>
                                    <button className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 rounded transition-colors">
                                        Share Solution
                                    </button>
                                </div>
                                {mockSolutions.map(sol => (
                                    <div
                                        key={sol.id}
                                        onClick={() => setSelectedSolution(sol)}
                                        className="p-3 bg-slate-800/50 rounded border border-white/5 hover:bg-slate-800 cursor-pointer transition-colors group"
                                    >
                                        <div className="flex items-center gap-2 mb-1">
                                            <div className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-[10px] font-bold">
                                                {sol.author[0]}
                                            </div>
                                            <span className="text-sm font-medium text-slate-200 group-hover:text-indigo-400 transition-colors">{sol.title}</span>
                                        </div>
                                        <div className="flex items-center gap-4 text-xs text-slate-500">
                                            <span>{sol.author}</span>
                                            {sol.tags.map(t => <span key={t} className="bg-slate-700 px-1.5 rounded">{t}</span>)}
                                            <span className="ml-auto flex items-center gap-1 text-slate-400">
                                                <ThumbsUp className="w-3 h-3" /> {sol.votes}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="h-full flex flex-col">
                                <button
                                    onClick={() => setSelectedSolution(null)}
                                    className="flex items-center gap-2 text-xs text-slate-400 hover:text-white mb-4 w-fit"
                                >
                                    <ArrowLeft className="w-3 h-3" /> Back to Solutions
                                </button>
                                <div className="mb-4">
                                    <h2 className="text-lg font-medium text-white mb-1">{selectedSolution.title}</h2>
                                    <div className="flex items-center gap-2 text-xs text-slate-500">
                                        <span className="text-indigo-400">{selectedSolution.author}</span>
                                        <span>•</span>
                                        <span>{selectedSolution.date}</span>
                                    </div>
                                </div>
                                <div className="flex-1 bg-slate-900 p-3 rounded border border-white/10 overflow-auto font-mono text-xs text-slate-300 whitespace-pre-wrap">
                                    {selectedSolution.code}
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="space-y-3">
                        {history.length === 0 ? (
                            <div className="text-center py-20 text-slate-500 text-sm">
                                <Clock className="w-8 h-8 mx-auto mb-3 text-slate-600" />
                                <p>No past submissions found.</p>
                                <p className="text-xs mt-1 text-slate-600">Run code to generate history.</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {history.map((entry, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-3 bg-slate-800/50 rounded border border-white/5 hover:bg-slate-800 transition-colors">
                                        <div className="flex flex-col">
                                            <span className={`text-sm font-medium ${entry.status === 'Accepted' ? 'text-emerald-400' :
                                                entry.status === 'Payment Required' ? 'text-amber-400' :
                                                    'text-red-400'
                                                }`}>
                                                {entry.status}
                                            </span>
                                            <span className="text-xs text-slate-500">
                                                {new Date(entry.timestamp).toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="text-right">
                                                <div className="text-xs text-slate-300 font-mono">{entry.runtime}</div>
                                                <div className="text-[10px] text-slate-600">Runtime</div>
                                            </div>
                                            <button
                                                className="text-indigo-400 text-xs hover:underline"
                                                onClick={() => {
                                                    if (onRestoreCode) {
                                                        if (confirm('Replace current editor content with this submission?')) {
                                                            onRestoreCode(entry.code);
                                                        }
                                                    } else {
                                                        alert('Restore function not available');
                                                    }
                                                }}
                                            >
                                                Restore
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
