'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Briefcase,
  Code,
  GraduationCap,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Save,
  Layers
} from 'lucide-react';
import { useResumeStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { ResumeData, Education } from '@/lib/types';
import PhotoUploader from './PhotoUploader';
import AchievementInput from './AchievementInput';
import ConfirmationModal from './ConfirmationModal';
import DebouncedInput from './DebouncedInput';
import DebouncedTextArea from './DebouncedTextArea';
import { ConfidenceSummaryBanner } from './ConfidenceBadge';

type EditSection = 'profile' | 'skills' | 'experience' | 'education' | 'projects';

export default function ResumeEditor() {
  const { resumeData, updateProfile, updateSkills, addExperience, updateExperience, removeExperience, addProject, updateProject, removeProject, addEducation, updateEducation, removeEducation } = useResumeStore();
  const [activeSection, setActiveSection] = useState<EditSection>('profile');
  const [isSaving, setIsSaving] = useState(false);

  // Confirmation Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  }>({ title: '', message: '', onConfirm: () => { } });

  const confirmAction = (title: string, message: string, action: () => void) => {
    setModalConfig({
      title,
      message,
      onConfirm: action
    });
    setModalOpen(true);
  };

  if (!resumeData) {
    return (
      <div className="glass-card p-8 text-center">
        <p className="text-muted-foreground">No resume data available. Please upload a resume first.</p>
      </div>
    );
  }

  const sections = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'experience', label: 'Experience', icon: Briefcase },
    { id: 'education', label: 'Education', icon: GraduationCap },
    { id: 'skills', label: 'Skills', icon: Code },
    { id: 'projects', label: 'Projects', icon: Layers },
  ] as const;

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    setIsSaving(false);
  };

  return (
    <div className="space-y-6">
      <ConfirmationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={modalConfig.onConfirm}
        title={modalConfig.title}
        message={modalConfig.message}
      />

      {/* Section Tabs */}
      <div className="flex gap-2 flex-wrap">
        {sections.map((section) => (
          <button
            key={section.id}
            onClick={() => setActiveSection(section.id)}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2',
              activeSection === section.id
                ? 'bg-primary/20 text-primary border border-primary/30'
                : 'bg-glass-light text-muted-foreground hover:text-foreground hover:bg-glass-heavy'
            )}
          >
            <section.icon className="w-4 h-4" />
            {section.label}
          </button>
        ))}
      </div>

      {/* Section Content */}
      <div className="glass-card p-6">
        <AnimatePresence mode="wait">
          {activeSection === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <h3 className="text-lg font-semibold mb-4">Profile Information</h3>

              {/* Confidence Summary Banner - Phase 2 */}
              <ConfidenceSummaryBanner confidenceMap={resumeData.confidence_map} />

              <PhotoUploader />
              <div className="grid md:grid-cols-2 gap-4">
                <DebouncedInput
                  label="Full Name"
                  value={resumeData.profile.name}
                  onChange={(value) => updateProfile({ name: value })}
                  placeholder="John Developer"
                  confidence={resumeData.confidence_map?.['profile.name']}
                />
                <DebouncedInput
                  label="Job Title"
                  value={resumeData.profile.title}
                  onChange={(value) => updateProfile({ title: value })}
                  placeholder="Senior Software Engineer"
                  tip="Use a standard industry title like 'Senior Product Manager' or 'Full Stack Developer' for better ATS matching."
                  confidence={resumeData.confidence_map?.['profile.title']}
                />
                <DebouncedInput
                  label="Email"
                  type="email"
                  value={resumeData.profile.email}
                  onChange={(value) => updateProfile({ email: value })}
                  placeholder="john@example.com"
                  confidence={resumeData.confidence_map?.['profile.email']}
                />
                <DebouncedInput
                  label="Phone"
                  value={resumeData.profile.phone || ''}
                  onChange={(value) => updateProfile({ phone: value })}
                  placeholder="+1 (555) 123-4567"
                  confidence={resumeData.confidence_map?.['profile.phone']}
                />
                <DebouncedInput
                  label="Location"
                  value={resumeData.profile.location || ''}
                  onChange={(value) => updateProfile({ location: value })}
                  placeholder="San Francisco, CA"
                />
                <DebouncedInput
                  label="LinkedIn"
                  value={resumeData.profile.linkedin || ''}
                  onChange={(value) => updateProfile({ linkedin: value })}
                  placeholder="https://linkedin.com/in/..."
                />
              </div>
              <DebouncedTextArea
                label="Professional Summary"
                value={resumeData.profile.summary}
                onChange={(value) => updateProfile({ summary: value })}
                placeholder="Senior Full Stack Engineer with 7+ years of experience in building scalable web applications. Expert in React, Node.js, and Cloud Infrastructure..."
                rows={4}
                tip="Keep it to 2-3 sentences. Focus on years of experience, key achievements, and core skills."
                confidence={resumeData.confidence_map?.['profile.summary']}
              />
            </motion.div>
          )}

          {activeSection === 'skills' && (
            <motion.div
              key="skills"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <h3 className="text-lg font-semibold mb-4">Skills & Technologies</h3>

              {Object.entries(resumeData.skills).map(([category, skills]) => (
                <div key={category}>
                  <label className="block text-sm font-medium text-gray-400 mb-2 capitalize">
                    {category.replace(/_/g, ' ')}
                  </label>
                  <TagInput
                    tags={skills}
                    onChange={(newTags) => updateSkills({ [category]: newTags })}
                    placeholder={`Add ${category.replace(/_/g, ' ')}...`}
                  />
                </div>
              ))}
            </motion.div>
          )}

          {activeSection === 'experience' && (
            <motion.div
              key="experience"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Work Experience</h3>
                <button
                  onClick={() => addExperience({
                    company: '',
                    role: '',
                    start_date: '',
                    end_date: '',
                    current: false,
                    description: '',
                    achievements: [],
                    tech_stack: [],
                  })}
                  className="btn-secondary text-sm flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Experience
                </button>
              </div>

              {resumeData.experience.map((exp, index) => (
                <ExperienceCard
                  key={index}
                  experience={exp}
                  onUpdate={(data) => updateExperience(index, data)}
                  onRemove={() => confirmAction(
                    'Delete Experience',
                    'Are you sure you want to delete this experience entry? This action cannot be undone.',
                    () => removeExperience(index)
                  )}
                />
              ))}
            </motion.div>
          )}

          {activeSection === 'education' && (
            <motion.div
              key="education"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Education</h3>
                <button
                  onClick={() => addEducation({
                    institution: '',
                    degree: '',
                    field: '',
                    start_date: '',
                    end_date: '',
                    gpa: '',
                  })}
                  className="btn-secondary text-sm flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Education
                </button>
              </div>

              {(resumeData.education || []).map((edu, index) => (
                <EducationCard
                  key={index}
                  education={edu}
                  onUpdate={(data) => updateEducation(index, data)}
                  onRemove={() => confirmAction(
                    'Delete Education',
                    'Are you sure you want to delete this education entry?',
                    () => removeEducation(index)
                  )}
                />
              ))}

              {(resumeData.education || []).length === 0 && (
                <div className="text-center py-8 text-gray-500 bg-glass-light rounded-lg border border-dashed border-gray-700">
                  <GraduationCap className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No education details added yet.</p>
                </div>
              )}
            </motion.div>
          )}

          {activeSection === 'projects' && (
            <motion.div
              key="projects"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Projects</h3>
                <button
                  onClick={() => addProject({
                    name: '',
                    description: '',
                    tech_stack: [],
                    key_features: [],
                  })}
                  className="btn-secondary text-sm flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Project
                </button>
              </div>

              {resumeData.projects.map((project, index) => (
                <ProjectCard
                  key={index}
                  project={project}
                  onUpdate={(data) => updateProject(index, data)}
                  onRemove={() => confirmAction(
                    'Delete Project',
                    'Are you sure you want to delete this project?',
                    () => removeProject(index)
                  )}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="btn-primary flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div >
  );
}

// Tag Input Component (Unchanged)
function TagInput({
  tags,
  onChange,
  placeholder,
}: {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder: string;
}) {
  const [inputValue, setInputValue] = useState('');

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      e.preventDefault();
      if (!tags.includes(inputValue.trim())) {
        onChange([...tags, inputValue.trim()]);
      }
      setInputValue('');
    } else if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
      onChange(tags.slice(0, -1));
    }
  };

  const removeTag = (tagToRemove: string) => {
    onChange(tags.filter((tag) => tag !== tagToRemove));
  };

  return (
    <div className="flex flex-wrap gap-2 p-2 bg-glass-light border border-glass-border rounded-xl focus-within:border-primary/50 transition-colors">
      {tags.map((tag) => (
        <span
          key={tag}
          className="skill-tag"
        >
          {tag}
          <button
            onClick={() => removeTag(tag)}
            className="ml-1 hover:text-red-400 transition-colors"
          >
            ×
          </button>
        </span>
      ))}
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={tags.length === 0 ? placeholder : ''}
        className="flex-1 min-w-[120px] bg-transparent outline-none text-sm"
      />
    </div>
  );
}

