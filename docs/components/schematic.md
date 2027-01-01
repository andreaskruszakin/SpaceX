---
title: Schematic
group: Flight instruments
order: 5
elements: spx-schematic, spx-pipe, spx-fitting, spx-tank
children: spx-schematic > spx-pipe, spx-schematic > spx-fitting, spx-schematic > spx-tank
related: readout, button, state-tile
---

Pipes, valves and tanks, drawn the way they are joined. A press picks a part.

## Use it for

- A system where the order of the parts matters.
- Finding the valve that cuts something off.

## Use something else when

- The parts don't depend on each other. Use a column of `spx-state-tile`.
- Only the values matter. Use `spx-gauge` and `spx-level`.

## Examples

### One line from the helium to a tank

```html
<spx-schematic value="supply" label="Helium to tank 1" width="560" height="150">
  <spx-pipe points="10,80 68,80; 112,80 160,80; 228,80 269,80; 311,80 379,80"></spx-pipe>
  <spx-fitting value="regulator" kind="regulator" x="90" y="80" state="open" label="Helium regulator" caption="Regulator" side="below"></spx-fitting>
  <spx-fitting value="check" kind="check" x="194" y="80" label="Check valve" caption="Check" side="below"></spx-fitting>
  <spx-fitting value="supply" x="290" y="80" state="open" label="Supply valve" caption="Supply" side="below"></spx-fitting>
  <spx-fitting value="inlet" x="400" y="80" label="Tank 1 inlet valve" caption="Inlet" side="below"></spx-fitting>
  <spx-tank value="tank" x="485" y="80" label="Tank 1" caption="Tank 1" level="94"></spx-tank>
</spx-schematic>
```

<details>
<summary>Room between the parts</summary>

| Where | Room in display px |
| --- | --- |
| From one part to the next, for a gloved finger | 60 |
| On the side where a `caption` stands | 90 |
| The widest `caption`. The rest is cut, so put the full name in `label` | 160 |

End a pipe where a part begins, and start the next run behind it.

</details>

### What a valve says

```html
<spx-schematic label="Five valves" width="560" height="140">
  <spx-fitting value="a" x="50" y="50" state="open" label="Valve A" caption="Open" side="below"></spx-fitting>
  <spx-fitting value="b" x="160" y="50" state="closed" label="Valve B" caption="Closed" side="below"></spx-fitting>
  <spx-fitting value="c" x="270" y="50" state="moving" label="Valve C" caption="Moving" side="below"></spx-fitting>
  <spx-fitting value="d" x="380" y="50" state="wrong" label="Valve D" caption="Stuck" side="below"></spx-fitting>
  <spx-fitting value="e" x="490" y="50" locked label="Valve E" caption="Locked" side="below"></spx-fitting>
</spx-schematic>
```

<details>
<summary>What each sign means</summary>

| Sign | What it means |
| --- | --- |
| Bar along the pipe | Open |
| Bar across the pipe | Closed |
| Stripes | On its way |
| Cross | Not where it was sent |
| Outline | Can't be commanded from here |
| Outlined triangle on a pump | Stopped |

Orange marks the part that failed. The [alert](alert.md) about it is a `caution`, or a `warning` when someone has to act now.

</details>

### The other parts

```html
<spx-schematic label="Six other parts" width="560" height="110">
  <spx-fitting kind="regulator" x="45" y="45" state="open" label="Helium regulator" caption="Regulator" side="below"></spx-fitting>
  <spx-fitting kind="check" x="145" y="45" state="open" label="Check valve" caption="Check" side="below"></spx-fitting>
  <spx-fitting kind="pump" x="236" y="45" state="open" label="Coolant pump" caption="Pump" side="below"></spx-fitting>
  <spx-fitting kind="filter" x="327" y="45" label="Helium filter" caption="Filter" side="below"></spx-fitting>
  <spx-fitting kind="joint" x="421" y="45" label="Joint" caption="Joint" side="below"></spx-fitting>
  <spx-fitting kind="outlet" x="515" y="45" label="Outlet to the engines" caption="Outlet" side="below"></spx-fitting>
</spx-schematic>
```

### Pumps, and pipes that go up and down

