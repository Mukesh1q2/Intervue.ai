'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Trophy,
  TrendingUp,
  TrendingDown,
  Target,
  Brain,
  MessageSquare,
  Users,
  Sparkles,
  RefreshCw,
  Download,
  Share2,
  ChevronRight,
  Award,
  AlertTriangle,
  CheckCircle,
  XCircle,
  BookOpen,
  Clock
} from 'lucide-react';
import Link from 'next/link';
import { useInterviewStore } from '@/lib/store';
import { useResumeStore } from '@/lib/store';
import { cn, getVerdictColor, getVerdictGradient, getSkillLevelColor, formatDuration } from '@/lib/utils';
import { Verdict, SkillHeatmapItem, ResumeTruthCheck, Resource } from '@/lib/types';

// Type for the report data structure
interface ReportData {
  verdict: Verdict;
  skill_heatmap: SkillHeatmapItem[];
  resume_truth_check: ResumeTruthCheck;
  strengths: string[];
  improvements: string[];
  recommended_prep: {
    priority: 'high' | 'medium' | 'low';
    areas: string[];
    resources: Resource[];
    estimated_weeks: number;
  };
  transcript_summary: string;
}

export default function InterviewReport() {
  const router = useRouter();
  const { session, transcript } = useInterviewStore();
  const { resumeData } = useResumeStore();
  const [isGenerating, setIsGenerating] = useState(true);
  const [report, setReport] = useState<ReportData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReport = async () => {
      if (!resumeData) {
        setError('No resume data available');
        setIsGenerating(false);
        return;
      }

      try {
        const response = await fetch('/api/gemini', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            resumeData,
            interviewPhase: 'EVALUATION',
            candidateLastAnswer: '',
            confidenceSignals: resumeData.confidence_map || {},
            conversationHistory: transcript || [],
            action: 'report'
          })
        });

        const result = await response.json();

        if (result.success && result.data) {
          // Map API response to report data structure
          const reportData: ReportData = {
            verdict: result.data.verdict || 'LEAN_HIRE',
            skill_heatmap: result.data.skillHeatmap || generateSkillHeatmapFromResume(resumeData),
            resume_truth_check: result.data.resumeTruthCheck || {
              overstated: [],
              undersold: [],
              rewrite_suggestions: []
            },
            strengths: result.data.strengths || [],
            improvements: result.data.improvements || [],
            recommended_prep: result.data.recommendedPrep || {
              priority: 'medium' as const,
              areas: resumeData.gap_signals || [],
              resources: [],
              estimated_weeks: 4
            },
            transcript_summary: result.data.transcriptSummary || 'Interview completed.'
          };
          setReport(reportData);
        } else {
          // Fallback: Generate report from available data
          console.warn('API did not return expected data, using fallback report');
          setReport(generateFallbackReport(resumeData, transcript));
        }
      } catch (err) {
        console.error('Failed to fetch report:', err);
        // Fallback: Generate report from available data
        setReport(generateFallbackReport(resumeData, transcript));
      } finally {
        setIsGenerating(false);
      }
    };

    fetchReport();
  }, [resumeData, transcript]);

  // Generate skill heatmap from resume data
  function generateSkillHeatmapFromResume(resume: typeof resumeData): SkillHeatmapItem[] {
    if (!resume) return [];

    const skills: SkillHeatmapItem[] = [];
    const confidenceMap = resume.confidence_map || {};

    // Add skills based on confidence map
    Object.entries(confidenceMap).forEach(([skill, signal]) => {
      const level = signal.level === 'strong' ? 'strong' :
        signal.level === 'moderate' ? 'acceptable' :
          signal.level === 'weak' ? 'weak' : 'acceptable';
      const score = signal.level === 'strong' ? 85 :
        signal.level === 'moderate' ? 70 :
          signal.level === 'weak' ? 50 : 60;

      skills.push({
        skill,
        level: level as 'strong' | 'acceptable' | 'weak' | 'misrepresented',
        score,
        evidence: [signal.reason]
      });
    });

    return skills.slice(0, 6);
  }

  // Generate fallback report when API fails
  function generateFallbackReport(resume: typeof resumeData, transcriptEntries: typeof transcript): ReportData {
    const hasGoodResponses = transcriptEntries && transcriptEntries.filter(t => t.sender === 'user').length >= 3;

    return {
      verdict: hasGoodResponses ? 'LEAN_HIRE' : 'LEAN_NO_HIRE',
      skill_heatmap: generateSkillHeatmapFromResume(resume),
      resume_truth_check: {
        overstated: [],
        undersold: [],
        rewrite_suggestions: []
      },
      strengths: [
        'Completed the interview session',
        'Demonstrated willingness to engage with technical questions',
        ...(resume?.skills.languages.length ? [`Shows experience with ${resume.skills.languages.slice(0, 3).join(', ')}`] : [])
      ],
      improvements: [
        'Continue practicing technical interview questions',
        'Review system design fundamentals',
        ...(resume?.gap_signals || []).slice(0, 2)
      ],
      recommended_prep: {
        priority: 'medium' as const,
        areas: resume?.gap_signals?.slice(0, 3) || ['Technical fundamentals', 'Communication'],
        resources: [
          { type: 'course' as const, title: 'System Design Interview', description: 'Comprehensive course on system design' },
          { type: 'practice' as const, title: 'LeetCode Premium', description: 'Practice coding challenges' }
        ],
        estimated_weeks: 4
      },
      transcript_summary: `Interview session with ${transcriptEntries?.length || 0} exchanges completed.`
    };
  }

  if (isGenerating) {
    return <GeneratingReport />;
  }

  if (error || !report) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="glass-card p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-red-500/20 flex items-center justify-center">
            <XCircle className="w-8 h-8 text-red-400" />
          </div>
          <h2 className="text-xl font-bold mb-2">Report Generation Failed</h2>
          <p className="text-gray-400 mb-6">{error || 'Unable to generate interview report'}</p>
          <Link href="/dashboard/resume">
            <button className="btn-primary">Start New Interview</button>
          </Link>
        </div>
      </div>
    );
  }


  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Verdict Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card-heavy p-8 relative overflow-hidden"
      >
        {/* Background glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-primary/20 to-transparent rounded-full blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className={cn(
                'w-16 h-16 rounded-2xl flex items-center justify-center',
                `bg-gradient-to-br ${getVerdictGradient(report.verdict)}`
              )}>
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Interview Verdict</p>
                <h2 className={cn('text-2xl font-bold', getVerdictColor(report.verdict))}>
                  {report.verdict.replace(/_/g, ' ')}
                </h2>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-400">Duration</p>
              <p className="text-xl font-mono">{formatDuration(15 * 60)}</p>
            </div>
          </div>

          <p className="text-gray-300 mb-6">
            Based on your performance in technical deep dive, MCQ round, and bar raiser,
            you show strong fundamentals with some areas for improvement. With focused
            preparation, you're well-positioned for similar roles.
          </p>

          <div className="flex gap-3">
            <button className="btn-primary flex items-center gap-2">
              <Download className="w-4 h-4" />
              Download Report
            </button>
            <button className="btn-secondary flex items-center gap-2">
              <Share2 className="w-4 h-4" />
              Share
            </button>
            <Link href="/dashboard/interview" className="btn-secondary flex items-center gap-2">
              <RefreshCw className="w-4 h-4" />
              Practice Again
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Skill Heatmap */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-6"
      >
        <h3 className="font-semibold mb-6 flex items-center gap-2">
          <Brain className="w-5 h-5 text-ai" />
          Skill Assessment
        </h3>

        <div className="grid md:grid-cols-2 gap-4">
          {report.skill_heatmap.map((item, index) => (
            <motion.div
              key={item.skill}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="glass-light p-4 rounded-xl"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">{item.skill}</span>
                <span className={cn(
                  'px-2 py-0.5 rounded-full text-xs font-medium border',
                  getSkillLevelColor(item.level)
                )}>
                  {item.level}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-2 bg-glass-heavy rounded-full overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full',
                      item.score >= 80 ? 'bg-green-500' :
                        item.score >= 60 ? 'bg-yellow-500' :
                          item.score >= 40 ? 'bg-orange-500' : 'bg-red-500'
                    )}
                    style={{ width: `${item.score}%` }}
                  />
                </div>
                <span className="text-sm font-medium">{item.score}%</span>
              </div>
              {item.evidence.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {item.evidence.slice(0, 2).map((e, i) => (
                    <span key={i} className="text-xs text-gray-500">• {e}</span>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Strengths & Improvements */}
      <div className="grid md:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6"
        >
          <h3 className="font-semibold mb-4 flex items-center gap-2 text-green-400">
            <CheckCircle className="w-5 h-5" />
            Strengths
          </h3>
          <ul className="space-y-3">
            {report.strengths.map((strength, index) => (
              <li key={index} className="flex items-start gap-2 text-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 mt-1.5 flex-shrink-0" />
                <span className="text-gray-300">{strength}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <h3 className="font-semibold mb-4 flex items-center gap-2 text-orange-400">
            <Target className="w-5 h-5" />
            Areas to Improve
          </h3>
          <ul className="space-y-3">
            {report.improvements.map((improvement, index) => (
              <li key={index} className="flex items-start gap-2 text-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-400 mt-1.5 flex-shrink-0" />
                <span className="text-gray-300">{improvement}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>

      {/* Resume Truth Check */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-card p-6"
      >
        <h3 className="font-semibold mb-6 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-yellow-400" />
          Resume Truth Check
        </h3>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Overstated Claims */}
          <div>
            <h4 className="text-sm font-medium text-red-400 mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Overstated Claims
            </h4>
            <div className="space-y-3">
              {report.resume_truth_check.overstated.map((item, index) => (
                <div key={index} className="p-3 glass-light rounded-lg">
                  <p className="text-sm font-medium text-red-300">{item.claim}</p>
                  <p className="text-xs text-gray-500 mt-1">Reality: {item.reality}</p>
                </div>
              ))}
              {report.resume_truth_check.overstated.length === 0 && (
                <p className="text-sm text-gray-500">No overstated claims detected.</p>
              )}
            </div>
          </div>

          {/* Rewrite Suggestions */}
          <div>
            <h4 className="text-sm font-medium text-ai mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Rewrite Suggestions
            </h4>
            <div className="space-y-3">
              {(report.resume_truth_check?.rewrite_suggestions || []).length > 0 ? (
                report.resume_truth_check.rewrite_suggestions.map((item, index) => (
                  <div key={index} className="p-3 glass-light rounded-lg">
                    <p className="text-sm text-gray-400 line-through">{item.original}</p>
                    <p className="text-sm text-ai mt-1">→ {item.suggested}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500">No rewrite suggestions at this time.</p>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Recommended Prep */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="glass-card p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-semibold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-ai" />
            Recommended Preparation
          </h3>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Clock className="w-4 h-4" />
            <span>~{report.recommended_prep.estimated_weeks} weeks</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {report.recommended_prep.areas.map((area, index) => (
            <span
              key={index}
              className="px-3 py-1.5 rounded-full bg-ai/10 text-ai border border-ai/30"
            >
              {area}
            </span>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {report.recommended_prep.resources.map((resource, index) => (
            <div key={index} className="glass-light p-4 rounded-xl">
              <div className={cn(
                'w-8 h-8 rounded-lg flex items-center justify-center mb-3',
                resource.type === 'course' && 'bg-blue-500/20 text-blue-400',
                resource.type === 'article' && 'bg-green-500/20 text-green-400',
                resource.type === 'practice' && 'bg-purple-500/20 text-purple-400',
              )}>
                {resource.type === 'course' && <Brain className="w-4 h-4" />}
                {resource.type === 'article' && <BookOpen className="w-4 h-4" />}
                {resource.type === 'practice' && <Target className="w-4 h-4" />}
              </div>
              <p className="font-medium text-sm mb-1">{resource.title}</p>
              <p className="text-xs text-gray-500">{resource.description}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="flex justify-center"
      >
        <Link href="/dashboard/resume">
          <button className="btn-glow px-8 py-4 flex items-center gap-2">
            <RefreshCw className="w-5 h-5" />
            Practice Another Interview
            <ChevronRight className="w-5 h-5" />
          </button>
        </Link>
      </motion.div>
    </div>
  );
}

// Generating Report Component
function GeneratingReport() {
  return (
    <div className="max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card p-12 text-center"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-br from-ai to-ai-accent flex items-center justify-center"
        >
          <Sparkles className="w-8 h-8 text-white" />
        </motion.div>

        <h2 className="text-2xl font-bold mb-2">
          <span className="text-white">Analyzing Your</span>
          <br />
          <span className="gradient-text">Interview Performance</span>
        </h2>

        <p className="text-gray-400 mb-8">
          Our AI is evaluating your responses, scoring your technical knowledge,
          and generating personalized recommendations.
        </p>

        <div className="space-y-3">
          {[
            'Evaluating technical responses...',
            'Analyzing communication clarity...',
            'Generating skill heatmap...',
            'Preparing recommendations...',
          ].map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.5 }}
              className="flex items-center gap-3 p-3 glass-light rounded-lg"
            >
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="w-2 h-2 rounded-full bg-ai"
              />
              <span className="text-sm text-gray-300">{step}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
