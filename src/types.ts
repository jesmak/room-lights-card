import type { LovelaceCardConfig } from "./hass";

/** A light or switch on the card. */
export interface LightConfig {
    entity: string;
    /** Replaces the name the card makes from the entity's device and its own name. */
    name?: string;
    /** Replaces the entity's own icon on its tile or pill. */
    icon?: string;
}

/** A scene or script on the card. */
export interface SceneConfig {
    entity: string;
    name?: string;
    icon?: string;
    /** "auto" (the default) places it by the lights it touches, "room" with the room's buttons, or a light's entity id with that light. */
    position?: string;
}

export const LAYOUTS = ["full", "compact", "line"] as const;
export type Layout = (typeof LAYOUTS)[number];

export const TURN_ONS = ["all", "lights", "scene"] as const;
type TurnOn = (typeof TURN_ONS)[number];

export const TURN_OFFS = ["all", "lights"] as const;
type TurnOff = (typeof TURN_OFFS)[number];

export interface RoomLightsCardConfig extends LovelaceCardConfig {
    layout?: Layout;
    /** The area the card shows. Without one, the card holds what belongs to no single room. */
    area?: string;
    name?: string;
    icon?: string;
    lights?: Array<string | LightConfig>;
    scenes?: Array<string | SceneConfig>;
    /** Adaptive Lighting's switch for the room. */
    adaptive_lighting?: string;
    /** What the room's icon does when every light is off. */
    turn_on?: TurnOn;
    turn_on_lights?: string[];
    turn_on_scene?: string;
    /** What the room's icon does when any light is on. */
    turn_off?: TurnOff;
    turn_off_lights?: string[];
}

/** Removed options, which make the card show an error naming them. */
const REMOVED_OPTIONS = ["height_mode", "height", "max_height", "row_step", "scroll_indicator"];

export function removedOptions(config: object): string[] {
    return REMOVED_OPTIONS.filter((name) => name in config);
}
