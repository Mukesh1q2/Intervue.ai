'use client';

import { useAutoSave, useUndoRedo } from '@/lib/hooks/useAutoSave';
import { Undo2, Redo2, Save, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function UndoRedoToolbar() {
    const { lastSaved, isSaving } = useAutoSave();
    const { canUndo, canRedo, undo, redo, historyLength } = useUndoRedo();

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    };

    return (
        <div className="flex items-center gap-3 px-4 py-2 bg-glass-light border-b border-glass-border">
            {/* Undo/Redo Buttons */}
            <div className="flex items-center gap-1">
                <button
                    onClick={undo}
                    disabled={!canUndo}
                    className={cn(
                        "p-1.5 rounded transition-colors",
                        canUndo
                            ? "hover:bg-glass-heavy text-gray-300 hover:text-white"
                            : "text-gray-600 cursor-not-allowed"
                    )}
                    title="Undo (Ctrl+Z)"
                >
                    <Undo2 className="w-4 h-4" />
                </button>
                <button
                    onClick={redo}
                    disabled={!canRedo}
                    className={cn(
                        "p-1.5 rounded transition-colors",
                        canRedo
                            ? "hover:bg-glass-heavy text-gray-300 hover:text-white"
                            : "text-gray-600 cursor-not-allowed"
                    )}
                    title="Redo (Ctrl+Y)"
                >
                    <Redo2 className="w-4 h-4" />
                </button>
            </div>

            <div className="h-4 w-px bg-glass-border" />

            {/* Auto-save Status */}
            <div className="flex items-center gap-2 text-xs text-gray-500">
                {isSaving ? (
                    <>
                        <Save className="w-3.5 h-3.5 animate-pulse text-primary" />
                        <span>Saving...</span>
                    </>
                ) : lastSaved ? (
                    <>
                        <Clock className="w-3.5 h-3.5 text-green-500" />
                        <span>Saved {formatTime(lastSaved)}</span>
                    </>
                ) : (
                    <>
                        <Clock className="w-3.5 h-3.5" />
                        <span>Auto-save enabled</span>
                    </>
                )}
            </div>

            {/* History indicator */}
            {historyLength > 0 && (
                <span className="text-xs text-gray-600">
                    ({historyLength} changes)
                </span>
            )}
        </div>
    );
}
