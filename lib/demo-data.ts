// Simple in-memory store for Demo User data
// This persists across API calls in the same server instance (e.g. during a demo session)

export const demoData = {
    experiences: [] as any[],
    education: [] as any[],
    skills: [
        { id: 's1', name: 'React' },
        { id: 's2', name: 'Node.js' },
        { id: 's3', name: 'System Design' }
    ] as any[],
};
