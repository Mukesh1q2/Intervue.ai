'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
    Mail,
    Phone,
    MapPin,
    Linkedin,
    Github,
    Edit2,
    Save,
    X,
    Camera,
    Loader2,
    Briefcase,
    GraduationCap,
    Code2
} from 'lucide-react';
import Header from '@/components/layout/Header';
import { ExperienceManager } from '@/components/profile/ExperienceManager';
import { EducationManager } from '@/components/profile/EducationManager';
import { SkillsManager } from '@/components/profile/SkillsManager';

// Types
interface Experience {
    id: string;
    title: string;
    company: string;
    location: string;
    startDate: string;
    endDate: string;
    current: boolean;
    description: string;
}

interface Education {
    id: string;
    school: string;
    degree: string;
    field: string;
    location: string;
    startDate: string;
    endDate: string;
    current: boolean;
    gpa?: string;
}

export default function ProfilePage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [profile, setProfile] = useState({
        name: '',
        email: '',
        title: '',
        phone: '',
        location: '',
        linkedin: '',
        github: '',
        bio: '',
    });

    // CRUD State
    const [experiences, setExperiences] = useState<Experience[]>([]);
    const [education, setEducation] = useState<Education[]>([]);
    const [skills, setSkills] = useState<string[]>([]);
    const [skillIds, setSkillIds] = useState<Record<string, string>>({}); // Map Name -> ID
    const [isLoadingData, setIsLoadingData] = useState(true);

    // Fetch Profile Data
    useEffect(() => {
        const fetchProfile = async () => {
            if (status !== 'authenticated' || !session?.user?.email) return;

            try {
                const res = await fetch('/api/profile');
                if (!res.ok) throw new Error('Failed to fetch profile');

                const data = await res.json();

                // Map API data to component state
                setProfile({
                    name: data.name || session.user.name || '',
                    email: data.email || session.user.email || '',
                    title: data.title || '',
                    phone: data.phone || '',
                    location: data.location || '',
                    linkedin: data.linkedin || '',
                    github: data.github || '',
                    bio: data.bio || '',
                });

                // Map Experience (DB: position -> Frontend: title)
                setExperiences(data.experiences.map((exp: any) => ({
                    id: exp.id,
                    title: exp.position,
                    company: exp.company,
                    location: exp.location || '',
                    startDate: exp.startDate.split('T')[0],
                    endDate: exp.endDate ? exp.endDate.split('T')[0] : '',
                    current: exp.current,
                    description: exp.description || '',
                })));

                // Map Education
                setEducation(data.education.map((edu: any) => ({
                    id: edu.id,
                    school: edu.school,
                    degree: edu.degree,
                    field: edu.field,
                    location: edu.location || '',
                    startDate: edu.startDate.split('T')[0],
                    endDate: edu.endDate ? edu.endDate.split('T')[0] : '',
                    current: edu.current,
                    gpa: edu.grade || '', // Map 'grade' to 'gpa'
                })));

                // Map Skills and populate ID map
                const loadedSkills: string[] = [];
                const loadedIds: Record<string, string> = {};
                data.skills.forEach((s: any) => {
                    loadedSkills.push(s.name);
                    loadedIds[s.name] = s.id;
                });
                setSkills(loadedSkills);
                setSkillIds(loadedIds);

            } catch (error) {
                console.error('Error fetching profile:', error);
                toast.error('Failed to load profile');
            } finally {
                setIsLoadingData(false);
            }
        };

        fetchProfile();
    }, [status, session]);

    // Save Basic Profile
    const handleSave = async () => {
        setIsSaving(true);
        try {
            const res = await fetch('/api/profile', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(profile),
            });

            if (!res.ok) throw new Error('Failed to save');

            setIsEditing(false);
            toast.success('Profile updated');
        } catch (error) {
            console.error('Save error:', error);
            toast.error('Failed to save profile');
        } finally {
            setIsSaving(false);
        }
    };

    // Experience CRUD handlers
    const handleAddExperience = async (exp: Omit<Experience, 'id'>) => {
        try {
            // Map Frontend: title -> DB: position
            const payload = {
                position: exp.title,
                company: exp.company,
                location: exp.location,
                startDate: exp.startDate,
                endDate: exp.endDate,
                current: exp.current,
                description: exp.description,
            };

            const res = await fetch('/api/profile/experience', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!res.ok) throw new Error('Failed to add experience');
            const savedExp = await res.json();

            // Add with real ID
            setExperiences([...experiences, {
                ...exp,
                id: savedExp.id,
                title: savedExp.position, // Ensure consistency
            }]);
            toast.success('Experience added');
        } catch (error) {
            console.error(error);
            toast.error('Failed to add experience');
        }
    };

    const handleUpdateExperience = async (id: string, exp: Partial<Experience>) => {
        // Optimistic update (backend not fully implemented for partial update yet, but UI should reflect)
        setExperiences(experiences.map(e => e.id === id ? { ...e, ...exp } : e));
        // TODO: Implement PATCH /api/profile/experience/[id] if needed
    };

    const handleDeleteExperience = async (id: string) => {
        try {
            const res = await fetch(`/api/profile/experience/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Failed to delete');
            setExperiences(experiences.filter(e => e.id !== id));
            toast.success('Experience deleted');
        } catch (error) {
            console.error(error);
            toast.error('Failed to delete experience');
        }
    };

    // Education CRUD handlers
    const handleAddEducation = async (edu: Omit<Education, 'id'>) => {
        try {
            const payload = {
                school: edu.school,
                degree: edu.degree,
                field: edu.field,
                location: edu.location,
                startDate: edu.startDate,
                endDate: edu.endDate,
                current: edu.current,
                grade: edu.gpa, // Map gpa -> grade
            };

            const res = await fetch('/api/profile/education', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!res.ok) throw new Error('Failed to add education');
            const savedEdu = await res.json();

            setEducation([...education, {
                ...edu,
                id: savedEdu.id,
            }]);
            toast.success('Education added');
        } catch (error) {
            console.error(error);
            toast.error('Failed to add education');
        }
    };

    const handleUpdateEducation = async (id: string, edu: Partial<Education>) => {
        setEducation(education.map(e => e.id === id ? { ...e, ...edu } : e));
    };

    const handleDeleteEducation = async (id: string) => {
        try {
            const res = await fetch(`/api/profile/education/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Failed to delete');
            setEducation(education.filter(e => e.id !== id));
            toast.success('Education deleted');
        } catch (error) {
            console.error(error);
            toast.error('Failed to delete education');
        }
    };

    // Skills handler
    const handleUpdateSkills = async (newSkills: string[]) => {
        const oldSkills = skills;
        const added = newSkills.filter(s => !oldSkills.includes(s));
        const removed = oldSkills.filter(s => !newSkills.includes(s));

        // Optimistic update
        setSkills(newSkills);

        try {
            const newIds = { ...skillIds };

            // Process Additions
            for (const skillName of added) {
                const res = await fetch('/api/profile/skills', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name: skillName }),
                });
                if (res.ok) {
                    const savedSkill = await res.json();
                    newIds[skillName] = savedSkill.id;
                }
            }

            // Process Removals
            for (const skillName of removed) {
                const id = skillIds[skillName];
                if (id) {
                    await fetch(`/api/profile/skills/${id}`, { method: 'DELETE' });
                    delete newIds[skillName];
                }
            }

            setSkillIds(newIds);
            toast.success('Skills updated');
        } catch (error) {
            console.error('Skills update error:', error);
            toast.error('Failed to update skills');
        }
    };

    const userInitials = session?.user?.name
        ?.split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase() || '?';

    // Calculate profile completion
    const profileFields = ['name', 'title', 'phone', 'location', 'linkedin', 'bio'];
    const completedProfile = profileFields.filter(f => profile[f as keyof typeof profile]).length;
    const totalWeight = profileFields.length + 3; // +3 for exp, edu, skills
    const completedWeight = completedProfile +
        (experiences.length > 0 ? 1 : 0) +
        (education.length > 0 ? 1 : 0) +
        (skills.length > 0 ? 1 : 0);
    const completionPercentage = Math.round((completedWeight / totalWeight) * 100);

    return (
        <>
            <Header />
            <div className="container mx-auto px-4 pt-24 pb-12">
                <div className="max-w-4xl mx-auto">
                    {/* Profile Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card p-8 mb-6"
                    >
                        <div className="flex flex-col md:flex-row gap-6">
                            {/* Avatar */}
                            <div className="relative">
                                {session?.user?.image ? (
                                    <img
                                        src={session?.user?.image}
                                        alt={session?.user?.name || 'Profile'}
                                        className="w-32 h-32 rounded-2xl object-cover border-4 border-primary/20"
                                    />
                                ) : (
                                    <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-primary to-ai flex items-center justify-center text-white text-3xl font-bold">
                                        {userInitials}
                                    </div>
                                )}
                                <button className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white hover:bg-primary/90 transition-colors">
                                    <Camera className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Info */}
                            <div className="flex-1">
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                value={profile.name}
                                                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                                className="text-2xl font-bold bg-transparent border-b border-primary/50 text-white focus:outline-none focus:border-primary"
                                            />
                                        ) : (
                                            <h1 className="text-2xl font-bold text-white">{profile.name || 'Your Name'}</h1>
                                        )}
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                value={profile.title}
                                                onChange={(e) => setProfile({ ...profile, title: e.target.value })}
                                                placeholder="Your Job Title"
                                                className="text-slate-400 bg-transparent border-b border-white/10 focus:border-primary/50 focus:outline-none mt-1"
                                            />
                                        ) : (
                                            <p className="text-slate-400">{profile.title || 'Add your job title'}</p>
                                        )}
                                    </div>
                                    {isEditing ? (
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => setIsEditing(false)}
                                                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                                            >
                                                <X className="w-5 h-5" />
                                            </button>
                                            <button
                                                onClick={handleSave}
                                                disabled={isSaving}
                                                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2"
                                            >
                                                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                                Save
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => setIsEditing(true)}
                                            className="px-4 py-2 text-primary border border-primary/30 rounded-lg hover:bg-primary/10 transition-colors flex items-center gap-2"
                                        >
                                            <Edit2 className="w-4 h-4" />
                                            Edit Profile
                                        </button>
                                    )}
                                </div>

                                {/* Contact Info */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                    <div className="flex items-center gap-2 text-slate-400">
                                        <Mail className="w-4 h-4" />
                                        <span className="truncate">{profile.email}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-slate-400">
                                        <Phone className="w-4 h-4" />
                                        {isEditing ? (
                                            <input
                                                type="tel"
                                                value={profile.phone}
                                                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                                                placeholder="Phone"
                                                className="bg-transparent border-b border-white/10 focus:border-primary/50 focus:outline-none w-full"
                                            />
                                        ) : (
                                            <span>{profile.phone || 'Add phone'}</span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 text-slate-400">
                                        <MapPin className="w-4 h-4" />
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                value={profile.location}
                                                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                                                placeholder="Location"
                                                className="bg-transparent border-b border-white/10 focus:border-primary/50 focus:outline-none w-full"
                                            />
                                        ) : (
                                            <span>{profile.location || 'Add location'}</span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <a href={profile.linkedin || '#'} className="text-slate-400 hover:text-primary transition-colors">
                                            <Linkedin className="w-4 h-4" />
                                        </a>
                                        <a href={profile.github || '#'} className="text-slate-400 hover:text-primary transition-colors">
                                            <Github className="w-4 h-4" />
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Profile Completion & Nudge */}
                        <div className="mt-6 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-6">
                            <div className="flex-1 w-full">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm text-slate-400 font-medium">Profile Strength</span>
                                    <span className={`text-sm font-bold ${completionPercentage >= 80 ? 'text-emerald-400' :
                                            completionPercentage >= 50 ? 'text-yellow-400' : 'text-red-400'
                                        }`}>
                                        {completionPercentage}%
                                    </span>
                                </div>
                                <div className="h-2.5 bg-black/40 rounded-full overflow-hidden border border-white/5">
                                    <div
                                        className={`h-full rounded-full transition-all duration-1000 ease-out ${completionPercentage >= 80 ? 'bg-gradient-to-r from-emerald-500 to-teal-500' :
                                                completionPercentage >= 50 ? 'bg-gradient-to-r from-yellow-500 to-orange-500' :
                                                    'bg-gradient-to-r from-red-500 to-pink-500'
                                            }`}
                                        style={{ width: `${completionPercentage}%` }}
                                    />
                                </div>
                                <p className="text-xs text-slate-500 mt-2">
                                    {completionPercentage < 100
                                        ? "Complete your profile to unlock custom AI interviews."
                                        : "Excellent! Your profile is ready for FAANG simulation."}
                                </p>
                            </div>

                            {/* Resume Upload Nudge */}
                            {completionPercentage < 50 && (
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => router.push('/resume')}
                                    className="px-5 py-3 rounded-xl bg-gradient-to-br from-primary/20 to-indigo-500/20 border border-primary/50 hover:border-primary text-primary hover:text-white transition-all shadow-lg flex items-center gap-2 whitespace-nowrap"
                                >
                                    <div className="p-1.5 rounded-lg bg-primary/20">
                                        <Save className="w-4 h-4" />
                                    </div>
                                    <span className="font-semibold text-sm">Upload Resume</span>
                                </motion.button>
                            )}
                        </div>
                    </motion.div>

                    {/* Bio Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="glass-card p-6 mb-6"
                    >
                        <h2 className="text-lg font-semibold text-white mb-4">About</h2>
                        {isEditing ? (
                            <textarea
                                value={profile.bio}
                                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                                placeholder="Tell us about yourself, your experience, and what you're looking for..."
                                rows={4}
                                className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                            />
                        ) : (
                            <p className="text-slate-400">
                                {profile.bio || 'Add a bio to tell employers about yourself...'}
                            </p>
                        )}
                    </motion.div>

                    {/* Skills Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="glass-card p-6 mb-6"
                    >
                        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <Code2 className="w-5 h-5" />
                            Skills
                        </h2>
                        <SkillsManager skills={skills} onUpdate={handleUpdateSkills} />
                    </motion.div>

                    {/* Experience Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="glass-card p-6 mb-6"
                    >
                        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <Briefcase className="w-5 h-5" />
                            Work Experience
                        </h2>
                        <ExperienceManager
                            experiences={experiences}
                            onAdd={handleAddExperience}
                            onUpdate={handleUpdateExperience}
                            onDelete={handleDeleteExperience}
                        />
                    </motion.div>

                    {/* Education Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="glass-card p-6"
                    >
                        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <GraduationCap className="w-5 h-5" />
                            Education
                        </h2>
                        <EducationManager
                            education={education}
                            onAdd={handleAddEducation}
                            onUpdate={handleUpdateEducation}
                            onDelete={handleDeleteEducation}
                        />
                    </motion.div>
                </div>
            </div>
        </>
    );
}
