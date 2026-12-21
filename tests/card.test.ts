import { afterEach, describe, expect, it, vi } from "vitest";

import { compact, fromArea } from "../src/editor";
import { areaLights, areaScenes } from "../src/lights";
import type { HassEntity, HomeAssistant } from "../src/hass";
import { browserLanguage, translate } from "../src/localize/localize";
import "../src/room-lights-card";
import type { RoomLightsCard } from "../src/room-lights-card";
import type { RoomLightsCardConfig } from "../src/types";
import { makeHass } from "./fixtures";

const OFFICE: Partial<RoomLightsCardConfig> = {
    area: "office",
    lights: ["light.ceiling_office_white", "light.ceiling_office_ring", "light.led_strip_office", "light.desk_lamp"],
    scenes: ["scene.office_bright", "scene.office_music", { entity: "scene.office_strip_night", name: "Night" }, "script.office_script"],
};

async function card(hass: HomeAssistant, config: Partial<RoomLightsCardConfig>): Promise<RoomLightsCard> {
    const element = document.createElement("room-lights-card");
    element.setConfig({ type: "custom:room-lights-card", ...config } as RoomLightsCardConfig);
    element.hass = hass;
    document.body.append(element);
    await element.updateComplete;
    return element;
}

const root = (element: RoomLightsCard): ShadowRoot => element.shadowRoot!;
const text = (node: Element | null | undefined): string => (node?.textContent ?? "").replace(/\s+/g, " ").trim();
const all = (element: RoomLightsCard, selector: string): Element[] => [...root(element).querySelectorAll(selector)];

/** Puts a bar 200 px wide at the left edge, since happy-dom lays nothing out. */
function measure(bar: Element): void {
    bar.getBoundingClientRect = () => ({ left: 0, width: 200, top: 0, height: 32, right: 200, bottom: 32, x: 0, y: 0, toJSON: () => ({}) });
}

function pointer(bar: Element, type: string, clientX: number, pointerType = "mouse"): void {
    bar.dispatchEvent(new PointerEvent(type, { clientX, button: 0, pointerId: 1, pointerType, bubbles: true }));
}

