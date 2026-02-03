
export type UtteranceType =
    | 'GREETING'
    | 'ANSWER'
    | 'CLARIFICATION'
    | 'CONFUSION'
    | 'NOISE'
    | 'INTERRUPTION'
    | 'SILENCE'
    | 'AGREEMENT';

export interface ClassificationResult {
    type: UtteranceType;
    confidence: number;
    reason: string;
}

export function classifyUtterance(text: string, sttConfidence: number = 1.0): ClassificationResult {
    const cleanText = text.trim().toLowerCase();
    const wordCount = cleanText.split(/\s+/).length;

    // 1. Check for NOISE / Empty
    if (!cleanText || wordCount === 0) {
        return { type: 'SILENCE', confidence: 1.0, reason: 'Empty text' };
    }

    // 2. Check for GREETINGS (Short, specific words)
    const greetingPatterns = ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'can you hear me', 'am i audible', 'testing'];
    if (wordCount <= 6 && greetingPatterns.some(p => cleanText.includes(p))) {
        return { type: 'GREETING', confidence: 0.9, reason: 'Greeting detected' };
    }

    // 3. Check for CLARIFICATION (Asking to repeat/explain)
    const clarificationPatterns = [
        'repeat', 'say that again', 'didn\'t hear', 'pardon', 'come again', 'what was that',
        'didn\'t catch', 'what do you mean', 'could you explain', 'elaborate'
    ];
    if (clarificationPatterns.some(p => cleanText.includes(p))) {
        return { type: 'CLARIFICATION', confidence: 0.95, reason: 'User asked for clarification' };
    }

    // 4. Check for CONFUSION
    const confusionPatterns = ['i don\'t know', 'no idea', 'not sure', 'unsure', 'skip', 'pass'];
    if (wordCount <= 8 && confusionPatterns.some(p => cleanText.includes(p))) {
        return { type: 'CONFUSION', confidence: 0.9, reason: 'User expressed confusion' };
    }

    // 5. Check for AGREEMENT (Short yes/ok)
    const agreementPatterns = ['yes', 'yeah', 'okay', 'sure', 'alright', 'go ahead', 'ready'];
    if (wordCount <= 3 && agreementPatterns.includes(cleanText)) {
        return { type: 'AGREEMENT', confidence: 0.8, reason: 'User agreed' };
    }

    // 6. DEFAULT to ANSWER (if sufficient length)
    if (wordCount >= 2) {
        return { type: 'ANSWER', confidence: 0.8, reason: 'Standard response detected' };
    }

    // 7. Fallback to Noise if very short and unknown
    return { type: 'NOISE', confidence: 0.5, reason: 'Too short to classify' };
}
