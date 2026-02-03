
import React, { useEffect, useRef, useState } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';
import { TerminalOS } from '../../lib/terminal-os';

interface TerminalPanelProps {
    visible: boolean;
}

export function TerminalPanel({ visible }: TerminalPanelProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const terminalRef = useRef<Terminal | null>(null);
    const fitAddonRef = useRef<FitAddon | null>(null);
    const osRef = useRef<TerminalOS | null>(null);
    const [isReady, setIsReady] = useState(false);

    // Initialize Terminal
    useEffect(() => {
        if (!containerRef.current || terminalRef.current) return;

        // Wait for container to have dimensions
        if (containerRef.current.clientWidth === 0) return;

        const term = new Terminal({
            cursorBlink: true,
            theme: {
                background: '#1e1e1e',
                foreground: '#d4d4d4',
                cursor: '#ffffff',
                selectionBackground: 'rgba(255, 255, 255, 0.3)',
                black: '#000000',
                red: '#cd3131',
                green: '#0dbc79',
                yellow: '#e5e510',
                blue: '#2472c8',
                magenta: '#bc3fbc',
                cyan: '#11a8cd',
                white: '#e5e5e5',
                brightBlack: '#666666',
                brightRed: '#f14c4c',
                brightGreen: '#23d18b',
                brightYellow: '#f5f543',
                brightBlue: '#3b8eea',
                brightMagenta: '#d670d6',
                brightCyan: '#29b8db',
                brightWhite: '#e5e5e5'
            },
            fontFamily: 'Menlo, Monaco, "Courier New", monospace',
            fontSize: 13,
            lineHeight: 1.4
        });

        const fitAddon = new FitAddon();
        term.loadAddon(fitAddon);

        term.open(containerRef.current);

        try {
            fitAddon.fit();
        } catch (e) {
            console.warn('Fit failed initially', e);
        }

        terminalRef.current = term;
        fitAddonRef.current = fitAddon;
        osRef.current = new TerminalOS();

        // Welcome Message
        term.writeln('\x1b[1;34m⚡ AI-Native Interview Terminal v1.0.0\x1b[0m');
        term.writeln('Type \x1b[1;33mhelp\x1b[0m to list commands.');
        term.write('\r\n$ ');

        // Input Handling
        let currentLine = '';
        term.onData(data => {
            const code = data.charCodeAt(0);

            // Enter key
            if (code === 13) {
                term.write('\r\n');
                if (currentLine.trim()) {
                    const isAI = currentLine.trim().startsWith('qwen') || currentLine.trim().startsWith('gemini');
                    if (isAI) {
                        term.write('\x1b[90mThinking...\x1b[0m\r\n');
                    }

                    osRef.current?.execute(currentLine).then(output => {
                        // Clear the "Thinking..." line if we added it? 
                        // Actually, easier to just print the output. 
                        // But if we want to overwrite 'Thinking...', we need cursor movement control, which is complex.
                        // For now, let's just append the output.
                        if (output) {
                            term.writeln(output.replace(/\n/g, '\r\n'));
                            term.scrollToBottom();
                        }
                        term.write('$ ');
                        term.scrollToBottom();
                    });
                } else {
                    term.write('$ ');
                    term.scrollToBottom();
                }
                currentLine = '';
            }
            // Backspace
            else if (code === 127) {
                if (currentLine.length > 0) {
                    currentLine = currentLine.slice(0, -1);
                    term.write('\b \b');
                }
            }
            // Normal character
            else if (code >= 32 && code <= 126) {
                currentLine += data;
                term.write(data);
            }
        });

        setIsReady(true);

        return () => {
            term.dispose();
            terminalRef.current = null;
        };
    }, [visible]); // Re-try init when visibility changes if not ready

    // Handle Resize & Visibility
    useEffect(() => {
        if (!containerRef.current || !terminalRef.current || !fitAddonRef.current) return;

        const container = containerRef.current;
        const fitAddon = fitAddonRef.current;
        const terminal = terminalRef.current;

        const resizeObserver = new ResizeObserver(() => {
            // Extra defensive checks to prevent "dimensions" error
            if (!visible || !container || container.clientWidth === 0 || container.clientHeight === 0) return;
            if (!terminal || !fitAddon) return;

            // Check if terminal is still attached to DOM
            try {
                if (!terminal.element?.parentNode) return;
            } catch (e) {
                return;
            }

            // Request animation frame to ensure layout is done
            requestAnimationFrame(() => {
                if (!fitAddon || !terminal) return;

                // Double check attachment
                try {
                    if (!terminal.element?.parentNode) return;
                } catch (e) { return; }

                try {
                    fitAddon.fit();
                } catch (e) {
                    // Silently ignore fit errors during rapid resize
                }
            });
        });

        resizeObserver.observe(container);
        return () => resizeObserver.disconnect();
    }, [visible]);

    return (
        <div className="h-full w-full bg-[#1e1e1e] p-1 overflow-hidden" ref={containerRef} />
    );
}
