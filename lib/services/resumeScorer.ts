// Resume Quality Scoring Service
// Analyzes resume content and provides actionable feedback

import { ResumeData } from '../types';

export interface ScoreCategory {
    name: string;
    score: number; // 0-100
    weight: number; // percentage weight
    suggestions: string[];
    status: 'excellent' | 'good' | 'needs-work' | 'poor';
}

export interface ResumeScore {
    totalScore: number;
    categories: ScoreCategory[];
    topSuggestions: string[];
    atsCompatible: boolean;
}

// Action verbs that improve resume quality (Expanded for Corporate/Executive)
const ACTION_VERBS = [
    'achieved', 'built', 'created', 'delivered', 'developed', 'drove', 'engineered',
    'established', 'generated', 'implemented', 'improved', 'increased', 'launched',
    'led', 'managed', 'optimized', 'pioneered', 'redesigned', 'reduced', 'scaled',
    'spearheaded', 'streamlined', 'transformed', 'architected', 'automated',
    'orchestrated', 'envisioned', 'conceptualized', 'strategized', 'executed',
    'consolidated', 'maximized', 'minimized', 'revitalized', 'modernized'
];

// Quantified words that indicate measurable achievements (Enhanced Regex)
const QUANTIFIED_PATTERNS = [
    /\d+%/,
    /\$\d+/,
    /\d+\+/,
    /\d+x/,
    /\d+ (users|clients|customers|teams|projects|engineers|developers)/i,
    /increased .* by \d+/i,
    /reduced .* by \d+/i,
    /saved .* \d+/i,
    /grew .* \d+/i,
    /latency .* \d+ms/i,
    /throughput .* \d+/i,
    /revenue .* \$\d+/i
];

function getStatus(score: number): ScoreCategory['status'] {
    if (score >= 85) return 'excellent';
    if (score >= 70) return 'good';
    if (score >= 50) return 'needs-work';
    return 'poor';
}

function scoreContent(data: ResumeData): ScoreCategory {
    const suggestions: string[] = [];
    let score = 100;

    const allText = [
        data.profile.summary,
        ...data.experience.flatMap(e => [e.description, ...e.achievements]),
        ...data.projects?.map(p => p.description) || [],
    ].join(' ').toLowerCase();

    // Check for action verbs
    const actionVerbCount = ACTION_VERBS.filter(verb =>
        allText.includes(verb.toLowerCase())
    ).length;

    if (actionVerbCount < 5) {
        score -= 15;
        suggestions.push('Add more action verbs (achieved, built, led, optimized) to strengthen impact');
    }

    // Check for quantified achievements
    const quantifiedCount = QUANTIFIED_PATTERNS.filter(pattern =>
        pattern.test(allText)
    ).length;

    if (quantifiedCount < 3) {
        score -= 20;
        suggestions.push('Add metrics and numbers to quantify your achievements (%, $, users)');
    }

    // Check summary length
    const summaryWords = data.profile.summary.split(/\s+/).length;
    if (summaryWords < 20) {
        score -= 10;
        suggestions.push('Expand your summary to 2-3 sentences highlighting key strengths');
    } else if (summaryWords > 100) {
        score -= 5;
        suggestions.push('Shorten your summary to 2-3 impactful sentences');
    }

    // Check achievements per experience
    const avgAchievements = data.experience.reduce((sum, exp) =>
        sum + exp.achievements.length, 0
    ) / Math.max(data.experience.length, 1);

    if (avgAchievements < 2) {
        score -= 15;
        suggestions.push('Add 3-5 achievements per role to showcase your impact');
    }

    return {
        name: 'Content Quality',
        score: Math.max(0, score),
        weight: 30,
        suggestions,
        status: getStatus(Math.max(0, score)),
    };
}

function scoreStructure(data: ResumeData): ScoreCategory {
    const suggestions: string[] = [];
    let score = 100;

    // Check required sections
    if (!data.profile.summary || data.profile.summary.length < 50) {
        score -= 15;
        suggestions.push('Add a professional summary at the top of your resume');
    }

    if (data.experience.length === 0) {
        score -= 25;
        suggestions.push('Add your work experience with detailed achievements');
    }

    if ((data.education || []).length === 0) {
        score -= 10;
        suggestions.push('Include your educational background');
    }

    const totalSkills = [
        ...data.skills.languages,
        ...data.skills.frameworks,
        ...data.skills.tools,
    ].length;

    if (totalSkills < 5) {
        score -= 15;
        suggestions.push('Add more relevant technical skills (aim for 8-15)');
    } else if (totalSkills > 25) {
        score -= 5;
        suggestions.push('Focus on most relevant skills - too many can dilute impact');
    }

    // Check contact info
    if (!data.profile.email) {
        score -= 20;
        suggestions.push('Add your email address for contact');
    }

    if (!data.profile.phone && !data.profile.linkedin) {
        score -= 10;
        suggestions.push('Add phone number or LinkedIn for additional contact options');
    }

    return {
        name: 'Structure & Completeness',
        score: Math.max(0, score),
        weight: 20,
        suggestions,
        status: getStatus(Math.max(0, score)),
    };
}

