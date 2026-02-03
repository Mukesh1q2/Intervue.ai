'use client';

import * as React from 'react';
import { Waves } from 'lucide-react';
import { useUIStore } from '@/lib/store';
import { motion } from 'framer-motion';

export function AmbientToggle() {
    const { ambient_mode_enabled, toggleAmbientMode } = useUIStore();
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return <div className="w-9 h-9" />; // Avoid hydration mismatch
    }

    return (
        <button
            onClick={toggleAmbientMode}
            className={`relative p-2 rounded-lg border transition-all duration-300 ${ambient_mode_enabled
                    ? 'bg-blue-500/10 border-blue-500/20 text-blue-400 hover:bg-blue-500/20'
                    : 'bg-glass-light border-glass-border text-muted-foreground hover:bg-glass-heavy'
                }`}
            title={ambient_mode_enabled ? "Disable Ambient Background" : "Enable Ambient Background"}
        >
            <div className="relative w-5 h-5 flex items-center justify-center">
                <Waves className={`w-5 h-5 transition-all duration-300 ${ambient_mode_enabled ? 'text-blue-400' : 'text-muted-foreground'}`} />

                {/* Active indicator dot */}
                {ambient_mode_enabled && (
                    <motion.div
                        layoutId="active-dot"
                        className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]"
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                )}
            </div>
            <span className="sr-only">Toggle Ambient Mode</span>
        </button>
    );
}
