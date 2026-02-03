
import { useInterviewStore } from '@/lib/store';

export interface STTResult {
    text: string;
    isFinal: boolean;
    confidence: number;
}

export interface STTProvider {
    connect(): Promise<void>;
    start(onResult: (result: STTResult) => void): Promise<void>;
    stop(): void;
    disconnect(): void;
}

export class STTService {
    private provider: STTProvider;

    constructor(provider: STTProvider) {
        this.provider = provider;
    }

    async connect(): Promise<void> {
        return this.provider.connect();
    }

    async start(onResult: (result: STTResult) => void): Promise<void> {
        return this.provider.start(onResult);
    }

    stop(): void {
        this.provider.stop();
    }

    disconnect(): void {
        this.provider.disconnect();
    }
}


export class BrowserSTTProvider implements STTProvider {
    private recognition: any;
    private isListening: boolean = false;

    constructor() {
        if (typeof window !== 'undefined') {
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
            if (SpeechRecognition) {
                this.recognition = new SpeechRecognition();
                this.recognition.continuous = true;
                this.recognition.interimResults = true;
                this.recognition.lang = 'en-US';
            }
        }
    }

    async connect(): Promise<void> { return Promise.resolve(); }

    async start(onResult: (result: STTResult) => void): Promise<void> {
        if (!this.recognition) return;
        this.recognition.onresult = (event: any) => {
            let final = '';
            let interim = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) final += event.results[i][0].transcript;
                else interim += event.results[i][0].transcript;
            }
            if (final) onResult({ text: final, isFinal: true, confidence: 0.9 });
            if (interim) onResult({ text: interim, isFinal: false, confidence: 0.7 });
        };
        this.recognition.start();
        this.isListening = true;
    }

    stop(): void {
        if (this.recognition) this.recognition.stop();
        this.isListening = false;
    }

    disconnect(): void { this.stop(); }
}

export class ServerSTTProvider implements STTProvider {
    private mediaRecorder: MediaRecorder | null = null;
    private audioContext: AudioContext | null = null;
    private analyser: AnalyserNode | null = null;
    private chunks: Blob[] = [];
    private isRecording: boolean = false;
    private silenceTimer: any = null;
    private checkVolumeLoop: number | null = null;
    private hasSpoken: boolean = false;

    // Config
    private serverUrl = 'http://localhost:8000/stt';
    private silenceThresholdMs = 1200;
    private volumeThreshold = 10; // 0-255

    constructor() { }

    async connect(): Promise<void> {
        // Check microphone permission
        await navigator.mediaDevices.getUserMedia({ audio: true });
    }

    async start(onResult: (result: STTResult) => void): Promise<void> {
        if (this.isRecording) return;

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            // 1. Setup Recording
            this.mediaRecorder = new MediaRecorder(stream);
            this.chunks = [];
            this.hasSpoken = false;

            this.mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) this.chunks.push(e.data);
            };

            this.mediaRecorder.onstop = async () => {
                this.cleanupVAD();
                if (this.chunks.length === 0) return;

                const blob = new Blob(this.chunks, { type: 'audio/wav' });
                this.chunks = []; // Clear buffer

                // Feedback
                onResult({ text: 'Thinking...', isFinal: false, confidence: 0 });

                try {
                    const formData = new FormData();
                    formData.append('file', blob, 'recording.wav');

                    const res = await fetch(this.serverUrl, { method: 'POST', body: formData });
                    if (!res.ok) throw new Error('Server Error');

                    const data = await res.json();
                    if (data.text) {
                        onResult({ text: data.text, isFinal: true, confidence: data.probability || 0.9 });
                    }
                } catch (err) {
                    console.error("STT Server Error:", err);
                    // Optionally notify retry?
                }
            };

            this.mediaRecorder.start();
            this.isRecording = true;

            // 2. Setup VAD (Volume Detection)
            this.setupVAD(stream, onResult);

        } catch (e) {
            console.error("Failed to start recording:", e);
        }
    }

    private setupVAD(stream: MediaStream, onStopCallback: any) {
        if (typeof window === 'undefined') return;

        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        this.audioContext = new AudioContext();
        const source = this.audioContext.createMediaStreamSource(stream);
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 256;
        source.connect(this.analyser);

        const bufferLength = this.analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const checkVolume = () => {
            if (!this.analyser || !this.isRecording) return;

            this.analyser.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < bufferLength; i++) {
                sum += dataArray[i];
            }
            const average = sum / bufferLength;

            // Report logic for UI Visualization
            useInterviewStore.getState().setAudioLevel(average);

            if (average > this.volumeThreshold) {
                // User is speaking
                this.hasSpoken = true;
                if (this.silenceTimer) {
                    clearTimeout(this.silenceTimer);
                    this.silenceTimer = null;
                }
            } else if (this.hasSpoken) {
                // Silence AFTER speech
                if (!this.silenceTimer) {
                    this.silenceTimer = setTimeout(() => {
                        console.log("VAD: Silence detected, stopping...");
                        this.stop(); // This triggers mediaRecorder.onstop -> upload
                    }, this.silenceThresholdMs);
                }
            }

            this.checkVolumeLoop = requestAnimationFrame(checkVolume);
        };

        checkVolume();
    }

    private cleanupVAD() {
        if (this.checkVolumeLoop) cancelAnimationFrame(this.checkVolumeLoop);
        if (this.silenceTimer) clearTimeout(this.silenceTimer);
        this.audioContext?.close();
        this.audioContext = null;
        this.analyser = null;
        useInterviewStore.getState().setAudioLevel(0); // Reset UI
    }

    stop(): void {
        if (this.mediaRecorder && this.isRecording) {
            this.isRecording = false; // Mark stopped first to kill VAD loop
            this.mediaRecorder.stop();
            this.mediaRecorder.stream.getTracks().forEach(track => track.stop());
        }
    }

    disconnect(): void { this.stop(); }
}
