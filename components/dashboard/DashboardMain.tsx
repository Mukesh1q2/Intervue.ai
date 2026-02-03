'use client';

import { useUIStore } from '@/lib/store';

export default function DashboardMain({ children }: { children: React.ReactNode }) {
    const { sidebar_open } = useUIStore();

    return (
        <div className={`flex-1 flex flex-col transition-all duration-300 relative z-10 ${sidebar_open ? 'lg:pl-72' : 'lg:pl-20'}`}>
            <main className="flex-1 w-full max-w-[1600px] mx-auto overflow-x-hidden p-4 lg:p-6">
                {/* Mobile Header Spacer */}
                <div className="h-16 lg:hidden" />
                {children}
            </main>
        </div>
    );
}
