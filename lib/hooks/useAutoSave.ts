// Auto-save and Undo/Redo Hooks for Resume Builder

import { useEffect, useRef, useCallback, useState } from 'react';
import { useResumeStore } from '@/lib/store';
import { ResumeData } from '@/lib/types';
import { saveResume, getSavedResumes } from '@/lib/resumeLibrary';

const AUTO_SAVE_KEY = 'intervue_autosave';
const AUTO_SAVE_DELAY = 3000; // 3 seconds debounce
const MAX_HISTORY = 50;

// ==========================================
// Auto-Save Hook
// ==========================================

export function useAutoSave() {
    const { resumeData } = useResumeStore();
    const [lastSaved, setLastSaved] = useState<Date | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const previousDataRef = useRef<string | null>(null);

    useEffect(() => {
        if (!resumeData) return;

        const currentData = JSON.stringify(resumeData);

        // Skip if data hasn't changed
        if (currentData === previousDataRef.current) return;

        // Clear previous timeout
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        // Set new timeout for auto-save
        timeoutRef.current = setTimeout(() => {
            setIsSaving(true);
            try {
                localStorage.setItem(AUTO_SAVE_KEY, currentData);
                previousDataRef.current = currentData;
                setLastSaved(new Date());
            } catch (error) {
                console.error('Auto-save failed:', error);
            } finally {
                setIsSaving(false);
            }
        }, AUTO_SAVE_DELAY);

        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [resumeData]);

    return { lastSaved, isSaving };
}

// Load auto-saved data
export function loadAutoSave(): ResumeData | null {
    if (typeof window === 'undefined') return null;

    try {
        const saved = localStorage.getItem(AUTO_SAVE_KEY);
        if (!saved) return null;
        return JSON.parse(saved);
    } catch (error) {
        return null;
    }
}

// Clear auto-save
export function clearAutoSave(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(AUTO_SAVE_KEY);
}

// ==========================================
// Undo/Redo Hook
// ==========================================

interface HistoryState {
    past: ResumeData[];
    present: ResumeData | null;
    future: ResumeData[];
}

export function useUndoRedo() {
    const { resumeData, setResumeData } = useResumeStore();
    const [history, setHistory] = useState<HistoryState>({
        past: [],
        present: null,
        future: [],
    });
    const skipNextRef = useRef(false);

    // Track changes
    useEffect(() => {
        if (!resumeData) return;
        if (skipNextRef.current) {
            skipNextRef.current = false;
            return;
        }

        // Only add to history if data changed
        const currentStr = JSON.stringify(resumeData);
        const presentStr = history.present ? JSON.stringify(history.present) : null;

        if (currentStr !== presentStr) {
            setHistory(prev => ({
                past: prev.present
                    ? [...prev.past.slice(-MAX_HISTORY + 1), prev.present]
                    : prev.past,
                present: resumeData,
                future: [], // Clear future on new change
            }));
        }
    }, [resumeData]);

    const canUndo = history.past.length > 0;
    const canRedo = history.future.length > 0;

    const undo = useCallback(() => {
        if (!canUndo) return;

        const newPresent = history.past[history.past.length - 1];
        const newPast = history.past.slice(0, -1);

        setHistory({
            past: newPast,
            present: newPresent,
            future: history.present ? [history.present, ...history.future] : history.future,
        });

        skipNextRef.current = true;
        setResumeData(newPresent);
    }, [canUndo, history, setResumeData]);

    const redo = useCallback(() => {
        if (!canRedo) return;

        const newPresent = history.future[0];
        const newFuture = history.future.slice(1);

        setHistory({
            past: history.present ? [...history.past, history.present] : history.past,
            present: newPresent,
            future: newFuture,
        });

        skipNextRef.current = true;
        setResumeData(newPresent);
    }, [canRedo, history, setResumeData]);

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
                if (e.shiftKey) {
                    e.preventDefault();
                    redo();
                } else {
                    e.preventDefault();
                    undo();
                }
            }
            if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
                e.preventDefault();
                redo();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [undo, redo]);

    return {
        canUndo,
        canRedo,
        undo,
        redo,
        historyLength: history.past.length,
    };
}
