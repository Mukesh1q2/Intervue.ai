import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type SimulationMode = 'fast-track' | 'pro-pipeline';
export type SimulationStage = 'mode-selection' | 'written-test' | 'mcq-test' | 'coding-test' | 'evaluation' | 'interview' | 'offer';

interface SimulationState {
    mode: SimulationMode | null;
    currentStage: SimulationStage;

    // Progress tracking for Pro Pipeline
    progress: {
        writtenTest: { completed: boolean; score: number | null };
        mcqTest: { completed: boolean; score: number | null };
        codingTest: { completed: boolean; score: number | null };
    };

    // Actions
    setMode: (mode: SimulationMode) => void;
    setStage: (stage: SimulationStage) => void;
    updateProgress: (test: keyof SimulationState['progress'], score: number) => void;
    resetSimulation: () => void;
}

export const useSimulationStore = create<SimulationState>()(
    persist(
        (set) => ({
            mode: null,
            currentStage: 'mode-selection',
            progress: {
                writtenTest: { completed: false, score: null },
                mcqTest: { completed: false, score: null },
                codingTest: { completed: false, score: null },
            },

            setMode: (mode) => set({ mode, currentStage: mode === 'fast-track' ? 'interview' : 'written-test' }),
            setStage: (stage) => set({ currentStage: stage }),

            updateProgress: (test, score) => set((state) => ({
                progress: {
                    ...state.progress,
                    [test]: { completed: true, score }
                }
            })),

            resetSimulation: () => set({
                mode: null,
                currentStage: 'mode-selection',
                progress: {
                    writtenTest: { completed: false, score: null },
                    mcqTest: { completed: false, score: null },
                    codingTest: { completed: false, score: null },
                }
            })
        }),
        {
            name: 'intervue-simulation-storage',
        }
    )
);
