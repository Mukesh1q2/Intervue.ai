export interface CompanyConfig {
    name: string;
    ats: 'greenhouse' | 'lever' | 'ashby';
    boardId: string; // The ID used in the URL (e.g., 'razorpay' for boards.greenhouse.io/razorpay)
    logo?: string;
}

export const TARGET_COMPANIES: CompanyConfig[] = [
    // Greenhouse
    { name: 'Razorpay', ats: 'greenhouse', boardId: 'razorpay' },
    { name: 'Cred', ats: 'greenhouse', boardId: 'cred' },
    { name: 'Zerodha', ats: 'greenhouse', boardId: 'zerodha' },
    { name: 'Stripe', ats: 'greenhouse', boardId: 'stripe' },
    { name: 'Coinbase', ats: 'greenhouse', boardId: 'coinbase' },
    { name: 'Postman', ats: 'greenhouse', boardId: 'postman' },
    { name: 'Groww', ats: 'greenhouse', boardId: 'groww' },

    // Lever
    { name: 'Netflix', ats: 'lever', boardId: 'netflix' },
    { name: 'Atlassian', ats: 'lever', boardId: 'atlassian' },
    { name: 'Spotify', ats: 'lever', boardId: 'spotify' },
    { name: 'Razorpay (Lever)', ats: 'lever', boardId: 'razorpay' }, // Sometimes companies switch or use multiple
];
