'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface WaveformProps {
  active?: boolean;
  barCount?: number;
  className?: string;
}

export default function Waveform({ 
  active = false, 
  barCount = 5,
  className 
}: WaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [audioLevel, setAudioLevel] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bars = canvas.querySelectorAll('.audio-bar');
    const animationFrame: number[] = [];

    // Animate bars
    const animateBars = () => {
      bars.forEach((bar, index) => {
        if (active) {
          // Random height animation when active
          const height = 20 + Math.random() * 60;
          (bar as HTMLElement).style.height = `${height}%`;
        } else {
          // Idle animation
          const baseHeight = 30;
          const variation = Math.sin(Date.now() / 500 + index * 0.5) * 10;
          (bar as HTMLElement).style.height = `${baseHeight + variation}%`;
        }
      });
      animationFrame.push(requestAnimationFrame(animateBars));
    };

    animateBars();

    return () => {
      animationFrame.forEach(cancelAnimationFrame);
    };
  }, [active]);

  return (
    <div className={cn('audio-wave-container', className)}>
      {Array.from({ length: barCount }).map((_, index) => (
        <motion.div
          key={index}
          className="audio-bar"
          animate={{
            height: active 
              ? [20, Math.random() * 60 + 20, 20]
              : [30, 40, 30],
          }}
          transition={{
            duration: active ? 0.3 : 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: index * 0.1,
          }}
          style={{
            height: '30%',
            margin: '0 2px',
          }}
        />
      ))}
    </div>
  );
}

// Advanced Waveform with Canvas
export function AdvancedWaveform() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);
  const [isListening, setIsListening] = useState(false);

  const initAudio = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);
      analyserRef.current.fftSize = 256;
      const bufferLength = analyserRef.current.frequencyBinCount;
      dataArrayRef.current = new Uint8Array(bufferLength);
      setIsListening(true);
    } catch (error) {
      console.error('Failed to initialize audio:', error);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);

      if (!analyserRef.current || !dataArrayRef.current) {
        // Draw idle animation
        ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(animationRef.current);
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  return (
    <div className="flex flex-col items-center gap-4">
      <canvas
        ref={canvasRef}
        width={400}
        height={100}
        className="w-full h-24 rounded-lg"
      />
      <button
        onClick={isListening ? undefined : initAudio}
        className={cn(
          'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
          isListening 
            ? 'bg-green-500/20 text-green-400 border border-green-500/30'
            : 'bg-glass-light hover:bg-glass-heavy'
        )}
      >
        {isListening ? 'Listening' : 'Start Audio'}
      </button>
    </div>
  );
}
