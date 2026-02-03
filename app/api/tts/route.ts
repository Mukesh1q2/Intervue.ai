import { NextRequest, NextResponse } from 'next/server';
import { getGoogleTTS } from '@/lib/services/google-tts';

export async function POST(req: NextRequest) {
    try {
        const { text, voiceName, rate, pitch } = await req.json();

        if (!text || !voiceName) {
            return NextResponse.json({ success: false, error: 'Text and voiceName are required' }, { status: 400 });
        }

        const tts = getGoogleTTS();
        const audioBuffer = await tts.synthesize(text, voiceName, rate, pitch);

        // Return binary audio data
        return new NextResponse(audioBuffer, {
            headers: {
                'Content-Type': 'audio/mpeg',
                'Content-Length': audioBuffer.byteLength.toString(),
            },
        });
    } catch (error: any) {
        console.error('TTS API Error:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
