export interface TTSOptions {
    voiceId?: string; // For Browser: Voice URI; For Kokoro: 'af_bella', 'am_michael' etc.
    kokoroId?: string; // Specific ID for Kokoro voice
    rate?: number; // 0.5 to 2.0
    pitch?: number; // 0.0 to 2.0
    volume?: number; // 0.0 to 1.0
}

export interface TTSProvider {
    init(): Promise<void>;
    speak(text: string, options?: TTSOptions): Promise<void>;
    stop(): void;
    pause(): void;
    resume(): void;
    getVoices(): Promise<any[]>; // Returns list of available voices
}

// --- Browser Web Speech API Implementation ---
export class BrowserTTSProvider implements TTSProvider {
    private synthesis: SpeechSynthesis | null = null;
    private currentUtterance: SpeechSynthesisUtterance | null = null;

    async init(): Promise<void> {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            this.synthesis = window.speechSynthesis;
        } else {
            console.warn("Browser TTS not supported.");
        }
        return Promise.resolve();
    }

    async speak(text: string, options?: TTSOptions): Promise<void> {
        if (!this.synthesis) return;

        // Cancel any pending speech
        this.stop();

        return new Promise((resolve, reject) => {
            const utterance = new SpeechSynthesisUtterance(text);
            this.currentUtterance = utterance;

            // Apply Options
            if (options?.voiceId) {
                const voices = this.synthesis!.getVoices();
                const selected = voices.find(v => v.name === options.voiceId || v.voiceURI === options.voiceId);
                if (selected) utterance.voice = selected;
            }
            if (options?.rate) utterance.rate = options.rate;
            if (options?.pitch) utterance.pitch = options.pitch;
            if (options?.volume) utterance.volume = options.volume;

            // Events
            utterance.onend = () => {
                this.currentUtterance = null;
                resolve();
            };
            utterance.onerror = (e) => {
                console.error("TTS Error:", e);
                this.currentUtterance = null;
                reject(e);
            };

            this.synthesis!.speak(utterance);
        });
    }

    stop(): void {
        if (this.synthesis) {
            this.synthesis.cancel();
            this.currentUtterance = null;
        }
    }

    pause(): void {
        this.synthesis?.pause();
    }

    resume(): void {
        this.synthesis?.resume();
    }

    async getVoices(): Promise<SpeechSynthesisVoice[]> {
        if (!this.synthesis) return [];
        // Available voices might be empty initially on some browsers, wait for onvoiceschanged
        if (this.synthesis.getVoices().length > 0) {
            return this.synthesis.getVoices();
        }

        return new Promise((resolve) => {
            // Fallback or wait logic could go here. 
            // For now, just return empty or what we have.
            resolve(this.synthesis?.getVoices() || []);
        });
    }
}

// --- Kokoro (Local/Python) Implementation ---
export class KokoroTTSProvider implements TTSProvider {
    private audioContext: AudioContext | null = null;
    private currentSource: AudioBufferSourceNode | null = null;
    private apiUrl: string;
    private startTime: number = 0;

    constructor(apiUrl: string = 'http://localhost:8000/tts') {
        this.apiUrl = apiUrl;
    }

    async init(): Promise<void> {
        if (typeof window !== 'undefined') {
            this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
    }

    async speak(text: string, options?: TTSOptions): Promise<void> {
        if (!this.audioContext) await this.init();

        // Stop any currently playing audio
        this.stop();

        try {
            // 1. Fetch Audio from Backend
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    text,
                    voice: options?.voiceId || options?.kokoroId || 'af_bella',
                    speed: options?.rate || 1.0
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`TTS Backend Error: ${errorText}`);
            }

            const arrayBuffer = await response.arrayBuffer();

            // 2. Decode Audio
            const audioBuffer = await this.audioContext!.decodeAudioData(arrayBuffer);

            // 3. Play Audio
            const source = this.audioContext!.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(this.audioContext!.destination);

            return new Promise((resolve, reject) => {
                source.onended = () => {
                    this.currentSource = null;
                    resolve();
                };

                this.currentSource = source;
                source.start(0);
            });

        } catch (err) {
            console.error("Kokoro TTS Error:", err);
            throw err; // Re-throw to allow fallback if needed
        }
    }

    stop(): void {
        if (this.currentSource) {
            try {
                this.currentSource.stop();
            } catch (e) {
                // Ignore if already stopped
            }
            this.currentSource = null;
        }
    }

    pause(): void { this.audioContext?.suspend(); }
    resume(): void { this.audioContext?.resume(); }

    async getVoices(): Promise<any[]> {
        return [
            { name: 'af_bella', lang: 'en-US', id: 'af_bella' },
            { name: 'am_michael', lang: 'en-US', id: 'am_michael' },
            { name: 'bf_emma', lang: 'en-GB', id: 'bf_emma' },
            { name: 'bm_george', lang: 'en-GB', id: 'bm_george' }
        ];
    }
}

// --- Service Factory ---
export class TTSService {
    private provider: TTSProvider;

    constructor(type: 'browser' | 'kokoro' = 'browser') {
        if (type === 'kokoro') {
            this.provider = new KokoroTTSProvider();
        } else {
            this.provider = new BrowserTTSProvider();
        }
    }

    async init() { await this.provider.init(); }

    setProvider(type: 'browser' | 'kokoro') {
        this.provider.stop();
        if (type === 'kokoro') {
            this.provider = new KokoroTTSProvider();
        } else {
            this.provider = new BrowserTTSProvider();
        }
        this.provider.init();
    }

    async speak(text: string, options?: TTSOptions) { return this.provider.speak(text, options); }
    stop() { this.provider.stop(); }
    pause() { this.provider.pause(); }
    resume() { this.provider.resume(); }
    async getVoices() { return this.provider.getVoices(); }
}
