// ==========================================
// INTERVUE AI - Resume Validation Service
// Phase 4: Post-parse validation to ensure quality
// ==========================================

import { ResumeData, ConfidenceSignal } from '@/lib/types';

export interface ValidationResult {
    isValid: boolean;
    overallScore: number;
    issues: ValidationIssue[];
    warnings: ValidationWarning[];
    suggestions: string[];
}

export interface ValidationIssue {
    field: string;
    severity: 'error' | 'warning' | 'info';
    message: string;
    suggestion?: string;
}

export interface ValidationWarning {
    category: string;
    message: string;
}

/**
 * Validates parsed resume data to ensure quality and completeness
 */
export function validateResumeData(data: ResumeData): ValidationResult {
    const issues: ValidationIssue[] = [];
    const warnings: ValidationWarning[] = [];
    const suggestions: string[] = [];

    // === Profile Validation ===

    // Name validation
    if (!data.profile.name || data.profile.name === 'Candidate') {
        issues.push({
            field: 'profile.name',
            severity: 'error',
            message: 'Name could not be detected',
            suggestion: 'Please enter your full name'
        });
    } else {
        const nameParts = data.profile.name.split(' ').filter(p => p.length > 1);
        if (nameParts.length < 2) {
            issues.push({
                field: 'profile.name',
                severity: 'warning',
                message: 'Only first name detected',
                suggestion: 'Add your last name for a professional appearance'
            });
        }
    }

    // Email validation
    const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$/;
    if (!data.profile.email) {
        issues.push({
            field: 'profile.email',
            severity: 'warning',
            message: 'No email address detected',
            suggestion: 'Add a professional email address'
        });
    } else if (!emailRegex.test(data.profile.email)) {
        issues.push({
            field: 'profile.email',
            severity: 'warning',
            message: 'Email format may be invalid',
            suggestion: 'Verify your email address'
        });
    }

    // Title validation
    if (!data.profile.title || data.profile.title === 'Professional') {
        issues.push({
            field: 'profile.title',
            severity: 'warning',
            message: 'Job title not detected',
            suggestion: 'Add your current or target role'
        });
    }

    // Summary validation
    if (!data.profile.summary) {
        suggestions.push('Add a professional summary to highlight your strengths');
    } else if (data.profile.summary.split(/\s+/).length < 15) {
        suggestions.push('Consider expanding your professional summary to 2-3 sentences');
    }

    // === Skills Validation ===
    const allSkills = [
        ...(data.skills.languages || []),
        ...(data.skills.frameworks || []),
        ...(data.skills.databases || []),
        ...(data.skills.cloud || []),
        ...(data.skills.tools || []),
        ...(data.skills.devops || []),
        ...(data.skills.ml_ai || [])
    ];

    if (allSkills.length < 3) {
        issues.push({
            field: 'skills',
            severity: 'error',
            message: `Only ${allSkills.length} skills detected`,
            suggestion: 'Add your programming languages, frameworks, and tools'
        });
    } else if (allSkills.length < 5) {
        issues.push({
            field: 'skills',
            severity: 'warning',
            message: `Only ${allSkills.length} skills detected`,
            suggestion: 'Consider adding more technical skills for better matching'
        });
    }

    // === Experience Validation ===
    const hasExperience = data.experience && data.experience.length > 0;
    const hasProjects = data.projects && data.projects.length > 0;

    if (!hasExperience && !hasProjects) {
        issues.push({
            field: 'experience',
            severity: 'error',
            message: 'No work experience or projects detected',
            suggestion: 'Add at least one work experience or project'
        });
    }

    // Check experience quality
    if (hasExperience) {
        data.experience.forEach((exp, idx) => {
            if (!exp.achievements || exp.achievements.length === 0) {
                warnings.push({
                    category: 'experience',
                    message: `No achievements listed for ${exp.company || `Experience #${idx + 1}`}`
                });
            }

            // Check for metrics in achievements
            const hasMetrics = exp.achievements?.some(a => /\d+%|\d+x|\$\d+|team of \d+/i.test(a));
            if (!hasMetrics && exp.achievements && exp.achievements.length > 0) {
                suggestions.push(`Add quantifiable metrics to ${exp.company || 'your experience'} achievements`);
            }
        });
    }

    // === Education Validation ===
    if (!data.education || data.education.length === 0) {
        warnings.push({
            category: 'education',
            message: 'No education information detected'
        });
    }

    // === Calculate Overall Score ===
    let score = 100;

    // Deduct for errors
    const errors = issues.filter(i => i.severity === 'error').length;
    const warningIssues = issues.filter(i => i.severity === 'warning').length;

    score -= errors * 15; // -15 for each error
    score -= warningIssues * 5; // -5 for each warning
    score -= warnings.length * 3; // -3 for each category warning

    // Bonus for completeness
    if (data.profile.summary && data.profile.summary.length > 50) score += 5;
    if (allSkills.length >= 10) score += 10;
    if (hasExperience && data.experience.length >= 2) score += 10;
    if (hasProjects && data.projects.length >= 2) score += 5;

    // Clamp score
    score = Math.max(0, Math.min(100, score));

    return {
        isValid: errors === 0,
        overallScore: score,
        issues,
        warnings,
        suggestions: [...new Set(suggestions)].slice(0, 5) // Limit suggestions
    };
}

/**
 * Performs quick validation check - returns true if data meets minimum requirements
 */
export function quickValidate(data: ResumeData): boolean {
    // Must have name (not default)
    if (!data.profile.name || data.profile.name === 'Candidate') return false;

    // Must have email or phone
    if (!data.profile.email && !data.profile.phone) return false;

    // Must have at least 3 skills
    const skillCount = Object.values(data.skills).flat().length;
    if (skillCount < 3) return false;

    // Must have at least 1 experience or project
    if ((!data.experience || data.experience.length === 0) &&
        (!data.projects || data.projects.length === 0)) return false;

    return true;
}

/**
 * Returns a list of fields that need user attention
 */
export function getFieldsNeedingAttention(data: ResumeData): string[] {
    const fields: string[] = [];

    if (!data.profile.name || data.profile.name === 'Candidate') fields.push('name');
    if (!data.profile.email) fields.push('email');
    if (!data.profile.title || data.profile.title === 'Professional') fields.push('title');
    if (!data.profile.summary) fields.push('summary');

    const skillCount = Object.values(data.skills).flat().length;
    if (skillCount < 5) fields.push('skills');

    if (!data.experience || data.experience.length === 0) fields.push('experience');
    if (!data.projects || data.projects.length === 0) fields.push('projects');

    return fields;
}

export default { validateResumeData, quickValidate, getFieldsNeedingAttention };
