import React from 'react';
import { MapPin, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface LocationPickerProps {
    currentLocation: string;
    onSelect: (location: string) => void;
    isOpen: boolean;
    onClose: () => void;
    // Helper to position relative to trigger if needed, or just standard popover
}

const REGIONS = [
    {
        name: 'India',
        locations: ['Bangalore', 'Gurgaon', 'Mumbai', 'Hyderabad', 'Pune', 'Noida', 'Chennai']
    },
    {
        name: 'United States',
        locations: ['San Francisco', 'New York', 'Seattle', 'Austin', 'Boston', 'Los Angeles']
    },
    {
        name: 'Europe',
        locations: ['London', 'Berlin', 'Amsterdam', 'Paris', 'Dublin', 'Stockholm']
    },
    {
        name: 'Remote',
        locations: ['Remote Worldwide', 'Remote India', 'Remote US']
    }
];

export function LocationPicker({ currentLocation, onSelect, isOpen, onClose }: LocationPickerProps) {
    if (!isOpen) return null;

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 z-40"
                onClick={onClose}
            />

            {/* Popover */}
            <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute top-full mt-2 left-0 w-[400px] max-w-[90vw] glass-card shadow-2xl z-50 p-4 border border-indigo-500/20"
            >
                <div className="grid grid-cols-2 gap-6">
                    {REGIONS.map((region) => (
                        <div key={region.name} className="space-y-2">
                            <h4 className="text-xs font-semibold text-indigo-300 uppercase tracking-wider flex items-center gap-1">
                                {region.name === 'India' && '🇮🇳'}
                                {region.name === 'United States' && '🇺🇸'}
                                {region.name === 'Europe' && '🇪🇺'}
                                {region.name === 'Remote' && '🌐'}
                                <span className="ml-1">{region.name}</span>
                            </h4>
                            <div className="space-y-1">
                                {region.locations.map((loc) => {
                                    const isSelected = currentLocation.toLowerCase() === loc.toLowerCase();
                                    return (
                                        <button
                                            key={loc}
                                            onClick={() => {
                                                // Toggle logic handled by parent or here? 
                                                // Standard picker behavior: click selects. Parent handles toggle if matches.
                                                onSelect(loc);
                                                onClose();
                                            }}
                                            className={`w-full text-left px-2 py-1.5 rounded-md text-sm transition-all flex items-center justify-between
                                                ${isSelected
                                                    ? 'bg-indigo-600/20 text-indigo-200'
                                                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                                                }`}
                                        >
                                            <span>{loc}</span>
                                            {isSelected && <Check className="w-3 h-3 text-indigo-400" />}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </motion.div>
        </>
    );
}