```html
<spx-schematic label="A cooling loop" width="560" height="220">
  <spx-pipe points="63,40 480,40 480,89; 480,131 480,180 303,180; 257,180 50,180 50,53" flow="all"></spx-pipe>
  <spx-fitting kind="joint" x="50" y="40"></spx-fitting>
  <spx-fitting value="valve" x="480" y="110" vertical state="open" label="Radiator valve" caption="Radiator" side="left"></spx-fitting>
  <spx-fitting value="pump" kind="pump" x="280" y="180" reversed state="open" label="Coolant pump" caption="Pump"></spx-fitting>
</spx-schematic>
```

### What is in a pipe

```html
<spx-schematic label="Four pipes" width="560" height="160">
  <spx-pipe points="215,20 480,20; 215,60 480,60; 215,100 480,100; 215,140 480,140" flow="2" empty="3" unknown="4"></spx-pipe>
  <spx-fitting kind="outlet" x="198" y="20" caption="Full" side="left"></spx-fitting>
  <spx-fitting kind="outlet" x="198" y="60" caption="Flowing" side="left"></spx-fitting>
  <spx-fitting kind="outlet" x="198" y="100" caption="Empty" side="left"></spx-fitting>
  <spx-fitting kind="outlet" x="198" y="140" caption="Unknown" side="left"></spx-fitting>
</spx-schematic>
```

### Tanks

Give a tank the `status` of its [level](level.md).

```html
<spx-schematic label="Three tanks" width="560" height="110">
  <spx-tank value="1" x="90" y="45" label="Oxidizer tank 1" caption="Ox 1" level="94"></spx-tank>
  <spx-tank value="2" x="280" y="45" label="Oxidizer tank 2" caption="Ox 2" level="52"></spx-tank>
  <spx-tank value="3" x="470" y="45" label="Oxidizer tank 3" caption="Ox 3" level="24" status="caution"></spx-tank>
</spx-schematic>
```

### On a phone

Move the same parts, and the picked one stays picked.

```js
const narrow = matchMedia('(width < 700px)');
const lay = () => {
  const { width, height, parts, pipes } = narrow.matches ? folded : across;
  Object.assign(schematic, { width, height });
  for (const [value, [x, y]] of Object.entries(parts)) Object.assign(schematic.querySelector(`[value="${value}"]`), { x, y });
  for (const [id, points] of Object.entries(pipes)) document.getElementById(id).points = points;
};
narrow.addEventListener('change', lay);
lay();
```

### Read the part somebody presses

A press sends no command. Put commands on an `spx-button`.

```js
schematic.addEventListener('update', ({ detail: { value } }) => panel.show(craft.parts[value]));
```

## Right and wrong

```html right
<spx-schematic label="Oxidizer" width="560" height="100"><spx-fitting value="ox-supply" x="60" y="50" state="open" label="Oxidizer supply valve"></spx-fitting></spx-schematic>
```

`label` names the system and the part.

```html wrong
<spx-schematic label="Oxidizer" width="560" height="100"><spx-fitting value="ox-supply" x="60" y="50" state="ok" label="Valve"></spx-fitting></spx-schematic>
```

A screen reader says only "Valve", and `ok` is no state.

## Accessibility

A toolbar with one stop for Tab. Each part is a button with its name and its state: "Oxidizer supply valve, open", "Oxidizer tank 2, 94% full". A screen reader skips the pipes, because the parts say what flows. With reduced motion the dashes stand still and keep their color.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab`, `Shift+Tab` | Goes to the current part, and out of the drawing |
| `←`, `→`, `↑`, `↓` | Goes to the nearest part that way, along the same pipe first |
| `Home`, `End` | Goes to the first and the last part |
| `Enter`, `Space` | Picks the part |

## Where it comes from

The Prop screen in [demo1_3](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/demo1_3.jpg), a photograph of two people in suits in front of the displays: two halves of a drawing that mirror each other, three tanks in each, the valves in front of the tanks in green and the ones behind them in slate. Its rows are 48 px apart in two places, so the parts there share 12 px. A regulator is white in it, and the panel beside it has eight values, so a part can be picked. What is empty, what moves, what is stuck, what nobody knows, the pump and every word are ours.
