export class GoogleTTSService {
    private apiKey: string;
    private endpoint = 'https://texttospeech.googleapis.com/v1/text:synthesize';

    constructor(apiKey: string) {
        this.apiKey = apiKey;
    }

    async synthesize(text: string, voiceName: string, rate: number = 1.0, pitch: number = 0.0): Promise<ArrayBuffer> {
        const response = await fetch(`${this.endpoint}?key=${this.apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                input: { text },
                voice: {
                    languageCode: 'en-US',
                    name: voiceName, // e.g., 'en-US-Journey-F'
                },
                audioConfig: {
                    audioEncoding: 'MP3',
                    speakingRate: rate,
                    pitch: pitch,
                },
            }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error?.message || 'Failed to synthesize speech');
        }

        const data = await response.json();
        // Decode Base64 audio content
        const audioContent = data.audioContent;
        const binaryString = atob(audioContent);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        return bytes.buffer;
    }
}

// Singleton for server-side usage
let ttsInstance: GoogleTTSService | null = null;

export function getGoogleTTS(): GoogleTTSService {
    if (!ttsInstance) {
        // Use separate key for TTS if available, fallback to GEMINI only if explicitly shared (rare)
        const apiKey = process.env.GOOGLE_TTS_API_KEY || process.env.GEMINI_API_KEY;
        if (!apiKey) {
            throw new Error('GOOGLE_TTS_API_KEY is not configured');
        }
        ttsInstance = new GoogleTTSService(apiKey);
    }
    return ttsInstance;
}
