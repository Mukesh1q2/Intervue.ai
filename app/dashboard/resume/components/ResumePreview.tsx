'use client';

import { motion } from 'framer-motion';
import {
  MapPin,
  Mail,
  Phone,
  Link as LinkIcon,
  Github,
  Linkedin,
  Briefcase,
  Code,
  Trophy,
  GraduationCap
} from 'lucide-react';
import { useResumeStore } from '@/lib/store';
import { cn, getConfidenceLevel } from '@/lib/utils';

export default function ResumePreview() {
  const { resumeData } = useResumeStore();

  if (!resumeData) {
    return (
      <div className="glass-card p-8 text-center">
        <p className="text-gray-400">No resume data available.</p>
      </div>
    );
  }

  return (
    <div className="glass-card p-8">
      {/* Header */}
      <div className="border-b border-glass-border pb-6 mb-6">
        <h1 className="text-2xl font-bold mb-2">{resumeData.profile.name}</h1>
        <p className="text-lg text-primary mb-4">{resumeData.profile.title}</p>
        
        <div className="flex flex-wrap gap-4 text-sm text-gray-400">
          {resumeData.profile.email && (
            <div className="flex items-center gap-1">
              <Mail className="w-4 h-4" />
              <span>{resumeData.profile.email}</span>
            </div>
          )}
          {resumeData.profile.phone && (
            <div className="flex items-center gap-1">
              <Phone className="w-4 h-4" />
              <span>{resumeData.profile.phone}</span>
            </div>
          )}
          {resumeData.profile.location && (
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              <span>{resumeData.profile.location}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3 mt-4">
          {resumeData.profile.linkedin && (
            <a
              href={resumeData.profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-sm text-primary hover:underline"
            >
              <Linkedin className="w-4 h-4" />
              LinkedIn
            </a>
          )}
          {resumeData.profile.github && (
            <a
              href={resumeData.profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-sm text-primary hover:underline"
            >
              <Github className="w-4 h-4" />
              GitHub
            </a>
          )}
        </div>
      </div>

      {/* Summary */}
      {resumeData.profile.summary && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Summary
          </h2>
          <p className="text-gray-300">{resumeData.profile.summary}</p>
        </div>
      )}

      {/* Skills */}
      <div className="mb-6">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Code className="w-4 h-4" />
          Skills
        </h2>
        <div className="space-y-3">
          {Object.entries(resumeData.skills).map(([category, skills]) => {
            if (skills.length === 0) return null;
            return (
              <div key={category}>
                <span className="text-xs text-gray-500 capitalize mb-1 block">
                  {category.replace(/_/g, ' ')}
                </span>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill: string) => (
                    <span
                      key={skill}
                      className="skill-tag text-xs"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Experience */}
      <div className="mb-6">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Briefcase className="w-4 h-4" />
          Experience
        </h2>
        <div className="space-y-6">
          {resumeData.experience.map((exp, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="relative pl-4 border-l-2 border-glass-border"
            >
              <div className="absolute -left-[5px] top-0 w-2 h-2 rounded-full bg-primary" />
              
              <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                <div>
                  <h3 className="font-semibold">{exp.role}</h3>
                  <p className="text-sm text-primary">{exp.company}</p>
                </div>
                <div className="text-sm text-gray-400">
                  {exp.start_date} — {exp.current ? 'Present' : exp.end_date}
                </div>
              </div>
              
              <p className="text-gray-300 text-sm mb-3">{exp.description}</p>
              
              {exp.achievements.length > 0 && (
                <div className="space-y-1">
                  {exp.achievements.map((achievement, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm">
                      <Trophy className="w-3 h-3 text-ai mt-1 flex-shrink-0" />
                      <span className="text-gray-400">{achievement}</span>
                    </div>
                  ))}
                </div>
              )}
              
              {exp.tech_stack.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-3">
                  {exp.tech_stack.map((tech) => (
                    <span
                      key={tech}
                      className="text-xs px-2 py-0.5 bg-glass-light rounded text-gray-400"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Projects */}
      {resumeData.projects.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Projects
          </h2>
          <div className="space-y-4">
            {resumeData.projects.map((project, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="glass-card-light p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="font-semibold">{project.name}</h3>
                    {project.role && (
                      <p className="text-sm text-primary">{project.role}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {project.github_url && (
                      <a
                        href={project.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-primary transition-colors"
                      >
                        <Github className="w-4 h-4" />
                      </a>
                    )}
                    {project.demo_url && (
                      <a
                        href={project.demo_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-primary transition-colors"
                      >
                        <LinkIcon className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
                
                <p className="text-sm text-gray-400 mb-3">{project.description}</p>
                
                {project.key_features.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {project.key_features.map((feature) => (
                      <span
                        key={feature}
                        className="text-xs px-2 py-0.5 bg-ai/10 text-ai rounded"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                )}
                
                {project.tech_stack.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {project.tech_stack.map((tech) => (
                      <span
                        key={tech}
                        className="text-xs px-2 py-0.5 bg-glass-light rounded text-gray-400"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Education */}
      {resumeData.education && resumeData.education.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <GraduationCap className="w-4 h-4" />
            Education
          </h2>
          <div className="space-y-4">
            {resumeData.education.map((edu, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex flex-wrap items-start justify-between gap-2"
              >
                <div>
                  <h3 className="font-semibold">{edu.institution}</h3>
                  <p className="text-sm text-primary">{edu.degree} in {edu.field}</p>
                  {edu.gpa && (
                    <p className="text-sm text-gray-400">GPA: {edu.gpa}</p>
                  )}
                </div>
                <div className="text-sm text-gray-400">
                  {edu.start_date} — {edu.end_date}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
