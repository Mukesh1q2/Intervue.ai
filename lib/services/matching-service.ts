
import { JobListing, ResumeData, JobMatchScore, Skills } from '@/lib/types';

export class MatchingService {

    /**
     * Calculates a detailed fit score between a resume and a job listing.
     * Uses skill intersection, experience level matching, and keyword analysis.
     */
    calculateFitScore(resume: ResumeData, job: JobListing): JobMatchScore {
        const jobSkills = new Set(job.requirements.map(s => s.toLowerCase()));

        // Flatten resume skills
        const resumeSkillsList = [
            ...(resume.skills?.languages || []),
            ...(resume.skills?.frameworks || []),
            ...(resume.skills?.libraries || []),
            ...(resume.skills?.databases || []),
            ...(resume.skills?.cloud || []),
            ...(resume.skills?.tools || []),
            ...(resume.skills?.devops || []),
            ...(resume.skills?.ml_ai || []),
            ...(resume.skills?.system_design || [])
        ].map(s => s.toLowerCase());

        const resumeSkillsSet = new Set(resumeSkillsList);

        // Calculate Skill Overlap
        const matchingSkills = [...jobSkills].filter(s => resumeSkillsSet.has(s));
        const missingSkills = [...jobSkills].filter(s => !resumeSkillsSet.has(s));

        const skillScore = jobSkills.size > 0
            ? Math.round((matchingSkills.length / jobSkills.size) * 100)
            : 0;

        // Calculate Experience Score (Heuristic)
        const yearsOfExperience = this.calculateYearsOfExperience(resume);
        const requiredYears = this.getRequiredYears(job.experience_level);

        let experienceScore = 0;
        if (yearsOfExperience >= requiredYears) {
            experienceScore = 100;
        } else {
            experienceScore = Math.max(0, 100 - ((requiredYears - yearsOfExperience) * 20));
        }

        // Education Score (Simple check)
        const hasEducation = resume.education && resume.education.length > 0;
        const educationScore = hasEducation ? 100 : 50;

        // Overall Weighted Score
        // Skills: 60%, Experience: 30%, Education: 10%
        const overall = Math.round(
            (skillScore * 0.6) +
            (experienceScore * 0.3) +
            (educationScore * 0.1)
        );

        // Generate Analysis
        let analysis = '';
        if (overall >= 80) {
            analysis = 'Excellent match! Your skills and experience align perfectly with this role.';
        } else if (overall >= 60) {
            analysis = 'Good match. You have most of the core skills but might need to brush up on a few specific requirements.';
        } else {
            analysis = 'Low match. This role requires specific skills or experience levels that are missing from your current profile.';
        }

        return {
            overall,
            skills: skillScore,
            experience: experienceScore,
            education: educationScore,
            matchingSkills: matchingSkills,
            missingSkills: missingSkills,
            analysis
        };
    }

    private calculateYearsOfExperience(resume: ResumeData): number {
        if (!resume.experience) return 0;

        let totalMonths = 0;
        resume.experience.forEach(exp => {
            const start = new Date(exp.start_date);
            const end = exp.current || !exp.end_date || exp.end_date === 'Present'
                ? new Date()
                : new Date(exp.end_date);

            if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
                const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
                totalMonths += Math.max(0, months);
            }
        });

        return Math.floor(totalMonths / 12);
    }

    private getRequiredYears(level?: string): number {
        switch (level) {
            case 'Intern': return 0;
            case 'Junior': return 1;
            case 'Mid': return 3;
            case 'Senior': return 5;
            case 'Lead': return 8;
            case 'Executive': return 10;
            default: return 2;
        }
    }
}

export const matchingService = new MatchingService();
