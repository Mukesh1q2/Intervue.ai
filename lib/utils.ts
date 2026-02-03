// ==========================================
// INTERVUE AI - Utility Functions
// ==========================================

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${seconds}s`;
  }
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (minutes < 60) {
    return remainingSeconds > 0 ? `${minutes}m ${remainingSeconds}s` : `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m`;
}

export function generateId(): string {
  return crypto.randomUUID();
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };
    
    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait);
  };
}

export function throttle<T extends (...args: unknown[]) => unknown>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

export function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function truncate(str: string, length: number, suffix = '...'): string {
  if (str.length <= length) return str;
  return str.slice(0, length - suffix.length) + suffix;
}

export function getPhaseColor(phase: string): string {
  const colors: Record<string, string> = {
    INIT: 'text-gray-400',
    INTRO: 'text-blue-400',
    TECH_DEEP_DIVE: 'text-purple-400',
    MCQ_ROUND: 'text-yellow-400',
    BAR_RAISER: 'text-orange-400',
    EVALUATION: 'text-green-400',
    END: 'text-emerald-400',
  };
  return colors[phase] || 'text-gray-400';
}

export function getPhaseGradient(phase: string): string {
  const gradients: Record<string, string> = {
    INIT: 'from-gray-500 to-gray-600',
    INTRO: 'from-blue-500 to-blue-600',
    TECH_DEEP_DIVE: 'from-purple-500 to-purple-600',
    MCQ_ROUND: 'from-yellow-500 to-orange-500',
    BAR_RAISER: 'from-orange-500 to-red-500',
    EVALUATION: 'from-green-500 to-emerald-500',
    END: 'from-emerald-500 to-teal-500',
  };
  return gradients[phase] || 'from-gray-500 to-gray-600';
}

export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-400';
  if (score >= 60) return 'text-yellow-400';
  if (score >= 40) return 'text-orange-400';
  return 'text-red-400';
}

export function getScoreGradient(score: number): string {
  if (score >= 80) return 'from-green-500 to-emerald-500';
  if (score >= 60) return 'from-yellow-500 to-orange-500';
  if (score >= 40) return 'from-orange-500 to-red-500';
  return 'from-red-500 to-pink-500';
}

export function getConfidenceLevel(confidence: number): 'strong' | 'moderate' | 'weak' | 'vague' {
  if (confidence >= 80) return 'strong';
  if (confidence >= 60) return 'moderate';
  if (confidence >= 40) return 'weak';
  return 'vague';
}

export function getVerdictColor(verdict: string): string {
  const colors: Record<string, string> = {
    HIRE: 'text-green-400',
    LEAN_HIRE: 'text-lime-400',
    LEAN_NO_HIRE: 'text-orange-400',
    NO_HIRE: 'text-red-400',
  };
  return colors[verdict] || 'text-gray-400';
}

export function getVerdictGradient(verdict: string): string {
  const gradients: Record<string, string> = {
    HIRE: 'from-green-500 to-emerald-500',
    LEAN_HIRE: 'from-lime-500 to-green-500',
    LEAN_NO_HIRE: 'from-orange-500 to-red-500',
    NO_HIRE: 'from-red-500 to-pink-600',
  };
  return gradients[verdict] || 'from-gray-500 to-gray-600';
}

export function getSkillLevelColor(level: string): string {
  const colors: Record<string, string> = {
    strong: 'bg-green-500/20 text-green-400 border-green-500/30',
    acceptable: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    weak: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    misrepresented: 'bg-red-500/20 text-red-400 border-red-500/30',
  };
  return colors[level] || 'bg-gray-500/20 text-gray-400 border-gray-500/30';
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateTime(date: string | Date): string {
  return `${formatDate(date)} at ${formatTime(date)}`;
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function calculateWPM(text: string, durationSeconds: number): number {
  const words = countWords(text);
  const minutes = durationSeconds / 60;
  return minutes > 0 ? Math.round(words / minutes) : 0;
}

export function extractKeywords(text: string): string[] {
  const stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
    'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
    'could', 'should', 'may', 'might', 'must', 'shall', 'can', 'need',
    'i', 'me', 'my', 'we', 'our', 'you', 'your', 'it', 'its', 'this',
    'that', 'these', 'those', 'what', 'which', 'who', 'whom', 'how',
    'when', 'where', 'why', 'all', 'each', 'every', 'both', 'few',
    'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not',
    'only', 'own', 'same', 'so', 'than', 'too', 'very', 'just',
  ]);
  
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(word => word.length > 2 && !stopWords.has(word));
}

export function detectFillerWords(text: string): string[] {
  const fillerPatterns = [
    'um', 'uh', 'like', 'you know', 'sort of', 'kind of',
    'basically', 'actually', 'literally', 'honestly', 'so basically',
    'right?', 'you see', 'i mean', 'i guess', 'i suppose',
  ];
  
  const detected: string[] = [];
  const lowerText = text.toLowerCase();
  
  fillerPatterns.forEach(filler => {
    if (lowerText.includes(filler)) {
      detected.push(filler);
    }
  });
  
  return [...new Set(detected)];
}

export function calculateSimilarity(str1: string, str2: string): number {
  const words1 = new Set(extractKeywords(str1));
  const words2 = new Set(extractKeywords(str2));
  
  if (words1.size === 0 || words2.size === 0) return 0;
  
  const intersection = new Set([...words1].filter(x => words2.has(x)));
  const union = new Set([...words1, ...words2]);
  
  return (intersection.size / union.size) * 100;
}

export function generateSessionStorageKey(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function downloadAsJSON(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.json') ? filename : `${filename}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadAsText(data: string, filename: string): void {
  const blob = new Blob([data], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.txt') ? filename : `${filename}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
