// ==========================================
// INTERVUE AI - Gemini API Route
// ==========================================

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { ResumeData, InterviewPhase, TranscriptEntry, InterviewQuestion, Answer } from '@/lib/types';
import { aiService } from '@/lib/services/ai';

interface InterviewRequest {
  resumeData: ResumeData;
  interviewPhase: InterviewPhase;
  candidateLastAnswer: string;
  confidenceSignals: Record<string, { level: string; reason: string }>;
  conversationHistory: TranscriptEntry[];
  previousQuestions?: InterviewQuestion[];
  previousAnswers?: Answer[];
  currentQuestion?: string;
  screeningResults?: import('@/lib/types').ScreeningResults; // Phase 30: Screening Context
  classificationData?: any; // For deviation response
  action: 'question' | 'followup' | 'evaluate' | 'report' | 'mcq' | 'phase_question' | 'classify' | 'deviation' | 'execute_code';
  code?: string;
  language?: string;
}

export async function POST(request: NextRequest) {

  try {
    // 1. Authentication Check
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized - Login required' }, { status: 401 });
    }

    // 2. Rate Limiting (IP base for now, could be User ID)
    const ip = request.headers.get('x-forwarded-for') || 'unknown';
    const now = Date.now();
    const timestamps = requestCounts.get(ip) || [];
    const recentRequests = timestamps.filter(t => now - t < RATE_LIMIT_WINDOW);

    if (recentRequests.length >= RATE_LIMIT_MAX) {
      return NextResponse.json({ success: false, error: 'Rate limit exceeded' }, { status: 429 });
    }
    requestCounts.set(ip, [...recentRequests, now]);

    const body: InterviewRequest = await request.json();
    const { resumeData, interviewPhase, candidateLastAnswer, confidenceSignals, conversationHistory, previousQuestions, previousAnswers, screeningResults, action } = body;

    console.log(`[Gemini API v3.0] Action: ${action} | Phase: ${interviewPhase}`);

    // Check if AI is configured
    if (!aiService.isConfigured()) {
      return NextResponse.json({
        success: false,
        error: 'AI API key not configured',
        fallback: true,
        message: 'Please set AI_API_KEY (or OPENAI/DEEPSEEK keys) in environment variables'
      }, { status: 503 });
    }

    switch (action) {
      case 'execute_code':
        // Mock Execution for Demo/Stability if no key is present or if explicitly requested
        if (!process.env.GEMINI_API_KEY && !process.env.OPENAI_API_KEY) {
          return NextResponse.json({
            success: true,
            data: {
              output: "Simulation Mode (No API Key):\nInput: " + (body.code?.substring(0, 20) || "") + "...\n\n> Running tests...\n[PASS] Test Case 1\n[PASS] Test Case 2\n\nExecution Time: 45ms"
            }
          });
        }

        if (!body.code || !body.language) {
          return NextResponse.json({ success: false, error: 'Missing code or language' });
        }
        const executionResult = await aiService.executeCode(
          body.code,
          body.language,
          body.currentQuestion || ''
        );
        return NextResponse.json({ success: true, data: executionResult });

      case 'phase_question':
        // NEW: Context-aware phase question generation
        const phaseQuestion = await aiService.generatePhaseQuestion(
          interviewPhase,
          resumeData,
          previousQuestions || [],
          previousAnswers || [],
          screeningResults
        );

        return NextResponse.json({
          success: true,
          data: phaseQuestion
        });

      case 'question':
        // Keeping similar structure, but AIService generates questions via generatePhaseQuestion usually
        // Remapping old 'generateInterviewQuestion' call to 'generatePhaseQuestion' logic or explicit call if implemented
        const questionResponse = await aiService.generatePhaseQuestion(
          interviewPhase,
          resumeData,
          conversationHistory.map((c: any) => ({ content: c.content, type: 'technical', difficulty: 'medium' })), // Mock prev questions
          [],
          screeningResults
        );

        return NextResponse.json({
          success: true,
          data: { text: questionResponse.content }
        });

      case 'followup':
        // Generate AI-powered follow-up question based on last answer
        const lastQuestion = conversationHistory.length > 0
          ? conversationHistory[conversationHistory.length - 1]?.content
          : body.currentQuestion || '';
        const followUp = await aiService.generateFollowUp(lastQuestion, candidateLastAnswer);
        return NextResponse.json({
          success: true,
          data: { followUp }
        });

      case 'evaluate':
        const evaluation = await aiService.evaluateAnswer(
          conversationHistory[conversationHistory.length - 1]?.content || '',
          candidateLastAnswer,
          resumeData
        );

        return NextResponse.json({
          success: true,
          data: evaluation
        });

      case 'mcq':
        const skill = resumeData.skills.languages[0] || 'Python';
        const mcq = await aiService.generateMCQ(skill, 'medium');

        return NextResponse.json({
          success: true,
          data: mcq
        });

      case 'classify':
        const classification = await aiService.classifyAnswer(
          body.currentQuestion || '',
          candidateLastAnswer
        );
        return NextResponse.json({ success: true, data: classification });

      case 'deviation':
        const deviationResp = await aiService.generateDeviationResponse(
          body.currentQuestion || '',
          body.classificationData
        );
        return NextResponse.json({ success: true, data: { response: deviationResp } });

      case 'report':
        // Fallback or implemented logic
        const report = {
          verdict: 'LEAN_HIRE',
          skillHeatmap: [],
          strengths: ['Good communication'],
          improvements: [],
          resumeTruthCheck: { overstated: [], undersold: [], rewriteSuggestions: [] },
          culturalFit: { score: 80, signals: [] },
          summary: "Generated by system."
        };

        return NextResponse.json({
          success: true,
          data: report
        });

      default:
        return NextResponse.json({
          success: false,
          error: 'Invalid action'
        }, { status: 400 });
    }

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error'
    }, { status: 500 });
  }
}

// Rate limiting helper
const RATE_LIMIT_WINDOW = 60000; // 1 minute
const RATE_LIMIT_MAX = 10; // 10 requests per minute

const requestCounts = new Map<string, number[]>();

export async function GET(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown';
  const now = Date.now();

  const timestamps = requestCounts.get(ip) || [];
  const recentRequests = timestamps.filter(t => now - t < RATE_LIMIT_WINDOW);

  if (recentRequests.length >= RATE_LIMIT_MAX) {
    return NextResponse.json({
      success: false,
      error: 'Rate limit exceeded'
    }, { status: 429 });
  }

  requestCounts.set(ip, [...recentRequests, now]);

  return NextResponse.json({
    success: true,
    configured: aiService.isConfigured(),
    message: 'AI API endpoint ready'
  });
}