// Experience Card Component
function ExperienceCard({
  experience,
  onUpdate,
  onRemove,
}: {
  experience: ResumeData['experience'][0];
  onUpdate: (data: Partial<ResumeData['experience'][0]>) => void;
  onRemove: () => void;
}) {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="glass-card-light p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 hover:bg-glass-heavy rounded transition-colors"
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
          <div>
            <p className="font-medium">{experience.role || 'New Position'}</p>
            <p className="text-sm text-gray-400">{experience.company || 'Company Name'}</p>
          </div>
        </div>
        <button
          onClick={onRemove}
          className="p-2 hover:bg-red-500/20 text-gray-400 hover:text-red-400 rounded-lg transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>



      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-4 space-y-4 overflow-hidden"
          >
            <div className="grid md:grid-cols-2 gap-4">
              <DebouncedInput
                label="Company"
                value={experience.company}
                onChange={(value) => onUpdate({ company: value })}
                placeholder="Google, Microsoft, Startup Inc."
              />
              <DebouncedInput
                label="Role"
                value={experience.role}
                onChange={(value) => onUpdate({ role: value })}
                placeholder="Senior Backend Engineer"
                tip="Matched to your target job posting if possible."
              />
              <DebouncedInput
                label="Start Date"
                value={experience.start_date}
                onChange={(value) => onUpdate({ start_date: value })}
                placeholder="YYYY-MM"
                tip="Format: 2023-01 or Jan 2023"
              />
              <DebouncedInput
                label="End Date"
                value={experience.end_date}
                onChange={(value) => onUpdate({ end_date: value })}
                placeholder="Present or YYYY-MM"
              />
            </div>
            <DebouncedTextArea
              label="Description"
              value={experience.description}
              onChange={(value) => onUpdate({ description: value })}
              rows={3}
              placeholder="Briefly describe the company and your core responsibilities..."
              tip="Optional: 1-2 lines describing the company scale or your high-level mandate."
            />
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Achievements</label>
              <AchievementInput
                achievements={experience.achievements}
                onChange={(achievements) => onUpdate({ achievements })}
                context={{ role: experience.role, company: experience.company }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Tech Stack</label>
              <TagInput
                tags={experience.tech_stack}
                onChange={(tech_stack) => onUpdate({ tech_stack })}
                placeholder="Add technology..."
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div >
  );
}

