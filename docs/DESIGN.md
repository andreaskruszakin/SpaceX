# Design rules

Rules for the package. [DESIGN.md without it](https://spacexdesign.dev/DESIGN.md).

## Color

- While all is well, a screen is dark gray, white and nearly still.
- White is a healthy value, blue a rate, green an error inside its limit.
- Yellow asks for a look, red for action. Put a word or glyph beside each.
- Write `var(--spx-color-*)`, no hex.
- Read [design/color.md](design/color.md).

## Words

- Give every number its unit: `value="393.3" unit="km"`.
- Read [design/words.md](design/words.md) and [design/type.md](design/type.md).

## Layout

- Write lengths as a number times `var(--spx-u)`.
- What you press is 64 display px, never under 60.
- The bar stays at the bottom, in the same order.
- A screen is dark. The page around it can be white.
- Read [design/layout.md](design/layout.md).

## Commands

- A command to the craft takes two actions: `<spx-button kind="command">` arms it, `<spx-key action="execute">` answers it.
- Your listener for `execute` sends it. Never ask "Are you sure?".
- Read [design/commands.md](design/commands.md).

## Motion

- Move only what changes or arrives. Under reduced motion, nothing.
- Show the new number at once. Never count.
- Read [design/motion.md](design/motion.md).

## Which element

<details>
<summary>The whole list</summary>

```text
What are you showing?
├── Something is wrong
│   ├── The crew must answer before going on      → spx-dialog
│   ├── Someone has to look or act                → spx-alert
│   └── One value is out of its limits            → status on spx-readout, or limits on spx-gauge
├── A value
│   ├── A time                                    → spx-clock
│   ├── A share of something full                 → spx-level
│   ├── It has limits that matter                 → spx-gauge
│   └── Otherwise                                 → spx-readout
├── Something to do
│   ├── A step in a procedure                     → spx-step, with spx-check for what the craft can verify
│   ├── A command to the craft                    → spx-button kind="command"
│   ├── A level someone sets                      → spx-stepper
│   ├── Flying the craft by hand                  → spx-hand-control, one that moves and one that turns
│   ├── One of 2 to 6 settings                    → spx-options
│   └── It must work with the screens off         → spx-key
├── Somewhere to go
│   ├── One of the main places                    → spx-tab in spx-bar
│   ├── A section inside a place                  → spx-dock-item in spx-dock
│   └── A phase of the flight                     → spx-phase in spx-timeline
├── Where the craft is
│   ├── Over the Earth                            → spx-globe
│   ├── The craft itself, and what is open on it  → spx-model, which has its own import
│   ├── In front of a docking port                → spx-docking-camera inside spx-forward-view, from the same import
│   └── Which way it points                       → spx-forward-view, or spx-attitude-ball when space is short
└── Conditions, and what follows from each        → spx-row in spx-panel
```

</details>

## A whole screen

```html
<link rel="stylesheet" href="node_modules/spacex-unofficial-design-system/dist/spacex.css">
<script type="module" src="node_modules/spacex-unofficial-design-system/dist/spacex.js"></script>
<spx-display label="Orbit">
  <spx-strip slot="top">
    <spx-readout size="heading" label="Active phase" value="Deorbit Coast"></spx-readout>
    <spx-clock label="Splashdown time" seconds="-5091" running></spx-clock>
    <spx-readout slot="readouts" label="Altitude" value="393.3" unit="km"></spx-readout>
  </spx-strip>
  <spx-globe latitude="21" longitude="18" along="75" node="-82"></spx-globe>
  <spx-bar slot="bar" value="orbit">
    <spx-tab value="orbit" icon="orbit" label="Orbit"></spx-tab>
    <spx-tab value="vehicle" icon="vehicle" label="Vehicle"></spx-tab>
  </spx-bar>
</spx-display>
```

```sh
npx spacex-unofficial-design-system check your-file.html
npx spacex-unofficial-design-system screen        # lists thirteen finished screens
npx spacex-unofficial-design-system screen orbit  # prints one
```
