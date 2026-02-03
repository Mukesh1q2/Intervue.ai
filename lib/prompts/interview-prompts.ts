// ==========================================
// INTERVUE AI - Production Prompt Templates
// ==========================================
// Optimized for Gemini 3.0 Pro and Gemini 3.0 Flash
// Based on FAANG interview best practices

import { InterviewPhase, ResumeData, InterviewQuestion, Answer } from '@/lib/types';

// ==========================================
// System Prompts (Static)
// ==========================================

import { MASTER_SYSTEM_PROMPT } from '@/lib/server/prompts';

// ==========================================
// System Prompts (Static)
// ==========================================

export const SYSTEM_PROMPTS = {
    /**
     * INTERVIEW QUESTION GENERATION
     * Model: Gemini 3.0 Pro
     */
    QUESTION_GENERATION: MASTER_SYSTEM_PROMPT,

    /**
     * ANSWER CLASSIFICATION
     * Model: Gemini 3.0 Flash
     */
    ANSWER_CLASSIFICATION: `You classify interview responses.
You do not judge.
You do not coach.
You do not generate questions.
You only classify intent and quality.`,

    /**
     * DEVIATION HANDLING
     * Model: Gemini 3.0 Flash
     */
    DEVIATION_HANDLER: `You are a senior interviewer.
You respond briefly.
You acknowledge, then redirect.
You do not explain.
You do not encourage.`,

    /**
     * FOLLOW-UP GENERATION
     * Model: Gemini 3.0 Flash
     */
    FOLLOW_UP: `You ask concise follow-up questions.
You assume the candidate is capable.
You increase pressure without being hostile.`,

    /**
     * ANSWER EVALUATION
     * Model: Gemini 3.0 Pro
     */
    EVALUATION: `You are a FAANG interviewer evaluating performance.
You are fair.
You are critical.
You do not inflate scores.`,

    /**
     * FINAL VERDICT
     * Model: Gemini 3.0 Pro
     */
    FINAL_VERDICT: `You are a hiring committee member at a top tech company.
You synthesize interview performance.
You are direct and objective.
You do not sugarcoat.`,

    /**
     * INTELLIGENCE CORE (PHASE 27)
     * Model: Gemini 2.0 Flash
     */
    INTELLIGENCE_GENERATION: `You are the Intervue Intelligence Engine.
Your goal is to deeply analyze a candidate's resume to build a Knowledge Graph and a Personalized Testing Suite.
You do not just parse text; you infer depth, credibility, and gaps.
You construct strict JSON outputs.`
};

// ==========================================
// Prompt Builders
// ==========================================

/**
 * TEMPLATE 1: Interview Question Generation
 * Model: Gemini 3.0 Pro
 */
export function buildQuestionPrompt(
    phase: InterviewPhase,
    resumeData: ResumeData,
    previousQuestions: InterviewQuestion[],
    lastAnswer?: string,
    screeningResults?: import('@/lib/types').ScreeningResults
): string {
    const resumeSummary = `
Name: ${resumeData.profile.name}
Title: ${resumeData.profile.title}
Skills: ${[...resumeData.skills.languages, ...resumeData.skills.frameworks].slice(0, 8).join(', ')}
Experience: ${resumeData.experience[0]?.role || 'N/A'} at ${resumeData.experience[0]?.company || 'N/A'}`;

    const prevQs = previousQuestions.length > 0
        ? previousQuestions.slice(-5).map(q => `- ${q.content}`).join('\n')
        : 'None yet';

    const screeningContext = screeningResults
        ? `\nSCREENING GAUNTLET RESULTS:
- Written Test: ${screeningResults.written_score}/100
- MCQ Round: ${screeningResults.mcq_score}/100
- Coding Challenge: ${screeningResults.coding_score}/100 (Check: ${screeningResults.coding_score > 70 ? 'Passed' : 'Failed'})`
        : '';

    return `INTERVIEW PHASE: ${phase}

CANDIDATE RESUME (GROUND TRUTH):
${resumeSummary}
${screeningContext}

QUESTIONS ALREADY ASKED:
${prevQs}

LAST ANSWER (FOR CONTEXT ONLY):
${lastAnswer || 'N/A'}

RULES:
- Ask ONE new question only
- The question must be derived from the resume
- Do NOT repeat or rephrase previous questions
- If the last answer was weak, ask a clarifying or narrowing question
- ABSOLUTE LIMIT: 30 words maximum
- NO preamble (Do not say "Here is a question")
- NO formatting (Markdown, bold, etc)
- Sound like a real interviewer, not an assistant

OUTPUT:
Return ONLY the question text.`;
}

/**
 * TEMPLATE 2: Answer Classification (CRITICAL for loop prevention)
 * Model: Gemini 3.0 Flash
 */
