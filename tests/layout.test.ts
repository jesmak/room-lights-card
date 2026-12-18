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
        ["a light with its scenes on its row", [1], true, 2],
        ["two lights and a line of scenes", [2, 0, 1], true, 3],
        ["two lights, four toggles across both and three scenes across both", [2, 4, 3], true, 7],
        ["three lights, a toggle, two lines of scenes", [3, 1, 2], true, 5],
        ["two lights and a line of scenes with no header", [2, 0, 1], false, 3],
        ["a light with no header", [1], false, 2],
    ])("counts the full layout's rows for %s", (_case, groups, headed, rows) => {
        expect(fullRows(groups, headed)).toBe(rows);
    });

    it.each([
        ["a light and its line of scenes, in two rows exactly", 2, true, 2],
        ["three lines", 3, true, 3],
        ["four lines", 4, true, 3],
        ["three lines with no header, in two rows", 3, false, 2],
    ])("counts the compact layout's rows for %s", (_case, lines, headed, rows) => {
        expect(compactRows(lines, headed)).toBe(rows);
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
