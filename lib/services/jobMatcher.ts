// Job Description Matcher Service
// Extracts keywords from job descriptions and compares against resume

import { ResumeData } from '../types';

export interface JobMatchResult {
    matchPercentage: number;
    matchedKeywords: string[];
    missingKeywords: string[];
    suggestions: MatchSuggestion[];
    strengthAreas: string[];
    gapAreas: string[];
}

export interface MatchSuggestion {
    keyword: string;
    section: 'skills' | 'experience' | 'summary';
    suggestion: string;
}

// Common tech keywords categorized
const TECH_KEYWORDS: Record<string, string[]> = {
    languages: ['python', 'javascript', 'typescript', 'java', 'c++', 'c#', 'go', 'rust', 'ruby', 'php', 'swift', 'kotlin', 'scala', 'r', 'sql'],
    frameworks: ['react', 'angular', 'vue', 'next.js', 'node.js', 'express', 'django', 'flask', 'fastapi', 'spring', 'rails', '.net', 'laravel'],
    cloud: ['aws', 'azure', 'gcp', 'google cloud', 'kubernetes', 'docker', 'terraform', 'jenkins', 'ci/cd', 'devops'],
    databases: ['postgresql', 'mysql', 'mongodb', 'redis', 'elasticsearch', 'dynamodb', 'cassandra', 'oracle'],
    ai_ml: ['machine learning', 'deep learning', 'nlp', 'computer vision', 'tensorflow', 'pytorch', 'llm', 'generative ai', 'openai', 'langchain', 'rag'],
    soft_skills: ['leadership', 'communication', 'collaboration', 'problem-solving', 'analytical', 'mentoring', 'agile', 'scrum'],
};

// Extract keywords from job description
function extractKeywords(jobDescription: string): string[] {
    const text = jobDescription.toLowerCase();
    const keywords: Set<string> = new Set();

    // Extract known tech keywords
    Object.values(TECH_KEYWORDS).flat().forEach(keyword => {
        if (text.includes(keyword.toLowerCase())) {
            keywords.add(keyword.toLowerCase());
        }
    });

    // Extract years of experience patterns
    const expPatterns = text.match(/\d+\+?\s*years?/gi) || [];
    expPatterns.forEach(p => keywords.add(p.toLowerCase()));

    // Extract degree requirements
    const degrees = ['bachelor', 'master', 'phd', 'b.s.', 'm.s.', 'b.tech', 'm.tech'];
    degrees.forEach(deg => {
        if (text.includes(deg)) keywords.add(deg);
    });

    // Extract action-oriented requirements
    const actionPatterns = /(?:experience (?:with|in)|knowledge of|proficiency in|expertise in|familiar with)\s+([a-z\s\-\.]+?)(?:,|\.|and|or|;|\n)/gi;
    let match;
    while ((match = actionPatterns.exec(text)) !== null) {
        const extracted = match[1].trim().toLowerCase();
        if (extracted.length > 2 && extracted.length < 30) {
            keywords.add(extracted);
        }
    }

    return Array.from(keywords);
}

// Get all keywords from resume
function getResumeKeywords(data: ResumeData): Set<string> {
    const keywords: Set<string> = new Set();

    // Profile
    keywords.add(data.profile.title.toLowerCase());
    data.profile.summary.toLowerCase().split(/\s+/).forEach(w => {
        if (w.length > 3) keywords.add(w);
    });

    // Skills
    [...data.skills.languages, ...data.skills.frameworks, ...data.skills.tools,
    ...data.skills.databases, ...data.skills.cloud, ...data.skills.ml_ai,
    ...data.skills.devops].forEach(skill => {
        keywords.add(skill.toLowerCase());
    });

    // Experience
    data.experience.forEach(exp => {
        keywords.add(exp.role.toLowerCase());
        exp.tech_stack.forEach(tech => keywords.add(tech.toLowerCase()));
        exp.achievements.forEach(ach => {
            ach.toLowerCase().split(/\s+/).forEach(w => {
                if (w.length > 3) keywords.add(w);
            });
        });
    });

    // Education
    (data.education || []).forEach(edu => {
        keywords.add(edu.degree.toLowerCase());
        if (edu.field) keywords.add(edu.field.toLowerCase());
    });

    return keywords;
}

