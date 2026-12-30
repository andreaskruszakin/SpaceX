# Design rules

This system follows the flight displays of Crew Dragon as photographs show them. SpaceX's Asher Dunn named the idea in 2021: "For the control interfaces, we aim for a 'quiet-dark' philosophy–if the vehicle is behaving nominally, the interface is streamlined and minimal, but still shows overall system status."

So a screen where all is well is dark blue, white and nearly still. Color arrives with a reason, and it leaves when the reason is gone.

## Read the file for your task

| You are | Read |
| --- | --- |
| Choosing a color, or deciding whether something gets one | [design/color.md](design/color.md) |
| Setting text or a number | [design/type.md](design/type.md) |
| Placing parts on a screen, or making it fit a page | [design/layout.md](design/layout.md) |
| Adding a button, a key or anything that acts | [design/commands.md](design/commands.md) |
| Writing labels, steps, notes and alerts | [design/words.md](design/words.md) |
| Using one component | `npx quietdark component qd-gauge`, or `components/gauge.md` |
| Asking where a value came from | [EVIDENCE.md](EVIDENCE.md) and [TOKENS.md](TOKENS.md) |

## Rules that hold everywhere

1. **A healthy value is white.** Blue is a rate or progress, green is an error inside its limit, yellow asks for a look, red asks for action. A screen with nothing wrong has no yellow and no red on it.
2. **Color never carries a state alone.** Put a word or a glyph beside it. About one man in twelve has trouble telling red from green.
3. **Colors are `var(--qd-color-*)`.** Never a hex, never a color of your own. `npx quietdark check` fails on a variable that doesn't exist.
4. **Lengths are a number times `var(--qd-u)`.** `calc(var(--qd-space-row) * var(--qd-u))`. A px value breaks as soon as the display scales.
5. **A command that reaches the craft takes two actions.** `<qd-button kind="command">` arms it and `<qd-key action="execute">` answers it. The button then emits `execute`, and your listener does the sending. Never send on one press, and never ask "Are you sure?" in a dialog instead.
6. **Every number has a unit, in `unit`.** `value="393.3" unit="km"`, never `value="393.3 km"`.
7. **Nothing you press is smaller than 60 display px, and the default is 64.** The crew wears gloves.
8. **The bar stays at the bottom, with the same places in the same order on every screen.** People find it without looking.
9. **There is one theme, and it is dark.** Don't add a light one. A cabin is dark on purpose, and every color was picked against that ground.
10. **Nothing moves to decorate.** Motion shows a value changing or a thing arriving. It ends within 260 ms, and under reduced motion it doesn't start.

## Which element

```text
What are you showing?
├── Something is wrong
│   ├── The crew must answer before going on      → qd-dialog
│   ├── Someone has to look or act                → qd-alert
│   └── One value is out of its limits            → status on qd-readout, or limits on qd-gauge
├── A value
│   ├── A time                                    → qd-clock
│   ├── A share of something full                 → qd-level
│   ├── It has limits that matter                 → qd-gauge
│   └── Otherwise                                 → qd-readout
├── Something to do
│   ├── A step in a procedure                     → qd-step, with qd-check for what the craft can verify
│   ├── A command to the craft                    → qd-button kind="command"
│   ├── A level someone sets                      → qd-stepper
│   ├── One of 2 to 6 settings                    → qd-options
│   └── It must work with the screens off         → qd-key
├── Somewhere to go
│   ├── One of the main places                    → qd-tab in qd-bar
│   ├── A section inside a place                  → qd-dock-item in qd-dock
│   └── A phase of the flight                     → qd-phase in qd-timeline
├── Where the craft is
│   ├── Over the Earth                            → qd-globe
│   └── Which way it points                       → qd-forward-view, or qd-attitude-ball when space is short
└── Conditions, and what follows from each        → qd-row in qd-panel
```

## A whole screen

This is complete. Copy it, then replace the middle.

```html
<link rel="stylesheet" href="node_modules/quietdark/dist/quietdark.css">
<script type="module" src="node_modules/quietdark/dist/quietdark.js"></script>

<qd-display label="Orbit">
  <qd-strip slot="top">
    <qd-readout size="heading" label="Active phase" value="Deorbit Coast"></qd-readout>
    <qd-clock label="Splashdown time" seconds="-5091" running></qd-clock>
    <qd-readout slot="readouts" label="Altitude" value="393.3" unit="km"></qd-readout>
  </qd-strip>
  <qd-globe latitude="21" longitude="18" along="75" node="-82"></qd-globe>
  <qd-bar slot="bar" value="orbit">
    <qd-tab value="orbit" icon="orbit" label="Orbit"></qd-tab>
    <qd-tab value="vehicle" icon="vehicle" label="Vehicle"></qd-tab>
  </qd-bar>
</qd-display>
```

Then run `npx quietdark check your-file.html`. Eight finished screens come with the package: `npx quietdark screen orbit` prints one, and `npx quietdark screen` lists them.
