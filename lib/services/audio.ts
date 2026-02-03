// ==========================================
// INTERVUE AI - Audio Service (Web Speech API)
// ==========================================

// Type definitions for Web Speech API
// Using Browser prefix to avoid conflicts with browser's built-in types
interface BrowserSpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: BrowserSpeechRecognitionResultList;
}

interface BrowserSpeechRecognitionResultList {
  length: number;
  item(index: number): BrowserSpeechRecognitionResult;
  [index: number]: BrowserSpeechRecognitionResult;
}

interface BrowserSpeechRecognitionResult {
  length: number;
  item(index: number): BrowserSpeechRecognitionAlternative;
  [index: number]: BrowserSpeechRecognitionAlternative;
  isFinal: boolean;
}

interface BrowserSpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface BrowserSpeechRecognitionErrorEvent extends Event {
  error: string;
  message: string;
}

interface BrowserSpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

interface BrowserWindow {
  SpeechRecognition: new () => BrowserSpeechRecognition;
  webkitSpeechRecognition: new () => BrowserSpeechRecognition;
}

export interface AudioConfig {
  language: string;
  rate: number;
  pitch: number;
  volume: number;
  voiceName?: string;
}

export interface SpeechRecognitionResult {
  transcript: string;
  confidence: number;
  isFinal: boolean;
}

export type AudioState = 'idle' | 'listening' | 'processing' | 'speaking' | 'error';

class AudioService {
  private recognition: BrowserSpeechRecognition | null = null;
  private synthesis: SpeechSynthesis | null = null;
  private isInitialized: boolean = false;
  private audioLevel: number = 0;
  // Web Audio API for real audio level monitoring
  private mediaStream: MediaStream | null = null;
  private analyser: AnalyserNode | null = null;
  private animationFrameId: number | null = null;


  // Callbacks
  // Callbacks
  onRecognitionResult?: (result: SpeechRecognitionResult) => void;
  onRecognitionEnd?: () => void;
  onRecognitionError?: (error: string) => void;

  onSynthesisEnd?: () => void;
  onSynthesisError?: (error: string) => void;

  onAudioLevelChange?: (level: number) => void;

  constructor() {
    if (typeof window !== 'undefined') {
      this.initSpeechRecognition();
      this.initSpeechSynthesis();
    }
  }

  private initSpeechRecognition(): void {
    if (typeof window === 'undefined') return;

    const SpeechRecognitionAPI = (window as unknown as BrowserWindow).SpeechRecognition || (window as unknown as BrowserWindow).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      console.warn('Speech Recognition not supported in this browser');
      return;
    }

    this.recognition = new SpeechRecognitionAPI();
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = 'en-US';

    this.recognition.onresult = (event: BrowserSpeechRecognitionEvent) => {
      const results = event.results;
      const lastResult = results[results.length - 1];

      if (lastResult.isFinal) {
        this.onRecognitionResult?.({
          transcript: lastResult[0].transcript,
          confidence: lastResult[0].confidence,
          isFinal: true,
        });
      } else {
        this.onRecognitionResult?.({
          transcript: lastResult[0].transcript,
          confidence: lastResult[0].confidence,
          isFinal: false,
        });
      }
    };

    this.recognition.onerror = (event: BrowserSpeechRecognitionErrorEvent) => {
      this.onRecognitionError?.(event.error);
    };

    this.recognition.onend = () => {
      // Auto-restart if we are supposed to be listening (Chrome/Edge workaround)
      // We check via a flag or just notify. Here we notify, and the service consumer (hook) can decide to restart.
      // Ideally, the service itself manages 'intended' state.
      this.onRecognitionEnd?.();
    };