export function buildClassificationPrompt(
    currentQuestion: string,
    candidateAnswer: string
): string {
    return `INTERVIEW QUESTION:
${currentQuestion}

CANDIDATE ANSWER:
${candidateAnswer}

Classify the answer.

OUTPUT JSON ONLY:
{
  "intent": "ANSWER" | "GREETING" | "OFF_TOPIC" | "CLARIFICATION" | "NO_INPUT",
  "relevanceScore": 0-100,
  "confidenceLevel": "low" | "medium" | "high",
  "isMeaningful": true | false
}`;
}

/**
 * TEMPLATE 3: Deviation Handling Response
 * Model: Gemini 3.0 Flash
 */
export function buildDeviationResponsePrompt(
    classification: { intent: string; relevanceScore: number },
    currentQuestion: string
): string {
    return `ANSWER CLASSIFICATION:
${JSON.stringify(classification)}

CURRENT QUESTION:
${currentQuestion}

Generate a short verbal response (max 12 words).

Rules:
- If greeting → acknowledge once, then continue
- If off-topic → redirect calmly
- If unclear → ask for clarification
- Do NOT repeat the same question verbatim

OUTPUT:
One short sentence only.`;
}

/**
 * TEMPLATE 4: Follow-Up Question Generation
 * Model: Gemini 3.0 Flash
 */
export function buildFollowUpPrompt(
    originalQuestion: string,
    candidateAnswer: string
): string {
    return `ORIGINAL QUESTION:
${originalQuestion}

CANDIDATE ANSWER:
${candidateAnswer}

Generate ONE follow-up question.

Rules:
- Do not repeat the original question
- Narrow the scope
- Focus on "how", "why", or "what broke"
- Under 15 words

OUTPUT:
Only the question.`;
}

/**
 * TEMPLATE 5: MCQ Generation
 * Model: Gemini 3.0 Flash
 */
export function buildMCQPrompt(
    skill: string,
    difficulty: 'easy' | 'medium' | 'hard'
): string {
    return `SKILL: ${skill}
DIFFICULTY: ${difficulty}

Generate one MCQ.

Rules:
- One correct option
- Practical, not theoretical
- No tricks

OUTPUT JSON:
{
  "question": "",
  "options": ["A", "B", "C", "D"],
  "correctIndex": 0,
  "explanation": ""
}`;
}

/**
 * TEMPLATE 6: Answer Evaluation & Scoring
 * Model: Gemini 3.0 Pro
 */
export function buildEvaluationPrompt(
    question: string,
    answer: string,
    relevantResumeSkills: string[]
): string {
    return `QUESTION:
${question}

ANSWER:
${answer}

RESUME CLAIMS:
${relevantResumeSkills.join(', ')}

Evaluate the answer.

OUTPUT JSON ONLY:
{
  "score": 0-100,
  "depth": 0-100,
  "clarity": 0-100,
  "accuracy": 0-100,
  "confidence": 0-100,
  "flags": ["vague", "overstated", "evasive"],
  "shouldFollowUp": true | false,
  "followUpReason": ""
}`;
}

/**
 * TEMPLATE 7: Final Interview Verdict
 * Model: Gemini 3.0 Pro
 */
export function buildVerdictPrompt(
    aggregatedScores: { overall: number; technical: number; communication: number },
    keyTranscripts: string[]
): string {
    return `INTERVIEW SUMMARY:
Overall Score: ${aggregatedScores.overall}
Technical Score: ${aggregatedScores.technical}
Communication Score: ${aggregatedScores.communication}

KEY ANSWERS:
${keyTranscripts.slice(0, 5).join('\n---\n')}

Give a hiring verdict.

OUTPUT JSON:
{
  "verdict": "HIRE" | "LEAN_HIRE" | "LEAN_NO_HIRE" | "NO_HIRE",
  "reasoning": ["point 1", "point 2", "point 3"]
}`;
}

// ==========================================
// Answer Classification Types
// ==========================================

export interface AnswerClassification {
    intent: 'ANSWER' | 'GREETING' | 'OFF_TOPIC' | 'CLARIFICATION' | 'NO_INPUT';
    relevanceScore: number;
    confidenceLevel: 'low' | 'medium' | 'high';
    isMeaningful: boolean;
}

// ==========================================
// Model Selection Helper
// ==========================================

export type GeminiTask =
    | 'question_generation'
    | 'answer_classification'
    | 'deviation_response'
    | 'follow_up'
    | 'mcq'
    | 'evaluation'
    | 'verdict';

export function getModelForTask(task: GeminiTask): 'gemini-3-pro-preview' | 'gemini-3-flash-preview' {
    const PRO_TASKS: GeminiTask[] = ['question_generation', 'evaluation', 'verdict'];
    return PRO_TASKS.includes(task) ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview';
}
