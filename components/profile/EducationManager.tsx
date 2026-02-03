'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    Edit2,
    Trash2,
    GraduationCap,
    Calendar,
    MapPin,
    Loader2,
    Check
} from 'lucide-react';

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

interface EducationManagerProps {
    education: Education[];
    onAdd: (edu: Omit<Education, 'id'>) => Promise<void>;
    onUpdate: (id: string, edu: Partial<Education>) => Promise<void>;
    onDelete: (id: string) => Promise<void>;
}

const emptyEducation: Omit<Education, 'id'> = {
    school: '',
    degree: '',
    field: '',
    location: '',
    startDate: '',
    endDate: '',
    current: false,
    gpa: '',
};

const degreeTypes = [
    'High School',
    'Associate',
    'Bachelor\'s',
    'Master\'s',
    'PhD',
    'Bootcamp',
    'Certificate',
    'Other',
];

export function EducationManager({ education, onAdd, onUpdate, onDelete }: EducationManagerProps) {
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState<Omit<Education, 'id'>>(emptyEducation);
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
            setFormData(emptyEducation);
        } finally {
            setIsLoading(false);
        }
    };

    const handleEdit = (edu: Education) => {
        setEditingId(edu.id);
        setFormData({
            school: edu.school,
            degree: edu.degree,
            field: edu.field,
            location: edu.location,
            startDate: edu.startDate,
            endDate: edu.endDate,
            current: edu.current,
            gpa: edu.gpa,
        });
    };

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this education entry?')) {
            await onDelete(id);
        }
    };

    const handleCancel = () => {
        setIsAdding(false);
        setEditingId(null);
        setFormData(emptyEducation);
    };

    return (
        <div className="space-y-4">
            {/* Education List */}
            <AnimatePresence>
                {education.map((edu) => (
                    <motion.div
                        key={edu.id}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="p-4 rounded-xl bg-white/5 border border-white/10"
                    >
                        {editingId === edu.id ? (
                            <EducationForm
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
                                    <h4 className="font-semibold text-white">{edu.degree} in {edu.field}</h4>
                                    <div className="flex items-center gap-4 text-sm text-slate-400 mt-1">
                                        <span className="flex items-center gap-1">
                                            <GraduationCap className="w-4 h-4" />
                                            {edu.school}
                                        </span>
                                        {edu.location && (
                                            <span className="flex items-center gap-1">
                                                <MapPin className="w-4 h-4" />
                                                {edu.location}
                                            </span>
                                        )}
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-4 h-4" />
                                            {edu.startDate} - {edu.current ? 'Present' : edu.endDate}
                                        </span>
                                        {edu.gpa && (
                                            <span className="text-primary">GPA: {edu.gpa}</span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-start gap-2">
                                    <button
                                        onClick={() => handleEdit(edu)}
                                        className="p-2 text-slate-400 hover:text-white transition-colors"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(edu.id)}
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
                    <EducationForm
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
                    Add Education
                </button>
            )}
        </div>
    );
}

interface EducationFormProps {
    data: Omit<Education, 'id'>;
    onChange: (data: Omit<Education, 'id'>) => void;
    onSubmit: () => void;
    onCancel: () => void;
    isLoading: boolean;
    isEditing?: boolean;
}

function EducationForm({ data, onChange, onSubmit, onCancel, isLoading, isEditing }: EducationFormProps) {
    return (
        <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">School / University *</label>
                    <input
                        type="text"
                        value={data.school}
                        onChange={(e) => onChange({ ...data, school: e.target.value })}
                        placeholder="e.g. MIT, Stanford University"
                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Degree *</label>
                    <select
                        value={data.degree}
                        onChange={(e) => onChange({ ...data, degree: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                    >
                        <option value="" className="bg-slate-900">Select degree</option>
                        {degreeTypes.map((type) => (
                            <option key={type} value={type} className="bg-slate-900">{type}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Field of Study</label>
                    <input
                        type="text"
                        value={data.field}
                        onChange={(e) => onChange({ ...data, field: e.target.value })}
                        placeholder="e.g. Computer Science"
                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Location</label>
                    <input
                        type="text"
                        value={data.location}
                        onChange={(e) => onChange({ ...data, location: e.target.value })}
                        placeholder="e.g. Cambridge, MA"
                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Start Date</label>
                    <input
                        type="month"
                        value={data.startDate}
                        onChange={(e) => onChange({ ...data, startDate: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">End Date</label>
                    <div className="flex items-center gap-4">
                        <input
                            type="month"
                            value={data.endDate}
                            onChange={(e) => onChange({ ...data, endDate: e.target.value })}
                            disabled={data.current}
                            className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50"
                        />
                    </div>
                </div>
                <div className="flex items-end pb-3">
                    <label className="flex items-center gap-2 text-sm text-slate-400">
                        <input
                            type="checkbox"
                            checked={data.current}
                            onChange={(e) => onChange({ ...data, current: e.target.checked, endDate: '' })}
                            className="rounded border-white/20 bg-white/5 text-primary focus:ring-primary/50"
                        />
                        Currently enrolled
                    </label>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">GPA (optional)</label>
                <input
                    type="text"
                    value={data.gpa || ''}
                    onChange={(e) => onChange({ ...data, gpa: e.target.value })}
                    placeholder="e.g. 3.8/4.0"
                    className="w-full md:w-1/3 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
            </div>

            <div className="flex justify-end gap-3">
                <button
                    onClick={onCancel}
                    className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                >
                    Cancel
                </button>
                <button
                    onClick={onSubmit}
                    disabled={isLoading || !data.school || !data.degree}
                    className="px-4 py-2 bg-primary text-white rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                    {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <Check className="w-4 h-4" />
                    )}
                    {isEditing ? 'Update' : 'Add'} Education
                </button>
            </div>
        </div>
    );
}
