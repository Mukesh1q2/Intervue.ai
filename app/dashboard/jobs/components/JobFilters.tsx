
'use client';

import { useState, useEffect } from 'react';
import { Filter, MapPin, Briefcase } from 'lucide-react';
import { LOCATIONS } from '@/lib/data/locations';

interface JobFiltersProps {
    filters: {
        location: string;
        isRemote: boolean | null;
        experienceLevel: string[];
    };
    onFilterChange: (filters: any) => void;
}

export function JobFilters({ filters, onFilterChange }: JobFiltersProps) {
    // Initialize from props, but keep local for immediate UI feedback
    const [isRemote, setIsRemote] = useState<boolean | null>(filters.isRemote);
    const [selectedLevels, setSelectedLevels] = useState<string[]>(filters.experienceLevel);
    const [selectedLocation, setSelectedLocation] = useState<string>(filters.location);

    // Sync with props if they change externally (e.g. URL or other widgets)
    useEffect(() => {
        setIsRemote(filters.isRemote);
        setSelectedLevels(filters.experienceLevel);
        setSelectedLocation(filters.location);
    }, [filters.location, filters.isRemote, filters.experienceLevel]);

    const updateRemote = (val: boolean | null) => {
        setIsRemote(val);
        triggerFilterChange(val, selectedLevels, selectedLocation);
    };

    const toggleLevel = (level: string) => {
        const newLevels = selectedLevels.includes(level)
            ? selectedLevels.filter(l => l !== level)
            : [...selectedLevels, level];
        setSelectedLevels(newLevels);
        triggerFilterChange(isRemote, newLevels, selectedLocation);
    };

    const handleLocationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const val = e.target.value;
        setSelectedLocation(val);
        triggerFilterChange(isRemote, selectedLevels, val);
    };

    const triggerFilterChange = (remote: boolean | null, levels: string[], location: string) => {
        onFilterChange({
            isRemote: remote,
            experienceLevel: levels,
            location: location
        });
    }

    return (
        <div className="bg-background-secondary border border-border rounded-xl p-4 space-y-6">
            <div className="flex items-center gap-2 text-foreground font-medium pb-2 border-b border-border">
                <Filter className="w-4 h-4 text-primary" />
                <span>Filters</span>
            </div>

            {/* Location Selector */}
            <div className="space-y-3">
                <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Target Location
                </label>
                <select
                    className="w-full bg-card text-foreground border border-input rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
                    value={selectedLocation}
                    onChange={handleLocationChange}
                >
                    <option value="" className="bg-card text-foreground">All Locations</option>
                    {LOCATIONS.map(continent => (
                        <optgroup key={continent.continent} label={continent.continent} className="bg-card text-foreground">
                            {continent.countries.map(country => (
                                <option key={country.code} value={country.name} className="bg-card text-foreground">{country.name}</option>
                            ))}
                        </optgroup>
                    ))}
                </select>
                <p className="text-xs text-slate-500">Pick a country to see tailored jobs.</p>
            </div>

            {/* Remote Toggle */}
            <div className="space-y-3">
                <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Work Type
                </label>
                <div className="flex gap-2">
                    <button
                        onClick={() => updateRemote(null)}
                        className={`px-3 py-1.5 text-xs rounded-lg border transition-all ${isRemote === null
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                            }`}
                    >
                        Any
                    </button>
                    <button
                        onClick={() => updateRemote(true)}
                        className={`px-3 py-1.5 text-xs rounded-lg border transition-all ${isRemote === true
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                            }`}
                    >
                        Remote Only
                    </button>
                    <button
                        onClick={() => updateRemote(false)}
                        className={`px-3 py-1.5 text-xs rounded-lg border transition-all ${isRemote === false
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                            }`}
                    >
                        On-site
                    </button>
                </div>
            </div>

            {/* Experience Level */}
            <div className="space-y-3">
                <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    Experience Level
                </label>
                <div className="flex flex-wrap gap-2">
                    {['Intern', 'Junior', 'Mid', 'Senior', 'Lead'].map(level => (
                        <button
                            key={level}
                            onClick={() => toggleLevel(level)}
                            className={`px-3 py-1.5 text-xs rounded-lg border transition-all ${selectedLevels.includes(level)
                                ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                                : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                                }`}
                        >
                            {level}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