// Project Card Component
function ProjectCard({
  project,
  onUpdate,
  onRemove,
}: {
  project: ResumeData['projects'][0];
  onUpdate: (data: Partial<ResumeData['projects'][0]>) => void;
  onRemove: () => void;
}) {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="glass-card-light p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 hover:bg-glass-heavy rounded transition-colors"
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
          <div>
            <p className="font-medium">{project.name || 'New Project'}</p>
            <p className="text-sm text-gray-400">{project.role || 'Your role'}</p>
          </div>
        </div>
        <button
          onClick={onRemove}
          className="p-2 hover:bg-red-500/20 text-gray-400 hover:text-red-400 rounded-lg transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-4 space-y-4 overflow-hidden"
          >
            <DebouncedInput
              label="Project Name"
              value={project.name}
              onChange={(value) => onUpdate({ name: value })}
            />
            <DebouncedTextArea
              label="Description"
              value={project.description}
              onChange={(value) => onUpdate({ description: value })}
              rows={3}
            />
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Tech Stack</label>
              <TagInput
                tags={project.tech_stack}
                onChange={(tech_stack) => onUpdate({ tech_stack })}
                placeholder="Add technology..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Key Features</label>
              <TagInput
                tags={project.key_features}
                onChange={(key_features) => onUpdate({ key_features })}
                placeholder="Add feature..."
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Education Card Component
function EducationCard({
  education,
  onUpdate,
  onRemove,
}: {
  education: Education;
  onUpdate: (data: Partial<Education>) => void;
  onRemove: () => void;
}) {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="glass-card-light p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 hover:bg-glass-heavy rounded transition-colors"
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
          <div>
            <p className="font-medium">{education.institution || 'New Education'}</p>
            <p className="text-sm text-gray-400">{education.degree} {education.field ? `- ${education.field}` : ''}</p>
          </div>
        </div>
        <button
          onClick={onRemove}
          className="p-2 hover:bg-red-500/20 text-gray-400 hover:text-red-400 rounded-lg transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-4 space-y-4 overflow-hidden"
          >
            <DebouncedInput
              label="Institution / School"
              value={education.institution}
              onChange={(value) => onUpdate({ institution: value })}
              placeholder="University of Technology"
            />
            <div className="grid md:grid-cols-2 gap-4">
              <DebouncedInput
                label="Degree"
                value={education.degree}
                onChange={(value) => onUpdate({ degree: value })}
                placeholder="Bachelor of Science"
              />
              <DebouncedInput
                label="Field of Study"
                value={education.field}
                onChange={(value) => onUpdate({ field: value })}
                placeholder="Computer Science"
              />
              <DebouncedInput
                label="Start Date"
                value={education.start_date}
                onChange={(value) => onUpdate({ start_date: value })}
                placeholder="YYYY"
              />
              <DebouncedInput
                label="End Date"
                value={education.end_date}
                onChange={(value) => onUpdate({ end_date: value })}
                placeholder="YYYY"
              />
            </div>
            <DebouncedInput
              label="GPA (Optional)"
              value={education.gpa || ''}
              onChange={(value) => onUpdate({ gpa: value })}
              placeholder="3.8/4.0"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
