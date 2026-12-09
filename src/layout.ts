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

/** The text a card with nothing to show has in place of its lights: 13 px on a 20 px line. */
export const MESSAGE_PX = 20;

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

/** One group of the full layout: its lines, or a fixed height such as the message's. */
export type Group = { lines: number } | { px: number };

function groupPx(group: Group, line: number): number {
    return "px" in group ? group.px : group.lines * line + (group.lines - 1) * LINE_GAP_PX;
}

/** The full layout's rows: the header, then each group at least 12 px from what is above it. */
export function fullRows(groups: Group[]): number {
    const shown = groups.filter((group) => "px" in group || group.lines > 0);
    const body = shown.reduce((sum, group) => sum + GROUP_GAP_PX + groupPx(group, FULL_LINE_PX), 0);
    return rowsFor(BORDER_PX + 2 * FULL_PAD_PX + HEADER_PX + body);
}

/** The compact layout's rows: the header, then its lines, each part a line of its own, or the message. */
export function compactRows(lines: number, message: boolean): number {
    const body = message ? COMPACT_TOP_PX + MESSAGE_PX : lines ? COMPACT_TOP_PX + groupPx({ lines }, COMPACT_LINE_PX) : 0;
    return rowsFor(BORDER_PX + 2 * COMPACT_PAD_PX + HEADER_PX + body);
}

/**
 * The width of each of the two columns of tiles, from what their contents need: as wide as the widest tile on a
 * column, and as wide as half of the widest tile across both, less the gap. The card's styles keep a column at least a
 * quarter of its content wide on top of this.
 */
export function columnWidth(half: number[], across: number[]): number {
    return Math.ceil(Math.max(0, ...half, ...across.map((width) => (width - LINE_GAP_PX) / 2)));
}
