'use client';

import { useResumeStore } from '@/lib/store';
import { Palette, Type } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { DesignSettings } from '@/lib/types';

export default function DesignControls() {
    const { resumeData, updateDesignSettings } = useResumeStore();
    const [openPanel, setOpenPanel] = useState<'none' | 'color' | 'font'>('none');

    if (!resumeData) return null;

    const currentSettings = resumeData.designSettings || {
        colorScheme: 'standard',
        font: 'inter',
        showPhoto: true
    };

    const colors: { id: DesignSettings['colorScheme']; color: string; label: string }[] = [
        { id: 'standard', color: '#334155', label: 'Standard' },
        { id: 'blue', color: '#2563eb', label: 'Blue' },
        { id: 'teal', color: '#0d9488', label: 'Teal' },
        { id: 'navy', color: '#1e293b', label: 'Navy' },
        { id: 'purple', color: '#7c3aed', label: 'Purple' },
    ];

    const fonts: { id: DesignSettings['font']; label: string; desc: string }[] = [
        { id: 'inter', label: 'Inter', desc: 'Clean & Modern' },
        { id: 'calibri', label: 'Calibri', desc: 'ATS-Friendly Standard' },
        { id: 'arial', label: 'Arial', desc: 'Universal Safe' },
        { id: 'lato', label: 'Lato', desc: 'Modern & Friendly' },
        { id: 'roboto', label: 'Roboto', desc: 'Clean Geometric' },
        { id: 'garamond', label: 'Garamond', desc: 'Elegant Serif' },
        { id: 'georgia', label: 'Georgia', desc: 'Screen Readable' },
        { id: 'montserrat', label: 'Montserrat', desc: 'Bold Modern' },
        // Phase 24 Additions
        { id: 'merriweather', label: 'Merriweather', desc: 'Classic Authority' },
        { id: 'playfair', label: 'Playfair', desc: 'Luxury Serif' },
        { id: 'source', label: 'Source Sans', desc: 'Tech Corporate' },
        { id: 'ibm', label: 'IBM Plex', desc: 'Industrial Precision' },
    ];

    const togglePanel = (panel: 'color' | 'font') => {
        setOpenPanel(openPanel === panel ? 'none' : panel);
    };

    return (
        <div className="relative flex items-center gap-2">

            {/* Color Trigger */}
            <div className="relative">
                <button
                    onClick={() => togglePanel('color')}
                    className={cn(
                        "p-2 rounded-lg hover:bg-glass-heavy transition-colors flex items-center gap-2 text-xs font-medium",
                        openPanel === 'color' ? "bg-glass-heavy text-white" : "text-gray-400"
                    )}
                >
                    <Palette className="w-4 h-4" />
                    <span>Color</span>
                    <div
                        className="w-3 h-3 rounded-full border border-white/20"
                        style={{ backgroundColor: colors.find(c => c.id === currentSettings.colorScheme)?.color }}
                    />
                </button>

                <AnimatePresence>
                    {openPanel === 'color' && (
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute top-full left-0 mt-2 p-3 glass-card bg-slate-900 border border-glass-border rounded-xl z-50 w-48 shadow-xl"
                        >
                            <div className="grid grid-cols-5 gap-2">
                                {colors.map((c) => (
                                    <button
                                        key={c.id}
                                        onClick={() => {
                                            updateDesignSettings({ colorScheme: c.id });
                                            setOpenPanel('none');
                                        }}
                                        className={cn(
                                            "w-8 h-8 rounded-full flex items-center justify-center transition-transform hover:scale-110 border-2",
                                            currentSettings.colorScheme === c.id ? "border-white" : "border-transparent"
                                        )}
                                        style={{ backgroundColor: c.color }}
                                        title={c.label}
                                    />
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Font Trigger */}
            <div className="relative">
                <button
                    onClick={() => togglePanel('font')}
                    className={cn(
                        "p-2 rounded-lg hover:bg-glass-heavy transition-colors flex items-center gap-2 text-xs font-medium",
                        openPanel === 'font' ? "bg-glass-heavy text-white" : "text-gray-400"
                    )}
                >
                    <Type className="w-4 h-4" />
                    <span>{fonts.find(f => f.id === currentSettings.font)?.label.split(' ')[0]}</span>
                </button>

                <AnimatePresence>
                    {openPanel === 'font' && (
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute top-full right-0 mt-2 p-2 glass-card bg-slate-900 border border-glass-border rounded-xl z-50 w-56 shadow-xl max-h-64 overflow-y-auto"
                        >
                            <div className="space-y-0.5">
                                {fonts.map((f) => (
                                    <button
                                        key={f.id}
                                        onClick={() => {
                                            updateDesignSettings({ font: f.id });
                                            setOpenPanel('none');
                                        }}
                                        className={cn(
                                            "w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-white/10 transition-colors flex justify-between items-center",
                                            currentSettings.font === f.id ? "text-primary bg-primary/10" : "text-gray-300"
                                        )}
                                    >
                                        <span className="font-medium">{f.label}</span>
                                        <span className="text-[10px] text-gray-500">{f.desc}</span>
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

        </div>
    );
}
