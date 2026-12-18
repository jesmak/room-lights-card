/**
 * How many rows of a sections view each layout takes. The height follows from the config alone (how many lights of
 * each kind, how many scenes and where they sit) and, in the full layout, from which tiles take both columns, which the
 * card measures once from their names. Never from the card's width or the lights' states.
 */

// A sections view's row and the gap between two, in pixels.
const ROW_PX = 56;
const ROW_GAP_PX = 8;

/** Home Assistant's default border, 1 px at the top and at the bottom. */
const BORDER_PX = 2;
/** The header row, the same on every card. */
const HEADER_PX = 32;

/** The full layout: 16 px of padding, 28 px lines 8 px apart, and groups at least 12 px from the header and each other. */
const FULL_PAD_PX = 16;
const FULL_LINE_PX = 28;
const LINE_GAP_PX = 8;
const GROUP_GAP_PX = 12;

/** The compact layout: 12 px of padding, 24 px lines 8 px apart, the first 6 px under the header. */
const COMPACT_PAD_PX = 12;
const COMPACT_LINE_PX = 24;
const COMPACT_TOP_PX = 6;

/** The rows of a card that can't show anything and says so. The text takes several lines in a narrow compact card. */
export const TROUBLE_ROWS = { full: 2, compact: 3, line: 1 };

/** What a tile's content may need and still share a line, half of a 320 px card's content less the gap. */
export const HALF_TILE_PX = 144;

/** The height of that many rows in pixels, the gaps between them included. */
export function heightOf(rows: number): number {
    return rows * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX;
}

/** The fewest whole rows that hold a card of that many pixels. */
function rowsFor(pixels: number): number {
    return Math.max(1, Math.ceil((pixels + ROW_GAP_PX) / (ROW_PX + ROW_GAP_PX)));
}

/**
 * The lines tiles take in two columns, in their order: a tile across both starts a line of its own, leaving the right
 * column empty after a tile alone on its left, as the grid places them.
 */
export function tileLines(across: boolean[]): number {
    let lines = 0;
    let left = false;
    for (const wide of across) {
        if (wide) {
            lines += 1;
            left = false;
        } else if (left) {
            left = false;
        } else {
            lines += 1;
            left = true;
        }
    }
    return lines;
}

function linesPx(lines: number, line: number): number {
    return lines * line + (lines - 1) * LINE_GAP_PX;
}

/** The full layout's rows, from how many lines each group has: the header, if any, then the groups at least 12 px apart. */
export function fullRows(groups: number[], headed = true): number {
    const parts = [...(headed ? [HEADER_PX] : []), ...groups.filter((lines) => lines > 0).map((lines) => linesPx(lines, FULL_LINE_PX))];
    const gaps = Math.max(0, parts.length - 1) * GROUP_GAP_PX;
    return rowsFor(BORDER_PX + 2 * FULL_PAD_PX + parts.reduce((sum, part) => sum + part, 0) + gaps);
}

/** The compact layout's rows: the header, if any, then its lines, each part a line of its own. */
export function compactRows(lines: number, headed = true): number {
    const body = lines ? (headed ? COMPACT_TOP_PX : 0) + linesPx(lines, COMPACT_LINE_PX) : 0;
    return rowsFor(BORDER_PX + 2 * COMPACT_PAD_PX + (headed ? HEADER_PX : 0) + body);
}

/**
 * The width of each of the two columns of tiles, from what their contents need: as wide as the widest tile on a
 * column, and as wide as half of the widest tile across both, less the gap. The card's styles keep a column at least a
 * quarter of its content wide on top of this.
 */
export function columnWidth(half: number[], across: number[]): number {
    return Math.ceil(Math.max(0, ...half, ...across.map((width) => (width - LINE_GAP_PX) / 2)));
}
