'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FileText,
    Sparkles,
    Copy,
    Check,
    Loader2,
    ChevronDown,
    ChevronUp,
    Download,
    RefreshCw
} from 'lucide-react';
import { useResumeStore } from '@/lib/store';
import { cn } from '@/lib/utils';

type ToneOption = 'professional' | 'enthusiastic' | 'concise';

const TONE_OPTIONS: { id: ToneOption; label: string; description: string }[] = [
    { id: 'professional', label: 'Professional', description: 'Formal and polished' },
    { id: 'enthusiastic', label: 'Enthusiastic', description: 'Energetic and passionate' },
    { id: 'concise', label: 'Concise', description: 'Short and direct' },
];

export default function CoverLetterGenerator() {
    const { resumeData } = useResumeStore();
    const [isExpanded, setIsExpanded] = useState(false);
    const [jobDescription, setJobDescription] = useState('');
    const [companyName, setCompanyName] = useState('');
    const [tone, setTone] = useState<ToneOption>('professional');
    const [coverLetter, setCoverLetter] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [copied, setCopied] = useState(false);

    const generateCoverLetter = async () => {
        if (!resumeData || !jobDescription.trim()) return;

        setIsGenerating(true);
        setCoverLetter('');

        try {
            const prompt = `Generate a ${tone} cover letter for the following:

CANDIDATE PROFILE:
- Name: ${resumeData.profile.name}
- Current Title: ${resumeData.profile.title}
- Summary: ${resumeData.profile.summary}
- Key Skills: ${[...resumeData.skills.languages, ...resumeData.skills.frameworks].slice(0, 10).join(', ')}
- Recent Experience: ${resumeData.experience[0]?.role} at ${resumeData.experience[0]?.company}

${companyName ? `TARGET COMPANY: ${companyName}` : ''}

JOB DESCRIPTION:
${jobDescription}

INSTRUCTIONS:
1. Write a compelling cover letter (250-350 words)
2. Tone: ${tone === 'professional' ? 'Formal, polished, and confident' : tone === 'enthusiastic' ? 'Energetic, passionate, and excited' : 'Brief, direct, and impactful'}
3. Highlight relevant skills that match the job description
4. Include specific achievements from their experience
5. Show genuine interest in the company/role
6. End with a clear call to action
7. Do NOT include placeholder text like [Company Name] - use actual values or omit
8. Format with proper paragraphs

Return ONLY the cover letter text, no additional commentary.`;

            const response = await fetch('/api/ai/suggest', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt }),
            });

            if (!response.ok) {
                throw new Error('Failed to generate cover letter');
            }

            const data = await response.json();

            if (data.success && data.suggestion) {
                // Handle different response formats
                const letter = typeof data.suggestion === 'string'
                    ? data.suggestion
                    : data.suggestion.improved || data.suggestion.text || JSON.stringify(data.suggestion);
                setCoverLetter(letter);
            } else {
                // Fallback template
                setCoverLetter(generateFallbackLetter());
            }
        } catch (error) {
            console.error('Cover letter generation error:', error);
            setCoverLetter(generateFallbackLetter());
        } finally {
            setIsGenerating(false);
        }
    };

    const generateFallbackLetter = () => {
        const name = resumeData?.profile.name || 'Candidate';
        const title = resumeData?.profile.title || 'Professional';
        const company = companyName || 'your company';

        return `Dear Hiring Manager,

I am writing to express my strong interest in the position at ${company}. As a ${title} with a proven track record of delivering impactful results, I am confident that my skills and experience align well with your requirements.

${resumeData?.profile.summary || 'Throughout my career, I have developed expertise in building scalable solutions and driving measurable outcomes.'}

My key qualifications include:
${resumeData?.skills.languages.slice(0, 3).map(s => `• Proficiency in ${s}`).join('\n') || '• Technical expertise\n• Problem-solving abilities\n• Strong communication skills'}

I am particularly drawn to this opportunity because it allows me to leverage my experience while contributing to meaningful projects. I am excited about the possibility of bringing my skills to your team.

Thank you for considering my application. I would welcome the opportunity to discuss how my background can contribute to your team's success.

Best regards,
${name}`;
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(coverLetter);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const downloadAsText = () => {
        const blob = new Blob([coverLetter], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Cover_Letter_${resumeData?.profile.name.replace(/\s+/g, '_') || 'Draft'}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    if (!resumeData) {
        return null;
    }

    return (
        <div className="glass-card overflow-hidden">
            {/* Header */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full p-4 flex items-center justify-between hover:bg-glass-light transition-colors"
            >
                <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-purple-400" />
                    <span className="font-semibold text-gray-200">Cover Letter Generator</span>
                    <span className="px-2 py-0.5 bg-purple-500/20 text-purple-400 text-xs rounded-full">AI</span>
                </div>
                {isExpanded ?
                    <ChevronUp className="w-4 h-4 text-gray-500" /> :
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                }
            </button>

            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-glass-border"
                    >
                        <div className="p-4 space-y-4">
                            {/* Company Name */}
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Company Name (optional)
                                </label>
                                <input
                                    type="text"
                                    value={companyName}
                                    onChange={(e) => setCompanyName(e.target.value)}
                                    placeholder="e.g., Google, Microsoft..."
                                    className="w-full px-4 py-2 bg-glass-heavy border border-glass-border rounded-lg text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-primary/50"
                                />
                            </div>

                            {/* Job Description */}
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Job Description
                                </label>
                                <textarea
                                    value={jobDescription}
                                    onChange={(e) => setJobDescription(e.target.value)}
                                    placeholder="Paste the job description here..."
                                    className="w-full h-24 px-4 py-3 bg-glass-heavy border border-glass-border rounded-lg text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-primary/50 resize-none"
                                />
                            </div>

                            {/* Tone Selector */}
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Tone
                                </label>
                                <div className="flex gap-2">
                                    {TONE_OPTIONS.map((option) => (
                                        <button
                                            key={option.id}
                                            onClick={() => setTone(option.id)}
                                            className={cn(
                                                "flex-1 px-3 py-2 rounded-lg text-sm transition-all",
                                                tone === option.id
                                                    ? "bg-purple-500/20 border border-purple-500/50 text-purple-300"
                                                    : "bg-glass-heavy border border-glass-border text-gray-400 hover:text-gray-300"
                                            )}
                                        >
                                            {option.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Generate Button */}
                            <button
                                onClick={generateCoverLetter}
                                disabled={isGenerating || !jobDescription.trim()}
                                className={cn(
                                    "w-full py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition-all",
                                    isGenerating || !jobDescription.trim()
                                        ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                                        : "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white"
                                )}
                            >
                                {isGenerating ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="w-4 h-4" />
                                        Generate Cover Letter
                                    </>
                                )}
                            </button>

                            {/* Generated Output */}
                            {coverLetter && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="space-y-3"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium text-gray-300">Generated Cover Letter</span>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={generateCoverLetter}
                                                className="p-2 hover:bg-glass-heavy rounded-lg text-gray-400 hover:text-white transition-colors"
                                                title="Regenerate"
                                            >
                                                <RefreshCw className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={copyToClipboard}
                                                className="p-2 hover:bg-glass-heavy rounded-lg text-gray-400 hover:text-white transition-colors"
                                                title="Copy"
                                            >
                                                {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                                            </button>
                                            <button
                                                onClick={downloadAsText}
                                                className="p-2 hover:bg-glass-heavy rounded-lg text-gray-400 hover:text-white transition-colors"
                                                title="Download"
                                            >
                                                <Download className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="bg-white/5 border border-glass-border rounded-lg p-4 max-h-80 overflow-y-auto">
                                        <pre className="text-sm text-gray-300 whitespace-pre-wrap font-sans leading-relaxed">
                                            {coverLetter}
                                        </pre>
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
