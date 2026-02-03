// ==========================================
// INTERVUE AI - Question Sequencer Service
// ==========================================
// Orchestrates the interview flow: question generation, follow-ups, phase transitions

import {
    InterviewPhase,
    InterviewQuestion,
    ResumeData,
    Answer,
    AnswerEvaluation,
    PHASE_ORCHESTRATOR_CONFIGS
} from '@/lib/types';

const PHASE_ORDER: InterviewPhase[] = [
    'INIT', 'INTRO', 'TECH_DEEP_DIVE', 'MCQ_ROUND', 'BAR_RAISER', 'EVALUATION', 'END'
];

export interface SequencerState {
    currentPhase: InterviewPhase;
    questions: InterviewQuestion[];
    answers: Answer[];
    questionsInCurrentPhase: number;
    followUpsForCurrentQuestion: number;
}

export interface SequencerDecision {
    action: 'ASK_QUESTION' | 'ASK_FOLLOW_UP' | 'TRANSITION_PHASE' | 'END_INTERVIEW' | 'GENERATE_REPORT';
    nextPhase?: InterviewPhase;
    reason: string;
}

export class QuestionSequencer {
    private resumeData: ResumeData;

    constructor(resumeData: ResumeData) {
        this.resumeData = resumeData;
    }

    /**
     * Decide what to do next based on current state and latest evaluation
     */
    getNextAction(
        state: SequencerState,
        latestEvaluation?: AnswerEvaluation
    ): SequencerDecision {
        const config = PHASE_ORCHESTRATOR_CONFIGS[state.currentPhase];

        // Skip non-question phases
        if (config.maxQuestions === 0) {
            if (state.currentPhase === 'INIT') {
                return { action: 'TRANSITION_PHASE', nextPhase: 'INTRO', reason: 'Starting interview' };
            }
            if (state.currentPhase === 'EVALUATION') {
                return { action: 'GENERATE_REPORT', reason: 'Evaluation phase - generate report' };
            }
            if (state.currentPhase === 'END') {
                return { action: 'END_INTERVIEW', reason: 'Interview complete' };
            }
        }

        // Check if we should follow up
        if (
            latestEvaluation?.should_follow_up &&
            state.followUpsForCurrentQuestion < config.maxFollowUpsPerQuestion &&
            state.questionsInCurrentPhase < config.maxQuestions
        ) {
            return {
                action: 'ASK_FOLLOW_UP',
                reason: latestEvaluation.follow_up_reason || 'Answer warrants deeper exploration'
            };
        }

        // Check if we should transition
        if (state.questionsInCurrentPhase >= config.minQuestions) {
            // Met minimum, check if at max or score-based transition
            if (state.questionsInCurrentPhase >= config.maxQuestions) {
                const nextPhase = this.getNextPhase(state.currentPhase);
                return {
                    action: 'TRANSITION_PHASE',
                    nextPhase,
                    reason: `Completed ${config.maxQuestions} questions in ${state.currentPhase}`
                };
            }

            // Between min and max - check evaluation quality
            if (latestEvaluation && latestEvaluation.score >= 70 && !latestEvaluation.should_follow_up) {
                // Good answer, can move on
                const nextPhase = this.getNextPhase(state.currentPhase);
                return {
                    action: 'TRANSITION_PHASE',
                    nextPhase,
                    reason: 'Strong performance, advancing phase'
                };
            }
        }

        // Default: ask another question
        return { action: 'ASK_QUESTION', reason: 'Continue current phase' };
    }

    /**
     * Get next phase in sequence
     */
    private getNextPhase(current: InterviewPhase): InterviewPhase {
        const currentIndex = PHASE_ORDER.indexOf(current);
        if (currentIndex < PHASE_ORDER.length - 1) {
            return PHASE_ORDER[currentIndex + 1];
        }
        return 'END';
    }

    /**
     * Generate context string for Gemini prompts
     */
    getQuestionContext(state: SequencerState): string {
        const recentQuestions = state.questions.slice(-3).map(q => q.content).join('\n- ');
        const recentAnswers = state.answers.slice(-3).map(a => a.content.substring(0, 100)).join('\n- ');

        return `
PHASE: ${state.currentPhase}
QUESTIONS ASKED THIS PHASE: ${state.questionsInCurrentPhase}
RECENT QUESTIONS:
- ${recentQuestions || 'None yet'}
CANDIDATE'S RECENT ANSWERS (truncated):
- ${recentAnswers || 'None yet'}
CANDIDATE SKILLS: ${this.resumeData.skills.languages.slice(0, 5).join(', ')}
CANDIDATE EXPERIENCE: ${this.resumeData.experience[0]?.role || 'Unknown'} at ${this.resumeData.experience[0]?.company || 'Unknown'}
    `.trim();
    }

    /**
     * Create a new question object
     */
    createQuestion(
        phase: InterviewPhase,
        type: InterviewQuestion['type'],
        content: string,
        parentId?: string
    ): InterviewQuestion {
        return {
            id: crypto.randomUUID(),
            phase,
            type,
            content,
            difficulty: 'medium',
            parentQuestionId: parentId,
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Create an answer object with evaluation
     */
    createAnswer(
        questionId: string,
        content: string,
        phase: InterviewPhase,
        evaluation: AnswerEvaluation
    ): Answer {
        return {
            id: crypto.randomUUID(),
            question_id: questionId,
            question_type: 'open_ended',
            content,
            duration: 0, // TODO: Track actual duration
            timestamp: new Date().toISOString(),
            phase,
            evaluation
        };
    }
}

// Singleton factory
let sequencerInstance: QuestionSequencer | null = null;

export function getQuestionSequencer(resumeData?: ResumeData): QuestionSequencer {
    if (!sequencerInstance && resumeData) {
        sequencerInstance = new QuestionSequencer(resumeData);
    }
    if (!sequencerInstance) {
        throw new Error('QuestionSequencer not initialized. Provide resumeData first.');
    }
    return sequencerInstance;
}

export function resetQuestionSequencer(): void {
    sequencerInstance = null;
}
