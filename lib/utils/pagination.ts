
/**
 * Smart Pagination Utility
 * Logic shared between PDF generation and Live Preview.
 */

export const A4_HEIGHT_PX = 1123; // 297mm @ 96dpi
export const PAGE_MARGIN_TOP = 40;
export const PAGE_MARGIN_BOTTOM = 40;

/**
 * Traverses the root element and injects top margins to elements that cross page boundaries.
 * This ensures content is not cut in half when printed or exported.
 */
export function smartPaginationReflow(root: HTMLElement) {
    // Select all potential "unbreakable" blocks.
    // We choose semantic/visual blocks: sections, roles, list items.
    const candidates = Array.from(root.querySelectorAll('section, h1, h2, h3, h4, p, li, .role-entry, .job-item'));

    // We need to verify if these are visible
    const visibleBlocks = candidates.filter(el => {
        const style = window.getComputedStyle(el);
        return style.display !== 'none' && style.visibility !== 'hidden';
    });

    for (const el of visibleBlocks) {
        const element = el as HTMLElement;

        // Reset any previously applied smart margins to avoid double-application (idempotency)
        // We check if we set a custom attribute or just check if it's huge?
        // Ideally we reset margintop if we suspect it's our margin.
        // But for now, let's assume this runs once per "view" or we need to be careful.
        // If we run this in LivePreview on every render, we might keep adding margins!
        // FIX: We should clear margins first? Or execute only on "clean" clones?
        // LivePreview runs on the real DOM. We need to be able to "Undo" it.
        // Store original margin in data attribute?

        // For now, let's just calculate. If we add margin, the next run sees the new position.
        // Getting Rects re-measures.
        // If we add 50px validly, the next run sees it starts 50px lower. 
        // It should NOT cross the boundary anymore.
        // So it is idempotent-ish.

        const rootRect = root.getBoundingClientRect();
        const elRect = element.getBoundingClientRect();

        const top = elRect.top - rootRect.top;
        const bottom = top + elRect.height;
        const height = elRect.height;

        // Skip massive elements larger than a page
        if (height > A4_HEIGHT_PX) continue;

        // NEW: If it's a structural container (section/div) and it's quite tall (> 300px),
        // we generally don't want to push the WHOLE thing if it just crosses the line.
        // We want to break INSIDE it.
        // So we skip shifting it, and rely on its children to be shifted.
        if (['SECTION', 'DIV', 'UL'].includes(element.tagName) && height > 300) {
            continue;
        }

        // Check Page Indexes (1-based)
        const startPageIdx = Math.floor(top / A4_HEIGHT_PX);
        const endPageIdx = Math.floor(bottom / A4_HEIGHT_PX);

        if (startPageIdx !== endPageIdx) {
            // CROSSING DETECTED
            // e.g. starts at 1000, ends at 1200. Boundary is 1123.

            // We want to push it to start at 1123 + Margin
            // The "Next Page" starts at (startPageIdx + 1) * 1123
            const nextPageStart = (startPageIdx + 1) * A4_HEIGHT_PX;
            const targetTop = nextPageStart + PAGE_MARGIN_TOP;

            const neededShift = targetTop - top;

            // Apply shift
            // We use margin-top.
            const currentMargin = parseInt(element.style.marginTop || '0');

            // Optimization: If we already shifted it effectively (it's near targetTop), skip?
            // If neededShift is tiny (1px), ignore?
            if (neededShift > 1) {
                element.style.marginTop = `${currentMargin + neededShift}px`;
            }
        }
    }
}
