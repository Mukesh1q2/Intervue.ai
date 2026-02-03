import { useState, useEffect, useCallback, useRef } from 'react';
import { STTService, STTResult } from '@/lib/services/stt-service';
import { BrowserSTTProvider, ServerSTTProvider } from '@/lib/services/stt-service';
import { classifyUtterance, UtteranceType } from '@/lib/logic/utterance-classifier';
import { DialogueController, DialogueState, DialogueAction } from '@/lib/logic/dialogue-controller';

// Internal state for the hook
export interface SmartSTTState {
    isListening: boolean;
    transcript: string; // The current consolidated transcript
    partialTranscript: string; // Real-time streaming
    lastUtteranceType: UtteranceType | null;
    feedback: string | null; // e.g. "Take your time..."
    dialogueAction: DialogueAction | null; // For debugging/UI
    error: string | null;
}

export function useSmartSTT(
    currentQuestionId: string | null,
    onAnswerSubmit: (answer: string) => Promise<void>
) {
    const [state, setState] = useState<SmartSTTState>({
        isListening: false,
        transcript: '',
        partialTranscript: '',
        lastUtteranceType: null,
        feedback: null,
        dialogueAction: null,
        error: null
    });

    const serviceRef = useRef<STTService | null>(null);
    const dialogueCtrlRef = useRef<DialogueController | null>(null);
    const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
    const lastAudioTimeRef = useRef<number>(Date.now());

    // Initialize Service and Controller
    useEffect(() => {
        // 1. Init STT Service (Local Whisper or Fallback)
        // Switch to ServerSTTProvider for local Python backend, or BrowserSTTProvider for pure client
        const stt = new STTService(new ServerSTTProvider());

        // 2. Init Dialogue Controller
        const dialogue = new DialogueController({
            maxRetries: 2,
            silenceTimeoutMs: 2500, // 2.5s silence to trigger processing
            minWordCount: 2
        });

        serviceRef.current = stt;
        dialogueCtrlRef.current = dialogue;

        return () => {
            stt.disconnect();
            if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        };
    }, []);

    // Handle STT Results
    const handleSTTResult = useCallback(async (result: STTResult) => {
        // Update partials for UI
        if (!result.isFinal) {
            setState(prev => ({ ...prev, partialTranscript: result.text }));
            lastAudioTimeRef.current = Date.now();

            // Reset silence timer on new input
            if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
            silenceTimerRef.current = setTimeout(() => handleSilence(), 2500);
            return;
        }

        // FINAL RESULT
        const text = result.text.trim();
        if (!text) return;

        // 1. Classify Utterance
        const classification = classifyUtterance(text, result.confidence);

        // 2. Update Dialogue State
        const action = dialogueCtrlRef.current?.processUtterance(classification.type);

        setState(prev => ({
            ...prev,
            transcript: prev.transcript ? `${prev.transcript} ${text}` : text,
            partialTranscript: '', // Clear partial
            lastUtteranceType: classification.type,
            dialogueAction: action || null
        }));

        // 3. Act on Decision
        switch (action) {
            case 'EVALUATE_ANSWER':
                stopListening();
                await onAnswerSubmit(state.transcript ? `${state.transcript} ${text}` : text);
                reset();
                break;

            case 'WAIT_FOR_MORE':
                setState(prev => ({ ...prev, feedback: "I'm listening..." }));
                // Keep listening, maybe extend timer?
                break;

            case 'ASK_CLARIFICATION':
                setState(prev => ({ ...prev, feedback: "Could you clarify that?" }));
                // Ideally we'd have the avatar speak here nicely
                break;

            case 'IGNORE_NOISE':
                // Do nothing, maybe show "Noise detected"
                break;
        }

    }, [onAnswerSubmit, state.transcript]);

    // Handle Silence (Timeout)
    const handleSilence = useCallback(() => {
        // If we have pending text, treat it as a potential end of turn
        // Trigger classification on the accumulated transcript if partials were valid?
        // Actually, usually we rely on "Final" results from STT. 
        // If the user stops talking, the STT (Browser) *should* send a final result.
        // However, if we are mid-thought and just pausing...

        // Check Dialogue State
        const action = dialogueCtrlRef.current?.handleSilence();

        if (action === 'EVALUATE_ANSWER' && state.transcript.trim().length > 0) {
            stopListening();
            onAnswerSubmit(state.transcript);
            reset();
        } else if (action === 'PROMPT_CONTINUE') {
            setState(prev => ({ ...prev, feedback: "Are you still there?" }));
        }
    }, [onAnswerSubmit, state.transcript]);

    const startListening = useCallback(async () => {
        try {
            if (!serviceRef.current) return;
            await serviceRef.current.connect();
            await serviceRef.current.start(handleSTTResult);
            setState(prev => ({ ...prev, isListening: true, error: null, feedback: 'Listening...' }));
        } catch (err: any) {
            setState(prev => ({ ...prev, error: err.message || 'Failed to start mic' }));
        }
    }, [handleSTTResult]);

    const stopListening = useCallback(() => {
        if (serviceRef.current) {
            serviceRef.current.stop();
        }
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        setState(prev => ({ ...prev, isListening: false, feedback: null }));
    }, []);

    const reset = useCallback(() => {
        setState({
            isListening: false,
            transcript: '',
            partialTranscript: '',
            lastUtteranceType: null,
            feedback: null,
            dialogueAction: null,
            error: null
        });
        dialogueCtrlRef.current?.reset();
    }, []);

    return {
        ...state,
        startListening,
        stopListening,
        reset
    };
}
