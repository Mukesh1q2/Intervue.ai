
import { useState, useEffect, useRef, useCallback } from 'react';
import { TTSService, TTSOptions } from '@/lib/services/tts-service';

interface UseSmartTTSProps {
    onEnd?: () => void;
    onError?: (error: any) => void;
}

export function useSmartTTS({ onEnd, onError }: UseSmartTTSProps = {}) {
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const serviceRef = useRef<TTSService | null>(null);

    // Initialize Service with Kokoro by default
    useEffect(() => {
        // We start with Kokoro. If it fails (network error), we will fallback to browser.
        const service = new TTSService('kokoro');
        service.init();
        serviceRef.current = service;

        return () => {
            service.stop();
        };
    }, []);

    const speak = useCallback(async (text: string, options?: TTSOptions) => {
        if (!serviceRef.current) return;

        try {
            setIsSpeaking(true);
            await serviceRef.current.speak(text, options);
        } catch (err) {
            console.warn("SmartTTS Error (Primary):", err);

            // FALLBACK LOGIC
            // If primary failed, try to switch to browser and speak again
            try {
                console.log("Attempting Fallback to Browser TTS...");
                serviceRef.current.setProvider('browser');
                await serviceRef.current.speak(text, options);
            } catch (fallbackErr) {
                console.error("SmartTTS Error (Fallback):", fallbackErr);
                if (onError) onError(fallbackErr);
            }

        } finally {
            setIsSpeaking(false);
            // Only trigger onEnd if we successfully spoke (or just finished trying)
            // If we want to be strict, we check if speak was successful. 
            // But for UI "done speaking" state, simply unsetting is fine.
            if (onEnd) onEnd();
        }
    }, [onEnd, onError]);

    const stop = useCallback(() => {
        serviceRef.current?.stop();
        setIsSpeaking(false);
    }, []);

    const pause = useCallback(() => {
        serviceRef.current?.pause();
        setIsPaused(true);
    }, []);

    const resume = useCallback(() => {
        serviceRef.current?.resume();
        setIsPaused(false);
    }, []);

    return {
        isSpeaking,
        isPaused,
        speak,
        stop,
        pause,
        resume
    };
}
