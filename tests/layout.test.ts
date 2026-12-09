import { describe, expect, it } from "vitest";

import { columnWidth, compactRows, fullRows, heightOf, tileLines } from "../src/layout";

describe("layout", () => {
    it.each([
        ["no tiles", [], 0],
        ["two side by side", [false, false], 1],
        ["three, the last alone", [false, false, false], 2],
        ["one across both", [true], 1],
        ["one alone on the left before one across both, which starts a line of its own", [false, true, false], 3],
        ["one across both between pairs", [false, false, true, false, false], 3],
    ])("puts %s on their lines", (_case, across, lines) => {
        expect(tileLines(across)).toBe(lines);
    });

    it.each([
        ["a light with its scenes on its row", [{ lines: 1 }], 2],
        ["two lights and a line of scenes", [{ lines: 2 }, { lines: 0 }, { lines: 1 }], 3],
        ["two lights, four toggles across both and three scenes across both", [{ lines: 2 }, { lines: 4 }, { lines: 3 }], 7],
        ["three lights, a toggle, two lines of scenes", [{ lines: 3 }, { lines: 1 }, { lines: 2 }], 5],
        ["nothing but the message", [{ lines: 0 }, { px: 20 }], 2],
    ])("counts the full layout's rows for %s", (_case, groups, rows) => {
        expect(fullRows(groups)).toBe(rows);
    });

    it.each([
        ["a light and its line of scenes, in two rows exactly", 2, false, 2],
        ["three lines", 3, false, 3],
        ["four lines", 4, false, 3],
        ["the message", 0, true, 2],
    ])("counts the compact layout's rows for %s", (_case, lines, message, rows) => {
        expect(compactRows(lines, message)).toBe(rows);
    });

    it("gives the columns of tiles the width of the widest on them, or half of the widest across both less the gap", () => {
        expect(columnWidth([93.2, 121], [])).toBe(121);
        expect(columnWidth([121], [276])).toBe(134);
        expect(columnWidth([], [])).toBe(0);
    });

    it("measures rows with the gaps between them", () => {
        expect(heightOf(1)).toBe(56);
        expect(heightOf(3)).toBe(184);
    });
});
