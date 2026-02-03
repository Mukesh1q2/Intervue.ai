'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { getAudioService, AudioState, SpeechRecognitionResult as AudioRecognitionResult } from '@/lib/services/audio';

interface UseSpeechRecognitionOptions {
  language?: string;
  continuous?: boolean;
  onResult?: (transcript: string, isFinal: boolean) => void;
  onError?: (error: string) => void;
  onEnd?: () => void;
}

interface UseSpeechRecognitionReturn {
  isListening: boolean;
  isSupported: boolean;
  transcript: string;
  startListening: () => Promise<void>;
  stopListening: () => void;
  resetTranscript: () => void;
  error: string | null;
}

export function useSpeechRecognition(
  options: UseSpeechRecognitionOptions = {}
): UseSpeechRecognitionReturn {
  const {
    language = 'en-US',
    continuous = true,
    onResult,
    onError,
    onEnd
  } = options;

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const audioServiceRef = useRef<ReturnType<typeof getAudioService> | null>(null);

  useEffect(() => {
    const audioService = getAudioService();
    audioServiceRef.current = audioService;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    audioService.onRecognitionResult = ((result: AudioRecognitionResult) => {
      if (result.isFinal) {
        setTranscript(prev => prev + (prev ? ' ' : '') + result.transcript);
        onResult?.(result.transcript, true);
      } else {
        onResult?.(result.transcript, false);
      }
    }) as any;

    audioService.onRecognitionError = (err) => {
      setError(err);
      setIsListening(false);
      onError?.(err);
    };

    audioService.onRecognitionEnd = () => {
      // If we expect to be continuous, we should restart? 
      // Actually, relying on the store/component to restart is safer to avoid infinite loops.
      // But let's log it.
      console.log('Audio Service: Recognition Ended');
      setIsListening(false);
      onEnd?.();
    };

    return () => {
      if (audioServiceRef.current) {
        audioServiceRef.current.stopListening();
      }
    };
  }, [onResult, onError, onEnd]);

  const startListening = useCallback(async () => {
    setError(null);
    setIsListening(true);

    if (audioServiceRef.current) {
      await audioServiceRef.current.startListening();
    }
  }, []);

  const stopListening = useCallback(() => {
    if (audioServiceRef.current) {
      audioServiceRef.current.stopListening();
    }
    setIsListening(false);
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript('');
  }, []);

  return {
    isListening,
    isSupported: typeof window !== 'undefined' && !!(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).SpeechRecognition ||
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).webkitSpeechRecognition
    ),
    transcript,
    startListening,
    stopListening,
    resetTranscript,
    error
  };
}

// Speech Synthesis Hook
interface UseSpeechSynthesisOptions {
  language?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
  voiceName?: string;
  onEnd?: () => void;
  onError?: (error: string) => void;
}

interface UseSpeechSynthesisReturn {
  isSpeaking: boolean;
  isSupported: boolean;
  speak: (text: string, config?: UseSpeechSynthesisOptions) => void;
  stopSpeaking: () => void;
}

export function useSpeechSynthesis(
  options: UseSpeechSynthesisOptions = {}
): UseSpeechSynthesisReturn {
  const { language = 'en-US', rate = 1, pitch = 1, volume = 1, voiceName, onEnd, onError } = options;

  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioServiceRef = useRef<ReturnType<typeof getAudioService> | null>(null);

  useEffect(() => {
    const audioService = getAudioService();
    audioServiceRef.current = audioService;

    audioService.onSynthesisEnd = () => {
      setIsSpeaking(false);
      onEnd?.();
    };

    audioService.onSynthesisError = (err) => {
      setIsSpeaking(false);
      onError?.(err);
    };
  }, [onEnd, onError]);

  const speak = useCallback((text: string, overrideConfig?: UseSpeechSynthesisOptions) => {
    if (!audioServiceRef.current) return;

    const mergedConfig = { ...options, ...overrideConfig };
    audioServiceRef.current.speak(text, mergedConfig);
    setIsSpeaking(true);
  }, [language, rate, pitch, volume, voiceName, options]);

  const stopSpeaking = useCallback(() => {
    if (audioServiceRef.current) {
      audioServiceRef.current.stopSpeaking();
    }
    setIsSpeaking(false);
  }, []);

  return {
    isSpeaking,
    isSupported: typeof window !== 'undefined' && !!window.speechSynthesis,
    speak,
    stopSpeaking
  };
}

// Audio Level Hook
interface UseAudioLevelReturn {
  audioLevel: number;
  isListening: boolean;
  startMonitoring: () => Promise<void>;
  stopMonitoring: () => void;
}

export function useAudioLevel(): UseAudioLevelReturn {
  const [audioLevel, setAudioLevel] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const audioServiceRef = useRef<ReturnType<typeof getAudioService> | null>(null);

  useEffect(() => {
    const audioService = getAudioService();
    audioServiceRef.current = audioService;

    audioService.onAudioLevelChange = (level) => {
      setAudioLevel(level);
    };
  }, []);

  const startMonitoring = useCallback(async () => {
    setIsListening(true);
  }, []);

  const stopMonitoring = useCallback(() => {
    setIsListening(false);
    setAudioLevel(0);
  }, []);

  return {
    audioLevel,
    isListening,
    startMonitoring,
    stopMonitoring
  };
}
