
'use client';

import { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';

interface JobSearchProps {
    value: string;
    onSearch: (query: string) => void;
}

export function JobSearch({ value, onSearch }: JobSearchProps) {
    const [query, setQuery] = useState(value);

    // Sync internal state if parent changes (e.g. Quick Filters)
    useEffect(() => {
        setQuery(value);
    }, [value]);

    useEffect(() => {
        // Skip initial mount if empty
        if (query === '' && !query) return;

        const timer = setTimeout(() => {
            onSearch(query);
        }, 500);

        return () => clearTimeout(timer);
    }, [query, onSearch]);

    const handleClear = () => {
        setQuery('');
        onSearch('');
    };

    return (
        <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input
                type="text"
                placeholder="Search by role, company, or technology..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 text-slate-100 pl-11 pr-11 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder:text-slate-600"
            />
            {query && (
                <button
                    onClick={handleClear}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                >
                    <X className="w-4 h-4" />
                </button>
            )}
        </div>
    );
}
