# Room lights card

Home Assistant dashboard card for the lights of one room, with a brightness bar for each dimmable light, the other
lights and switches as tiles, and the room's scenes, each placed by the lights it changes.

[![GitHub Release][releases-shield]][releases] [![GitHub Release Date][release-date-shield]][releases] [![Downloads][downloads-shield]][releases] [![Marketplace][marketplace-shield]][marketplace] [![License][license-shield]](LICENSE)

<p>
<img src="https://raw.githubusercontent.com/jesmak/room-lights-card/main/docs/images/living-room-light.png#gh-light-mode-only" width="400" alt="A living room card with its downlights at 70% and a purple LED strip at 45% with two scene icons on its row, Adaptive Lighting on, and the room's Bright and Dim scenes as tiles">
<img src="https://raw.githubusercontent.com/jesmak/room-lights-card/main/docs/images/living-room-dark.png#gh-dark-mode-only" width="400" alt="A living room card with its downlights at 70% and a purple LED strip at 45% with two scene icons on its row, Adaptive Lighting on, and the room's Bright and Dim scenes as tiles">
<img src="https://raw.githubusercontent.com/jesmak/room-lights-card/main/docs/images/office-light.png#gh-light-mode-only" width="400" alt="An office card with the ceiling light at full, the ring off, a shelf strip at 30% with its own scenes, a desk lamp switched on as a tile, and three room scenes">
<img src="https://raw.githubusercontent.com/jesmak/room-lights-card/main/docs/images/office-dark.png#gh-dark-mode-only" width="400" alt="An office card with the ceiling light at full, the ring off, a shelf strip at 30% with its own scenes, a desk lamp switched on as a tile, and three room scenes">
</p>

## What is it?

A custom card that puts a room's lights in one card. Its header has the room's icon, which turns the room's lights on
and off, its name, and how many of its lights are on. Below it, each dimmable light has a row with a power button, a
cog for its settings and a bar that shows and sets its brightness in the light's own colour. Lights that can only be
switched on and off, and switches such as a socket for seasonal lights, are tiles.

Scenes go where they belong. A scene that changes only one of the card's lights sits with that light as an icon, such
as a bright and a dim scene for an LED strip, and the rest are named tiles of their own. The card finds this out from
the scenes themselves, so a card set up from an area needs no placing by hand.

A button in the card's settings fills in an area's lights and scenes. Colours, colour temperature and effects are
left to Home Assistant's own dialog, which opens from a light's cog.

## Installation

### With the Marketplace

1. Open Settings › Marketplace and search for Room lights card
2. Open it and choose Install
3. Refresh your browser

### Manual

1. Take `dist/room-lights-card.js` from the source code of the [latest release][releases] and copy it to the
   `config/www` folder of your Home Assistant installation
2. In Home Assistant settings, open dashboards, click the three dots at the top right and open resources
3. Add a new resource with the path `/local/room-lights-card.js` and type JavaScript
4. Refresh your browser

## Options

