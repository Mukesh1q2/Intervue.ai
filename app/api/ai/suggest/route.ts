// AI Suggestion API Endpoint
// Uses Gemini to improve resume content

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(req: NextRequest) {
    try {
        // Authentication Check
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json(
                { success: false, error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const { prompt } = await req.json();

        if (!prompt) {
            return NextResponse.json(
                { success: false, error: 'Prompt is required' },
                { status: 400 }
            );
        }

        if (!process.env.GEMINI_API_KEY) {
            return NextResponse.json(
                { success: false, error: 'API key not configured' },
                { status: 500 }
            );
        }

        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Try to parse as JSON
        try {
            // Extract JSON from response (handle markdown code blocks)
            let jsonStr = text;
            const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
            if (jsonMatch) {
                jsonStr = jsonMatch[1];
            }

            const suggestion = JSON.parse(jsonStr.trim());

            return NextResponse.json({
                success: true,
                suggestion,
            });
        } catch (parseError) {
            // If not valid JSON, return raw text
            return NextResponse.json({
                success: true,
                suggestion: {
                    improved: text.trim(),
                    type: 'action-verb',
                    reasoning: 'AI-generated improvement',
                },
            });
        }
    } catch (error: any) {
        console.error('AI suggestion error:', error);

        return NextResponse.json(
            {
                success: false,
                error: error.message || 'Failed to generate suggestion'
            },
            { status: 500 }
        );
    }
}
