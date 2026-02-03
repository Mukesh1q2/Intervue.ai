const fs = require('fs');
const path = require('path');

const ROOT_DIR = "C:\\Users\\crypt\\Downloads\\Ai projects\\websites\\interview\\intervue-ai\\interview_questions-main";
const OUTPUT_FILE = "lib/data/question-bank.ts";

const ROLES = ['AI_Engineer', 'ML_Engineer', 'AI_Researcher', 'Data_Scientist', 'AI_Architect'];

function parseMarkdown(content) {
    const topicMatch = content.match(/## Topic: (.*)/);
    const questionMatch = content.match(/### Question\s*\n\s*> ([\s\S]*?)(?=\n\s*---)/);

    if (!topicMatch || !questionMatch) return null;

    return {
        topic: topicMatch[1].trim(),
        question: questionMatch[1].trim().replace(/\n>/g, ''), // clean blockquote
    };
}

const bank = {};

ROLES.forEach(role => {
    const dir = path.join(ROOT_DIR, role);
    if (!fs.existsSync(dir)) return;

    const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));
    const questions = [];

    files.forEach(file => {
        const content = fs.readFileSync(path.join(dir, file), 'utf-8');
        const parsed = parseMarkdown(content);
        if (parsed) {
            questions.push(parsed);
        }
    });

    // Convert folder name to nice Key
    const key = role.toUpperCase();
    bank[key] = {
        roleName: role.replace('_', ' '),
        interview: questions.map(q => q.question),
        topics: questions.map(q => q.topic)
    };
});

// Generate TypeScript Output
const tsContent = `
// AUTO-GENERATED from local repository
// Database of Interview Questions by Role

import { MCQQuestion } from '@/lib/types';

export interface RoleData {
    roleName: string;
    interview: string[];
    topics: string[];
    mcq: MCQQuestion[];
}

export const QUESTION_BANK: Record<string, RoleData> = ${JSON.stringify(bank, null, 2)};

// Hydrate fallbacks for MCQs (Using generic for now as repo lacks MCQs)
Object.keys(QUESTION_BANK).forEach(key => {
    QUESTION_BANK[key].mcq = [
        {
            id: '1',
            skill: QUESTION_BANK[key].roleName,
            difficulty: 'medium',
            question: 'What is the primary trade-off when increasing batch size in training?',
            options: [
                { id: 1, text: 'Faster convergence, less memory', is_correct: false },
                { id: 2, text: 'Faster epoch time, potentially poorer generalization', is_correct: true },
                { id: 3, text: 'Slower training, better generalization', is_correct: false },
                { id: 4, text: 'No impact on training dynamics', is_correct: false }
            ],
            correct_answer: 2,
            explanation: 'Larger batches utilize hardware better but can converge to sharp minima.',
            time_limit: 30
        },
        // Add more placeholders or generated ones
    ];
});
`;

console.log(tsContent);
