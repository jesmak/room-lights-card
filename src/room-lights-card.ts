/**
 * A dashboard card for the lights of one room: a header with the room's toggle, a brightness bar for each dimmable
 * light, the other lights and switches as tiles, and the room's scenes, each placed by the lights it sets. The full
 * layout takes a whole section, and the compact one half of one, with each part on a single line. The card's height
 * follows from its config, as src/layout.ts counts it.
 */
import { LitElement, css, html, nothing } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { CARD_VERSION, DEFAULT_ICON, KEY_DELAY_MS, KEY_STEP, PAGE_STEP } from "./const";
import "./editor";
import type { HassEntity, HomeAssistant } from "./hass";
import { HALF_TILE_PX, TROUBLE_ROWS, columnWidth, compactRows, fullRows, heightOf, tileLines } from "./layout";
import {
    areaLights,
    areaScenes,
    brightnessPct,
    domainOf,
    entityName,
    firstArea,
    isDimmable,
    isOn,
    isUnavailable,
    lightColor,
    lightName,
    lightsOf,
    missingOf,
    placeOf,
    roomState,
    scenesOf,
} from "./lights";
import { idsInfo, lookHeader, lookMessage, problem } from "./look";
import { browserLanguage, translate } from "./localize/localize";
import { ICON_MODES, LAYOUTS, TURN_OFFS, TURN_ONS, hasIcon, iconModeOf, removedOptions } from "./types";
import type { Layout, LightConfig, RoomLightsCardConfig, SceneConfig } from "./types";

console.info(
    `%c  ROOM-LIGHTS-CARD \n%c  ${CARD_VERSION}     `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray",
);

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL?: string;
    preview?: boolean;
}

const registry = window as unknown as { customCards?: CardRegistration[] };
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
    type: "room-lights-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/room-lights-card",
    preview: true,
});

/** A brightness set on the card that Home Assistant hasn't reported back yet, kept so the bar doesn't jump back meanwhile. */
interface Pending {
    pct: number;
    /** The light's state when it was set. Once the value is sent, a new state ends the wait, whatever it says. */
    state: HassEntity | undefined;
}

/** What the card shows, and where each scene sits. */
interface Room {
    ids: string[];
    names: Map<string, string>;
    /** The dimmable lights, each a row with a bar. */
    bars: LightConfig[];
    /** The lights that only turn on and off, each a tile. */
    toggles: LightConfig[];
    /** The scenes that set one light alone, by that light. */
    placed: Map<string, SceneConfig[]>;
    /** The scenes of the whole room, each a tile of its own. */
    roomScenes: SceneConfig[];
    scenes: SceneConfig[];
    /** Adaptive Lighting's switch, when the card has one that is there. */
    adaptive?: string;
    /** What the configuration names that Home Assistant doesn't have, left out of the rest. */
    missing: string[];
}

/** Under this card width the full layout's padding is 12 px, as on every card. */
const NARROW_PX = 400;
/** A 28 px button of the line layout and the 8 px gap after it, which the bar gets back when the button goes. */
const LINE_BUTTON_PX = 36;

/** Room for a measure read in fractions of a pixel, smaller than the 1/64 px a browser lays out in. */
const SLACK_PX = 0.01;

const MISSING_ICON = "mdi:help-circle-outline";

/** The percent formatters made so far, by language, as making one takes far longer than using it. */
const percents = new Map<string, Intl.NumberFormat>();

function px(value: string | undefined): number {
    return Number.parseFloat(value ?? "") || 0;
}

/** A line of pills fades out at an end only while it has more to show past it. */
function fadeLine(line: HTMLElement): void {
    const left = Math.abs(line.scrollLeft);
    line.classList.toggle("scrolled", left > 1);
    line.classList.toggle("at-end", left + line.clientWidth >= line.scrollWidth - 1);
}

/** The width of an element's text as laid out on one line, whatever its box is stretched or cut to. */
function textWidth(element: HTMLElement): number {
    const range = document.createRange();
    range.selectNodeContents(element);
    return range.getBoundingClientRect().width;
}

/** How far a touch goes sideways on a bar before it is a drag. */
const TOUCH_SLACK_PX = 6;

/** Where on a bar the pointer is, 0 to 100. Past either end counts as the end. */
function pctAt(event: PointerEvent, bar: HTMLElement): number {
    const box = bar.getBoundingClientRect();
    const share = box.width > 0 ? (event.clientX - box.left) / box.width : 0;
    return Math.round(Math.min(1, Math.max(0, share)) * 100);
}

