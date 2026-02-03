import { useState, useEffect, useCallback } from 'react';

export function useMediaPermissions() {
    const [permissions, setPermissions] = useState({
        audio: false,
        video: false
    });
    const [error, setError] = useState<string | null>(null);

    const requestPermissions = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            setPermissions({ audio: true, video: false });
            // Stop tracks immediately as we just want to verify permission
            stream.getTracks().forEach(track => track.stop());
        } catch (err: any) {
            console.error("Permission Error:", err);
            setError(err.message || "Microphone access denied");
            setPermissions({ audio: false, video: false });
        }
    }, []);

    useEffect(() => {
        // Optimistic check (if already granted)
        navigator.mediaDevices.enumerateDevices().then(devices => {
            const hasAudio = devices.some(d => d.kind === 'audioinput' && d.label !== '');
            if (hasAudio) setPermissions(prev => ({ ...prev, audio: true }));
        });
    }, []);

    return { ...permissions, error, requestPermissions };
}
