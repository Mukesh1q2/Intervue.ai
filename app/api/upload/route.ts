// ==========================================
// INTERVUE AI - File Upload API Route
// ==========================================

import { NextRequest, NextResponse } from 'next/server';
import { resumeParser } from '@/lib/services/resume-parser';
import { writeFile, mkdir, readFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

// @ts-ignore
import pdfParse from 'pdf-parse';
// @ts-ignore
import mammoth from 'mammoth';

// Resume manifest type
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

async function ensureUploadsDir() {
  if (!existsSync(UPLOADS_DIR)) {
    await mkdir(UPLOADS_DIR, { recursive: true });
  }
}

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

export async function POST(request: NextRequest) {
  try {
    console.log("Upload request received");
    await ensureUploadsDir();

    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({
        success: false,
        error: 'No file uploaded'
      }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({
        success: false,
        error: 'Invalid file type. Please upload PDF, DOCX, or TXT'
      }, { status: 400 });
    }

    // Validate file size (10MB limit)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json({
        success: false,
        error: 'File too large. Maximum size is 10MB'
      }, { status: 400 });
    }

    console.log(`Processing file: ${file.name} (${file.type})`);

    // Extract text from file
    let text: string = '';
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64Data = buffer.toString('base64');

    try {
      if (file.type === 'application/pdf') {
        console.log("Parsing PDF with pdf-parse...");
        // @ts-ignore
        const data = await pdfParse(buffer);
        text = data.text;
      } else if (file.type.includes('word') || file.type === 'application/msword') {
        console.log("Parsing DOCX with mammoth...");
        const result = await mammoth.extractRawText({ arrayBuffer });
        text = result.value;
      } else if (file.type === 'text/plain') {
        text = await file.text();
      }
      // If other type or parsing logic skipped, text remains ''
    } catch (extractError) {
      console.warn('Local parsing failed, falling back to AI multimodal:', extractError);
      // Suppress error - we will use Gemini Vision/Multimodal
    }

    // Parse the resume for manifest (optional - if text empty, manifest will rely on defaults)
    let parsedResume: any = { profile: { name: 'Processing...', title: 'Pending...' } };
    let confidenceMap: any = {};

    if (text && text.trim().length > 50) {
      try {
        parsedResume = await resumeParser.parse(text, {
          extractSkills: true,
          extractConfidence: true,
          normalizeDates: true
        });
        confidenceMap = resumeParser.generateConfidenceMap(parsedResume);
      } catch (e) { console.warn("Manifest parsing failed", e); }
    }

    // Save the file to disk
    const resumeId = `resume_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const fileExtension = file.name.split('.').pop() || 'pdf';
    const savedFileName = `${resumeId}.${fileExtension}`;
    const filePath = path.join(UPLOADS_DIR, savedFileName);

    await writeFile(filePath, buffer);

    // Update manifest
    const manifest = await getManifest();
    const newEntry: ResumeManifestEntry = {
      id: resumeId,
      originalName: file.name,
      savedName: savedFileName,
      fileSize: file.size,
      fileType: file.type,
      uploadedAt: new Date().toISOString(),
      profileName: parsedResume.profile?.name || 'Uploaded File',
      profileTitle: parsedResume.profile?.title || 'Processing...'
    };
    manifest.resumes.unshift(newEntry);
    await saveManifest(manifest);

    return NextResponse.json({
      success: true,
      data: {
        resumeId,
        fileName: file.name,
        fileSize: file.size,
        extractedText: text, // Might be empty
        base64: base64Data, // New field
        mimeType: file.type, // New field
        parsedResume,
        confidenceMap,
      }
    });

  } catch (error) {
    console.error('Upload API Critical Error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Internal Server Error'
    }, { status: 500 });
  }
}
