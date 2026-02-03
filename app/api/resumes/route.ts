// ==========================================
// INTERVUE AI - Resumes List API Route
// ==========================================

import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

interface ResumeManifestEntry {
    id: string;
    originalName: string;
    savedName: string;
    fileSize: number;
    fileType: string;
    uploadedAt: string;
    profileName: string;
    profileTitle: string;
}

interface ResumeManifest {
    resumes: ResumeManifestEntry[];
}

const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads');
const MANIFEST_PATH = path.join(UPLOADS_DIR, 'manifest.json');

async function getManifest(): Promise<ResumeManifest> {
    try {
        if (existsSync(MANIFEST_PATH)) {
            const data = await readFile(MANIFEST_PATH, 'utf-8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.warn('Error reading manifest:', error);
    }
    return { resumes: [] };
}

export async function GET(request: NextRequest) {
    try {
        const manifest = await getManifest();

        // Add download URLs to each resume
        const resumesWithUrls = manifest.resumes.map(resume => ({
            ...resume,
            downloadUrl: `/uploads/${resume.savedName}`
        }));

        return NextResponse.json({
            success: true,
            data: {
                resumes: resumesWithUrls,
                count: resumesWithUrls.length
            }
        });
    } catch (error) {
        console.error('Error listing resumes:', error);
        return NextResponse.json({
            success: false,
            error: 'Failed to list resumes'
        }, { status: 500 });
    }
}
