
import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

// Types for parsers
type PDFParseFn = (buffer: Buffer, options?: Record<string, any>) => Promise<{
    text: string;
    numpages: number;
    numrender: number;
    info: Record<string, unknown>;
    metadata: Record<string, unknown>;
    version: string;
}>;

type MammothExtractFn = (options: { arrayBuffer: ArrayBuffer }) => Promise<{ value: string }>;

let pdfParse: PDFParseFn | null = null;
let mammothExtractRawText: MammothExtractFn | null = null;

async function loadParsers() {
    if (!pdfParse) {
        try {
            // @ts-ignore
            const pdfParseModule = await import('pdf-parse');
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            if ((pdfParseModule as any).default) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                pdfParse = (pdfParseModule as any).default;
            }
        } catch (error) {
            console.warn('pdf-parse not available, using fallback');
            pdfParse = null;
        }
    }
    if (!mammothExtractRawText) {
        try {
            // @ts-ignore
            const mammothModule = await import('mammoth');
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            if ((mammothModule as any) && (mammothModule as any).extractRawText) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                mammothExtractRawText = (mammothModule as any).extractRawText;
            }
        } catch (error) {
            console.warn('mammoth not available, using fallback');
            mammothExtractRawText = null;
        }
    }
}

async function extractTextFromPDF(buffer: Buffer, pdfParser: PDFParseFn): Promise<string> {
    const data = await pdfParser(buffer);
    return data.text;
}

async function extractTextFromDOCXBuffer(arrayBuffer: ArrayBuffer, mammothExtractor: MammothExtractFn): Promise<string> {
    const result = await mammothExtractor({ arrayBuffer });
    return result.value;
}

const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads');
const MANIFEST_PATH = path.join(UPLOADS_DIR, 'manifest.json');

async function getManifest() {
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

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params;
        await loadParsers();

        const manifest = await getManifest();
        const resume = manifest.resumes.find((r: any) => r.id === id);

        if (!resume) {
            return NextResponse.json({ success: false, error: 'Resume not found' }, { status: 404 });
        }

        const filePath = path.join(UPLOADS_DIR, resume.savedName);

        if (!existsSync(filePath)) {
            return NextResponse.json({ success: false, error: 'File not found on disk' }, { status: 404 });
        }

        const fileBuffer = await readFile(filePath);
        let text = '';

        if (resume.fileType === 'application/pdf' && pdfParse) {
            text = await extractTextFromPDF(fileBuffer, pdfParse);
        } else if ((resume.fileType.includes('word') || resume.fileType === 'application/msword') && mammothExtractRawText) {
            const arrayBuffer = fileBuffer.buffer.slice(fileBuffer.byteOffset, fileBuffer.byteOffset + fileBuffer.byteLength);
            text = await extractTextFromDOCXBuffer(arrayBuffer, mammothExtractRawText);
        } else if (resume.fileType === 'text/plain') {
            text = fileBuffer.toString('utf-8');
        } else {
            return NextResponse.json({ success: false, error: 'Unsupported file type for parsing' }, { status: 400 });
        }

        if (!text || text.trim().length < 50) {
            return NextResponse.json({ success: false, error: 'Could not extract text from file' }, { status: 400 });
        }

        return NextResponse.json({
            success: true,
            data: {
                text,
                originalName: resume.originalName
            }
        });

    } catch (error) {
        console.error('Error parsing existing resume:', error);
        return NextResponse.json({
            success: false,
            error: error instanceof Error ? error.message : 'Failed to parse resume'
        }, { status: 500 });
    }
}
