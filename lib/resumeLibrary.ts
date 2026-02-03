// Resume Library Service
// Manages multiple saved resumes with local storage persistence

import { ResumeData, TemplateId } from './types';

export interface SavedResume {
    id: string;
    name: string;
    createdAt: string;
    updatedAt: string;
    data: ResumeData;
    thumbnail?: string; // Base64 preview image
    isPublic: boolean;
    publicSlug?: string;
}

const STORAGE_KEY = 'intervue_saved_resumes';

// Generate unique ID
function generateId(): string {
    return `resume_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Generate public slug from name
function generateSlug(name: string): string {
    const base = name.toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .slice(0, 30);
    const suffix = Math.random().toString(36).substr(2, 4);
    return `${base}-${suffix}`;
}

// Get all saved resumes
export function getSavedResumes(): SavedResume[] {
    if (typeof window === 'undefined') return [];

    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) return [];
        return JSON.parse(stored);
    } catch (error) {
        console.error('Failed to load saved resumes:', error);
        return [];
    }
}

// Get a single resume by ID
export function getResumeById(id: string): SavedResume | null {
    const resumes = getSavedResumes();
    return resumes.find(r => r.id === id) || null;
}

// Get a resume by public slug
export function getResumeBySlug(slug: string): SavedResume | null {
    const resumes = getSavedResumes();
    return resumes.find(r => r.isPublic && r.publicSlug === slug) || null;
}

// Save a new resume
export function saveResume(
    data: ResumeData,
    name?: string,
    existingId?: string
): SavedResume {
    const resumes = getSavedResumes();
    const now = new Date().toISOString();

    // Check if updating existing
    const existingIndex = existingId
        ? resumes.findIndex(r => r.id === existingId)
        : -1;

    if (existingIndex >= 0) {
        // Update existing
        const updated: SavedResume = {
            ...resumes[existingIndex],
            data,
            updatedAt: now,
            name: name || resumes[existingIndex].name,
        };
        resumes[existingIndex] = updated;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(resumes));
        return updated;
    }

    // Create new
    const newResume: SavedResume = {
        id: generateId(),
        name: name || `${data.profile.name}'s Resume`,
        createdAt: now,
        updatedAt: now,
        data,
        isPublic: false,
    };

    resumes.unshift(newResume); // Add to beginning
    localStorage.setItem(STORAGE_KEY, JSON.stringify(resumes));
    return newResume;
}

// Delete a resume
export function deleteResume(id: string): boolean {
    const resumes = getSavedResumes();
    const filtered = resumes.filter(r => r.id !== id);

    if (filtered.length === resumes.length) return false;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    return true;
}

// Duplicate a resume
export function duplicateResume(id: string, newName?: string): SavedResume | null {
    const original = getResumeById(id);
    if (!original) return null;

    const duplicate: SavedResume = {
        ...original,
        id: generateId(),
        name: newName || `${original.name} (Copy)`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isPublic: false,
        publicSlug: undefined,
    };

    const resumes = getSavedResumes();
    resumes.unshift(duplicate);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(resumes));
    return duplicate;
}

// Rename a resume
export function renameResume(id: string, newName: string): SavedResume | null {
    const resumes = getSavedResumes();
    const index = resumes.findIndex(r => r.id === id);

    if (index < 0) return null;

    resumes[index] = {
        ...resumes[index],
        name: newName,
        updatedAt: new Date().toISOString(),
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(resumes));
    return resumes[index];
}

// Toggle public visibility
export function togglePublicResume(id: string): SavedResume | null {
    const resumes = getSavedResumes();
    const index = resumes.findIndex(r => r.id === id);

    if (index < 0) return null;

    const resume = resumes[index];
    const isPublic = !resume.isPublic;

    resumes[index] = {
        ...resume,
        isPublic,
        publicSlug: isPublic ? generateSlug(resume.data.profile.name) : undefined,
        updatedAt: new Date().toISOString(),
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(resumes));
    return resumes[index];
}

// Update public slug
export function updatePublicSlug(id: string, newSlug: string): SavedResume | null {
    const resumes = getSavedResumes();
    const index = resumes.findIndex(r => r.id === id);

    if (index < 0) return null;

    // Check if slug is already taken
    const slugTaken = resumes.some(r => r.id !== id && r.publicSlug === newSlug);
    if (slugTaken) return null;

    resumes[index] = {
        ...resumes[index],
        publicSlug: newSlug,
        updatedAt: new Date().toISOString(),
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(resumes));
    return resumes[index];
}

// Export for import/export functionality
export function exportResumesToJSON(): string {
    return JSON.stringify(getSavedResumes(), null, 2);
}

// Import resumes from JSON
export function importResumesFromJSON(jsonString: string): number {
    try {
        const imported: SavedResume[] = JSON.parse(jsonString);
        if (!Array.isArray(imported)) return 0;

        const existing = getSavedResumes();
        const existingIds = new Set(existing.map(r => r.id));

        // Only add non-duplicate resumes
        const newResumes = imported.filter(r => !existingIds.has(r.id));

        const merged = [...newResumes, ...existing];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));

        return newResumes.length;
    } catch (error) {
        console.error('Failed to import resumes:', error);
        return 0;
    }
}
