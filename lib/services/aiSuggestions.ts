// AI Content Suggestions Service
// Uses Gemini to improve resume bullet points and content

export interface ContentSuggestion {
    original: string;
    improved: string;
    type: 'quantified' | 'action-verb' | 'shortened' | 'expanded';
    reasoning: string;
}

export interface SuggestionRequest {
    text: string;
    type: 'achievement' | 'summary' | 'skill';
    context?: string; // Role or section context
}

// Improve achievement bullet point
export async function improveAchievement(
    achievement: string,
    context?: { role?: string; company?: string }
): Promise<ContentSuggestion | null> {
    try {
        const prompt = `You are an expert resume writer. Improve this resume achievement bullet point to be more impactful.

Current achievement: "${achievement}"
${context?.role ? `Role: ${context.role}` : ''}
${context?.company ? `Company: ${context.company}` : ''}

Rules:
1. Start with a strong action verb (e.g., Spearheaded, Architected, Drove, Pioneered)
2. Include specific metrics if possible (%, $, numbers)
3. Keep it concise (15-25 words)
4. Focus on business impact and results
5. Avoid jargon and buzzwords

Respond ONLY with a JSON object in this exact format:
{
  "improved": "the improved bullet point",
  "type": "quantified" or "action-verb" or "shortened",
  "reasoning": "brief explanation of changes"
}`;

        const response = await fetch('/api/ai/suggest', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt }),
        });

        if (!response.ok) {
            // Fallback to local improvement
            return localImproveAchievement(achievement);
        }

        const data = await response.json();
        if (!data.success || !data.suggestion) {
            return localImproveAchievement(achievement);
        }

        return {
            original: achievement,
            improved: data.suggestion.improved,
            type: data.suggestion.type,
            reasoning: data.suggestion.reasoning,
        };
    } catch (error) {
        console.error('AI suggestion failed:', error);
        return localImproveAchievement(achievement);
    }
}

// Local fallback improvement (no API needed)
function localImproveAchievement(achievement: string): ContentSuggestion {
    const original = achievement.trim();
    let improved = original;
    let type: ContentSuggestion['type'] = 'action-verb';
    let reasoning = '';

    // Weak starter verbs to replace
    const weakStarters: Record<string, string> = {
        'helped': 'Contributed to',
        'worked on': 'Developed',
        'was responsible for': 'Led',
        'assisted with': 'Supported',
        'did': 'Executed',
        'made': 'Created',
        'used': 'Leveraged',
        'got': 'Achieved',
    };

    // Strong action verbs to suggest
    const strongVerbs = [
        'Spearheaded', 'Architected', 'Pioneered', 'Orchestrated',
        'Engineered', 'Transformed', 'Accelerated', 'Streamlined',
        'Optimized', 'Launched', 'Delivered', 'Drove'
    ];

    // Check if starts with weak verb
    const lowerAchievement = original.toLowerCase();
    for (const [weak, replacement] of Object.entries(weakStarters)) {
        if (lowerAchievement.startsWith(weak)) {
            improved = replacement + original.slice(weak.length);
            reasoning = `Replaced weak starter "${weak}" with stronger "${replacement}"`;
            break;
        }
    }

    // If no improvement yet, check if missing action verb at start
    if (improved === original) {
        const firstWord = original.split(' ')[0];
        const isVerb = /^[A-Z][a-z]+(ed|ing|s)?$/.test(firstWord);

        if (!isVerb) {
            // Add action verb based on content
            if (/code|develop|build|creat/i.test(original)) {
                improved = `Developed ${original.charAt(0).toLowerCase() + original.slice(1)}`;
                reasoning = 'Added action verb "Developed" to start';
            } else if (/team|lead|manage/i.test(original)) {
                improved = `Led ${original.charAt(0).toLowerCase() + original.slice(1)}`;
                reasoning = 'Added action verb "Led" to start';
            } else if (/improv|optim|enhanc/i.test(original)) {
                improved = `Optimized ${original.charAt(0).toLowerCase() + original.slice(1)}`;
                reasoning = 'Added action verb "Optimized" to start';
            }
        }
    }

    // Check if too long (shorten)
    const words = improved.split(' ');
    if (words.length > 30) {
        improved = words.slice(0, 25).join(' ') + '...';
        type = 'shortened';
        reasoning = 'Shortened for better readability (was too long)';
    }

    // If still no change, suggest adding metrics
    if (improved === original) {
        reasoning = 'Consider adding specific metrics (%, $, numbers) to quantify impact';
        type = 'quantified';
    }

    return {
        original,
        improved,
        type,
        reasoning: reasoning || 'Minor improvements applied',
    };
}

// Improve professional summary
export async function improveSummary(
    summary: string,
    profile?: { title?: string; yearsExp?: number }
): Promise<ContentSuggestion | null> {
    try {
        const prompt = `Improve this professional resume summary to be more impactful:

Current summary: "${summary}"
${profile?.title ? `Target role: ${profile.title}` : ''}

Rules:
1. Keep to 2-3 sentences (40-60 words)
2. Start with years of experience or seniority level
3. Highlight top 2-3 skills/achievements
4. End with value proposition
5. Avoid first person (I, my, me)

Respond ONLY with JSON: { "improved": "...", "type": "expanded", "reasoning": "..." }`;

        const response = await fetch('/api/ai/suggest', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt }),
        });

        if (!response.ok) {
            return localImproveSummary(summary);
        }

        const data = await response.json();
        return {
            original: summary,
            improved: data.suggestion?.improved || summary,
            type: 'expanded',
            reasoning: data.suggestion?.reasoning || 'Improved clarity and impact',
        };
    } catch (error) {
        return localImproveSummary(summary);
    }
}

function localImproveSummary(summary: string): ContentSuggestion {
    let improved = summary;

    // Remove first person
    improved = improved.replace(/\bI\b/g, '');
    improved = improved.replace(/\bmy\b/gi, '');
    improved = improved.replace(/\bme\b/g, '');

    // Clean up double spaces
    improved = improved.replace(/\s+/g, ' ').trim();

    return {
        original: summary,
        improved,
        type: 'expanded',
        reasoning: 'Removed first-person pronouns for professional tone',
    };
}