    this.isInitialized = true;
  }

  private initSpeechSynthesis(): void {
    if (typeof window === 'undefined') return;
    this.synthesis = window.speechSynthesis;
  }

  async startListening(): Promise<boolean> {
    if (!this.recognition || !this.isInitialized) {
      this.onRecognitionError?.('Speech recognition not initialized');
      return false;
    }

    try {
      // Request microphone permission implicitly by starting
      await this.recognition.start();
      this.startLevelMonitoring();
      return true;
    } catch (error) {
      this.onRecognitionError?.('Failed to start listening');
      return false;
    }
  }

  stopListening(): void {
    if (!this.recognition) return;
    this.recognition.stop();
    this.stopLevelMonitoring();
  }

  private startLevelMonitoring(): void {
    // Use real Web Audio API for audio level monitoring
    if (typeof navigator === 'undefined' || !navigator.mediaDevices) {
      console.warn('MediaDevices not available for audio level monitoring');
      return;
    }

    navigator.mediaDevices.getUserMedia({ audio: true })
      .then((stream) => {
        this.mediaStream = stream;
        const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        const source = audioContext.createMediaStreamSource(stream);
        this.analyser = audioContext.createAnalyser();
        this.analyser.fftSize = 256;
        source.connect(this.analyser);

        const dataArray = new Uint8Array(this.analyser.frequencyBinCount);

        const updateLevel = () => {
          if (!this.analyser) return;

          this.analyser.getByteFrequencyData(dataArray);

          // Calculate RMS (root mean square) for better audio level representation
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i] * dataArray[i];
          }
          const rms = Math.sqrt(sum / dataArray.length);

          // Normalize to 0-1 range
          this.audioLevel = Math.min(rms / 128, 1);
          this.onAudioLevelChange?.(this.audioLevel);

          this.animationFrameId = requestAnimationFrame(updateLevel);
        };

        updateLevel();
      })
      .catch((error) => {
        console.warn('Failed to access microphone for level monitoring:', error);
        // Fallback: no audio level monitoring if microphone access denied
        this.audioLevel = 0;
        this.onAudioLevelChange?.(0);
      });
  }

  private stopLevelMonitoring(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop());
      this.mediaStream = null;
    }
    this.analyser = null;
    this.audioLevel = 0;
    this.onAudioLevelChange?.(0);
  }


  async speak(text: string, config?: Partial<AudioConfig>): Promise<void> {

    // Check for Cloud Voice Request (starts with 'en-US-Journey' or specific Google Cloud names)
    const isCloudVoice = config?.voiceName?.startsWith('en-US-Journey') || config?.voiceName?.startsWith('en-US-Wavenet');

    if (isCloudVoice) {
      try {
        const response = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            voiceName: config!.voiceName!,
            rate: config!.rate || 1.0,
            pitch: config!.pitch || 0.0
          })
        });

        if (response.ok) {
          const blob = await response.blob();
          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);

          audio.onended = () => {
            this.onSynthesisEnd?.();
            URL.revokeObjectURL(url);
          };

          audio.onerror = (e) => {
            this.onSynthesisError?.('Audio playback failed');
            URL.revokeObjectURL(url);
          };

          await audio.play();
          return;
        }
      } catch (e) {
        console.warn('Cloud TTS failed, falling back to browser', e);
      }
    }

    // Browser Fallback (Existing Logic)
    if (!this.synthesis) {
      this.onSynthesisError?.('Speech synthesis not supported');
      return;
    }

    // Cancel any ongoing speech
    this.synthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = config?.language || 'en-US';
    utterance.rate = config?.rate || 1;
    utterance.pitch = config?.pitch || 1;
    utterance.volume = config?.volume || 1;

    // Select Voice
    const voices = this.synthesis.getVoices();
    let preferredVoice: SpeechSynthesisVoice | undefined;

    if (config?.voiceName) {
      preferredVoice = voices.find(v => v.name.includes(config.voiceName!));
    }

    if (!preferredVoice) {
      // Fallback logic
      preferredVoice = voices.find(v => v.name.includes('Google US English') || v.name.includes('Samantha'));
    }

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onend = () => {
      this.onSynthesisEnd?.();
    };

    utterance.onerror = (event) => {
      this.onSynthesisError?.(event.error);
    };

    this.synthesis.speak(utterance);
  }

  stopSpeaking(): void {
    if (this.synthesis) {
      this.synthesis.cancel();
    }
    // Note: Can't easily stop HTML5 Audio created above without reference tracking, 
    // but for MVP this is acceptable as they are short utterances.
  }

  getAudioLevel(): number {
    return this.audioLevel;
  }

  isSupported(): boolean {
    return typeof window !== 'undefined' &&
      !!((window as unknown as BrowserWindow).SpeechRecognition || (window as unknown as BrowserWindow).webkitSpeechRecognition);
  }

  isSynthesisSupported(): boolean {
    return typeof window !== 'undefined' && !!window.speechSynthesis;
  }
}

// Singleton instance
let audioServiceInstance: AudioService | null = null;

export function getAudioService(): AudioService {
  if (!audioServiceInstance) {
    audioServiceInstance = new AudioService();
  }
  return audioServiceInstance;
}

export default AudioService;
