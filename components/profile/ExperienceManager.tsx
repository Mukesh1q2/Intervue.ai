'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    Edit2,
    Trash2,
    X,
    Check,
    Briefcase,
    Calendar,
    MapPin,
    Building2,
    Loader2
} from 'lucide-react';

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

interface ExperienceManagerProps {
    experiences: Experience[];
    onAdd: (exp: Omit<Experience, 'id'>) => Promise<void>;
    onUpdate: (id: string, exp: Partial<Experience>) => Promise<void>;
    onDelete: (id: string) => Promise<void>;
}

const emptyExperience: Omit<Experience, 'id'> = {
    title: '',
    company: '',
    location: '',
    startDate: '',
    endDate: '',
    current: false,
    description: '',
};

export function ExperienceManager({ experiences, onAdd, onUpdate, onDelete }: ExperienceManagerProps) {
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState<Omit<Experience, 'id'>>(emptyExperience);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async () => {
        setIsLoading(true);
        try {
            if (editingId) {
                await onUpdate(editingId, formData);
                setEditingId(null);
            } else {
                await onAdd(formData);
                setIsAdding(false);
            }
            setFormData(emptyExperience);
        } finally {
            setIsLoading(false);
        }
    };

    const handleEdit = (exp: Experience) => {
        setEditingId(exp.id);
        setFormData({
            title: exp.title,
            company: exp.company,
            location: exp.location,
            startDate: exp.startDate,
            endDate: exp.endDate,
            current: exp.current,
            description: exp.description,
        });
    };

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this experience?')) {
            await onDelete(id);
        }
    };

    const handleCancel = () => {
        setIsAdding(false);
        setEditingId(null);
        setFormData(emptyExperience);
    };

    return (
        <div className="space-y-4">
            {/* Experience List */}
            <AnimatePresence>
                {experiences.map((exp) => (
                    <motion.div
                        key={exp.id}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="p-4 rounded-xl bg-white/5 border border-white/10"
                    >
                        {editingId === exp.id ? (
                            <ExperienceForm
                                data={formData}
                                onChange={setFormData}
                                onSubmit={handleSubmit}
                                onCancel={handleCancel}
                                isLoading={isLoading}
                                isEditing
                            />
                        ) : (
                            <div className="flex justify-between">
                                <div>
                                    <h4 className="font-semibold text-white">{exp.title}</h4>
                                    <div className="flex items-center gap-4 text-sm text-slate-400 mt-1">
                                        <span className="flex items-center gap-1">
                                            <Building2 className="w-4 h-4" />
                                            {exp.company}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <MapPin className="w-4 h-4" />
                                            {exp.location}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-4 h-4" />
                                            {exp.startDate} - {exp.current ? 'Present' : exp.endDate}
                                        </span>
                                    </div>
                                    {exp.description && (
                                        <p className="text-sm text-slate-400 mt-2">{exp.description}</p>
                                    )}
                                </div>
                                <div className="flex items-start gap-2">
                                    <button
                                        onClick={() => handleEdit(exp)}
                                        className="p-2 text-slate-400 hover:text-white transition-colors"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(exp.id)}
                                        className="p-2 text-slate-400 hover:text-red-400 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </motion.div>
                ))}
            </AnimatePresence>

            {/* Add Form */}
            {isAdding ? (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-xl bg-white/5 border border-primary/30"
                >
                    <ExperienceForm
                        data={formData}
                        onChange={setFormData}
                        onSubmit={handleSubmit}
                        onCancel={handleCancel}
                        isLoading={isLoading}
                    />
                </motion.div>
            ) : (
                <button
                    onClick={() => setIsAdding(true)}
                    className="w-full py-3 rounded-xl border-2 border-dashed border-white/20 text-slate-400 hover:text-white hover:border-primary/50 transition-colors flex items-center justify-center gap-2"
                >
                    <Plus className="w-5 h-5" />
                    Add Experience
                </button>
            )}
        </div>
    );
}

interface ExperienceFormProps {
    data: Omit<Experience, 'id'>;
    onChange: (data: Omit<Experience, 'id'>) => void;
    onSubmit: () => void;
    onCancel: () => void;
    isLoading: boolean;
    isEditing?: boolean;
}

function ExperienceForm({ data, onChange, onSubmit, onCancel, isLoading, isEditing }: ExperienceFormProps) {
    const handleCurrentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange({ ...data, current: e.target.checked, endDate: e.target.checked ? '' : data.endDate });
    };

    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Job Title <span className="text-red-400">*</span></label>
                    <div className="relative group">
                        <Briefcase className="absolute left-3 top-3.5 w-4 h-4 text-slate-500 group-focus-within:text-primary transition-colors" />
                        <input
                            type="text"
                            value={data.title}
                            onChange={(e) => onChange({ ...data, title: e.target.value })}
                            placeholder="e.g. Senior Software Engineer"
                            className="w-full pl-10 pr-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all"
                        />
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Company <span className="text-red-400">*</span></label>
                    <div className="relative group">
                        <Building2 className="absolute left-3 top-3.5 w-4 h-4 text-slate-500 group-focus-within:text-primary transition-colors" />
                        <input
                            type="text"
                            value={data.company}
                            onChange={(e) => onChange({ ...data, company: e.target.value })}
                            placeholder="e.g. Acme Corp"
                            className="w-full pl-10 pr-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all"
                        />
                    </div>
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Location</label>
                <div className="relative group">
                    <MapPin className="absolute left-3 top-3.5 w-4 h-4 text-slate-500 group-focus-within:text-primary transition-colors" />
                    <input
                        type="text"
                        value={data.location}
                        onChange={(e) => onChange({ ...data, location: e.target.value })}
                        placeholder="e.g. San Francisco (Remote)"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all"
                    />
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Start Date</label>
                    <input
                        type="month"
                        value={data.startDate}
                        onChange={(e) => onChange({ ...data, startDate: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">End Date</label>
                    <div className="flex gap-4">
                        <input
                            type="month"
                            value={data.endDate}
                            onChange={(e) => onChange({ ...data, endDate: e.target.value })}
                            disabled={data.current}
                            className="flex-1 px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        />
                        <div className="flex items-center">
                            <label className="flex items-center gap-2 cursor-pointer group">
                                <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${data.current ? 'bg-primary border-primary' : 'border-slate-500 group-hover:border-primary'}`}>
                                    {data.current && <Check className="w-3 h-3 text-white" />}
                                </div>
                                <input
                                    type="checkbox"
                                    checked={data.current}
                                    onChange={handleCurrentChange}
                                    className="hidden"
                                />
                                <span className={`text-sm ${data.current ? 'text-white' : 'text-slate-400 group-hover:text-white'} transition-colors`}>Current</span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Description</label>
                <textarea
                    value={data.description}
                    onChange={(e) => onChange({ ...data, description: e.target.value })}
                    placeholder="Describe your impact, technologies used, and key achievements..."
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent resize-none transition-all"
                />
            </div>

            <div className="flex justify-end gap-3 pt-2">
                <button
                    onClick={onCancel}
                    className="px-4 py-2.5 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all text-sm font-medium"
                >
                    Cancel
                </button>
                <button
                    onClick={onSubmit}
                    disabled={isLoading || !data.title || !data.company || !data.startDate}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary to-indigo-500 text-white hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm font-bold shadow-lg shadow-primary/20"
                >
                    {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <Check className="w-4 h-4" />
                    )}
                    {isEditing ? 'Save Changes' : 'Add Position'}
                </button>
            </div>
        </div>
    );
}
