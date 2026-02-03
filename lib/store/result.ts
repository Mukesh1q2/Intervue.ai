import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface InterviewResult {
    id: string;
    date: string;
    resumeName: string;
    role: string;
    verdict: 'HIRE' | 'NO_HIRE' | 'LEAN_HIRE' | 'LEAN_NO_HIRE';
    score: number;
    feedbackSummary: string;
    duration: number; // in minutes
}

interface ResultState {
    results: InterviewResult[];

    // Actions
    addResult: (result: Omit<InterviewResult, 'id' | 'date'>) => void;
    clearResults: () => void;
    deleteResult: (id: string) => void;

    // Selectors (computed)
    getAverageScore: () => number;
    getWinRate: () => number;
}

export const useResultStore = create<ResultState>()(
    persist(
        (set, get) => ({
            results: [],

            addResult: (result) => set((state) => ({
                results: [
                    {
                        ...result,
                        id: crypto.randomUUID(),
                        date: new Date().toISOString(),
                    },
                    ...state.results
                ]
            })),

            clearResults: () => set({ results: [] }),

            deleteResult: (id) => set((state) => ({
                results: state.results.filter(r => r.id !== id)
            })),

            getAverageScore: () => {
                const { results } = get();
                if (results.length === 0) return 0;
                const total = results.reduce((acc, curr) => acc + curr.score, 0);
                return Math.round(total / results.length);
            },

            getWinRate: () => {
                const { results } = get();
                if (results.length === 0) return 0;
                const wins = results.filter(r => r.verdict === 'HIRE' || r.verdict === 'LEAN_HIRE').length;
                return Math.round((wins / results.length) * 100);
            }
        }),
        {
            name: 'intervue-results-storage',
        }
    )
);