| Name                | Type   | Description                                                                                                                                                                   | Default                                   |
| ------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `type`              | string | `custom:room-lights-card`                                                                                                                                                     | required                                  |
| `layout`            | string | `full` takes a whole section's width, `compact` half a section, with each part on a single line, and `line` a whole section's width and a single row. See [layouts](#layouts) | `full`                                    |
| `area`              | string | The room's area. Gives the card its name and icon. Without one, see [the card with no area](#the-card-with-no-area)                                                           |                                           |
| `name`              | string | Replaces the name in the header. One of only spaces hides it                                                                                                                  | the area's name, "Lights"                 |
| `icon_mode`         | string | `auto` is the area's icon. `custom` is `icon`, and without one the card has no icon and no button for the room's lights                                                       | `custom` with an `icon`, otherwise `auto` |
| `icon`              | string | An icon of your own, such as `mdi:lamp`, with `icon_mode: custom`                                                                                                             |                                           |
| `lights`            | list   | Lights and switches, each an entity id or an object with its name                                                                                                             |                                           |
| `scenes`            | list   | Scenes and scripts, each an entity id or an object with its name, icon and place                                                                                              |                                           |
| `adaptive_lighting` | string | An [Adaptive Lighting](https://github.com/basnijholt/adaptive-lighting) switch, turned on and off from the header                                                             |                                           |
| `turn_on`           | string | What the room's icon turns on, `all` lights, the `lights` in `turn_on_lights`, or a `scene`                                                                                   | `all`                                     |
| `turn_on_lights`    | list   | The lights the icon turns on when `turn_on` is `lights`                                                                                                                       |                                           |
| `turn_on_scene`     | string | The scene or script the icon starts when `turn_on` is `scene`                                                                                                                 |                                           |
| `turn_off`          | string | What the room's icon turns off, `all` lights or the `lights` in `turn_off_lights`                                                                                             | `all`                                     |
| `turn_off_lights`   | list   | The lights the icon turns off when `turn_off` is `lights`                                                                                                                     |                                           |

Each item of `lights` is an entity id, or an object with these keys:

| Name     | Type   | Description                                                        |
| -------- | ------ | ------------------------------------------------------------------ |
| `entity` | string | A light, or a switch, which is shown as a tile                     |
| `name`   | string | Replaces the [name the card makes](#names) from the light's device |
| `icon`   | string | Replaces the entity's own icon on its tile. A bar has no icon      |

Each item of `scenes` is an entity id, or an object with these keys:

| Name       | Type   | Description                                                                          | Default      |
| ---------- | ------ | ------------------------------------------------------------------------------------ | ------------ |
| `entity`   | string | A scene or a script                                                                  | required     |
| `name`     | string | Replaces the scene's own name, such as "Bright" for "Living room bright"             | the entity's |
| `icon`     | string | Replaces the scene's own icon                                                        | the entity's |
| `position` | string | `auto`, `room` for a tile of its own, or a light's entity id to put it with that one | `auto`       |

Every option can be set in the card's visual editor.

Adaptive Lighting makes four switches for each room, and the editor offers them all. Pick the main one, the one without
Sleep Mode, Adapt Brightness or Adapt Color in its name. The others turn only one part of it on and off.

## What it shows

- **The header:** the room's icon, in the colour of the first light that is on, its name, and how many lights are on,
  "Off", "2/3 on", or "On" for a card of one light, tinted in the light's colour while any is on. Adaptive Lighting's
  switch sits at the right end when one is set, lit while it is on.
- **A row for each dimmable light:** a power button, a cog that opens the light's dialog, and a bar filled to its
  brightness in the light's own colour, with its name inside and its brightness while it is on. Tap or drag the bar to
  set the brightness. The change is sent when the bar is let go, so a light gets one command per drag, and nothing is
  sent when the touch turns out to be a scroll. Letting go at the far left turns the light off. With the keyboard, the
  arrow keys move a bar by 5%, Page Up and Page Down by 10%, Home turns the light off and End sets it to full. A light
  that is unavailable says so and can't be set.
- **A tile for each other light and switch,** lit while it is on. A tap switches it.
- **The scenes,** as icons with a light or as named tiles of their own (below). A scene has no state of its own to
  show, so its button flashes when it starts.

Lights, switches, scenes and scripts in the card's settings that Home Assistant doesn't have, the one the room's icon
starts included, are left out and counted on a line over the lights, with their entity IDs behind its info button. In
the line layout they are an icon with the same button. They come back by themselves when Home Assistant has them again.

<img src="https://raw.githubusercontent.com/jesmak/room-lights-card/main/docs/images/garden-light.png#gh-light-mode-only" width="510" alt="A garden card with the lanterns as a bar with their scenes, and a floodlight, terrace lights, a terrace socket and string lights as tiles, two of them lit">
<img src="https://raw.githubusercontent.com/jesmak/room-lights-card/main/docs/images/garden-dark.png#gh-dark-mode-only" width="510" alt="A garden card with the lanterns as a bar with their scenes, and a floodlight, terrace lights, a terrace socket and string lights as tiles, two of them lit">

A light's cog opens its dialog, for its colour, colour temperature and effects. On a card with only one light, its
name is left out of the bar, as the card's title already says it.

## Where scenes go

A scene lists the entities it sets. The card compares them with its own lights and switches, either directly or
through a light group, and leaves out what isn't on the card, such as a wall switch's relay or a palette.

- A scene that changes **one** of the card's lights goes with that light, on a dimmable light's row, or inside an
  on/off light's or a switch's tile, at its end.
- A scene that changes **two or more** of them, a light and a switch included, is a tile of its own under the lights.
- **A script's** state doesn't tell what it changes, so on the card it is a tile of its own too.

So a scene called "Bright" may sit on a row in one room and as a tile in another, depending on which lights it
changes. To put a scene elsewhere, set its `position` to `room` or to a light's entity id. In the compact layout every
scene is on one line under the lights, wherever it would be in the full layout, and in the line layout every scene is
at the end of the row.

## Turning the room on and off

When any of the card's lights is on, the room's icon turns off what `turn_off` says, every light of the card with
`all`, or only the lights in `turn_off_lights` with `lights`, such as everything but a night light. When all are off,
it turns on what `turn_on` says.

- **`all`** turns every light of the card on. Each comes back as it last was, its brightness, colour and effect
  included.
- **`lights`** turns on only the lights in `turn_on_lights`, such as the ceiling lights of a room that also has an
  LED strip, which would otherwise come back in its last effect. With Adaptive Lighting, this is usually the right
  one, as Adaptive Lighting then sets the brightness and colour itself.
- **`scene`** starts the scene or script in `turn_on_scene`.

A card with `icon_mode: custom` and no `icon` has neither the icon nor this button.

The two are set apart, so a room can turn on only its ceiling lights and still turn off every light in it. A list that
names none of the card's lights counts as all of them.

## Filling in from an area

Choosing an area changes neither the lights nor the scenes. The **Fill in from the area** button below the name and icon does, and
replaces both lists with the area's, those set by hand included.

- **Lights:** the lights in the area, leaving out hidden ones and those of a device's configuration or diagnostics.
  Switches are left out, as an area holds many that aren't lights, and are added by hand. A light that groups others
  is one of three things:
  - A **Zigbee group**, such as one made in Zigbee2MQTT or ZHA, is a device of its own whose lights are switched
    together, so it is shown instead of its lights.
  - A **Home Assistant light group** is usually a set of different lights, so it is left out and its lights are shown.
  - A **controller's main light**, such as WLED's when a strip has several segments, can be on while the segments are
    dark, so it is left out and the segments are shown.
- **Scenes and scripts:** those in the area, and any that changes one of the card's lights even when it has no area,
  but not one that also changes another area's lights. Those belong on the card with no area. A script's lights are
  read from its configuration when the button is pressed, and one whose configuration can't be read is left out.

What is filled in is saved as lists, so the card doesn't change when something is added to the area later. Lights
that aren't lights of the room, such as a status light on a device, are removed from the list in the editor. A card
added from the card picker starts out filled in from the first area, by name, that has lights.

## The card with no area

Without an area the card holds what belongs to no single room, such as scenes and scripts that set the lights of
several rooms. Its name is "Lights" unless one is set. It has no toggle unless it has lights of its own, as turning off
every light in the house would also turn off the screens and status lights that are lights in Home Assistant.

<img src="https://raw.githubusercontent.com/jesmak/room-lights-card/main/docs/images/moods-light.png#gh-light-mode-only" width="510" alt="A card with no area, holding a movie night scene and Christmas and disco scripts as tiles">
<img src="https://raw.githubusercontent.com/jesmak/room-lights-card/main/docs/images/moods-dark.png#gh-dark-mode-only" width="510" alt="A card with no area, holding a movie night scene and Christmas and disco scripts as tiles">

With no area chosen, the fill button fills in the scenes and scripts that change the lights of two or more areas, and
no lights.

## Names

A light's name is made from its device. It is the device's name when the card has no other light of that device, and
otherwise the device's name and the light's own, such as "Ceiling light Ring" for one part of a ceiling light. The area's name is
left out, as the card already says it, so "Downlights living room" is "Downlights" on the living room's card. A name
set in `lights` replaces it.

## Layouts

**`full`** takes a whole section's width in a sections view, and no less, so its tiles always have room for their names.
The bars of one card all start and end at the same lines, however many scene icons their rows have. The tiles are in
two columns, as wide as their names need and at least half the card together, and a tile whose name needs more than
half the narrowest card's room takes both.

**`compact`** fits in half a section and is at most one section wide. Its title is smaller and its status is left out,
as the room's icon shows by its colour whether a light is on. Each part is a single line. Adaptive Lighting's switch
is a pill under the header, each dimmable light a bar with its power button and cog inside the bar at its end, the
on/off lights a line of pills and every scene another. A line of pills that doesn't fit scrolls sideways, by touch, or
by dragging it or turning the wheel with a mouse.

<img src="https://raw.githubusercontent.com/jesmak/room-lights-card/main/docs/images/compact-light.png#gh-light-mode-only" width="210" alt="The office card in the compact layout, its three lights as bars with their power buttons and cogs inside them, the desk lamp as a pill and the scenes on a line under it">
<img src="https://raw.githubusercontent.com/jesmak/room-lights-card/main/docs/images/compact-dark.png#gh-dark-mode-only" width="210" alt="The office card in the compact layout, its three lights as bars with their power buttons and cogs inside them, the desk lamp as a pill and the scenes on a line under it">

**`line`** is a single row of a sections view, a whole section wide, for a dashboard of many rooms. A card of one
dimmable light is its power button, cog and bar, with the card's name in the bar. When the name doesn't fit whole, the
power button is left out first, then the cog. A card of several lights shows its name with the status under it, and
the lights themselves only through the room's icon. Every scene is an icon at the right, before Adaptive Lighting's
switch. Scenes that don't fit scroll sideways as the compact layout's lines do.

<img src="https://raw.githubusercontent.com/jesmak/room-lights-card/main/docs/images/line-light.png#gh-light-mode-only" width="510" alt="Two cards in the line layout, the office with its name, status and scenes on one row, and a hallway's single light as a bar with its power button and cog">
<img src="https://raw.githubusercontent.com/jesmak/room-lights-card/main/docs/images/line-dark.png#gh-dark-mode-only" width="510" alt="Two cards in the line layout, the office with its name, status and scenes on one row, and a hallway's single light as a bar with its power button and cog">

The card's height follows from what it holds, never from its width or what its lights are doing. It is the header and
a line for each dimmable light, each line of tiles or each part of the compact layout, ending on a whole row of a
sections view. The line layout is always one row. Names that don't fit are cut short, with the whole name as a tooltip.

The card follows the theme. The bars, tiles and the room's icon use `--state-light-active-color` for a light that has
no colour of its own, or whose colour is so close to white that it wouldn't show against a light theme. Adaptive
Lighting's switch uses `--primary-color` while it is on.

## Upgrading from 1.x

A card with `height_mode`, `height`, `max_height`, `row_step` or `scroll_indicator` shows an error that names them
until they are removed. They have nothing in their place, as the card's height now follows from what it holds. A card
that needs to be narrower than a whole section can use `layout: compact`.

Everything else carries over. The room's icon turns off every light as before, unless `turn_off` says otherwise. A
light's dialog now opens from its cog rather than from its name, the on/off lights are tiles rather than buttons, and a
scene that changes one of them sits in its tile rather than with the room's scenes. The header no longer shows the
average brightness.

A light or scene that Home Assistant doesn't have no longer has a button of its own. It is counted on a line over the
lights instead.

## Examples

### One room

```yaml
type: custom:room-lights-card
area: living_room
lights:
  - light.living_room_downlights
  - entity: light.living_room_led_strip
    name: LED strip
scenes:
  - entity: scene.living_room_bright
    name: Bright
  - entity: scene.living_room_dim
    name: Dim
  - entity: scene.led_strip_party
    name: Party
adaptive_lighting: switch.adaptive_lighting_living_room
turn_on: lights
turn_on_lights:
  - light.living_room_downlights
```

### Half a section, keeping a night light on

```yaml
type: custom:room-lights-card
layout: compact
area: bedroom
lights:
  - light.bedroom_ceiling
  - light.bedroom_reading_lamp
  - light.bedroom_night_light
turn_off: lights
turn_off_lights:
  - light.bedroom_ceiling
  - light.bedroom_reading_lamp
```

### A garden with a socket

```yaml
type: custom:room-lights-card
area: garden
lights:
  - entity: light.porch_lanterns
    name: Lanterns
  - light.floodlight
  - entity: switch.terrace_socket
    name: Terrace socket
scenes:
  - scene.lanterns_bright
  - scene.lanterns_dim
```

### Scenes for the whole house

```yaml
type: custom:room-lights-card
name: Moods
icon: mdi:party-popper
scenes:
  - entity: script.christmas_lights
    name: Christmas
  - entity: scene.movie_night
    name: Movie night
```

### A scene placed by hand

```yaml
type: custom:room-lights-card
area: office
lights:
  - light.office_ceiling
  - light.office_desk_lamp
scenes:
  - entity: scene.office_reading
    position: light.office_desk_lamp
```

## Translating

The card's texts are in `src/localize/languages/`, one JSON file per language, named by its language code, such as
`en.json` and `fi.json`. To add a language, copy `en.json` to the new language's code, such as `sv.json`, and translate
the values. A file may name a region, such as `pt-br.json`. It is used for `pt-BR`, falling back to a file for the
language alone (`pt.json`), and then to English. Nothing else needs changing. The card finds the file by itself and uses
it when Home Assistant is set to that language. A text left out falls back to English. The names of lights, scenes and
areas come from Home Assistant.

## Development

Requires Node 22.13 or newer.

```
npm install
npm run check
```

`npm run check` typechecks, lints, checks formatting, runs the tests and builds `dist/room-lights-card.js`, which is
the file the Marketplace installs and is committed to the repository.

| Path                      | What it contains                                                             |
| ------------------------- | ---------------------------------------------------------------------------- |
| `src/room-lights-card.ts` | The card itself                                                              |
| `src/editor.ts`           | The visual editor, and filling in from an area                               |
| `src/lights.ts`           | Areas, light groups, where scenes go, the room's state and the lights' names |
| `src/layout.ts`           | How many rows each layout takes, from the config                             |
| `src/localize/languages/` | The card's texts, one JSON file per language                                 |
| `docs/screenshots.json`   | The made-up data the README's screenshots are taken from                     |
| `tests/`                  | Tests, run with vitest, on a made-up house in `tests/fixtures.ts`            |

## Contributing

Pull requests are welcome. Open them against the `dev` branch, where the work for the next release is collected.
`main` holds the latest release and moves only when a new one is made, so this README always describes the released
version.

## Support

Hey dude! Help me out for a couple of :beers: or a :coffee:!

<a href="https://www.buymeacoffee.com/jesmak"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-black.png" height="40" alt="Buy me a coffee"></a>

## License

MIT, see [LICENSE](LICENSE).

[releases-shield]: https://img.shields.io/github/release/jesmak/room-lights-card.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/jesmak/room-lights-card?style=for-the-badge
[releases]: https://github.com/jesmak/room-lights-card/releases
[downloads-shield]: https://img.shields.io/github/downloads/jesmak/room-lights-card/total.svg?style=for-the-badge
[marketplace-shield]: https://img.shields.io/badge/Marketplace-Default-green.svg?style=for-the-badge
[marketplace]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=jesmak&repository=room-lights-card&category=plugin
[license-shield]: https://img.shields.io/github/license/jesmak/room-lights-card.svg?style=for-the-badge
