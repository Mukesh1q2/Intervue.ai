// PDF Export Service for Resume Builder
// Uses html2canvas + jsPDF with a "Clone & Capture" strategy for stability

import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { smartPaginationReflow } from '@/lib/utils/pagination';

interface ExportOptions {
    filename?: string;
    scale?: number;
    format?: 'a4' | 'letter';
    orientation?: 'portrait' | 'landscape';
    cleanMode?: boolean;
}

const PAGE_FORMATS = {
    a4: { width: 210, height: 297 }, // mm
    letter: { width: 215.9, height: 279.4 }, // mm
};

/**
 * Creates a clean clone of the resume element for capturing.
 * This avoids issues with current UI transforms (zooming) and ensures
 * a standard A4 rendering regardless of the user's screen size.
 */
async function createCaptureClone(elementId: string, cleanMode: boolean = false): Promise<HTMLElement> {
    const original = document.getElementById(elementId);
    if (!original) throw new Error(`Element with id "${elementId}" not found`);

    // deep clone
    const clone = original.cloneNode(true) as HTMLElement;

    // Create a container that is fixed width (A4) but off-screen
    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.top = '-9999px';
    container.style.left = '0';
    container.style.width = '210mm'; // Force A4 width
    container.style.zIndex = '-1';

    // Reset styles on the clone to ensure it renders "flat" (no zoom/transform)
    clone.style.transform = 'none';
    clone.style.transformOrigin = 'top left';
    clone.style.margin = '0';
    clone.style.scale = '1';
    clone.style.width = '100%';
    clone.style.height = 'auto';
    clone.style.boxShadow = 'none';

    // FIX: Force standard spacing to prevent "smushed" text in PDF export
    // This is a critical fix for html2canvas text rendering
    const style = document.createElement('style');
    style.innerHTML = `
        * {
            letter-spacing: normal !important;
            font-variant-ligatures: none !important;
            text-rendering: geometricPrecision !important;
        }
        p, h1, h2, h3, h4, h5, h6, span, div, li {
            font-feature-settings: normal !important;
        }
    `;
    clone.appendChild(style);

    // === ATS CLEAN MODE LOGIC ===
    if (cleanMode) {
        // Force white background, black text
        clone.style.backgroundColor = '#ffffff';
        clone.style.color = '#000000';
        clone.style.fontFamily = 'Calibri, Arial, sans-serif';

        // Strip ALL colored elements
        const allElements = clone.querySelectorAll('*');
        allElements.forEach((el) => {
            const element = el as HTMLElement;
            // Retain layout but remove visual flair
            element.style.backgroundColor = 'transparent';
            element.style.color = '#000000';
            element.style.borderColor = '#000000';
            element.style.backgroundImage = 'none';
            element.style.boxShadow = 'none';

            // Remove icons (svgs often cause parsing issues in ATS)
            if (element.tagName.toLowerCase() === 'svg') {
                element.style.display = 'none';
            }

            // Fix borders for black & white
            if (element.classList.contains('border-b') || element.classList.contains('border-t') || element.style.borderBottom || element.style.borderTop) {
                element.style.borderColor = '#000000';
            }
        });

        // Remove photos for ATS
        const images = clone.querySelectorAll('div[role="img"]');
        images.forEach((img) => {
            (img as HTMLElement).style.display = 'none';
        });
    }

    container.appendChild(clone);
    document.body.appendChild(container);

    // Wait for images to be "ready" in the clone
    await new Promise(resolve => setTimeout(resolve, 100));

    // Apply Smart Pagination
    smartPaginationReflow(clone);

    return container;
}