// Find which section a keyword should go in
function suggestSection(keyword: string): 'skills' | 'experience' | 'summary' {
    const lowerKeyword = keyword.toLowerCase();

    // Tech keywords go to skills
    const allTechKeywords = [...TECH_KEYWORDS.languages, ...TECH_KEYWORDS.frameworks,
    ...TECH_KEYWORDS.cloud, ...TECH_KEYWORDS.databases,
    ...TECH_KEYWORDS.ai_ml];
    if (allTechKeywords.some(tk => lowerKeyword.includes(tk))) {
        return 'skills';
    }

    // Soft skills and experience patterns go to experience
    if (TECH_KEYWORDS.soft_skills.some(ss => lowerKeyword.includes(ss))) {
        return 'experience';
    }

    // Years of experience patterns
    if (/\d+\s*years?/.test(lowerKeyword)) {
        return 'summary';
    }

    return 'experience';
}

// Generate suggestion for a missing keyword
function generateSuggestion(keyword: string, section: 'skills' | 'experience' | 'summary'): string {
    switch (section) {
        case 'skills':
            return `Add "${keyword}" to your skills section if you have experience with it`;
        case 'experience':
            return `Mention "${keyword}" in your work experience achievements`;
        case 'summary':
            return `Highlight "${keyword}" in your professional summary`;
        default:
            return `Consider adding "${keyword}" to your resume`;
    }
}

// Main matching function
export function matchJobDescription(data: ResumeData, jobDescription: string): JobMatchResult {
    if (!jobDescription.trim()) {
        return {
            matchPercentage: 0,
            matchedKeywords: [],
            missingKeywords: [],
            suggestions: [],
            strengthAreas: [],
            gapAreas: [],
        };
    }

    const jdKeywords = extractKeywords(jobDescription);
    const resumeKeywords = getResumeKeywords(data);

    const matchedKeywords: string[] = [];
    const missingKeywords: string[] = [];

    jdKeywords.forEach(keyword => {
        // Check if resume contains this keyword or similar
        const found = Array.from(resumeKeywords).some(rk =>
            rk.includes(keyword) || keyword.includes(rk)
        );

        if (found) {
            matchedKeywords.push(keyword);
        } else {
            missingKeywords.push(keyword);
        }
    });

    // Calculate match percentage
    const matchPercentage = jdKeywords.length > 0
        ? Math.round((matchedKeywords.length / jdKeywords.length) * 100)
        : 0;

    // Generate suggestions for missing keywords
    const suggestions: MatchSuggestion[] = missingKeywords.slice(0, 10).map(keyword => {
        const section = suggestSection(keyword);
        return {
            keyword,
            section,
            suggestion: generateSuggestion(keyword, section),
        };
    });

    // Identify strength and gap areas
    const strengthAreas: string[] = [];
    const gapAreas: string[] = [];

    Object.entries(TECH_KEYWORDS).forEach(([category, keywords]) => {
        const categoryMatched = keywords.filter(k => matchedKeywords.includes(k.toLowerCase()));
        const categoryMissing = keywords.filter(k => missingKeywords.includes(k.toLowerCase()));

        if (categoryMatched.length > categoryMissing.length && categoryMatched.length > 0) {
            strengthAreas.push(category.replace('_', ' '));
        } else if (categoryMissing.length > 0) {
            gapAreas.push(category.replace('_', ' '));
        }
    });

    return {
        matchPercentage,
        matchedKeywords,
        missingKeywords,
        suggestions,
        strengthAreas: strengthAreas.slice(0, 3),
        gapAreas: gapAreas.slice(0, 3),
    };
}
