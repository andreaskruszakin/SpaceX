# Design rules

This system follows the flight displays of Crew Dragon as photographs show them. SpaceX's Asher Dunn named the idea in 2021: "For the control interfaces, we aim for a 'quiet-dark' philosophy–if the vehicle is behaving nominally, the interface is streamlined and minimal, but still shows overall system status."

So a screen where all is well is dark gray, white and nearly still. Color arrives with a reason, and it leaves when the reason is gone.

There is a white mode for a page read in daylight. Where these rules say white and dark, it swaps the two: a healthy value is near-black there, and the control that is on is filled dark. Everything else holds.

## Read the file for your task

| You are | Read |
| --- | --- |
| Choosing a color, or deciding whether something gets one | [design/color.md](design/color.md) |
| Setting text or a number | [design/type.md](design/type.md) |
| Placing parts on a screen, or making it fit a page | [design/layout.md](design/layout.md) |
| Adding a button, a key or anything that acts | [design/commands.md](design/commands.md) |
| Changing how something moves, comes in or leaves | `npx spacex-unofficial-design-system rules motion`, or `design/motion.md` |
| Writing labels, steps, notes and alerts | [design/words.md](design/words.md) |
| Using one component | `npx spacex-unofficial-design-system component spx-gauge`, or `components/gauge.md` |
| Asking where a value came from | [EVIDENCE.md](EVIDENCE.md) and [TOKENS.md](TOKENS.md) |

## Rules that hold everywhere

1. **A healthy value is white.** Blue is a rate or progress, green is an error inside its limit, yellow asks for a look, red asks for action. A screen with nothing wrong has no yellow and no red on it.
2. **Color never carries a state alone.** Put a word or a glyph beside it. About one man in twelve has trouble telling red from green.
3. **Colors are `var(--spx-color-*)`.** Never a hex, never a color of your own. `npx spacex-unofficial-design-system check` fails on a variable that doesn't exist.
4. **Lengths are a number times `var(--spx-u)`.** `calc(var(--spx-space-row) * var(--spx-u))`. A px value breaks as soon as the display scales.
5. **A command that reaches the craft takes two actions.** `<spx-button kind="command">` arms it and `<spx-key action="execute">` answers it. The button then emits `execute`, and your listener does the sending. Never send on one press, and never ask "Are you sure?" in a dialog instead.
6. **Every number has a unit, in `unit`.** `value="393.3" unit="km"`, never `value="393.3 km"`.
7. **Nothing you press is smaller than 60 display px, and the default is 64.** The crew wears gloves.
8. **The bar stays at the bottom, with the same places in the same order on every screen.** People find it without looking.
9. **A screen is dark, and a page may be white.** `class="spx spx-white"` turns a page white, `class="spx spx-system"` makes it follow the reader's own light or dark, and `class="spx-dark"` keeps a screen inside either one dark. Use white for a document, a report or an office in daylight, and never for a screen that copies the craft: no photograph shows a white one.
10. **Nothing moves to decorate.** Motion shows a value changing or a thing arriving. A press answers in 80 ms, a thing arrives within 260 ms and a needle within 420 ms. The number beside the needle is right from the first frame and never counts. Under reduced motion nothing moves.

## Which element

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

## A whole screen

This is complete. Copy it, then replace the middle.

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

Then run `npx spacex-unofficial-design-system check your-file.html`. Thirteen finished screens come with the package: `npx spacex-unofficial-design-system screen orbit` prints one, and `npx spacex-unofficial-design-system screen` lists them.