export async function exportToPDF(
    elementId: string,
    options: ExportOptions = {}
): Promise<void> {
    const {
        filename = 'resume',
        format = 'a4',
        orientation = 'portrait',
        cleanMode = false,
    } = options;

    let container: HTMLElement | null = null;

    try {
        container = await createCaptureClone(elementId, cleanMode);

        // Apply "Reflow-Aware" Pagination
        const target = container.firstElementChild as HTMLElement;
        smartPaginationReflow(target);

        // The clone is inside the container. We capture the clone itself.
        // We wait a bit for any flexbox layouts to settle after margin changes
        await new Promise(r => setTimeout(r, 50));

        const canvas = await html2canvas(target, {
            scale: 3, // Increased to 3x for better text clarity
            useCORS: true,
            allowTaint: true,
            logging: false,
            backgroundColor: '#ffffff',
            height: target.scrollHeight, // Capture full height including new margins
            windowWidth: target.scrollWidth
        });

        const pageSize = PAGE_FORMATS[format];
        const pdf = new jsPDF({
            orientation,
            unit: 'mm',
            format,
        });

        const imgWidth = pageSize.width;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let heightLeft = imgHeight;
        let position = 0;

        const imgData = canvas.toDataURL('image/jpeg', 0.95);

        // First page
        pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageSize.height;

        // Additional pages
        let pageNum = 1;
        while (heightLeft > 0) {
            position = heightLeft - imgHeight; // This is negative, moving the image up
            // Actually standard slicing loop:
            // For page 2: position should shift the image up by 1 page height. 
            // pdf.addImage(data, format, x, y, w, h)
            // y is the coordinate on the PDF page where the Top-Left of the image is placed.
            // To show the second page of content, we place the image at y = -297mm.

            pdf.addPage();
            pageNum++;
            pdf.addImage(imgData, 'JPEG', 0, - (pageSize.height * (pageNum - 1)), imgWidth, imgHeight);

            // Optional: Draw Footer Page Number
            /*
            pdf.setFontSize(10);
            pdf.setTextColor(150);
            pdf.text(`Page ${pageNum}`, pageSize.width / 2, pageSize.height - 10, { align: 'center' });
            */

            heightLeft -= pageSize.height;
        }

        pdf.save(`${filename}.pdf`);

    } catch (err) {
        console.error('PDF Export Error:', err);
        throw err;
    } finally {
        if (container) document.body.removeChild(container);
    }
}

export async function exportToPNG(
    elementId: string,
    filename: string = 'resume'
): Promise<void> {
    let container: HTMLElement | null = null;

    try {
        container = await createCaptureClone(elementId); // No clean mode for PNG defaulting
        const target = container.firstElementChild as HTMLElement;

        // Apply shared pagination logic so PNG matches Live Preview
        smartPaginationReflow(target);
        await new Promise(r => setTimeout(r, 50));

        const canvas = await html2canvas(target, {
            scale: 3,
            useCORS: true,
            allowTaint: true,
            logging: false,
            backgroundColor: '#ffffff',
        });

        const link = document.createElement('a');
        link.download = `${filename}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();

    } catch (err) {
        console.error('PNG Export Error:', err);
        throw err;
    } finally {
        if (container) document.body.removeChild(container);
    }
}

export function printResume(elementId: string): void {
    const element = document.getElementById(elementId);
    if (!element) return;

    // For printing, we can just open a window with the innerHTML
    // but styles need to be copied or linked. 
    // A simpler approach for "Print" often involves CSS @media print, 
    // but since we have a dynamic preview, copying generated styles is safer.

    // Simplistic approach: Open new window, write HTML
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
        alert('Please allow popups to print');
        return;
    }

    const htmlContent = element.innerHTML;

    // We try to grab the Tailwind styles from the current document
    // This is approximate; for perfect printing using PDF export is often better.
    const styles = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
        .map(node => node.outerHTML)
        .join('');

    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Print Resume</title>
            ${styles}
            <style>
                @page { size: A4; margin: 0; }
                body { margin: 0; padding: 0; background: white; }
                #print-content { transform: none !important; width: 210mm !important; }
            </style>
        </head>
        <body>
            <div id="print-content">
                ${htmlContent}
            </div>
        </body>
        </html>
    `);

    printWindow.document.close();
    printWindow.focus();

    // Allow styles to load
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 1000);
}
