export interface ExecutionResult {
    run: {
        stdout: string;
        stderr: string;
        output: string;
        code: number;
        signal: string | null;
    };
    language: string;
    version: string;
}

export const codeExecutionService = {
    async executeCode(language: string, code: string, args: string[] = []): Promise<ExecutionResult> {
        // Map common language names to Piston runtime names
        const runtimeMap: Record<string, string> = {
            'javascript': 'javascript',
            'python': 'python',
            'typescript': 'typescript',
            // Add more as needed
        };

        const runtime = runtimeMap[language] || language;

        // Using Piston public API
        const response = await fetch('https://emkc.org/api/v2/piston/execute', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                language: runtime,
                version: '*', // Use latest available
                files: [
                    {
                        content: code,
                    },
                ],
                args: args,
            }),
        });

        if (!response.ok) {
            throw new Error(`Execution failed: ${response.statusText}`);
        }

        return await response.json();
    }
};
