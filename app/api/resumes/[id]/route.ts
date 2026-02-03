// ==========================================
// INTERVUE AI - Resume Download API Route
// ==========================================

import { NextRequest, NextResponse } from 'next/server';
import { readFile, unlink, writeFile } from 'fs/promises';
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

async function saveManifest(manifest: ResumeManifest): Promise<void> {
    await writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
}

// GET /api/resumes/[id] - Download a specific resume
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params;
        const manifest = await getManifest();

        const resume = manifest.resumes.find(r => r.id === id);

        if (!resume) {
            return NextResponse.json({
                success: false,
                error: 'Resume not found'
            }, { status: 404 });
        }

        const filePath = path.join(UPLOADS_DIR, resume.savedName);

        if (!existsSync(filePath)) {
            return NextResponse.json({
                success: false,
                error: 'File not found on disk'
            }, { status: 404 });
        }

        const fileBuffer = await readFile(filePath);

        return new NextResponse(fileBuffer, {
            headers: {
                'Content-Type': resume.fileType,
                'Content-Disposition': `attachment; filename="${resume.originalName}"`,
                'Content-Length': String(fileBuffer.length)
            }
        });
    } catch (error) {
        console.error('Error downloading resume:', error);
        return NextResponse.json({
            success: false,
            error: 'Failed to download resume'
        }, { status: 500 });
    }
}

// DELETE /api/resumes/[id] - Delete a specific resume
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params;
        const manifest = await getManifest();

        const resumeIndex = manifest.resumes.findIndex(r => r.id === id);

        if (resumeIndex === -1) {
            return NextResponse.json({
                success: false,
                error: 'Resume not found'
            }, { status: 404 });
        }

        const resume = manifest.resumes[resumeIndex];
        const filePath = path.join(UPLOADS_DIR, resume.savedName);

        // Delete file from disk
        if (existsSync(filePath)) {
            await unlink(filePath);
        }

        // Remove from manifest
        manifest.resumes.splice(resumeIndex, 1);
        await saveManifest(manifest);

        return NextResponse.json({
            success: true,
            message: 'Resume deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting resume:', error);
        return NextResponse.json({
            success: false,
            error: 'Failed to delete resume'
        }, { status: 500 });
    }
}
