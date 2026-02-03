
// Type definitions for the mock file system
export interface TerminalFile {
    name: string;
    content: string;
    type: 'file';
}

export interface TerminalDirectory {
    name: string;
    type: 'dir';
    children: Record<string, TerminalFile | TerminalDirectory>;
}

export type FileSystemNode = TerminalFile | TerminalDirectory;

class MockFileSystem {
    root: TerminalDirectory;
    currentPath: string[]; // ['home', 'user']

    constructor() {
        this.root = {
            name: 'root',
            type: 'dir',
            children: {
                'home': {
                    name: 'home',
                    type: 'dir',
                    children: {
                        'user': {
                            name: 'user',
                            type: 'dir',
                            children: {
                                'solution.js': {
                                    name: 'solution.js',
                                    type: 'file',
                                    content: '// Write your solution here\nfunction solve() {\n  console.log("Hello Output");\n}'
                                },
                                'readme.md': {
                                    name: 'readme.md',
                                    type: 'file',
                                    content: '# Problem Description\n\nRun your code to see output.'
                                }
                            }
                        }
                    }
                }
            }
        };
        this.currentPath = ['home', 'user'];
    }

    resolveNode(path: string[]): FileSystemNode | null {
        let current: FileSystemNode = this.root;
        for (const segment of path) {
            if (current.type !== 'dir') return null;
            if (!current.children[segment]) return null;
            current = current.children[segment];
        }
        return current;
    }

    getCurrentDir(): TerminalDirectory {
        return this.resolveNode(this.currentPath) as TerminalDirectory;
    }

    listFiles(): string[] {
        const dir = this.getCurrentDir();
        return Object.keys(dir.children).map(name => {
            const child = dir.children[name];
            return child.type === 'dir' ? `${name}/` : name;
        });
    }

    readFile(filename: string): string | null {
        const dir = this.getCurrentDir();
        const file = dir.children[filename];
        if (file && file.type === 'file') {
            return file.content;
        }
        return null;
    }

    writeFile(filename: string, content: string) {
        const dir = this.getCurrentDir();
        dir.children[filename] = {
            name: filename,
            type: 'file',
            content
        };
    }
}

// Command Parser & Executor
export class TerminalOS {
    fs: MockFileSystem;

    constructor() {
        this.fs = new MockFileSystem();
    }

    async execute(commandStr: string): Promise<string> {
        const args = commandStr.trim().split(' ');
        const cmd = args[0];
        const params = args.slice(1);

        switch (cmd) {
            case 'ls':
                return this.fs.listFiles().join('  ');

            case 'cat':
                if (params.length === 0) return 'usage: cat <filename>';
                const content = this.fs.readFile(params[0]);
                return content !== null ? content : `cat: ${params[0]}: No such file`;

            case 'clear':
                return '\x1b[2J\x1b[0;0H'; // ANSI clear screen

            case 'pwd':
                return '/' + this.fs.currentPath.join('/');

            case 'help':
                return `
Available commands:
  ls          List files
  cat <file>  Read file content
  clear       Clear terminal
  pwd         Print working directory
  
AI Tools (Restricted Access):
  qwen <cmd>    Use Qwen-2.5-Coder for hints (2 tokens/query)
  gemini <cmd>  Use Gemini-2.0-Flash for debugging (5 tokens/query)
  
Try: 'qwen hint' or 'gemini debug solution.js'
                `.trim();

            case 'qwen':
                return await this.handleAICommand('qwen', params);

            case 'gemini':
                return await this.handleAICommand('gemini', params);

            case '':
                return '';

            default:
                return `command not found: ${cmd}`;
        }
    }

    async handleAICommand(model: 'qwen' | 'gemini', args: string[]): Promise<string> {
        if (args.length === 0 || args[0] === 'help') {
            if (model === 'qwen') {
                return `
Qwen-2.5-Coder (Local Logic Specialist)
Usage: qwen <command>

Commands:
  hint             Get a progressive hint for your solution
  explain <error>  Explain a specific error message
                `.trim();
            } else {
                return `
Gemini-2.0-Flash (Reasoning Engine)
Usage: gemini <command>

Commands:
  debug <file>     Analyze a file for logic bugs
  review <file>    Provide code review score (S/A/B/C)
  complexity <file> Analyze time/space complexity
                `.trim();
            }
        }

        const action = args.join(' ');
        const context = this.fs.readFile('solution.js') || "No code found.";

        try {
            const res = await fetch('/api/ai-terminal', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    command: model,
                    action: action,
                    context: context
                })
            });

            const data = await res.json();
            if (data.success) {
                return `\x1b[32m[${model.toUpperCase()}]\x1b[0m ${data.data}`;
            } else {
                return `\x1b[31m[Error]\x1b[0m ${data.data}`;
            }
        } catch (e) {
            return `\x1b[31m[Network Error]\x1b[0m Failed to reach AI secure proxy.`;
        }
    }
}