describe("room-lights-card", () => {
    afterEach(() => {
        document.body.innerHTML = "";
        vi.useRealTimers();
    });

    it("shows dimmable lights as rows with bars, the rest as tiles, and each scene where it belongs", async () => {
        const element = await card(makeHass(), OFFICE);
        expect(text(root(element).querySelector(".look-title"))).toBe("Office");
        expect(all(element, ".row .bar-name").map(text)).toEqual(["Ceiling Light", "Ceiling Ring", "LED strip"]);
        expect(all(element, ".tile.light").map(text)).toEqual(["Desk lamp"]);
        // The night scene sets the strip alone, so it sits on the strip's row. The others are the room's.
        expect(all(element, ".row-scenes")[2].querySelector(".scene")?.getAttribute("title")).toBe("Night");
        expect(all(element, ".tile.scene").map(text)).toEqual(["Office bright", "Office music", "Office script"]);
    });

    it("says how many lights are on in the viewer's language, and a bar's brightness only while it is on", async () => {
        const element = await card(makeHass({}, "fi"), OFFICE);
        expect(text(root(element).querySelector(".status"))).toBe("3/4 päällä");
        expect(all(element, ".bar").map((bar) => text(bar.querySelector(".value")))).toEqual(["100 %", "", "40 %"]);
    });

    it.each([
        ["the count of the lights on", OFFICE.lights, {}, "3/4 on"],
        [
            "only an on/off light on",
            OFFICE.lights,
            { "light.ceiling_office_white": { state: "off" }, "light.led_strip_office": { state: "off" } },
            "1/4 on",
        ],
        ["a single light, without a count", ["light.ceiling_office_white"], {}, "On"],
        ["everything off", ["light.ceiling_office_ring"], {}, "Off"],
        ["one unavailable and one on", ["light.bar_strip", "light.ceiling_office_white"], {}, "1/2 on"],
        ["a switch alone on", ["light.ceiling_office_ring", "switch.terrace_socket"], {}, "1/2 on"],
        [
            "several lights, all unavailable",
            ["light.bar_strip", "light.ceiling_office_ring"],
            { "light.ceiling_office_ring": { state: "unavailable" } },
            "Unavailable",
        ],
        ["several lights, one unavailable and the rest off", ["light.bar_strip", "light.ceiling_office_ring"], {}, "Off"],
        ["a single switch on", ["switch.terrace_socket"], {}, "On"],
    ])("status with %s", async (_case, lights, states, status) => {
        const element = await card(makeHass(states as Record<string, Partial<HassEntity>>), { lights: lights as string[] });
        expect(text(root(element).querySelector(".status"))).toBe(status);
    });

    it("turns off every light of the card when a switch alone is on", async () => {
        const hass = makeHass();
        const element = await card(hass, { lights: ["light.ceiling_office_ring", "switch.terrace_socket"] });
        (root(element).querySelector("button.room") as HTMLElement).click();
        expect(hass.callService).toHaveBeenCalledWith("homeassistant", "turn_off", {
            entity_id: ["light.ceiling_office_ring", "switch.terrace_socket"],
        });
    });

    it("shows a device's new name when the device is renamed", async () => {
        const hass = makeHass();
        const element = await card(hass, OFFICE);
        const renamed: HomeAssistant = {
            ...hass,
            devices: { ...hass.devices },
            formatEntityName: (state, parts) =>
                state.entity_id === "light.led_strip_office" ? "Shelf strip" : hass.formatEntityName!(state, parts),
        };
        element.hass = renamed;
        await element.updateComplete;
        expect(all(element, ".row .bar-name").map(text)).toContain("Shelf strip");
    });

    describe("turning the room on", () => {
        const allOff = {
            "light.ceiling_office_white": { state: "off" },
            "light.led_strip_office": { state: "off" },
            "light.desk_lamp": { state: "off" },
        };

        it.each([
            ["all lights by default", {}, ["homeassistant", "turn_on", { entity_id: OFFICE.lights }]],
            [
                "the chosen lights",
                { turn_on: "lights", turn_on_lights: ["light.ceiling_office_white", "light.downlights_living"] },
                ["homeassistant", "turn_on", { entity_id: ["light.ceiling_office_white"] }],
            ],
            [
                "all lights when none chosen is on the card",
                { turn_on: "lights", turn_on_lights: ["light.gone"] },
                ["homeassistant", "turn_on", { entity_id: OFFICE.lights }],
            ],
            [
                "a scene",
                { turn_on: "scene", turn_on_scene: "scene.office_bright" },
                ["scene", "turn_on", { entity_id: "scene.office_bright" }],
            ],
            ["a script", { turn_on: "scene", turn_on_scene: "script.disco" }, ["script", "turn_on", { entity_id: "script.disco" }]],
            ["all lights when no scene is set", { turn_on: "scene" }, ["homeassistant", "turn_on", { entity_id: OFFICE.lights }]],
        ])("%s", async (_case, extra, expected) => {
            const hass = makeHass(allOff);
            const element = await card(hass, { ...OFFICE, ...extra } as Partial<RoomLightsCardConfig>);
            expect(text(root(element).querySelector(".status"))).toBe("Off");
            (root(element).querySelector("button.room") as HTMLElement).click();
            expect(hass.callService).toHaveBeenCalledWith(...expected);
        });
    });

    it("sets the brightness where the bar is let go, and keeps showing it until Home Assistant answers", async () => {
        const hass = makeHass();
        const element = await card(hass, OFFICE);
        const bar = all(element, ".bar")[0];
        measure(bar);
        pointer(bar, "pointerdown", 20);
        pointer(bar, "pointermove", 90);
        await element.updateComplete;
        expect(hass.callService).not.toHaveBeenCalled();
        pointer(bar, "pointerup", 120);
        expect(hass.callService).toHaveBeenCalledWith("light", "turn_on", { entity_id: "light.ceiling_office_white", brightness_pct: 60 });
        await element.updateComplete;
        expect(text(bar.querySelector(".value"))).toBe("60%");

        // Any new state of the light ends the wait.
        element.hass = makeHass({
            "light.ceiling_office_white": { state: "on", attributes: { brightness: 51, supported_color_modes: ["color_temp"] } },
        });
        await element.updateComplete;
        expect(text(bar.querySelector(".value"))).toBe("20%");
    });

    it("turns a light off when its bar is let go at the start", async () => {
        const hass = makeHass();
        const element = await card(hass, OFFICE);
        const bar = all(element, ".bar")[0];
        measure(bar);
        pointer(bar, "pointerdown", 100);
        pointer(bar, "pointerup", -30);
        expect(hass.callService).toHaveBeenCalledWith("light", "turn_off", { entity_id: "light.ceiling_office_white" });
    });

    it("sends nothing when the browser takes the pointer for scrolling", async () => {
        const hass = makeHass();
        const element = await card(hass, OFFICE);
        const bar = all(element, ".bar")[0];
        measure(bar);
        pointer(bar, "pointerdown", 100);
        pointer(bar, "pointercancel", 100);
        pointer(bar, "pointerup", 100);
        expect(hass.callService).not.toHaveBeenCalled();
    });

    it("shows a touch only once it moves sideways, as it may be a scroll", async () => {
        const element = await card(makeHass(), OFFICE);
        const bar = all(element, ".bar")[2];
        const shown = async (): Promise<unknown[]> => {
            await element.updateComplete;
            return [text(bar.querySelector(".value")), bar.classList.contains("dragging")];
        };
        measure(bar);
        pointer(bar, "pointerdown", 160, "touch");
        expect(await shown()).toEqual(["40%", false]);
        pointer(bar, "pointermove", 163, "touch");
        expect(await shown()).toEqual(["40%", false]);
        pointer(bar, "pointermove", 180, "touch");
        expect(await shown()).toEqual(["90%", true]);
        pointer(bar, "pointercancel", 180, "touch");
        expect(await shown()).toEqual(["40%", false]);
    });

    it("sets the brightness where a bar is tapped by touch", async () => {
        const hass = makeHass();
        const element = await card(hass, OFFICE);
        const bar = all(element, ".bar")[2];
        measure(bar);
        pointer(bar, "pointerdown", 160, "touch");
        pointer(bar, "pointerup", 160, "touch");
        expect(hass.callService).toHaveBeenCalledWith("light", "turn_on", { entity_id: "light.led_strip_office", brightness_pct: 80 });
    });

    it("goes back to the light's own brightness when a change is refused", async () => {
        const hass = makeHass();
        hass.callService = vi.fn(() => Promise.reject(new Error("refused")));
        const element = await card(hass, OFFICE);
        const bar = all(element, ".bar")[2];
        measure(bar);
        pointer(bar, "pointerdown", 160);
        pointer(bar, "pointerup", 160);
        await new Promise((resolve) => setTimeout(resolve, 0));
        await element.updateComplete;
        expect(text(bar.querySelector(".value"))).toBe("40%");
    });

    it("sends the arrow keys pressed in a row as one change", async () => {
        vi.useFakeTimers();
        const hass = makeHass();
        const element = await card(hass, OFFICE);
        const strip = all(element, ".bar")[2];
        for (const key of ["ArrowRight", "ArrowRight", "PageUp"]) {
            strip.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
            await element.updateComplete;
        }
        expect(hass.callService).not.toHaveBeenCalled();
        vi.advanceTimersByTime(400);
        expect(hass.callService).toHaveBeenCalledTimes(1);
        expect(hass.callService).toHaveBeenCalledWith("light", "turn_on", { entity_id: "light.led_strip_office", brightness_pct: 60 });
    });

    describe("keys", () => {
        const press = async (element: RoomLightsCard, bar: number, key: string): Promise<void> => {
            all(element, ".bar")[bar].dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
            await element.updateComplete;
        };

        // The ceiling light is at 100%, the ring off and the strip at 40%.
        it.each([
            [2, "ArrowRight", ["light", "turn_on", { entity_id: "light.led_strip_office", brightness_pct: 45 }]],
            [2, "ArrowUp", ["light", "turn_on", { entity_id: "light.led_strip_office", brightness_pct: 45 }]],
            [2, "ArrowLeft", ["light", "turn_on", { entity_id: "light.led_strip_office", brightness_pct: 35 }]],
            [2, "ArrowDown", ["light", "turn_on", { entity_id: "light.led_strip_office", brightness_pct: 35 }]],
            [2, "PageUp", ["light", "turn_on", { entity_id: "light.led_strip_office", brightness_pct: 50 }]],
            [2, "PageDown", ["light", "turn_on", { entity_id: "light.led_strip_office", brightness_pct: 30 }]],
            [2, "Home", ["light", "turn_off", { entity_id: "light.led_strip_office" }]],
            [2, "End", ["light", "turn_on", { entity_id: "light.led_strip_office", brightness_pct: 100 }]],
            [0, "ArrowRight", ["light", "turn_on", { entity_id: "light.ceiling_office_white", brightness_pct: 100 }]],
            [1, "ArrowLeft", ["light", "turn_off", { entity_id: "light.ceiling_office_ring" }]],
            [1, "ArrowRight", ["light", "turn_on", { entity_id: "light.ceiling_office_ring", brightness_pct: 5 }]],
        ])("bar %i, %s", async (bar, key, expected) => {
            vi.useFakeTimers();
            const hass = makeHass();
            const element = await card(hass, OFFICE);
            await press(element, bar, key);
            vi.advanceTimersByTime(400);
            expect(hass.callService).toHaveBeenCalledTimes(1);
            expect(hass.callService).toHaveBeenCalledWith(...expected);
        });

        it.each([
            ["an unavailable light", { "light.led_strip_office": { state: "unavailable" } }, "ArrowRight"],
            ["a key the bar doesn't use", {}, "a"],
        ])("sends nothing for %s", async (_case, states, key) => {
            vi.useFakeTimers();
            const hass = makeHass(states as Record<string, Partial<HassEntity>>);
            const element = await card(hass, OFFICE);
            await press(element, 2, key);
            vi.advanceTimersByTime(400);
            expect(hass.callService).not.toHaveBeenCalled();
        });

        it("turns a light off when a step down reaches zero", async () => {
            vi.useFakeTimers();
            const hass = makeHass({
                "light.led_strip_office": { state: "on", attributes: { supported_color_modes: ["rgbw"], brightness: 13 } },
            });
            const element = await card(hass, OFFICE);
            await press(element, 2, "PageDown");
            vi.advanceTimersByTime(400);
            expect(hass.callService).toHaveBeenCalledWith("light", "turn_off", { entity_id: "light.led_strip_office" });
        });

        it("shows the waiting value, and keeps it when Home Assistant answers an earlier change meanwhile", async () => {
            vi.useFakeTimers();
            const hass = makeHass();
            const element = await card(hass, OFFICE);
            const strip = (): string => text(all(element, ".bar")[2].querySelector(".value"));
            await press(element, 2, "ArrowRight");
            expect(strip()).toBe("45%");
            vi.advanceTimersByTime(400);
            await press(element, 2, "ArrowRight");
            vi.advanceTimersByTime(50);
            // The answer to the first change arrives while the second waits.
            element.hass = makeHass({
                "light.led_strip_office": {
                    state: "on",
                    attributes: { supported_color_modes: ["rgbw"], brightness: 115, rgb_color: [0, 120, 255] },
                },
            });
            element.hass.callService = hass.callService;
            await element.updateComplete;
            expect(strip()).toBe("50%");
            await press(element, 2, "ArrowRight");
            vi.advanceTimersByTime(400);
            expect(hass.callService).toHaveBeenLastCalledWith("light", "turn_on", {
                entity_id: "light.led_strip_office",
                brightness_pct: 55,
            });
        });

        it("sends each bar's change on its own time", async () => {
            vi.useFakeTimers();
            const hass = makeHass();
            const element = await card(hass, OFFICE);
            await press(element, 2, "ArrowRight");
            vi.advanceTimersByTime(300);
            await press(element, 1, "End");
            vi.advanceTimersByTime(100);
            expect(hass.callService).toHaveBeenCalledTimes(1);
            expect(hass.callService).toHaveBeenCalledWith("light", "turn_on", { entity_id: "light.led_strip_office", brightness_pct: 45 });
            vi.advanceTimersByTime(300);
            expect(hass.callService).toHaveBeenCalledTimes(2);
            expect(hass.callService).toHaveBeenLastCalledWith("light", "turn_on", {
                entity_id: "light.ceiling_office_ring",
                brightness_pct: 100,
            });
        });

        it("lets a drag replace a key press still waiting on the same light", async () => {
            vi.useFakeTimers();
            const hass = makeHass();
            const element = await card(hass, OFFICE);
            await press(element, 2, "ArrowRight");
            const bar = all(element, ".bar")[2];
            measure(bar);
            pointer(bar, "pointerdown", 160);
            pointer(bar, "pointerup", 160);
            vi.advanceTimersByTime(400);
            await element.updateComplete;
            expect(hass.callService).toHaveBeenCalledTimes(1);
            expect(hass.callService).toHaveBeenCalledWith("light", "turn_on", { entity_id: "light.led_strip_office", brightness_pct: 80 });
            expect(text(bar.querySelector(".value"))).toBe("80%");
        });

        it("drops a waiting value, without sending it, when the light goes unavailable meanwhile", async () => {
            vi.useFakeTimers();
            const hass = makeHass();
            const element = await card(hass, OFFICE);
            await press(element, 2, "ArrowRight");
            element.hass = makeHass({
                "light.led_strip_office": { state: "unavailable", attributes: { supported_color_modes: ["rgbw"] } },
            });
            element.hass.callService = hass.callService;
            await element.updateComplete;
            const bar = all(element, ".bar")[2];
            expect(text(bar.querySelector(".mark"))).toBe("Unavailable");
            vi.advanceTimersByTime(400);
            expect(hass.callService).not.toHaveBeenCalled();
        });

        it("keeps a newer waiting value when an earlier change is refused", async () => {
            vi.useFakeTimers();
            const hass = makeHass();
            let refuse: (reason: Error) => void = () => undefined;
            hass.callService = vi.fn(() => new Promise((_resolve, reject) => (refuse = reject)));
            const element = await card(hass, OFFICE);
            const strip = (): string => text(all(element, ".bar")[2].querySelector(".value"));
            await press(element, 2, "ArrowRight");
            vi.advanceTimersByTime(400);
            await press(element, 2, "ArrowRight");
            refuse(new Error("refused"));
            await vi.waitFor(() => element.updateComplete);
            await Promise.resolve();
            await element.updateComplete;
            expect(strip()).toBe("50%");
            await press(element, 2, "ArrowRight");
            vi.advanceTimersByTime(400);
            expect(hass.callService).toHaveBeenLastCalledWith("light", "turn_on", {
                entity_id: "light.led_strip_office",
                brightness_pct: 55,
            });
        });

        it("sends nothing for a light that went unavailable when the card leaves the page with its keys waiting", async () => {
            vi.useFakeTimers();
            const hass = makeHass();
            const element = await card(hass, OFFICE);
            await press(element, 2, "ArrowRight");
            element.hass = makeHass({
                "light.led_strip_office": { state: "unavailable", attributes: { supported_color_modes: ["rgbw"] } },
            });
            element.hass.callService = hass.callService;
            await element.updateComplete;
            element.remove();
            vi.advanceTimersByTime(400);
            expect(hass.callService).not.toHaveBeenCalled();
        });

        it("sends both when keys wait on one light and another is dragged", async () => {
            vi.useFakeTimers();
            const hass = makeHass();
            const element = await card(hass, OFFICE);
            await press(element, 2, "ArrowRight");
            const ceiling = all(element, ".bar")[0];
            measure(ceiling);
            pointer(ceiling, "pointerdown", 100);
            pointer(ceiling, "pointerup", 100);
            vi.advanceTimersByTime(400);
            expect(hass.callService).toHaveBeenCalledTimes(2);
            expect(hass.callService).toHaveBeenCalledWith("light", "turn_on", {
                entity_id: "light.ceiling_office_white",
                brightness_pct: 50,
            });
            expect(hass.callService).toHaveBeenCalledWith("light", "turn_on", { entity_id: "light.led_strip_office", brightness_pct: 45 });
        });

        it("forgets a drag still under way when the card leaves the page", async () => {
            const hass = makeHass();
            const element = await card(hass, OFFICE);
            const bar = all(element, ".bar")[2];
            measure(bar);
            pointer(bar, "pointerdown", 180);
            await element.updateComplete;
            expect(text(bar.querySelector(".value"))).toBe("90%");
            element.remove();
            document.body.append(element);
            await element.updateComplete;
            expect(text(all(element, ".bar")[2].querySelector(".value"))).toBe("40%");
            expect(hass.callService).not.toHaveBeenCalled();
        });

        it("sends nothing when a drag is let go on a light that went unavailable meanwhile", async () => {
            const hass = makeHass();
            const element = await card(hass, OFFICE);
            const bar = all(element, ".bar")[2];
            measure(bar);
            pointer(bar, "pointerdown", 180);
            element.hass = makeHass({
                "light.led_strip_office": { state: "unavailable", attributes: { supported_color_modes: ["rgbw"] } },
            });
            element.hass.callService = hass.callService;
            await element.updateComplete;
            pointer(bar, "pointerup", 180);
            expect(hass.callService).not.toHaveBeenCalled();
        });

        it("sends a waiting change when the card leaves the page", async () => {
            vi.useFakeTimers();
            const hass = makeHass();
            const element = await card(hass, OFFICE);
            await press(element, 2, "ArrowRight");
            element.remove();
            expect(hass.callService).toHaveBeenCalledWith("light", "turn_on", { entity_id: "light.led_strip_office", brightness_pct: 45 });
            vi.advanceTimersByTime(400);
            expect(hass.callService).toHaveBeenCalledTimes(1);
        });
    });

    it("measures the tiles again once the theme's font has arrived, though their content is the same", async () => {
        let arrived!: () => void;
        const ready = new Promise<void>((resolve) => (arrived = resolve));
        Object.defineProperty(document, "fonts", { configurable: true, value: { ready } });
        const width = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(600);
        const style = vi.spyOn(window, "getComputedStyle");
        try {
            const element = await card(makeHass(), OFFICE);
            await new Promise((resolve) => setTimeout(resolve, 0));
            const tiles = () => style.mock.calls.filter(([node]) => (node as Element).classList?.contains("tile")).length;
            const before = tiles();
            expect(before).toBeGreaterThan(0);

            element.requestUpdate();
            await element.updateComplete;
            await new Promise((resolve) => setTimeout(resolve, 0));
            expect(tiles()).toBe(before);

            arrived();
            await ready;
            await element.updateComplete;
            await new Promise((resolve) => setTimeout(resolve, 0));
            expect(tiles()).toBeGreaterThan(before);
        } finally {
            width.mockRestore();
            style.mockRestore();
            delete (document as { fonts?: unknown }).fonts;
        }
    });

    it("toggles an on/off light from its tile, a dimmable one from its power button, and starts a scene from its own", async () => {
        const hass = makeHass();
        const element = await card(hass, OFFICE);
        (root(element).querySelector(".tile.light") as HTMLElement).click();
        expect(hass.callService).toHaveBeenCalledWith("homeassistant", "toggle", { entity_id: "light.desk_lamp" });
        (all(element, ".row .power")[1] as HTMLElement).click();
        expect(hass.callService).toHaveBeenCalledWith("homeassistant", "toggle", { entity_id: "light.ceiling_office_ring" });
        (all(element, ".tile.scene")[2] as HTMLElement).click();
        expect(hass.callService).toHaveBeenCalledWith("script", "turn_on", { entity_id: "script.office_script" });
    });

    it("opens a light's own dialog from its cog", async () => {
        const element = await card(makeHass(), OFFICE);
        const opened = vi.fn();
        element.addEventListener("hass-more-info", (event) => opened((event as CustomEvent).detail));
        (all(element, ".row .cog")[2] as HTMLElement).click();
        expect(opened).toHaveBeenCalledWith({ entityId: "light.led_strip_office" });
    });

    it("puts a scene of an on/off light in its tile, behind a cover that toggles the light", async () => {
        const hass = makeHass();
        const element = await card(hass, {
            area: "garden",
            lights: ["light.lanterns", "light.floodlight", "switch.terrace_socket"],
            scenes: ["scene.floodlight_on", "scene.terrace_only", "scene.garden_evening"],
        });
        const tiles = all(element, ".tile.light");
        expect(tiles.map((tile) => tile.querySelector(".tile-scenes .scene")?.getAttribute("title"))).toEqual([
            "Floodlight on",
            "Terrace only",
        ]);
        expect(all(element, ".tile.scene").map(text)).toEqual(["Garden evening"]);
        (tiles[0].querySelector(".cover") as HTMLElement).click();
        expect(hass.callService).toHaveBeenCalledWith("homeassistant", "toggle", { entity_id: "light.floodlight" });
        (tiles[0].querySelector(".scene") as HTMLElement).click();
        expect(hass.callService).toHaveBeenCalledWith("scene", "turn_on", { entity_id: "scene.floodlight_on" });
    });

    it.each([
        ["an on/off light", "light.floodlight", 0],
        ["a switch", "switch.terrace_socket", 1],
    ])("puts a scene placed by hand on %s in its tile", async (_case, position, tile) => {
        const element = await card(makeHass(), {
            lights: ["light.lanterns", "light.floodlight", "switch.terrace_socket"],
            scenes: [{ entity: "scene.garden_evening", position }],
        });
        expect(all(element, ".tile.scene")).toEqual([]);
        expect(all(element, ".tile.light")[tile].querySelector(".scene")?.getAttribute("title")).toBe("Garden evening");
    });

    it("leaves the name out of the bar of a single light, as the title says it", async () => {
        const element = await card(makeHass(), {
            area: "living_room",
            lights: ["light.downlights_living"],
            scenes: ["scene.living_bright"],
        });
        expect(text(root(element).querySelector(".bar-name"))).toBe("");
        expect(all(element, ".row .scene").length).toBe(1);
        expect(all(element, ".row .power").length).toBe(1);
    });

    it("toggles Adaptive Lighting from the header", async () => {
        const hass = makeHass();
        const element = await card(hass, {
            area: "living_room",
            lights: ["light.downlights_living"],
            adaptive_lighting: "switch.adaptive_living",
        });
        const button = root(element).querySelector(".adaptive") as HTMLElement;
        expect(button.classList.contains("on")).toBe(true);
        button.click();
        expect(hass.callService).toHaveBeenCalledWith("switch", "toggle", { entity_id: "switch.adaptive_living" });
    });

    it("shows an unavailable light as such, and won't drag it", async () => {
        const hass = makeHass();
        const element = await card(hass, { area: "living_room", lights: ["light.bar_strip"] });
        const bar = all(element, ".bar")[0];
        expect(text(bar.querySelector(".mark"))).toBe("Unavailable");
        expect(bar.querySelector(".mark")?.getAttribute("title")).toBe("Unavailable");
        expect(text(root(element).querySelector(".status.warning"))).toBe("Unavailable");
        measure(bar);
        pointer(bar, "pointerdown", 100);
        pointer(bar, "pointerup", 100);
        expect(hass.callService).not.toHaveBeenCalled();
    });

    it.each([
        ["full", ".tile.light"],
        ["compact", ".pill.light"],
    ])("marks an unavailable on/off light with the warning icon and says so in its tooltip, in the %s layout", async (layout, selector) => {
        const hass = makeHass({ "light.desk_lamp": { state: "unavailable" } });
        const element = await card(hass, { ...OFFICE, layout: layout as "full" | "compact" });
        const lamp = root(element).querySelector(selector)!;
        expect(lamp.classList.contains("unavailable")).toBe(true);
        expect(lamp.querySelector("ha-icon.alert")).not.toBeNull();
        expect(lamp.querySelector("ha-state-icon")).toBeNull();
        expect(lamp.getAttribute("title")).toMatch(/, unavailable$/);
    });

    it.each([
        ["full", ".tile.light"],
        ["compact", ".pill.light"],
    ])("shows the icon set for an on/off light in the %s layout", async (layout, selector) => {
        const lights = [...OFFICE.lights!.filter((light) => light !== "light.desk_lamp"), { entity: "light.desk_lamp", icon: "mdi:lamp" }];
        const element = await card(makeHass(), { ...OFFICE, lights, layout: layout as "full" | "compact" });
        const icon = root(element).querySelector(`${selector} ha-state-icon`) as HTMLElement & { icon?: string };
        expect(icon.icon).toBe("mdi:lamp");
    });

    it("puts Adaptive Lighting's switch before the status, so the status ends every header", async () => {
        const element = await card(makeHass(), {
            area: "living_room",
            lights: ["light.downlights_living"],
            adaptive_lighting: "switch.adaptive_living",
        });
        expect([...root(element).querySelector(".look-header")!.children].map((child) => child.classList[0])).toEqual([
            "look-disc",
            "look-title",
            "icon-button",
            "status",
        ]);
    });

    it("has no toggle without lights, as a card of scenes spanning rooms", async () => {
        const element = await card(makeHass(), { name: "Moods", scenes: ["scene.both_rooms", "script.disco"] });
        expect(root(element).querySelector("button.room")).toBeNull();
        expect(root(element).querySelector(".status")).toBeNull();
        expect(all(element, ".tile.scene").map(text)).toEqual(["Both rooms", "Disco"]);
    });

    it("asks for something to show when it has nothing", async () => {
        const element = await card(makeHass(), {});
        expect(text(root(element).querySelector(".look-title"))).toBe("Lights");
        expect(text(root(element).querySelector(".look-message"))).toBe("Add lights or scenes in the card's settings");
    });

    it.each(["full", "compact", "line"] as const)("leaves what is missing out and counts it, in the %s layout", async (layout) => {
        const config = {
            ...OFFICE,
            layout,
            lights: [...OFFICE.lights!, "light.gone"],
            scenes: ["scene.gone", ...OFFICE.scenes!],
            adaptive_lighting: "switch.gone",
        };
        const element = await card(makeHass(), config);
        const whole = await card(makeHass(), { ...OFFICE, layout });
        const parts = ".tile, .pill, .scene, .bar, .adaptive, .adaptive-pill";
        expect(all(element, parts).length).toBe(all(whole, parts).length);
        const words = root(element).querySelector(layout === "line" ? ".missing-mark [title]" : ".look-message-words")!;
        expect(words.getAttribute("title") ?? text(words)).toBe("3 entities not found");
        expect(all(element, ".look-ids div").map(text)).toEqual(["light.gone", "scene.gone", "switch.gone"]);
        expect(text(root(element).querySelector(layout === "line" ? ".line-status" : ".look-title"))).toBe(
            layout === "line" ? "3/4 on" : "Office",
        );
    });

    it("says what is missing in place of its content when nothing chosen is there, and comes back with it", async () => {
        const element = await card(makeHass(), { area: "office", lights: ["light.gone"], adaptive_lighting: "switch.adaptive_living" });
        expect(text(root(element).querySelector(".look-message-words"))).toBe("Entity not found");
        expect([...root(element).querySelector(".look-header")!.children].map((child) => child.localName)).toEqual(["span", "div"]);
        expect(element.getGridOptions().rows).toBe(2);
        const gone = { entity_id: "light.gone", state: "on", attributes: { supported_color_modes: ["onoff"], friendly_name: "Found" } };
        const hass = makeHass();
        element.hass = { ...hass, states: { ...hass.states, "light.gone": gone as HassEntity } };
        await element.updateComplete;
        expect(root(element).querySelector(".look-message")).toBeNull();
        expect(all(element, ".tile.light").map(text)).toEqual(["Found"]);
    });

    it.each([
        ["full", 2],
        ["compact", 3],
        ["line", 1],
    ] as const)("takes as many rows as its message needs when there is nothing else, in the %s layout", async (layout, rows) => {
        for (const lights of [[], ["light.gone"]]) {
            expect((await card(makeHass(), { layout, lights })).getGridOptions().rows).toBe(rows);
        }
    });

    it.each([
        // 2 of border, 32 of padding, the header's 32 and 12 and two rows of 28 px 8 apart are 142, and 12 and a line more 182
        ["a missing light's line in the full layout", { lights: OFFICE.lights!.slice(0, 2) }, 3, 3],
        ["a missing light's line in the full layout, past a row", { lights: OFFICE.lights!.slice(0, 3) }, 3, 4],
        // 2 of border, 24 of padding, the header's 32, 6 and two lines of 24 px 8 apart are 120, and 8 and a line more 152
        ["a missing light's line in the compact layout", { layout: "compact", lights: OFFICE.lights!.slice(0, 2) }, 2, 3],
    ] as Array<[string, Partial<RoomLightsCardConfig>, number, number]>)("counts %s", async (_case, config, whole, missing) => {
        expect((await card(makeHass(), config)).getGridOptions().rows).toBe(whole);
        const gone = { ...config, lights: [...config.lights!, "light.gone"] };
        expect((await card(makeHass(), gone)).getGridOptions().rows).toBe(missing);
    });

    it("has no header, nor its row, in a full card of scenes with no icon or title", async () => {
        const scenes = ["scene.both_rooms", "script.disco", "scene.everything"];
        const headed = await card(makeHass(), { scenes });
        const bare = await card(makeHass(), { scenes, name: " ", icon_mode: "custom" });
        expect(root(bare).querySelector(".look-header")).toBeNull();
        expect([headed, bare].map((element) => element.getGridOptions().rows)).toEqual([3, 2]);
    });

    it.each([
        ["the area's by default", {}, "mdi:desk"],
        ["the user's own, with no mode set", { icon: "mdi:lamp" }, "mdi:lamp"],
        ["the area's in the automatic mode, whatever icon is left in the YAML", { icon_mode: "auto", icon: "mdi:lamp" }, "mdi:desk"],
        ["none, and no button, in the custom mode without one", { icon_mode: "custom" }, undefined],
    ])("has as its icon %s", async (_case, extra, icon) => {
        const element = await card(makeHass(), { ...OFFICE, ...extra } as Partial<RoomLightsCardConfig>);
        const shown = root(element).querySelector("button.room ha-icon") as (HTMLElement & { icon?: string }) | null;
        expect(shown?.icon).toBe(icon);
        expect(root(element).querySelector(".look-disc") === null).toBe(icon === undefined);
    });

    it("hides a title of only spaces, and the compact layout's header when it has no icon either", async () => {
        const titled = await card(makeHass(), { ...OFFICE, name: " " });
        expect(root(titled).querySelector(".look-title")).toBeNull();
        expect(root(titled).querySelector(".status")).not.toBeNull();
        const bare = await card(makeHass(), { ...OFFICE, name: " ", icon_mode: "custom", layout: "compact" });
        expect(root(bare).querySelector(".look-header")).toBeNull();
    });

    it.each([{ lights: "light.a" }, { scenes: { entity: "scene.a" } }])("refuses lights or scenes that aren't lists: %o", (config) => {
        const element = document.createElement("room-lights-card");
        expect(() => element.setConfig({ type: "custom:room-lights-card", ...config } as unknown as RoomLightsCardConfig)).toThrow();
    });

    it.each([
        ["an unknown icon mode", { icon_mode: "area" }, "common.invalid_icon_mode", /^Invalid icon_mode\./],
        ["an unknown layout", { layout: "tiny" }, "common.invalid_layout", /^Invalid layout\./],
        [
            "an unknown way of turning the room on",
            { turn_on: "scenes" },
            "common.invalid_turn_on",
            /^Invalid way of turning the lights on\./,
        ],
        [
            "an unknown way of turning the room off",
            { turn_off: "scene" },
            "common.invalid_turn_off",
            /^Invalid way of turning the lights off\./,
        ],
    ])("refuses %s, with an error that says so", (_case, extra, key, start) => {
        const element = document.createElement("room-lights-card");
        const error = translate(browserLanguage(), key);
        expect(error).toMatch(start);
        expect(() => element.setConfig({ type: "custom:room-lights-card", ...OFFICE, ...extra } as never)).toThrow(error);
    });

    it("names the removed options that are still set", () => {
        const element = document.createElement("room-lights-card");
        const config = { type: "custom:room-lights-card", ...OFFICE, height: 300, row_step: "half", scroll_indicator: "fade" } as never;
        expect(() => element.setConfig(config)).toThrow(
            "These options are no longer used, height, row_step, scroll_indicator. Remove them.",
        );
    });

    describe("turning the room off", () => {
        it.each([
            ["every light by default", {}, OFFICE.lights],
            [
                "the chosen lights",
                { turn_off: "lights", turn_off_lights: ["light.led_strip_office", "light.downlights_living"] },
                ["light.led_strip_office"],
            ],
            ["every light when none chosen is on the card", { turn_off: "lights", turn_off_lights: ["light.gone"] }, OFFICE.lights],
        ])("turns off %s", async (_case, extra, expected) => {
            const hass = makeHass();
            const element = await card(hass, { ...OFFICE, ...extra } as Partial<RoomLightsCardConfig>);
            (root(element).querySelector("button.room") as HTMLElement).click();
            expect(hass.callService).toHaveBeenCalledWith("homeassistant", "turn_off", { entity_id: expected });
        });
    });

    describe("size", () => {
        it.each([
            // 2 of border, 32 of padding, the header's 32, then 12 and three rows of 28 px 8 apart, 12 and a tile, 12 and two lines of tiles
            ["full", {}, 5, { columns: 12, min_columns: 12, max_columns: 12 }],
            // 2 of border, 24 of padding, the header's 32, 6, then three bars, the tiles' line and the scenes', 24 px 8 apart
            ["compact", { layout: "compact" }, 4, { columns: 6, min_columns: 6, max_columns: 12 }],
        ])("counts the %s layout's rows from its config, and sets its height by them", async (_case, extra, rows, columns) => {
            const element = await card(makeHass(), { ...OFFICE, ...extra } as Partial<RoomLightsCardConfig>);
            expect(element.getGridOptions()).toEqual({ ...columns, rows, min_rows: rows, max_rows: rows });
            expect(element.getCardSize()).toBe(rows);
            expect(root(element).querySelector("ha-card")!.getAttribute("style")).toBe(`height: ${rows * 64 - 8}px`);
        });

        it("doesn't change its rows as the lights are switched", async () => {
            const element = await card(makeHass(), OFFICE);
            const before = element.getGridOptions();
            element.hass = makeHass({
                "light.ceiling_office_white": { state: "off" },
                "light.led_strip_office": { state: "off" },
                "light.desk_lamp": { state: "off" },
            });
            await element.updateComplete;
            expect(element.getGridOptions()).toEqual(before);
        });
    });

    describe("line", () => {
        const LIVING: Partial<RoomLightsCardConfig> = {
            area: "living_room",
            lights: ["light.downlights_living"],
            scenes: ["scene.office_bright", "scene.office_music"],
            adaptive_lighting: "switch.adaptive_living",
            layout: "line",
        };

        it("is one row of a whole section, whatever the room holds", async () => {
            const element = await card(makeHass(), { ...OFFICE, layout: "line" });
            expect(element.getGridOptions()).toEqual({ columns: 12, min_columns: 12, max_columns: 12, rows: 1, min_rows: 1, max_rows: 1 });
            expect(root(element).querySelector("ha-card")!.getAttribute("style")).toBe("height: 56px");
        });

        it("shows several lights as the title with the status under it, then every scene at the right and Adaptive Lighting at the end", async () => {
            const hass = makeHass();
            const element = await card(hass, { ...OFFICE, adaptive_lighting: "switch.adaptive_living", layout: "line" });
            const card_ = root(element).querySelector("ha-card")!;
            expect([...card_.children].map((child) => child.classList[0])).toEqual([
                "look-disc",
                "line-title",
                "line-end",
                "line",
                "icon-button",
            ]);
            expect(text(card_.querySelector(".line-title .look-title"))).toBe("Office");
            expect(text(card_.querySelector(".line-status"))).toBe("3/4 on");
            expect([...card_.querySelectorAll(".line .scene")].map((scene) => scene.getAttribute("title"))).toEqual([
                "Office bright",
                "Office music",
                "Night",
                "Office script",
            ]);
            expect(card_.querySelector(".bar, .tile, .pill, .status")).toBeNull();
            (card_.querySelector(".line .scene") as HTMLElement).click();
            expect(hass.callService).toHaveBeenCalledWith("scene", "turn_on", { entity_id: "scene.office_bright" });
        });

        it("shows a single dimmable light as its power button, cog and bar with the card's name, and no title", async () => {
            const element = await card(makeHass(), LIVING);
            const card_ = root(element).querySelector("ha-card")!;
            expect([...card_.children].map((child) => child.classList[0])).toEqual([
                "look-disc",
                "icon-button",
                "icon-button",
                "bar",
                "line",
                "icon-button",
            ]);
            expect(text(card_.querySelector(".bar-name"))).toBe("Living room");
            expect(card_.querySelector(".line-title")).toBeNull();
        });

        it.each([
            // The bar's 20 px of padding comes off its width, and its 142 px name needs that much of the rest.
            [180, 0],
            [140, 1],
            [100, 2],
        ])("leaves out the power button, then the cog, for a single light's name, with a bar of %i px dropping %i", async (bar, drop) => {
            const range = vi.spyOn(Range.prototype, "getBoundingClientRect").mockReturnValue({ width: 142 } as DOMRect);
            const element = await card(makeHass(), LIVING);
            const barElement = root(element).querySelector(".bar") as HTMLElement;
            // The bar grows by a button and its gap for each one left out.
            const drops = (): number => Number(/drop-(\d)/.exec(root(element).querySelector("ha-card")!.className)![1]);
            Object.defineProperty(barElement, "clientWidth", { configurable: true, get: () => bar + drops() * 36 });
            Object.defineProperty(root(element).querySelector("ha-card")!, "offsetWidth", { configurable: true, value: 400 });
            element.requestUpdate();
            // Measured over several frames, as a drop that grew the bar must not undo itself on the next.
            const seen: number[] = [];
            for (let round = 0; round < 4; round++) {
                await new Promise((resolve) => requestAnimationFrame(resolve));
                await element.updateComplete;
                seen.push(drops());
            }
            expect(seen.slice(-2)).toEqual([drop, drop]);
            range.mockRestore();
        });
    });

    describe("compact", () => {
        it("puts each light's power button and cog inside its bar, and every scene on one line", async () => {
            const hass = makeHass();
            const element = await card(hass, { ...OFFICE, layout: "compact" });
            expect(all(element, ".compact-bar").map((bar) => text(bar.querySelector(".bar-name")))).toEqual([
                "Ceiling Light",
                "Ceiling Ring",
                "LED strip",
            ]);
            expect(all(element, ".compact-bar .bar-ends .power").length).toBe(3);
            expect(all(element, ".line")[0].querySelectorAll(".pill.light").length).toBe(1);
            expect([...all(element, ".line")[1].querySelectorAll(".pill.scene")].map((pill) => pill.getAttribute("title"))).toEqual([
                "Office bright",
                "Office music",
                "Night",
                "Office script",
            ]);
            expect(root(element).querySelector(".status")).toBeNull();
            (all(element, ".compact-bar .power")[0] as HTMLElement).click();
            expect(hass.callService).toHaveBeenCalledWith("homeassistant", "toggle", { entity_id: "light.ceiling_office_white" });
        });

        describe("a line of pills", () => {
            /** A line 150 px wide holding 400 px of pills, as happy-dom lays nothing out. */
            async function scenesLine(hass: HomeAssistant, fits = false): Promise<[RoomLightsCard, HTMLElement]> {
                const element = await card(hass, { ...OFFICE, layout: "compact" });
                const line = all(element, ".line")[1] as HTMLElement;
                Object.defineProperty(line, "clientWidth", { configurable: true, value: 150 });
                Object.defineProperty(line, "scrollWidth", { configurable: true, value: fits ? 150 : 400 });
                return [element, line];
            }

            const mouse = (line: Element, type: string, clientX: number): boolean =>
                line.dispatchEvent(new PointerEvent(type, { clientX, button: 0, pointerId: 1, pointerType: "mouse", bubbles: true }));

            it("is dragged sideways with a mouse once it has moved 4 px, and the drag's click starts no scene", async () => {
                const hass = makeHass();
                const [, line] = await scenesLine(hass);
                const pill = line.querySelector(".pill.scene") as HTMLElement;
                mouse(pill, "pointerdown", 100);
                mouse(pill, "pointermove", 98);
                expect(line.scrollLeft).toBe(0);
                mouse(pill, "pointermove", 60);
                expect(line.scrollLeft).toBe(40);
                mouse(pill, "pointerup", 60);
                pill.click();
                expect(hass.callService).not.toHaveBeenCalled();
                pill.click();
                expect(hass.callService).toHaveBeenCalledTimes(1);
            });

            it("isn't dragged by touch, which scrolls it as any scroller", async () => {
                const [, line] = await scenesLine(makeHass());
                line.dispatchEvent(new PointerEvent("pointerdown", { clientX: 100, pointerId: 1, pointerType: "touch", bubbles: true }));
                line.dispatchEvent(new PointerEvent("pointermove", { clientX: 40, pointerId: 1, pointerType: "touch", bubbles: true }));
                expect(line.scrollLeft).toBe(0);
            });

            it("scrolls with a mouse's wheel while it has more to show, and leaves the page's scrolling alone when it fits", async () => {
                const [, line] = await scenesLine(makeHass());
                const wheel = new WheelEvent("wheel", { deltaY: 30, bubbles: true, cancelable: true });
                line.dispatchEvent(wheel);
                expect(line.scrollLeft).toBe(30);
                expect(wheel.defaultPrevented).toBe(true);
                const [, fitting] = await scenesLine(makeHass(), true);
                const still = new WheelEvent("wheel", { deltaY: 30, bubbles: true, cancelable: true });
                fitting.dispatchEvent(still);
                expect(still.defaultPrevented).toBe(false);
            });

            it("fades out at an end only while it has more to show past it, also when it fits and never scrolls", async () => {
                const [element, line] = await scenesLine(makeHass());
                element.requestUpdate();
                await element.updateComplete;
                expect([line.classList.contains("scrolled"), line.classList.contains("at-end")]).toEqual([false, false]);
                line.scrollLeft = 250;
                line.dispatchEvent(new Event("scroll"));
                expect([line.classList.contains("scrolled"), line.classList.contains("at-end")]).toEqual([true, true]);
                const [fitting, fits] = await scenesLine(makeHass(), true);
                fitting.requestUpdate();
                await fitting.updateComplete;
                expect(fits.classList.contains("at-end")).toBe(true);
            });
        });

        it("has Adaptive Lighting as a pill of its own under the header", async () => {
            const hass = makeHass();
            const element = await card(hass, {
                layout: "compact",
                area: "living_room",
                lights: ["light.downlights_living"],
                adaptive_lighting: "switch.adaptive_living",
            });
            expect(root(element).querySelector(".look-header .adaptive")).toBeNull();
            const pill = root(element).querySelector(".body > .adaptive-pill") as HTMLElement;
            expect(pill.classList.contains("on")).toBe(true);
            pill.click();
            expect(hass.callService).toHaveBeenCalledWith("switch", "toggle", { entity_id: "switch.adaptive_living" });
        });
    });

    it("follows its size again when it comes back to the page, with no render between", async () => {
        const observed = new Set<Element>();
        vi.stubGlobal(
            "ResizeObserver",
            class {
                observe(target: Element) {
                    observed.add(target);
                }
                unobserve(target: Element) {
                    observed.delete(target);
                }
                disconnect() {
                    observed.clear();
                }
            },
        );
        try {
            const element = await card(makeHass(), OFFICE);
            const haCard = root(element).querySelector("ha-card")!;
            expect([...observed]).toEqual([haCard]);
            element.remove();
            expect(observed.size).toBe(0);
            document.body.append(element);
            expect([...observed]).toEqual([haCard]);
        } finally {
            vi.unstubAllGlobals();
        }
    });

    it("offers the first area with lights from the picker", () => {
        const stub = (customElements.get("room-lights-card") as unknown as typeof RoomLightsCard).getStubConfig(makeHass());
        expect(stub).toEqual({
            area: "garden",
            lights: ["light.floodlight", "light.lantern_left", "light.lantern_right"],
            scenes: ["scene.floodlight_on", "scene.garden_evening", "scene.terrace_only"],
        });
    });
});