function scoreATS(data: ResumeData): ScoreCategory {
    const suggestions: string[] = [];
    let score = 100;

    // Check for standard section names (ATS friendly)
    const hasStandardSections =
        data.experience.length > 0 &&
        (data.education || []).length > 0;

    if (!hasStandardSections) {
        score -= 15;
        suggestions.push('Use standard section headers (Experience, Education, Skills)');
    }

    // Check date formats
    const datePattern = /\d{2}\/\d{4}|\d{4}|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec/i;
    const experienceDatesValid = data.experience.every(exp =>
        datePattern.test(exp.start_date) &&
        (exp.current || datePattern.test(exp.end_date))
    );

    if (!experienceDatesValid && data.experience.length > 0) {
        score -= 10;
        suggestions.push('Use consistent date formats (MM/YYYY or Month YYYY)');
    }

    // Check for special characters that might break ATS
    const allText = JSON.stringify(data);
    if (/[«»•▪◦]/.test(allText)) {
        score -= 5;
        suggestions.push('Avoid special bullet characters - use standard dashes or bullets');
    }

    // Check title clarity
    if (data.profile.title.length < 3) {
        score -= 15;
        suggestions.push('Add a clear job title that matches your target role');
    }

    // Keyword density check
    const skillKeywords = [
        ...data.skills.languages,
        ...data.skills.frameworks,
        ...data.skills.tools,
    ].map(s => s.toLowerCase());

    const experienceText = data.experience
        .flatMap(e => [e.description, ...e.achievements])
        .join(' ')
        .toLowerCase();

    const keywordsInExperience = skillKeywords.filter(kw =>
        experienceText.includes(kw.toLowerCase())
    ).length;

    const keywordRatio = keywordsInExperience / Math.max(skillKeywords.length, 1);

    if (keywordRatio < 0.3) {
        score -= 15;
        suggestions.push('Use your listed skills in your experience descriptions for better ATS matching');
    }

    return {
        name: 'ATS Compatibility',
        score: Math.max(0, score),
        weight: 25,
        suggestions,
        status: getStatus(Math.max(0, score)),
    };
}

function scoreReadability(data: ResumeData): ScoreCategory {
    const suggestions: string[] = [];
    let score = 100;

    // Check for overly long sentences in achievements
    const longAchievements = data.experience.flatMap(e => e.achievements)
        .filter(a => a.split(/\s+/).length > 25);

    if (longAchievements.length > 2) {
        score -= 15;
        suggestions.push('Shorten long bullet points to 15-20 words for better readability');
    }

    // Check for jargon overload
    const jargonPatterns = /synergy|leverage|paradigm|holistic|ecosystem/gi;
    const allText = JSON.stringify(data);
    if ((allText.match(jargonPatterns) || []).length > 3) {
        score -= 10;
        suggestions.push('Reduce buzzwords and jargon - use clear, specific language');
    }

    // Check experience descriptions are present
    const emptyDescriptions = data.experience.filter(e =>
        !e.description || e.description.length < 10
    );

    if (emptyDescriptions.length > 0) {
        score -= 10;
        suggestions.push('Add brief role descriptions for each position');
    }

    return {
        name: 'Readability',
        score: Math.max(0, score),
        weight: 15,
        suggestions,
        status: getStatus(Math.max(0, score)),
    };
}

function scoreImpact(data: ResumeData): ScoreCategory {
    const suggestions: string[] = [];
    let score = 100;

    // Check for impact metrics in achievements
    const allAchievements = data.experience.flatMap(e => e.achievements);
    const impactfulAchievements = allAchievements.filter(a =>
        /\d+%|\$\d+|increased|improved|grew|reduced|saved|delivered|launched/i.test(a)
    );

    const impactRatio = impactfulAchievements.length / Math.max(allAchievements.length, 1);

    if (impactRatio < 0.5) {
        score -= 20;
        suggestions.push('Show more measurable results (grew revenue 25%, reduced costs by $50K)');
    }

    // Check for leadership indicators
    const leadershipIndicators = /led|managed|mentored|supervised|directed|coordinated team/i;
    const hasLeadership = allAchievements.some(a => leadershipIndicators.test(a));

    if (!hasLeadership && data.experience.length >= 2) {
        score -= 10;
        suggestions.push('Highlight leadership or mentoring experience if applicable');
    }

    // Check career progression
    const titles = data.experience.map(e => e.role.toLowerCase());
    const seniorityIndicators = /senior|lead|principal|manager|director|head|chief/i;
    const hasSeniority = titles.some(t => seniorityIndicators.test(t));

    if (!hasSeniority && data.experience.length >= 3) {
        // Only suggest if they have multiple roles
        suggestions.push('Highlight progression in seniority or responsibilities');
        score -= 5;
    }

    return {
        name: 'Impact & Results',
        score: Math.max(0, score),
        weight: 10,
        suggestions,
        status: getStatus(Math.max(0, score)),
    };
}

export function scoreResume(data: ResumeData): ResumeScore {
    const categories: ScoreCategory[] = [
        scoreContent(data),
        scoreStructure(data),
        scoreATS(data),
        scoreReadability(data),
        scoreImpact(data),
    ];

    // Calculate weighted total
    const totalScore = Math.round(
        categories.reduce((sum, cat) => sum + (cat.score * cat.weight / 100), 0)
    );

    // Get top suggestions (priority order)
    const allSuggestions = categories
        .sort((a, b) => a.score - b.score) // Worst first
        .flatMap(cat => cat.suggestions);

    const topSuggestions = allSuggestions.slice(0, 5);

    // ATS compatible if score > 70
    const atsCategory = categories.find(c => c.name === 'ATS Compatibility');
    const atsCompatible = (atsCategory?.score || 0) >= 70;

    return {
        totalScore,
        categories,
        topSuggestions,
        atsCompatible,
    };
}
