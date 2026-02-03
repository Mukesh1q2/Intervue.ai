
import { UtteranceType } from './utterance-classifier';

export type DialogueAction =
    | 'WAIT'                 // Do nothing, keep listening
    | 'REPLY_GREETING'       // "Yes, I can hear you."
    | 'REPEAT_QUESTION'      // Speak current question again
    | 'REPHRASE_QUESTION'    // Ask AI to rephrase
    | 'EVALUATE_ANSWER'      // Send to Gemini for evaluation
    | 'PROMPT_CONTINUE'      // "Take your time..."
    | 'SKIP_QUESTION'        // Move to next
    | 'WAIT_FOR_MORE'        // Explicit wait state
    | 'ASK_CLARIFICATION'    // "Could you clarify?"
    | 'IGNORE_NOISE';        // Explicit ignore

export interface DialogueState {
    currentQuestionId: string | null;
    retryCount: number;
    lastUtteranceType: UtteranceType | null;
    silencePromptCount: number;
}

export interface DialogueConfig {
    maxRetries?: number;
    silenceTimeoutMs?: number;
    minWordCount?: number;
}

export class DialogueController {
    private state: DialogueState = {
        currentQuestionId: null,
        retryCount: 0,
        lastUtteranceType: null,
        silencePromptCount: 0
    };
    private config: DialogueConfig;

    constructor(config: DialogueConfig = {}) {
        this.config = {
            maxRetries: 2,
            silenceTimeoutMs: 3000,
            minWordCount: 2,
            ...config
        };
    }

    reset(questionId?: string) {
        this.state = {
            currentQuestionId: questionId === undefined ? null : questionId,
            retryCount: 0,
            lastUtteranceType: null,
            silencePromptCount: 0
        };
    }

    processUtterance(type: UtteranceType, questionId?: string): DialogueAction {
        // New question detection
        if (questionId && questionId !== this.state.currentQuestionId) {
            this.reset(questionId);
        }

        this.state.lastUtteranceType = type;

        switch (type) {
            case 'GREETING':
                // If greeted, just acknowledge and repeat question
                return 'REPLY_GREETING';

            case 'CLARIFICATION':
                this.state.retryCount++;
                if (this.state.retryCount >= 2) {
                    // Too many retries, rephrase
                    return 'REPHRASE_QUESTION';
                }
                return 'REPEAT_QUESTION';

            case 'CONFUSION':
                // If confuse, maybe offer a hint or skip? For now, rephrase.
                return 'REPHRASE_QUESTION';

            case 'ANSWER':
                // Good answer, proceed to evaluate
                return 'EVALUATE_ANSWER';

            case 'SILENCE':
                // Silence detected externally (by VAD)
                return this.handleSilence();

            case 'NOISE':
            case 'INTERRUPTION':
                return 'IGNORE_NOISE';

            case 'AGREEMENT':
                // "Okay" -> "Great, [Repeat Question]"
                return 'WAIT'; // Usually part of a stream, or wait for actual answer

            default:
                return 'WAIT';
        }
    }

    handleSilence(): DialogueAction {
        this.state.silencePromptCount++;
        if (this.state.silencePromptCount <= 1) {
            return 'PROMPT_CONTINUE';
        }
        return 'WAIT_FOR_MORE';
    }

    // Get Suggested Prompt
    getSystemReply(action: DialogueAction): string | null {
        switch (action) {
            case 'REPLY_GREETING': return "Yes, I can hear you clearly. Let's continue.";
            case 'PROMPT_CONTINUE': return "Take your time, I'm listening.";
            case 'REPHRASE_QUESTION': return "Let me put it another way.";
            case 'ASK_CLARIFICATION': return "Could you clarify that?";
            default: return null;
        }
    }
}