describe("editor", () => {
    const hass = makeHass();

    describe("filling in from the area", () => {
        const fill = (area: string | undefined) => {
            const lights = areaLights(hass, area);
            return { lights, scenes: areaScenes(hass, area, lights) };
        };
        const LISTS = {
            empty: {},
            "another area's": fill("living_room"),
            "set by hand": {
                lights: [{ entity: "light.desk_lamp", name: "Desk" }],
                scenes: [{ entity: "scene.office_bright", position: "room" }],
            },
        };
        const rows: Array<[string | undefined, keyof typeof LISTS]> = [];
        for (const area of ["office", "garden", undefined]) {
            for (const lists of Object.keys(LISTS) as Array<keyof typeof LISTS>) {
                rows.push([area, lists]);
            }
        }

        // Without an area, the lights are none and the scenes those that span areas.
        it.each(rows)("fills in %s over %s lists", (area, lists) => {
            const config = fromArea(hass, { type: "x", area, ...LISTS[lists] });
            expect({ lights: config.lights, scenes: config.scenes }).toEqual(fill(area));
        });

        it("keeps the rest of the configuration", () => {
            const config = fromArea(hass, {
                type: "x",
                area: "garden",
                name: "Yard",
                adaptive_lighting: "switch.a",
                turn_on: "scene",
                turn_on_scene: "scene.b",
            });
            expect(config).toMatchObject({
                type: "x",
                area: "garden",
                name: "Yard",
                adaptive_lighting: "switch.a",
                turn_on: "scene",
                turn_on_scene: "scene.b",
            });
        });

        it.each([
            ["an area with no lights", "attic", {}],
            [
                "no area, which fills in no lights and the scenes spanning areas",
                undefined,
                { scenes: ["scene.both_rooms", "scene.everything"] },
            ],
        ])("fills in %s", (_case, area, expected) => {
            const config = compact(fromArea(hass, { type: "x", area, lights: ["light.desk_lamp"], scenes: ["scene.office_bright"] }));
            expect(config).toEqual({ type: "x", ...(area ? { area } : {}), ...expected });
        });

        it.each([
            ["an area", "garden"],
            ["no area", undefined],
        ])("replaces the lists from the editor's button with %s", async (_case, area) => {
            const editor = document.createElement("room-lights-card-editor");
            editor.hass = hass;
            const before = {
                type: "custom:room-lights-card",
                ...(area ? { area } : {}),
                lights: [{ entity: "light.desk_lamp", name: "Desk" }],
                scenes: ["scene.office_bright"],
                turn_on: "all" as const,
            };
            editor.setConfig(before);
            document.body.append(editor);
            await editor.updateComplete;
            const changed = vi.fn();
            editor.addEventListener("config-changed", (event) => changed((event as CustomEvent).detail.config));
            (editor.shadowRoot!.querySelector(".fill ha-button") as HTMLElement).click();
            await vi.waitFor(() => expect(changed).toHaveBeenCalled());
            expect(changed).toHaveBeenCalledWith(compact(fromArea(hass, before)));
            expect(changed.mock.calls[0][0].lights ?? []).toEqual(
                area ? ["light.floodlight", "light.lantern_left", "light.lantern_right"] : [],
            );
        });

        it("reads the scripts' configurations, skipping one it can't read", async () => {
            const reading: HomeAssistant = {
                ...hass,
                callWS: vi.fn((message: { entity_id: string }) =>
                    message.entity_id === "script.disco"
                        ? Promise.resolve({
                              config: { sequence: [{ target: { entity_id: ["light.downlight_living_1", "light.ceiling_office_white"] } }] },
                          })
                        : Promise.reject(new Error("unauthorized")),
                ) as HomeAssistant["callWS"],
            };
            const editor = document.createElement("room-lights-card-editor");
            editor.hass = reading;
            editor.setConfig({ type: "custom:room-lights-card", lights: ["light.desk_lamp"] });
            document.body.append(editor);
            await editor.updateComplete;
            const changed = vi.fn();
            editor.addEventListener("config-changed", (event) => changed((event as CustomEvent).detail.config));
            (editor.shadowRoot!.querySelector(".fill ha-button") as HTMLElement).click();
            await vi.waitFor(() => expect(changed).toHaveBeenCalled());
            expect(changed).toHaveBeenCalledWith({
                type: "custom:room-lights-card",
                scenes: ["scene.both_rooms", "script.disco", "scene.everything"],
            });
        });

        it("leaves the lists alone when only the area changes", () => {
            const editor = document.createElement("room-lights-card-editor");
            editor.hass = hass;
            const before = {
                type: "custom:room-lights-card",
                area: "living_room",
                lights: ["light.bar_strip"],
                scenes: ["scene.bar_party"],
            };
            editor.setConfig(before);
            const changed = vi.fn();
            editor.addEventListener("config-changed", (event) => changed((event as CustomEvent).detail.config));
            (editor as unknown as { valueChanged(event: { detail: { value: RoomLightsCardConfig } }): void }).valueChanged({
                detail: { value: { ...before, area: "garden" } },
            });
            expect(changed).toHaveBeenCalledWith({ ...before, area: "garden" });
        });
    });

    it("leaves the default layout and ways of turning the room on and off out of the configuration, and keeps chosen ones", () => {
        const editor = document.createElement("room-lights-card-editor");
        editor.hass = hass;
        const before = { type: "custom:room-lights-card", area: "office" };
        editor.setConfig(before);
        const changed = vi.fn();
        editor.addEventListener("config-changed", (event) => changed((event as CustomEvent).detail.config));
        const valueChanged = (value: RoomLightsCardConfig) =>
            (editor as unknown as { valueChanged(event: { detail: { value: RoomLightsCardConfig } }): void }).valueChanged({
                detail: { value },
            });
        valueChanged({ ...before, layout: "full", turn_on: "all", turn_off: "all" });
        valueChanged({ ...before, layout: "compact", turn_off: "lights", turn_off_lights: ["light.a"] });
        expect(changed.mock.calls.map((call) => call[0])).toEqual([
            before,
            { ...before, layout: "compact", turn_off: "lights", turn_off_lights: ["light.a"] },
        ]);
    });

    it("keeps an icon only in the custom mode, and the mode only when the icon doesn't say it", () => {
        const base = { type: "custom:room-lights-card" };
        expect(compact({ ...base, icon_mode: "auto", icon: "mdi:lamp" })).toEqual(base);
        expect(compact({ ...base, icon_mode: "custom", icon: "mdi:lamp" })).toEqual({ ...base, icon: "mdi:lamp" });
        expect(compact({ ...base, icon_mode: "custom", icon: "" })).toEqual({ ...base, icon_mode: "custom" });
    });

    it("writes the configuration as short as it reads the same", () => {
        expect(
            compact({
                type: "custom:room-lights-card",
                area: "office",
                name: "",
                lights: [
                    { entity: "light.a", icon: "" },
                    { entity: "light.b", name: "B" },
                    { entity: "light.c", icon: "mdi:lamp" },
                ],
                scenes: [
                    { entity: "scene.a", position: "auto" },
                    { entity: "scene.b", position: "room", icon: "" },
                ],
                turn_on: "all",
                turn_on_lights: ["light.a"],
                turn_on_scene: "scene.a",
                adaptive_lighting: "",
            }),
        ).toEqual({
            type: "custom:room-lights-card",
            area: "office",
            lights: ["light.a", { entity: "light.b", name: "B" }, { entity: "light.c", icon: "mdi:lamp" }],
            scenes: ["scene.a", { entity: "scene.b", position: "room" }],
        });
        expect(compact({ type: "x", turn_on: "scene", turn_on_scene: "scene.a", turn_on_lights: [] })).toEqual({
            type: "x",
            turn_on: "scene",
            turn_on_scene: "scene.a",
        });
        expect(compact({ type: "x", turn_off: "all", turn_off_lights: ["light.a"] })).toEqual({ type: "x" });
    });
});
