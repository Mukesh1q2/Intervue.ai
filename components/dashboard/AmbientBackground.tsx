'use client';

import { useUIStore } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

export function AmbientBackground() {
    // Connect to UI store for toggle state
    const { ambient_mode_enabled } = useUIStore();

    // We use local state to handle the "mounted" check to avoid hydration mismatch
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    // If disabled or not mounted, render nothing
    if (!mounted || !ambient_mode_enabled) return null;

    // Fixed "Calm" state themes
    const currentVariant = {
        background: 'radial-gradient(circle at 50% 50%, rgba(59, 130, 246, 0.15), rgba(15, 23, 42, 0))', // blue-500
        accent: 'rgba(6, 182, 212, 0.15)', // cyan-500
        orb1Color: '#3b82f6',
        orb2Color: '#06b6d4'
    };

    return (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
            {/* Background Base - subtle tint matching the theme */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.2, background: '#0f172a' }}
                className="absolute inset-0"
            />

            <AnimatePresence>
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.5 }}
                    className="absolute inset-0 w-full h-full"
                >
                    {/* Main Orb - Top Left */}
                    <motion.div
                        animate={{
                            scale: [1, 1.2, 1],
                            opacity: [0.3, 0.5, 0.3],
                            x: [0, 20, 0],
                            y: [0, 10, 0]
                        }}
                        transition={{
                            duration: 15,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                        className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] rounded-full blur-[120px]"
                        style={{
                            background: currentVariant.background,
                            backgroundColor: currentVariant.orb1Color
                        }}
                    />

                    {/* Secondary Orb - Bottom Right */}
                    <motion.div
                        animate={{
                            scale: [1.2, 1, 1.2],
                            opacity: [0.2, 0.4, 0.2],
                            x: [0, -30, 0],
                            y: [0, -20, 0]
                        }}
                        transition={{
                            duration: 20,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                        className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] rounded-full blur-[100px]"
                        style={{ background: currentVariant.accent }}
                    />

                    {/* Accent Orb - Middle Floating */}
                    <motion.div
                        animate={{
                            scale: [0.8, 1.1, 0.8],
                            opacity: [0.1, 0.3, 0.1],
                            x: ["-50%", "50%", "-50%"],
                        }}
                        transition={{
                            duration: 25,
                            repeat: Infinity,
                            ease: "linear"
                        }}
                        className="absolute top-[30%] left-[20%] w-[40vw] h-[40vw] rounded-full blur-[90px]"
                        style={{ background: currentVariant.accent }}
                    />

                </motion.div>
            </AnimatePresence>

            {/* Cinematic Noise Overlay - Kept for texture but low opacity */}
            <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.7' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
                }}
            />
        </div>
    );
}
