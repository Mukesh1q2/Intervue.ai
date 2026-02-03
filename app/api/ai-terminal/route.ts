
import { NextRequest, NextResponse } from 'next/server';
import { aiService } from '@/lib/services/ai';

interface TerminalRequest {
    command: 'qwen' | 'gemini';
    action: string; // e.g., 'hint', 'debug', 'explain solution.js'
    context: string; // The file content or relevant context
}

export async function POST(request: NextRequest) {
    try {
        const body: TerminalRequest = await request.json();
        const { command, action, context } = body;

        console.log(`[AI Terminal] Command: ${command} | Action: ${action}`);

        if (!aiService.isConfigured()) {
            return NextResponse.json({
                success: false,
                data: "System Error: AI Service not configured. Please contact administrator."
            }, { status: 503 });
        }

        // Rate limiting check could go here (reusing the logic from gemini route if needed) or we trust the IP limit there.
        // For now, trusting the generic middleware/infra limits.

        let response;
        try {
            response = await aiService.generateTerminalResponse(command, action, context);
        } catch (innerError: any) {
            console.error("AI Service Call Failed:", innerError);
            // Fallback for demo/testing if API is down/quota exceeded
            if (command === 'qwen') {
                response = "\x1b[33mHint: Consider checking your loop boundaries. (Fallback: AI Service Temporarily Unavailable)\x1b[0m";
            } else {
                response = "\x1b[35mAnalysis: Code looks syntactically correct but logic check failed. (Fallback: AI Service Temporarily Unavailable)\x1b[0m";
            }
        }

        return NextResponse.json({
            success: true,
            data: response
        });

    } catch (error) {
        console.error('Terminal API Error:', error);
        return NextResponse.json({
            success: false,
            data: "Internal Server Error: Failed to process command."
        }, { status: 500 });
    }
}
