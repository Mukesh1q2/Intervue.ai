
import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import { JobListing, JobApplication } from '@/lib/types';

interface JobState {
    savedJobs: JobListing[]; // Store full objects
    applications: JobApplication[];

    // Actions
    toggleSaveJob: (job: JobListing) => void;
    addApplication: (application: JobApplication) => void;
    removeApplication: (appId: string) => void;
    updateApplicationStatus: (appId: string, status: JobApplication['status']) => void;
    updateApplicationNotes: (appId: string, notes: string) => void;

    // Getters
    isJobSaved: (jobId: string) => boolean;
    hasApplied: (jobId: string) => boolean;

    // Cache
    jobCache: Record<string, { data: JobListing[], timestamp: number }>;
    setJobCache: (key: string, data: JobListing[]) => void;
    getJobCache: (key: string) => JobListing[] | null;
}

export const useJobStore = create<JobState>()(
    devtools(
        persist(
            (set, get) => ({
                savedJobs: [],
                applications: [],

                toggleSaveJob: (job) => set((state) => {
                    const isSaved = state.savedJobs.some(j => j.id === job.id);
                    if (isSaved) {
                        return { savedJobs: state.savedJobs.filter(j => j.id !== job.id) };
                    } else {
                        return { savedJobs: [...state.savedJobs, job] };
                    }
                }),

                addApplication: (application) => set((state) => ({
                    applications: [...state.applications, application]
                })),

                removeApplication: (appId) => set((state) => ({
                    applications: state.applications.filter(app => app.id !== appId)
                })),

                updateApplicationStatus: (appId, status) => set((state) => ({
                    applications: state.applications.map(app =>
                        app.id === appId ? { ...app, status } : app
                    )
                })),

                updateApplicationNotes: (appId, notes) => set((state) => ({
                    applications: state.applications.map(app =>
                        app.id === appId ? { ...app, notes } : app
                    )
                })),

                isJobSaved: (jobId) => get().savedJobs.some(j => j.id === jobId),
                hasApplied: (jobId) => get().applications.some(app => app.jobId === jobId),

                // Cache Actions
                jobCache: {},
                setJobCache: (key, data) => set((state) => ({
                    jobCache: {
                        ...state.jobCache,
                        [key]: { data, timestamp: Date.now() }
                    }
                })),
                getJobCache: (key) => {
                    const cache = get().jobCache[key];
                    // Client side cache TTL: 5 minutes
                    if (cache && (Date.now() - cache.timestamp < 5 * 60 * 1000)) {
                        return cache.data;
                    }
                    return null;
                }
            }),
            {
                name: 'intervue-job-store',
                partialize: (state) => ({
                    savedJobs: state.savedJobs,
                    applications: state.applications,
                    // We DO NOT persist jobCache to localStorage to avoid quota issues
                    // It will be memory-only (refreshing page clears it, but navigating back preserves it if Zustand is configured right)
                }),
            }
        )
    )
);