@customElement("room-lights-card")
export class RoomLightsCard extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config?: RoomLightsCardConfig;
    /** A press on a bar. A touch may still turn out to be a scroll, so the bar follows it only once it moves sideways. */
    @state() private drag?: { entity: string; pct: number; x: number; moving: boolean };
    @state() private pending = new Map<string, Pending>();
    @state() private flashed?: string;
    /** Whether the full layout's card is narrower than 400 px, as last measured. */
    @state() private narrow = false;
    /** The tiles, by entity, whose content doesn't fit beside another's, as last measured. */
    @state() private across = new Set<string>();
    /** The width each of the two columns of tiles needs, as last measured. */
    @state() private column = 0;
    /** What the tiles were last measured with: each one's name and scenes, and the card's padding. */
    private tilesMeasured = "";
    /** The unavailable lights whose bars have room only for the mark's icon beside their names, as last measured. */
    @state() private shortMarks = new Set<string>();
    /** How many of a single light's buttons the line layout leaves out for its name: none, the power button, or both. */
    @state() private lineDrop = 0;
    /** A line of pills being dragged sideways with a mouse, and whether it has moved, which keeps the drag from clicking. */
    private lineDrag?: { line: HTMLElement; x: number; left: number; moved: boolean; pointer: number };
    private lineDragged = false;
    /** Key presses waiting to be sent, per light, as each light's keys are sent on their own. */
    private keyTimers = new Map<string, { timer: ReturnType<typeof setTimeout>; pct: number }>();
    private frame?: number;
    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.measureSoon());
    /** The ha-card the observer follows. The host is inline, so its own box never changes size for an observer. */
    private observed?: Element;

    public static getConfigElement(): HTMLElement {
        return document.createElement("room-lights-card-editor");
    }

    /** Added from the picker, the card shows the first area, by name, that has lights. */
    public static getStubConfig(hass?: HomeAssistant): Record<string, unknown> {
        const area = hass ? firstArea(hass) : undefined;
        if (!hass || !area) {
            return {};
        }
        const lights = areaLights(hass, area);
        return { area, lights, scenes: areaScenes(hass, area, lights) };
    }

    public setConfig(config: RoomLightsCardConfig): void {
        const language = browserLanguage();
        if (
            !config ||
            (config.lights !== undefined && !Array.isArray(config.lights)) ||
            (config.scenes !== undefined && !Array.isArray(config.scenes))
        ) {
            throw new Error(translate(language, "common.invalid_configuration"));
        }
        const removed = removedOptions(config);
        if (removed.length) {
            throw new Error(translate(language, "common.removed_options").replace("{options}", removed.join(", ")));
        }
        if (config.layout != null && !LAYOUTS.includes(config.layout)) {
            throw new Error(translate(language, "common.invalid_layout"));
        }
        if (config.icon_mode != null && !ICON_MODES.includes(config.icon_mode)) {
            throw new Error(translate(language, "common.invalid_icon_mode"));
        }
        if (config.turn_on != null && !TURN_ONS.includes(config.turn_on)) {
            throw new Error(translate(language, "common.invalid_turn_on"));
        }
        if (config.turn_off != null && !TURN_OFFS.includes(config.turn_off)) {
            throw new Error(translate(language, "common.invalid_turn_off"));
        }
        this.config = { ...config };
    }

    public getCardSize(): number {
        return this.rows();
    }

    /** The rows are the card's only height, so the layout tab can't change them. The full layout is a whole section. */
    public getGridOptions(): Record<string, number> {
        const rows = this.rows();
        if (this.kind() === "line") return { columns: 12, min_columns: 12, max_columns: 12, rows: 1, min_rows: 1, max_rows: 1 };
        return this.kind() === "compact"
            ? { columns: 6, min_columns: 6, max_columns: 12, rows, min_rows: rows, max_rows: rows }
            : { columns: 12, min_columns: 12, max_columns: 12, rows, min_rows: rows, max_rows: rows };
    }

    private kind(): Layout {
        return this.config?.layout ?? "full";
    }

    /** The rows the card's parts take, from its config, and in the full layout from which tiles take both columns. */
    private rows(): number {
        if (!this.config || this.kind() === "line") return 1;
        const room = this.room();
        if (this.isEmpty(room)) return TROUBLE_ROWS[this.kind()];
        const headed = this.headed(room);
        if (this.kind() === "compact") {
            const parts = [room.missing.length > 0, !!room.adaptive, room.toggles.length > 0, room.scenes.length > 0].filter(
                Boolean,
            ).length;
            return compactRows(room.bars.length + parts, headed);
        }
        const across = (entity: string): boolean => this.across.has(entity);
        return fullRows(
            [
                room.missing.length ? 1 : 0,
                room.bars.length,
                tileLines(room.toggles.map((light) => across(light.entity))),
                tileLines(room.roomScenes.map((scene) => across(scene.entity))),
            ],
            headed,
        );
    }

    /** Whether there is nothing to show: no light or scene is chosen, or none of them is there. */
    private isEmpty(room: Room): boolean {
        return !room.ids.length && !room.scenes.length;
    }

    /** Whether the card has a header. In the compact layout that is the icon and the name alone. */
    private headed(room: Room): boolean {
        const own = hasIcon(this.config!) || this.cardName() !== "";
        return own || (this.kind() === "full" && !this.isEmpty(room) && (room.ids.length > 0 || !!room.adaptive));
    }

    /**
     * The card's lights by kind, and each scene's place: by a light it alone sets, or with the room's. Without Home
     * Assistant's states the kinds aren't known yet, and every light counts as one that turns on and off.
     */
    private room(): Room {
        const config = this.config!;
        const hass = this.hass;
        const missing = hass ? missingOf(hass, config) : [];
        const there = ({ entity }: { entity: string }): boolean => !missing.includes(entity);
        const lights = lightsOf(config).filter(there);
        const ids = lights.map((light) => light.entity);
        const area = hass && config.area ? hass.areas?.[config.area] : undefined;
        const names = new Map(
            lights.map((light) => [light.entity, light.name || (hass ? lightName(hass, light.entity, ids, area?.name) : light.entity)]),
        );
        const bars = lights.filter((light) => isDimmable(hass?.states[light.entity]));
        const toggles = lights.filter((light) => !bars.includes(light));
        const scenes = scenesOf(config).filter(there);
        const adaptive = config.adaptive_lighting && there({ entity: config.adaptive_lighting }) ? config.adaptive_lighting : undefined;
        const placed = new Map<string, SceneConfig[]>(ids.map((id) => [id, []]));
        const roomScenes: SceneConfig[] = [];
        for (const scene of scenes) {
            const place = hass ? placeOf(hass, scene, ids) : "room";
            (placed.get(place) ?? roomScenes).push(scene);
        }
        return { ids, names, bars, toggles, placed, roomScenes, scenes, adaptive, missing };
    }

    /** A theme's font can arrive after the first render, and the tiles' widths are measured again once it has. */
    public connectedCallback(): void {
        super.connectedCallback();
        void document.fonts?.ready.then(() => {
            this.tilesMeasured = "";
            this.requestUpdate();
        });
        // A card that comes back to the page, such as when its view is opened again, isn't rendered.
        if (this.hasUpdated) this.follow();
    }

    /**
     * A change still waiting for its keys to stop is sent at once, not lost, when the card leaves the page. A drag still
     * under way is forgotten, as its release never comes, such as when a popup closes under the finger.
     */
    public disconnectedCallback(): void {
        super.disconnectedCallback();
        this.resizes?.disconnect();
        this.observed = undefined;
        cancelAnimationFrame(this.frame ?? 0);
        this.drag = undefined;
        for (const [entity, { timer, pct }] of this.keyTimers) {
            clearTimeout(timer);
            this.sendKeys(entity, pct);
        }
    }

    protected shouldUpdate(changed: PropertyValues): boolean {
        const previous = changed.get("hass") as HomeAssistant | undefined;
        if (!this.config || !this.hass || changed.size > 1 || !changed.has("hass") || !previous) {
            return true;
        }
        // The names come from the areas, the entities and their devices, the texts from the locale.
        if (
            previous.areas !== this.hass.areas ||
            previous.entities !== this.hass.entities ||
            previous.devices !== this.hass.devices ||
            previous.locale !== this.hass.locale
        ) {
            return true;
        }
        // Home Assistant hands the card every state change in the house. Only its own entities matter.
        return this.watched().some((id) => previous.states[id] !== this.hass?.states[id]);
    }

    protected willUpdate(changed: PropertyValues): void {
        if (changed.has("hass") && this.pending.size) {
            // A value whose keys are still waiting to be sent stays, whatever Home Assistant says about an earlier one.
            const waiting = new Map(
                [...this.pending].filter(([id, pending]) => this.keyTimers.has(id) || this.hass?.states[id] === pending.state),
            );
            if (waiting.size !== this.pending.size) {
                this.pending = waiting;
            }
        }
    }

    protected updated(): void {
        // An update already queued still runs after the card has left the page, and must not start watching again.
        if (this.isConnected) this.follow();
        // A line that fits, or that changed size or pills, gets no scroll event to set its fades by.
        this.renderRoot.querySelectorAll<HTMLElement>(".line").forEach(fadeLine);
    }

    /** Follows the ha-card's size, and measures it again. */
    private follow(): void {
        const card = this.renderRoot.querySelector("ha-card") ?? undefined;
        if (card !== this.observed) {
            if (this.observed) this.resizes?.unobserve(this.observed);
            if (card) this.resizes?.observe(card);
            this.observed = card;
        }
        this.measureSoon();
    }

    private measureSoon(): void {
        cancelAnimationFrame(this.frame ?? 0);
        this.frame = requestAnimationFrame(() => this.measure());
    }

    /**
     * The full layout's padding, by the card's width, its tiles' widths, from their names, and in either layout how much
     * of "unavailable" the bars have room for. A hidden card keeps the last.
     */
    private measure(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (!card?.offsetWidth) return;
        this.measureMarks(card);
        if (this.kind() === "line") this.measureLine(card);
        if (this.kind() !== "full") return;
        const narrow = card.offsetWidth < NARROW_PX;
        if (narrow !== this.narrow) this.narrow = narrow;
        this.measureTiles(card);
    }

    /**
     * An unavailable light's bar says so in words while they fit whole beside its name, and as the icon alone, with the
     * words as its tooltip, when they don't. The words are laid out either way, hidden while only the icon shows, so
     * their width is known. The name's box stretches to fill the bar, so its text is measured instead.
     */
    private measureMarks(card: HTMLElement): void {
        const short = new Set<string>();
        for (const bar of card.querySelectorAll<HTMLElement>(".bar.unavailable")) {
            const name = bar.querySelector<HTMLElement>(".bar-name");
            const mark = bar.querySelector<HTMLElement>(".mark");
            const words = bar.querySelector<HTMLElement>(".mark-text");
            if (!name || !mark || !words) continue;
            const style = getComputedStyle(bar);
            const room = bar.clientWidth - px(style.paddingLeft) - px(style.paddingRight);
            const icon = mark.firstElementChild instanceof HTMLElement ? mark.firstElementChild.offsetWidth : 0;
            const need = textWidth(name) + px(style.columnGap) + icon + px(getComputedStyle(mark).columnGap) + words.offsetWidth;
            if (need > room + SLACK_PX) short.add(bar.dataset.key ?? "");
        }
        if (short.size !== this.shortMarks.size || [...short].some((key) => !this.shortMarks.has(key))) this.shortMarks = short;
    }

    /**
     * A single light's name in the line layout keeps its whole width by leaving out the power button, then the cog, and
     * only then is cut. It is measured against the bar with its brightest value shown, so the buttons don't come and go
     * as the light is switched.
     */
    private measureLine(card: HTMLElement): void {
        const bar = card.querySelector<HTMLElement>(":scope > .bar");
        const name = bar?.querySelector<HTMLElement>(".bar-name");
        if (!bar || !name) {
            if (this.lineDrop) this.lineDrop = 0;
            return;
        }
        const style = getComputedStyle(bar);
        const probe = document.createElement("span");
        probe.className = "value";
        probe.textContent = this.percent(100);
        bar.append(probe);
        const value = probe.offsetWidth;
        probe.remove();
        const room = bar.clientWidth - px(style.paddingLeft) - px(style.paddingRight) - this.lineDrop * LINE_BUTTON_PX;
        const need = textWidth(name) + px(style.columnGap) + value - SLACK_PX;
        const drop = need <= room ? 0 : need <= room + LINE_BUTTON_PX ? 1 : 2;
        if (drop !== this.lineDrop) this.lineDrop = drop;
    }

    /**
     * Each tile's content at its own width: one that needs more than half a 320 px card's content takes both columns,
     * at every width, and the columns are as wide as the tiles on them need. Computed widths are the layout's, so a
     * dialog's opening scale doesn't shrink them.
     */
    private measureTiles(card: HTMLElement): void {
        const tiles = [...card.querySelectorAll<HTMLElement>(".tile")];
        // A tile's own width follows only from its content, so a state change that leaves the content as it was needs no new measure.
        const content = JSON.stringify([
            this.narrow,
            tiles.map((tile) => [tile.dataset.key, tile.querySelector(".tile-name")?.textContent, tile.querySelectorAll(".scene").length]),
        ]);
        if (content === this.tilesMeasured) return;
        this.tilesMeasured = content;
        tiles.forEach((tile) => tile.classList.add("measuring"));
        const needs = tiles.map((tile) => ({ key: tile.dataset.key ?? "", need: px(getComputedStyle(tile).width) }));
        tiles.forEach((tile) => tile.classList.remove("measuring"));
        const wide = needs.filter(({ need }) => need > HALF_TILE_PX + SLACK_PX);
        const across = new Set(wide.map(({ key }) => key));
        const column = columnWidth(
            needs.filter((entry) => !across.has(entry.key)).map(({ need }) => need),
            wide.map(({ need }) => need),
        );
        if (across.size !== this.across.size || [...across].some((key) => !this.across.has(key))) this.across = across;
        if (column !== this.column) this.column = column;
    }

    private watched(): string[] {
        const config = this.config!;
        return [
            ...lightsOf(config).map((light) => light.entity),
            ...scenesOf(config).map((scene) => scene.entity),
            ...[config.adaptive_lighting, config.turn_on_scene].filter((id): id is string => !!id),
        ];
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass || !this.config) {
            return nothing;
        }
        const room = this.room();
        const compact = this.kind() === "compact";
        const empty = this.isEmpty(room);
        if (this.kind() === "line") {
            return html`<ha-card class="line-layout drop-${this.lineDrop}" style="height: ${heightOf(1)}px"
                >${empty ? html`${this.ownHeader(room)}${this.trouble(room, true)}` : this.lineRow(room)}</ha-card
            >`;
        }
        const classes = [compact ? "compact" : "full", !compact && this.narrow ? "narrow" : ""].join(" ");
        return html`
            <ha-card class=${classes} style="height: ${heightOf(this.rows())}px">
                ${this.headed(room) ? this.header(room, compact, empty) : nothing}
                ${
                    empty
                        ? this.trouble(room, false)
                        : html`<div class="body">${this.missingLine(room)} ${compact ? this.compactBody(room) : this.fullBody(room)}</div>`
                }
            </ha-card>
        `;
    }

    /** What a card with nothing to show says: that nothing is chosen yet, or that nothing chosen is there. */
    private trouble(room: Room, beside: boolean): TemplateResult {
        return room.missing.length
            ? problem("missing", this.missingText(room), { ids: room.missing, beside })
            : problem("setup", this.text("common.choose"), { beside });
    }

    private missingText(room: Room): string {
        const count = room.missing.length;
        return this.text(count === 1 ? "common.missing_one" : "common.missing_other", { count: String(count) });
    }

    /** What is missing while the rest of the card is there, with the IDs behind the info button. */
    private missingLine(room: Room): TemplateResult | typeof nothing {
        if (!room.missing.length) return nothing;
        return html`<div class="look-message missing">
            <ha-icon icon=${MISSING_ICON}></ha-icon>
            <div class="look-message-text"><span class="look-message-words">${this.missingText(room)}</span> ${idsInfo(room.missing)}</div>
        </div>`;
    }

    /** The same in the line layout, which has no room for the words: they are the icon's tooltip. */
    private missingMark(room: Room): TemplateResult | typeof nothing {
        if (!room.missing.length) return nothing;
        const words = this.missingText(room);
        return html`<div class="missing-mark">
            <span role="img" title=${words} aria-label=${words}><ha-icon icon=${MISSING_ICON}></ha-icon></span>${idsInfo(room.missing)}
        </div>`;
    }

    /** The name set, or the area's. One of only spaces, or an empty one in YAML, is none. */
    private cardName(): string {
        const config = this.config!;
        if (config.name != null) return String(config.name).trim();
        const area = config.area ? this.hass?.areas?.[config.area] : undefined;
        return area?.name || this.text("common.lights");
    }

    /** The room's icon, which turns its lights on and off, in the colour of the first light that is on. Without one, nothing. */
    private disc(room: Room): TemplateResult | typeof nothing {
        const config = this.config!;
        if (!hasIcon(config)) return nothing;
        const area = config.area ? this.hass?.areas?.[config.area] : undefined;
        const icon = iconModeOf(config) === "custom" ? config.icon : area?.icon || DEFAULT_ICON;
        const state = roomState(this.hass!, room.ids);
        const on = state.on > 0;
        const label = this.text(on ? "common.turn_off" : "common.turn_on");
        return room.ids.length
            ? html`<button
                  class="look-disc room"
                  style=${this.litStyle(state)}
                  title=${label}
                  aria-label=${label}
                  @click=${() => this.toggleRoom(room.ids, on)}
              >
                  <ha-icon .icon=${icon}></ha-icon>
              </button>`
            : html`<span class="look-disc"><ha-icon .icon=${icon}></ha-icon></span>`;
    }

    private litStyle(state: { on: number; color?: string }): string {
        return state.on > 0 ? `--look-state: ${state.color ?? "var(--state-light-active-color, #ff9800)"}` : "";
    }

    /**
     * The line layout, one row of a sections view. A single dimmable light is its power button, cog and bar, with the
     * card's name in the bar. Several lights are the title with the status under it. Then every scene at the right, on a
     * strip that scrolls sideways when they don't all fit, and Adaptive Lighting at the end.
     */
    private lineRow(room: Room): TemplateResult {
        const name = this.cardName();
        const solo = room.ids.length === 1 && room.bars.length === 1 ? room.bars[0] : undefined;
        const scenes = room.scenes.length ? this.line(room.scenes.map((scene) => this.sceneButton(scene))) : nothing;
        const adaptive = room.adaptive ? this.adaptiveButton(room.adaptive, false) : nothing;
        const missing = this.missingMark(room);
        if (solo) {
            return html`${this.disc(room)}${this.powerButton(solo, room)}${this.cogButton(solo, room)}${this.bar(solo, name, room)}${missing}${scenes}${adaptive}`;
        }
        const state = roomState(this.hass!, room.ids);
        return html`
            ${this.disc(room)}
            <div class="line-title">
                ${this.titleText()}
                ${
                    room.ids.length
                        ? html`<div class="line-status ${this.allUnavailable(room.ids) ? "warning" : ""}">
                              ${this.status(room.ids, state.on)}
                          </div>`
                        : nothing
                }
            </div>
            ${missing}<span class="line-end"></span>${scenes}${adaptive}
        `;
    }

    private titleText(): TemplateResult | typeof nothing {
        const name = this.cardName();
        return name ? html`<div class="look-title" title=${name}>${name}</div>` : nothing;
    }

    /** The icon and the name alone, all that stays of a header when there is nothing to show. */
    private ownHeader(room: Room): TemplateResult {
        return html`${this.disc(room)}${this.titleText()}`;
    }

    /** The room's icon, which turns its lights on and off, its name, and in the full layout its status and Adaptive Lighting. */
    private header(room: Room, compact: boolean, empty: boolean): TemplateResult {
        if (empty) return html`<div class="look-header">${this.ownHeader(room)}</div>`;
        const state = roomState(this.hass!, room.ids);
        const on = state.on > 0;
        const lit = this.litStyle(state);
        return html`
            <div class="look-header">
                ${this.ownHeader(room)}${this.cardName() ? nothing : html`<span class="line-end"></span>`}
                ${!compact && room.adaptive ? this.adaptiveButton(room.adaptive, false) : nothing}
                ${
                    !compact && room.ids.length
                        ? html`<span class="status ${on ? "on" : ""} ${this.allUnavailable(room.ids) ? "warning" : ""}" style=${lit}
                              >${this.status(room.ids, state.on)}</span
                          >`
                        : nothing
                }
            </div>
        `;
    }

    private allUnavailable(ids: string[]): boolean {
        return ids.every((id) => isUnavailable(this.hass?.states[id]));
    }

    /** "Pois", "2/6 päällä", or "Päällä" for a single light. */
    private status(ids: string[], on: number): string {
        if (this.allUnavailable(ids)) {
            return this.text("common.unavailable");
        }
        if (on === 0) {
            return this.text("common.off");
        }
        return ids.length > 1 ? this.text("common.lights_on", { on: String(on), total: String(ids.length) }) : this.text("common.on");
    }

    /** Adaptive Lighting's switch: an icon button in the full layout's header, a pill with its name in the compact layout. */
    private adaptiveButton(id: string, named: boolean): TemplateResult {
        const entity = this.hass?.states[id];
        const label = this.text("common.adaptive_lighting");
        const icon = html`<ha-icon icon="mdi:theme-light-dark"></ha-icon>`;
        return html`<button
            class="${named ? "adaptive-pill" : "icon-button adaptive"} ${isOn(entity) ? "on" : ""}"
            title=${label}
            aria-label=${label}
            aria-pressed=${isOn(entity) ? "true" : "false"}
            ?disabled=${isUnavailable(entity)}
            @click=${() => this.call("switch", "toggle", id)}
        >
            ${icon}${named ? html`<span>${label}</span>` : nothing}
        </button>`;
    }

    /**
     * The full layout: a row for each dimmable light in one grid, so every bar starts and ends on the same lines, then
     * the on/off lights' tiles and the room's scenes' tiles in two columns. A grid with no scenes on its rows has no
     * column for them.
     */
    private fullBody(room: Room): TemplateResult {
        const single = room.ids.length === 1;
        const rowScenes = room.bars.some((light) => room.placed.get(light.entity)!.length);
        const columns = `--column: ${this.column}px`;
        return html`
            ${
                room.bars.length
                    ? html`<div class="rows ${rowScenes ? "" : "bare"}">
                          ${room.bars.map(
                              (light) =>
                                  html`<div class="row">
                                      ${this.powerButton(light, room)} ${this.cogButton(light, room)}
                                      ${this.bar(light, single ? "" : room.names.get(light.entity)!, room)}
                                      ${rowScenes ? html`<div class="row-scenes">${room.placed.get(light.entity)!.map((scene) => this.sceneButton(scene))}</div>` : nothing}
                                  </div>`,
                          )}
                      </div>`
                    : nothing
            }
            ${room.toggles.length ? html`<div class="tiles" style=${columns}>${room.toggles.map((light) => this.toggleTile(light, room))}</div>` : nothing}
            ${room.roomScenes.length ? html`<div class="tiles" style=${columns}>${room.roomScenes.map((scene) => this.sceneTile(scene))}</div>` : nothing}
        `;
    }

    /**
     * The compact layout, each part on a line of its own: Adaptive Lighting, a bar for each dimmable light with its power
     * button and cog inside it, the on/off lights, and every scene, those set on one light included.
     */
    private compactBody(room: Room): TemplateResult {
        const single = room.ids.length === 1;
        return html`
            ${room.adaptive ? this.adaptiveButton(room.adaptive, true) : nothing}
            ${
                room.bars.length
                    ? html`<div class="bars">
                          ${room.bars.map(
                              (light) =>
                                  html`<div class="compact-bar">
                                      ${this.bar(light, single ? "" : room.names.get(light.entity)!, room)}
                                      <div class="bar-ends">${this.powerButton(light, room)}${this.cogButton(light, room)}</div>
                                  </div>`,
                          )}
                      </div>`
                    : nothing
            }
            ${room.toggles.length ? this.line(room.toggles.map((light) => this.togglePill(light, room))) : nothing}
            ${room.scenes.length ? this.line(room.scenes.map((scene) => this.scenePill(scene))) : nothing}
        `;
    }

    /**
     * A line of pills that scrolls sideways, by touch as any scroller does. It has no scrollbar, so a mouse scrolls it
     * by dragging it or with its wheel too.
     */
    private line(pills: TemplateResult[]): TemplateResult {
        return html`<div
            class="line"
            @wheel=${this.wheel}
            @scroll=${this.lineScroll}
            @pointerdown=${this.lineDown}
            @pointermove=${this.lineMove}
            @pointerup=${this.lineUp}
            @pointercancel=${this.lineUp}
            @click=${{ handleEvent: (event: Event) => this.lineClick(event), capture: true }}
        >
            ${pills}
        </div>`;
    }

    private lineScroll = (event: Event): void => fadeLine(event.currentTarget as HTMLElement);

    private lineDown = (event: PointerEvent): void => {
        const line = event.currentTarget as HTMLElement;
        this.lineDragged = false;
        if (event.pointerType !== "mouse" || event.button > 0 || line.scrollWidth <= line.clientWidth) return;
        this.lineDrag = { line, x: event.clientX, left: line.scrollLeft, moved: false, pointer: event.pointerId };
    };

    /** A drag starts once the mouse has moved a few pixels, so a click on a pill stays a click. */
    private lineMove = (event: PointerEvent): void => {
        const drag = this.lineDrag;
        if (!drag) return;
        const moved = event.clientX - drag.x;
        if (!drag.moved && Math.abs(moved) < 4) return;
        if (!drag.moved) {
            drag.moved = true;
            drag.line.setPointerCapture?.(drag.pointer);
            drag.line.classList.add("dragging");
        }
        drag.line.scrollLeft = drag.left - moved;
    };

    private lineUp = (): void => {
        this.lineDragged = this.lineDrag?.moved ?? false;
        this.lineDrag?.line.classList.remove("dragging");
        this.lineDrag = undefined;
    };

    /** The click that ends a drag isn't a pill's. */
    private lineClick(event: Event): void {
        if (this.lineDragged) {
            event.stopPropagation();
            event.preventDefault();
            this.lineDragged = false;
        }
    }

    /** A line that scrolls sideways has no scrollbar to drag, so a mouse's wheel scrolls it while it has more to show. */
    private wheel = (event: WheelEvent): void => {
        const line = event.currentTarget as HTMLElement;
        if (event.deltaX || event.shiftKey || line.scrollWidth <= line.clientWidth) return;
        const before = line.scrollLeft;
        line.scrollLeft += event.deltaY;
        if (line.scrollLeft !== before) event.preventDefault();
    };

    private powerButton(light: LightConfig, room: Room): TemplateResult {
        const entity = this.hass?.states[light.entity];
        const on = isOn(entity);
        const label = this.text(on ? "common.light_off" : "common.light_on", { name: room.names.get(light.entity)! });
        return html`<button
            class="icon-button power ${on ? "on" : ""}"
            title=${label}
            aria-label=${label}
            aria-pressed=${on ? "true" : "false"}
            ?disabled=${isUnavailable(entity)}
            @click=${() => this.call("homeassistant", "toggle", light.entity)}
        >
            <ha-icon icon="mdi:power"></ha-icon>
        </button>`;
    }

    /** Opens the light's own dialog, for its colour, temperature and effects. */
    private cogButton(light: LightConfig, room: Room): TemplateResult {
        const label = this.text("common.settings", { name: room.names.get(light.entity)! });
        return html`<button class="icon-button cog" title=${label} aria-label=${label} @click=${() => this.moreInfo(light.entity)}>
            <ha-icon icon="mdi:cog"></ha-icon>
        </button>`;
    }

    private colorOf(entity: HassEntity | undefined): string {
        return lightColor(entity) ?? "var(--state-light-active-color, #ff9800)";
    }

    /** A light's brightness, with its name inside at the start, unless it is the card's only light, and its value at the end. */
    private bar(light: LightConfig, name: string, room: Room): TemplateResult {
        const entity = this.hass?.states[light.entity];
        const unavailable = isUnavailable(entity);
        const actual = brightnessPct(entity) ?? (isOn(entity) ? 100 : 0);
        const dragged = this.drag?.moving && this.drag.entity === light.entity ? this.drag : undefined;
        // An unavailable light shows nothing set, whatever was waiting for it.
        const shown = unavailable ? 0 : (dragged?.pct ?? this.pending.get(light.entity)?.pct ?? actual);
        const value = !unavailable && shown > 0 ? this.percent(shown) : "";
        const label = room.names.get(light.entity)!;
        return html`<div
            class="bar ${unavailable ? "unavailable" : ""} ${dragged ? "dragging" : ""}"
            style="--light-color: ${this.colorOf(entity)}"
            role="slider"
            data-key=${light.entity}
            tabindex=${unavailable ? "-1" : "0"}
            aria-label=${this.text("common.brightness", { name: label })}
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow=${shown}
            aria-valuetext=${unavailable ? this.text("common.unavailable") : value || this.text("common.off")}
            aria-disabled=${unavailable ? "true" : "false"}
            @pointerdown=${(event: PointerEvent) => this.dragStart(event, light.entity)}
            @pointermove=${this.dragMove}
            @pointerup=${this.dragEnd}
            @pointercancel=${this.dragCancel}
            @keydown=${(event: KeyboardEvent) => this.key(event, light.entity, shown)}
        >
            <div class="fill" style="width: ${shown}%"></div>
            <span class="bar-name" title=${name || nothing}>${name}</span>
            ${unavailable ? this.mark(light.entity) : value ? html`<span class="value">${value}</span>` : nothing}
        </div>`;
    }

    /** "Unavailable" in a bar, with its icon in the warning colour, or the icon alone where the words don't fit. */
    private mark(entity: string): TemplateResult {
        const words = this.text("common.unavailable");
        return html`<span class="mark ${this.shortMarks.has(entity) ? "short" : ""}" title=${words}
            ><ha-icon icon="mdi:alert-circle-outline"></ha-icon><span class="mark-text">${words}</span></span
        >`;
    }

    /** The icon set for the light, or its entity's own, or the warning's while it is unavailable. */
    private lightIcon(light: LightConfig, entity: HassEntity | undefined): TemplateResult {
        return isUnavailable(entity)
            ? html`<ha-icon class="alert" icon="mdi:alert-circle-outline"></ha-icon>`
            : html`<ha-state-icon .hass=${this.hass} .stateObj=${entity} .icon=${light.icon}></ha-state-icon>`;
    }

    /** A light's name, and that it is unavailable when it is, for its tooltip. */
    private lightTitle(entity: HassEntity | undefined, name: string): string {
        return isUnavailable(entity) ? this.text("common.unavailable_named", { name }) : name;
    }

    /**
     * An on/off light's tile, which toggles it. With scenes of its own, at its end behind a divider, it is a div with the
     * toggle a button that covers it, as a button can't hold the scenes' buttons.
     */
    private toggleTile(light: LightConfig, room: Room): TemplateResult {
        const entity = this.hass?.states[light.entity];
        const on = isOn(entity);
        const name = room.names.get(light.entity)!;
        const scenes = room.placed.get(light.entity)!;
        const classes = `tile light ${on ? "on" : ""} ${this.across.has(light.entity) ? "across" : ""} ${isUnavailable(entity) ? "unavailable" : ""}`;
        const title = this.lightTitle(entity, name);
        const style = on ? `--light-color: ${this.colorOf(entity)}` : "";
        const toggle = (): void => this.call("homeassistant", "toggle", light.entity);
        if (!scenes.length) {
            return html`<button
                class=${classes}
                style=${style}
                data-key=${light.entity}
                title=${title}
                aria-pressed=${on ? "true" : "false"}
                ?disabled=${isUnavailable(entity)}
                @click=${toggle}
            >
                ${this.lightIcon(light, entity)}<span class="tile-name">${name}</span>
            </button>`;
        }
        return html`<div class="${classes} has-scenes" style=${style} data-key=${light.entity}>
            <button
                class="cover"
                title=${title}
                aria-label=${title}
                aria-pressed=${on ? "true" : "false"}
                ?disabled=${isUnavailable(entity)}
                @click=${toggle}
            ></button>
            ${this.lightIcon(light, entity)}<span class="tile-name">${name}</span>
            <div class="tile-scenes">${scenes.map((scene) => this.sceneButton(scene))}</div>
        </div>`;
    }

    private sceneName(scene: SceneConfig): string {
        return scene.name || (this.hass ? entityName(this.hass, scene.entity) : scene.entity);
    }

    private sceneIcon(scene: SceneConfig): TemplateResult {
        const entity = this.hass?.states[scene.entity];
        return scene.icon
            ? html`<ha-icon .icon=${scene.icon}></ha-icon>`
            : html`<ha-state-icon .hass=${this.hass} .stateObj=${entity}></ha-state-icon>`;
    }

    /** A scene as an icon, on a light's row or in its tile. */
    private sceneButton(scene: SceneConfig): TemplateResult {
        const name = this.sceneName(scene);
        return html`<button
            class="icon-button scene ${this.flashed === scene.entity ? "flash" : ""}"
            title=${name}
            aria-label=${name}
            ?disabled=${isUnavailable(this.hass?.states[scene.entity])}
            @click=${() => this.activate(scene.entity)}
        >
            ${this.sceneIcon(scene)}
        </button>`;
    }

    private sceneTile(scene: SceneConfig): TemplateResult {
        const name = this.sceneName(scene);
        return html`<button
            class="tile scene ${this.across.has(scene.entity) ? "across" : ""} ${this.flashed === scene.entity ? "flash" : ""}"
            data-key=${scene.entity}
            title=${name}
            ?disabled=${isUnavailable(this.hass?.states[scene.entity])}
            @click=${() => this.activate(scene.entity)}
        >
            ${this.sceneIcon(scene)}<span class="tile-name">${name}</span>
        </button>`;
    }

    private togglePill(light: LightConfig, room: Room): TemplateResult {
        const entity = this.hass?.states[light.entity];
        const on = isOn(entity);
        const name = room.names.get(light.entity)!;
        return html`<button
            class="pill light ${on ? "on" : ""} ${isUnavailable(entity) ? "unavailable" : ""}"
            style=${on ? `--light-color: ${this.colorOf(entity)}` : ""}
            title=${this.lightTitle(entity, name)}
            aria-pressed=${on ? "true" : "false"}
            ?disabled=${isUnavailable(entity)}
            @click=${() => this.call("homeassistant", "toggle", light.entity)}
        >
            ${this.lightIcon(light, entity)}<span>${name}</span>
        </button>`;
    }

    private scenePill(scene: SceneConfig): TemplateResult {
        const name = this.sceneName(scene);
        return html`<button
            class="pill scene ${this.flashed === scene.entity ? "flash" : ""}"
            title=${name}
            ?disabled=${isUnavailable(this.hass?.states[scene.entity])}
            @click=${() => this.activate(scene.entity)}
        >
            ${this.sceneIcon(scene)}<span>${name}</span>
        </button>`;
    }

    private dragStart(event: PointerEvent, entity: string): void {
        if (event.button > 0 || isUnavailable(this.hass?.states[entity])) {
            return;
        }
        const bar = event.currentTarget as HTMLElement;
        bar.setPointerCapture?.(event.pointerId);
        this.drag = { entity, pct: pctAt(event, bar), x: event.clientX, moving: event.pointerType !== "touch" };
    }

    private dragMove = (event: PointerEvent): void => {
        const drag = this.drag;
        if (!drag || (!drag.moving && Math.abs(event.clientX - drag.x) < TOUCH_SLACK_PX)) {
            return;
        }
        this.drag = { ...drag, moving: true, pct: pctAt(event, event.currentTarget as HTMLElement) };
    };

    /** The change is sent when the bar is let go, not while it moves, so a light gets one command per drag. */
    private dragEnd = (event: PointerEvent): void => {
        if (!this.drag) {
            return;
        }
        const { entity } = this.drag;
        const pct = pctAt(event, event.currentTarget as HTMLElement);
        this.drag = undefined;
        // A light that went unavailable during the drag can't be set, as with keys waiting on it.
        if (!isUnavailable(this.hass?.states[entity])) {
            this.setBrightness(entity, pct);
        }
    };

    /** The browser took the pointer for scrolling: nothing is sent. */
    private dragCancel = (): void => {
        this.drag = undefined;
    };

    private key(event: KeyboardEvent, entity: string, current: number): void {
        const steps: Record<string, number> = {
            ArrowRight: KEY_STEP,
            ArrowUp: KEY_STEP,
            ArrowLeft: -KEY_STEP,
            ArrowDown: -KEY_STEP,
            PageUp: PAGE_STEP,
            PageDown: -PAGE_STEP,
        };
        const target = event.key === "Home" ? 0 : event.key === "End" ? 100 : event.key in steps ? current + steps[event.key] : undefined;
        if (target === undefined || isUnavailable(this.hass?.states[entity])) {
            return;
        }
        event.preventDefault();
        const pct = Math.min(100, Math.max(0, target));
        this.pending = new Map(this.pending).set(entity, { pct, state: this.hass?.states[entity] });
        clearTimeout(this.keyTimers.get(entity)?.timer);
        const timer = setTimeout(() => this.sendKeys(entity, pct), KEY_DELAY_MS);
        this.keyTimers.set(entity, { timer, pct });
    }

    /** A light that went unavailable while its keys waited can't be set, so its value is dropped instead. */
    private sendKeys(entity: string, pct: number): void {
        this.keyTimers.delete(entity);
        if (isUnavailable(this.hass?.states[entity])) {
            this.dropPending(entity);
        } else {
            this.setBrightness(entity, pct);
        }
    }

    /** 0 turns the light off. A value sent replaces any key presses still waiting on the light, as a drag's does. */
    private setBrightness(entity: string, pct: number): void {
        clearTimeout(this.keyTimers.get(entity)?.timer);
        this.keyTimers.delete(entity);
        const sent: Pending = { pct, state: this.hass?.states[entity] };
        this.pending = new Map(this.pending).set(entity, sent);
        const call =
            pct > 0
                ? this.hass?.callService("light", "turn_on", { entity_id: entity, brightness_pct: pct })
                : this.hass?.callService("light", "turn_off", { entity_id: entity });
        // A refused command leaves the light as it was, so the bar goes back to saying so, unless a newer value, such as
        // a key press, has taken this one's place meanwhile.
        call?.catch(() => {
            if (this.pending.get(entity) === sent) {
                this.dropPending(entity);
            }
        });
    }

    private dropPending(entity: string): void {
        const pending = new Map(this.pending);
        pending.delete(entity);
        this.pending = pending;
    }

    /**
     * With any light on, turns off what `turn_off` says: every light of the card, or the ones chosen. With every light
     * off, turns on what `turn_on` says: all of them, the ones chosen, or a scene or script. A choice that names none of
     * the card's lights counts as all of them.
     */
    private toggleRoom(ids: string[], on: boolean): void {
        const config = this.config!;
        const chosen = (list: string[] | undefined): string[] => {
            const found = (list ?? []).filter((id) => ids.includes(id));
            return found.length ? found : ids;
        };
        if (on) {
            this.call("homeassistant", "turn_off", config.turn_off === "lights" ? chosen(config.turn_off_lights) : ids);
        } else if (config.turn_on === "scene" && config.turn_on_scene) {
            this.activate(config.turn_on_scene);
        } else {
            this.call("homeassistant", "turn_on", config.turn_on === "lights" ? chosen(config.turn_on_lights) : ids);
        }
    }

    /** A scene has no state to show it ran, so its button flashes instead. */
    private activate(entityId: string): void {
        this.call(domainOf(entityId), "turn_on", entityId);
        this.flashed = entityId;
        setTimeout(() => {
            if (this.flashed === entityId) {
                this.flashed = undefined;
            }
        }, 600);
    }

    private call(domain: string, service: string, entityId: string | string[]): void {
        void this.hass?.callService(domain, service, { entity_id: entityId });
    }

    private moreInfo(entityId: string): void {
        this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
    }

    private percent(pct: number): string {
        const language = this.language();
        const format = percents.get(language) ?? new Intl.NumberFormat(language, { style: "percent" });
        percents.set(language, format);
        return format.format(pct / 100);
    }

    /** A text in the viewer's language, with `{name}` in it replaced, so a translation can put the value where it reads right. */
    private text(key: string, values: Record<string, string> = {}): string {
        return translate(this.language(), key).replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    static get styles(): CSSResultGroup {
        return [
            lookHeader,
            lookMessage,
            css`
                /*
                 * A column of the card's rows' height: the header at the top, and under it the groups of parts (the rows of
                 * lights, the on/off lights' tiles and the scenes' tiles), each keeping its own 8 px gaps. What the rows
                 * leave over goes evenly above, between and below the groups, which stay at least 12 px apart.
                 */
                ha-card {
                    box-sizing: border-box;
                    /* ha-card's own transition covers every property, so the card would change size slowly. */
                    transition: none;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    padding: 16px;
                    --light-off: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
                    --warning: var(--warning-color, #ffa600);
                    --warning-tint: color-mix(in srgb, var(--warning) 15%, transparent);
                }

                ha-card.narrow,
                ha-card.compact {
                    padding: 12px;
                }

                button {
                    padding: 0;
                    border: none;
                    background: none;
                    color: inherit;
                    font: inherit;
                    text-align: start;
                    cursor: pointer;
                }

                button:disabled {
                    opacity: 0.5;
                    cursor: default;
                }

                button:focus-visible,
                .bar:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }

                .body {
                    flex: 1 1 auto;
                    min-height: 0;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-evenly;
                    gap: 12px;
                }

                .look-header ~ .body {
                    margin-top: 12px;
                }

                /*
                 * No line box of their own, which would drop their glyphs toward its baseline, below the middle. An icon
                 * that Home Assistant is still looking up is empty, so its width is set for the measures to count it.
                 */
                ha-icon,
                ha-state-icon {
                    display: flex;
                    flex: none;
                    width: var(--mdc-icon-size, 24px);
                    line-height: 0;
                    pointer-events: none;
                }

                /* The status, a pill that shows: neutral while every light is off, in the light's colour while one is on. */
                .status {
                    flex: none;
                    padding: 0 8px;
                    border-radius: 999px;
                    font-size: 12px;
                    line-height: 18px;
                    white-space: nowrap;
                    font-variant-numeric: tabular-nums;
                    color: var(--secondary-text-color);
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }

                .status.on {
                    color: var(--primary-text-color);
                    background: color-mix(in srgb, var(--look-state) 15%, transparent);
                }

                .icon-button {
                    flex: none;
                    display: grid;
                    place-items: center;
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    color: var(--secondary-text-color);
                    --mdc-icon-size: 20px;
                }

                .adaptive.on {
                    color: var(--primary-color);
                }

                /* The line layout: one 56 px row, 12 px at its sides, its buttons 28 px as the full layout's rows. */
                ha-card.line-layout {
                    flex-direction: row;
                    align-items: center;
                    gap: 8px;
                    padding: 0 12px;
                }

                .line-layout .icon-button {
                    width: 28px;
                    height: 28px;
                    --mdc-icon-size: 18px;
                }

                .line-layout .power,
                .line-layout .cog {
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }

                .line-layout .power.on {
                    background: color-mix(in srgb, var(--power-on) 16%, transparent);
                }

                .line-layout.drop-1 .power,
                .line-layout.drop-2 .power,
                .line-layout.drop-2 .cog {
                    display: none;
                }

                /* Wide enough to drag and to read the start of a name. The scenes beside it give way first, as they can scroll. */
                .line-layout > .bar {
                    flex: 1 1 96px;
                }

                /* The title keeps its whole width up to 60 % of the card, and the scenes scroll in what is left. */
                .line-title {
                    flex: none;
                    max-width: 60%;
                    min-width: 0;
                    display: flex;
                    flex-direction: column;
                }

                .line-layout .look-title {
                    font-size: 16px;
                    line-height: 20px;
                }

                .line-status {
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .line-status.warning {
                    color: var(--warning);
                }

                .line-layout .line {
                    flex: 0 1000 auto;
                    min-width: 0;
                    gap: 0;
                    margin-inline: 0;
                    padding-inline: 0;
                    --fade-end: 16px;
                }

                .line-layout .line.scrolled {
                    --fade-start: 16px;
                }

                .line-layout .line.at-end {
                    --fade-end: 0px;
                }

                .line-end {
                    margin-inline-start: auto;
                }

                .missing-mark {
                    flex: none;
                    display: flex;
                    align-items: center;
                    color: var(--secondary-text-color);
                    --mdc-icon-size: 20px;
                }

                /* A row: the power button and the cog, always on their discs as the row's own buttons, the bar, the scenes. */
                .rows {
                    display: grid;
                    grid-template-columns: 28px 28px minmax(0, 1fr) auto;
                    gap: 8px;
                    align-items: center;
                }

                .rows.bare {
                    grid-template-columns: 28px 28px minmax(0, 1fr);
                }

                .row {
                    display: contents;
                }

                .rows .icon-button {
                    width: 28px;
                    height: 28px;
                    --mdc-icon-size: 18px;
                }

                .rows .power,
                .rows .cog {
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }

                /* The power button is Home Assistant's own on colour for a light, whatever colour the light shines in. */
                .power {
                    --power-on: var(--state-light-active-color, #ff9800);
                }

                .power.on {
                    color: var(--power-on);
                }

                .rows .power.on {
                    background: color-mix(in srgb, var(--power-on) 16%, transparent);
                }

                .row-scenes {
                    display: flex;
                    justify-content: flex-end;
                }

                .bar {
                    position: relative;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    min-width: 0;
                    height: 28px;
                    padding: 0 10px;
                    box-sizing: border-box;
                    border-radius: 8px;
                    overflow: hidden;
                    background: var(--light-off);
                    cursor: pointer;
                    touch-action: pan-y;
                    user-select: none;
                }

                /* An unavailable light is on the warning colour's tint, as a status is, with its icon in that colour. */
                .bar.unavailable,
                .tile.light.unavailable,
                .pill.light.unavailable,
                .compact-bar:has(.bar.unavailable),
                .status.warning {
                    background: var(--warning-tint);
                }

                .compact .bar.unavailable {
                    background: none;
                }

                .bar.unavailable {
                    cursor: default;
                }

                .status.warning {
                    color: var(--primary-text-color);
                }

                /* Laid out whole even when only the icon shows, so measureMarks() can read the words' width. */
                .mark {
                    position: relative;
                    flex: none;
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    font-size: 12px;
                    white-space: nowrap;
                    --mdc-icon-size: 16px;
                }

                .mark.short .mark-text {
                    position: absolute;
                    inset-inline-end: 0;
                    visibility: hidden;
                }

                .mark ha-icon,
                .tile ha-icon.alert,
                .pill ha-icon.alert {
                    color: var(--warning);
                }

                /* The tint and the icon say it, and dimmed, the warning would be dimmed too. */
                .tile.light:disabled,
                .pill.light:disabled {
                    opacity: 1;
                }

                .fill {
                    position: absolute;
                    inset: 0 auto 0 0;
                    background: var(--light-color);
                    opacity: 0.55;
                    pointer-events: none;
                    transition: width 0.6s ease-out;
                }

                .bar.dragging .fill {
                    transition: none;
                }

                .bar-name,
                .value {
                    position: relative;
                    white-space: nowrap;
                    pointer-events: none;
                }

                .bar-name {
                    flex: 1 1 auto;
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    font-size: 14px;
                }

                .value {
                    flex: none;
                    font-size: 12px;
                    font-variant-numeric: tabular-nums;
                }

                /*
                 * Tiles in two columns, each as wide as the tiles on it need, as measured, and at least a quarter of the
                 * content less half the gap, so a line of two is never narrower than half the card. A tile whose content
                 * doesn't fit beside another takes both. The tiles start at the left and leave the rest of a wide card empty.
                 */
                .tiles {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, min(max(var(--column), calc(25% - 4px)), calc(50% - 4px))));
                    justify-content: start;
                    gap: 8px;
                }

                .tile {
                    position: relative;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    box-sizing: border-box;
                    min-width: 0;
                    height: 28px;
                    padding: 0 10px 0 8px;
                    border-radius: 8px;
                    font-size: 13px;
                    --mdc-icon-size: 18px;
                }

                .tile.across {
                    grid-column: 1 / -1;
                }

                .tile-name {
                    flex: 1 1 auto;
                    min-width: 0;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    pointer-events: none;
                }

                .tile ha-state-icon,
                .tile ha-icon,
                .pill ha-state-icon,
                .pill ha-icon {
                    flex: none;
                    color: var(--secondary-text-color);
                }

                /* A light is filled, as a thing with a state, and a scene is outlined, as an action, so the two never look alike. */
                .tile.light,
                .pill.light {
                    background: var(--light-off);
                }

                .tile.light.on,
                .pill.light.on {
                    background: color-mix(in srgb, var(--light-color) 22%, transparent);
                }

                .tile.light.on ha-state-icon,
                .pill.light.on ha-state-icon {
                    color: var(--light-color);
                }

                /* Its outline drawn inside it, as a border would add to its height. */
                .tile.scene,
                .pill.scene {
                    box-shadow: inset 0 0 0 1px var(--divider-color, rgba(127, 127, 127, 0.3));
                }

                .tile.has-scenes {
                    padding-inline-end: 2px;
                }

                .cover {
                    position: absolute;
                    inset: 0;
                    border-radius: inherit;
                }

                .cover:focus-visible {
                    outline-offset: -2px;
                }

                /* After the cover and above it, so the scenes take their own clicks. */
                .tile-scenes {
                    position: relative;
                    flex: none;
                    display: flex;
                    padding-inline-start: 4px;
                    border-inline-start: 1px solid color-mix(in srgb, var(--secondary-text-color) 30%, transparent);
                }

                .tile-scenes .icon-button {
                    width: 24px;
                    height: 24px;
                    --mdc-icon-size: 16px;
                }

                .tile.on .tile-scenes .icon-button {
                    color: var(--primary-text-color);
                }

                .rows .scene {
                    width: 28px;
                    height: 28px;
                    --mdc-icon-size: 18px;
                }

                /* Measuring: a tile at its content's own width. */
                .tile.measuring {
                    width: max-content;
                }

                .tile.measuring .tile-name {
                    flex: none;
                    overflow: visible;
                }

                /* What is missing takes a line of the card's own height, as the rows are counted in those. */
                .missing {
                    height: 28px;
                }

                .compact .missing {
                    height: 24px;
                }

                /* The words may be cut in a narrow compact card, but never take a second line. */
                .missing .look-message-text {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                }

                .missing .look-message-words {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                /* The compact layout: 16 px title, 24 px lines 8 px apart, the first 6 px under the header. */
                .compact .look-title {
                    font-size: 16px;
                    line-height: 20px;
                }

                /* The bars are one group, and the rows' leftover room goes around the groups, as in the full layout. */
                .compact .body {
                    gap: 8px;
                }

                .compact .look-header + .body {
                    margin-top: 6px;
                }

                .bars {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }

                /* The bar holds its light's power button and cog at its end, behind a divider. Only the bar is the slider. */
                .compact-bar {
                    display: flex;
                    align-items: center;
                    min-width: 0;
                    height: 24px;
                    border-radius: 6px;
                    overflow: hidden;
                    background: var(--light-off);
                }

                .compact .bar {
                    flex: 1 1 auto;
                    height: 24px;
                    padding: 0 8px;
                    border-radius: 0;
                    background: none;
                }

                .compact .bar-name {
                    font-size: 13px;
                }

                .bar-ends {
                    flex: none;
                    display: flex;
                    align-items: center;
                    height: 16px;
                    padding: 0 2px 0 3px;
                    border-inline-start: 1px solid color-mix(in srgb, var(--secondary-text-color) 30%, transparent);
                }

                .bar-ends .icon-button {
                    width: 20px;
                    height: 20px;
                    --mdc-icon-size: 14px;
                }

                /* A line of pills that scrolls sideways into the card's padding, fading out at an end with more to show. */
                .line {
                    --fade-start: 0px;
                    --fade-end: 24px;
                    display: flex;
                    gap: 6px;
                    overflow-x: auto;
                    scrollbar-width: none;
                    margin-inline: -12px;
                    padding-inline: 12px;
                    mask-image: linear-gradient(
                        to right,
                        transparent 0,
                        #000 var(--fade-start),
                        #000 calc(100% - var(--fade-end)),
                        transparent 100%
                    );
                    user-select: none;
                }

                .line.scrolled {
                    --fade-start: 24px;
                }

                .line.at-end {
                    --fade-end: 0px;
                }

                .line.dragging {
                    cursor: grabbing;
                }

                .line::-webkit-scrollbar {
                    display: none;
                }

                .pill {
                    flex: none;
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    height: 24px;
                    padding: 0 10px 0 8px;
                    border-radius: 999px;
                    font-size: 12px;
                    white-space: nowrap;
                    --mdc-icon-size: 15px;
                }

                /* Adaptive Lighting, a pill that chooses on a line of its own. 24 px high, its border drawn inside it. */
                .adaptive-pill {
                    align-self: flex-start;
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    box-sizing: border-box;
                    max-width: 100%;
                    height: 24px;
                    padding: 0 10px 0 8px;
                    border-radius: 999px;
                    font-size: 12px;
                    white-space: nowrap;
                    color: var(--primary-text-color);
                    box-shadow: inset 0 0 0 1px var(--divider-color);
                    --mdc-icon-size: 15px;
                }

                .adaptive-pill span {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .adaptive-pill ha-icon {
                    color: var(--secondary-text-color);
                }

                .adaptive-pill.on {
                    color: var(--primary-color);
                    box-shadow: inset 0 0 0 1px var(--primary-color);
                    background: color-mix(in srgb, var(--primary-color) 12%, transparent);
                }

                .adaptive-pill.on ha-icon {
                    color: var(--primary-color);
                }

                .flash {
                    animation: flash 0.6s;
                }

                @keyframes flash {
                    50% {
                        background: color-mix(in srgb, var(--primary-text-color) 30%, transparent);
                    }
                }

                @media (hover: hover) {
                    button.room:hover {
                        box-shadow: inset 0 0 0 1px var(--secondary-text-color);
                    }

                    .icon-button:hover:not(:disabled) {
                        color: var(--primary-text-color);
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    }

                    .rows .power:hover:not(:disabled),
                    .rows .cog:hover {
                        background: color-mix(in srgb, var(--secondary-text-color) 24%, transparent);
                    }

                    .rows .power.on:hover:not(:disabled) {
                        background: color-mix(in srgb, var(--power-on) 26%, transparent);
                    }

                    .bar:not(.unavailable):hover {
                        background: color-mix(in srgb, var(--secondary-text-color) 20%, transparent);
                    }

                    .compact .bar:not(.unavailable):hover {
                        background: color-mix(in srgb, var(--secondary-text-color) 8%, transparent);
                    }

                    button.tile:hover:not(:disabled),
                    .tile.has-scenes:has(.cover:hover:not(:disabled)),
                    .pill:hover:not(:disabled) {
                        box-shadow: inset 0 0 0 1px var(--secondary-text-color);
                    }

                    .adaptive-pill:not(.on):hover:not(:disabled) {
                        box-shadow: inset 0 0 0 1px var(--secondary-text-color);
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .flash {
                        animation: none;
                    }

                    .fill {
                        transition: none;
                    }
                }
            `,
        ];
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "room-lights-card": RoomLightsCard;
    }
}
