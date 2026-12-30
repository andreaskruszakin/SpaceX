---
title: Schematic
group: Flight instruments
order: 5
elements: spx-schematic, spx-pipe, spx-fitting, spx-tank
children: spx-schematic > spx-pipe, spx-schematic > spx-fitting, spx-schematic > spx-tank
related: readout, button, state-tile
---

Pipes, valves and tanks, drawn the way they are joined. A crew reads three things off it without a word: what is open, where something moves, and what is empty. A press picks a part, and the panel beside the drawing reads it out.

## Use it for

- A system where the order of the parts matters: propellant, helium, cooling, oxygen, power.
- Finding out which valve has to close to cut something off.

## Use something else when

- The parts don't depend on each other. Use a column of `spx-state-tile`.
- Someone needs the values and never touches the valves. Use `spx-gauge` and `spx-level`.

## Examples

### One line from the helium to a tank

`x` and `y` are the middle of a part, in display px. A pipe is a list of corners, and a semicolon starts the next run. Leave a gap for each part, so the line stops where the part begins. Keep parts 60 px apart in every direction, because that is how much room a gloved finger needs, and 90 px on the side where a `caption` stands. A `caption` is cut at 160 px, so the full name belongs in `label`.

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

### What a valve says

The bar on it lies along the pipe while the valve is open and across the pipe while it is closed, so the drawing still reads without its colors. The stripes are a valve on its way. The cross is one that isn't where it was sent, and the outline can't be commanded from here.

```html
<spx-schematic label="Five valves" width="560" height="140">
  <spx-fitting value="a" x="50" y="50" state="open" label="Valve A" caption="Open" side="below"></spx-fitting>
  <spx-fitting value="b" x="160" y="50" state="closed" label="Valve B" caption="Closed" side="below"></spx-fitting>
  <spx-fitting value="c" x="270" y="50" state="moving" label="Valve C" caption="Moving" side="below"></spx-fitting>
  <spx-fitting value="d" x="380" y="50" state="wrong" label="Valve D" caption="Stuck" side="below"></spx-fitting>
  <spx-fitting value="e" x="490" y="50" locked label="Valve E" caption="Locked" side="below"></spx-fitting>
</spx-schematic>
```

Orange belongs to the part that failed. The [alert](alert.md) about it is a `caution`, or a `warning` when someone has to act now.

### Pumps, and pipes that go up and down

A pump that runs is `open`, and its triangle points the way the water goes. While it is stopped the triangle is an outline. In a pipe that goes up and down set `vertical`, and put the caption on the `left` or the `right`, or it lies on the pipe. `reversed` turns a pump or a check valve round.

```html
<spx-schematic label="A cooling loop" width="560" height="220">
  <spx-pipe points="63,40 480,40 480,89; 480,131 480,180 303,180; 257,180 50,180 50,53" flow="all"></spx-pipe>
  <spx-fitting kind="joint" x="50" y="40"></spx-fitting>
  <spx-fitting value="valve" x="480" y="110" vertical state="open" label="Radiator valve" caption="Radiator" side="left"></spx-fitting>
  <spx-fitting value="pump" kind="pump" x="280" y="180" reversed state="open" label="Coolant pump" caption="Pump"></spx-fitting>
</spx-schematic>
```

### What is in a pipe

`flow`, `empty` and `unknown` take the numbers of the runs, counted from 1, or `all`. A run with none of them is full and still. The dashes move the way the corners were written. A valve whose switches disagree says nothing about the pipe behind it, so that one is `unknown`.

```html
<spx-schematic label="Four pipes" width="560" height="160">
  <spx-pipe points="20,20 540,20; 20,60 540,60; 20,100 540,100; 20,140 540,140" flow="2" empty="3" unknown="4"></spx-pipe>
</spx-schematic>
```

### Tanks

The wall is lit as high as the tank is full. A `caption` adds the name and the number under it. A tank has no limits of its own, so give it the `status` that its [level](level.md) has in the panel: with the usual limits yellow from 30% down and red from 15%.

```html
<spx-schematic label="Three tanks" width="560" height="110">
  <spx-tank value="1" x="90" y="45" label="Oxidizer tank 1" caption="Ox 1" level="94"></spx-tank>
  <spx-tank value="2" x="280" y="45" label="Oxidizer tank 2" caption="Ox 2" level="52"></spx-tank>
  <spx-tank value="3" x="470" y="45" label="Oxidizer tank 3" caption="Ox 3" level="24" status="caution"></spx-tank>
</spx-schematic>
```

### On a phone

A drawing doesn't fold by itself, because the order of its parts is what it says. A small one fits as it is. For a wide one, write a second set of places and give it to the same parts, so what is picked stays picked.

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

## When a part is pressed

A press picks and never commands. The drawing sends `update` with the part's `value`. Put its numbers in a panel beside the drawing, and put what can be sent to it on an `spx-button` with `kind="command"`, which waits for Execute.

```js
schematic.addEventListener('update', ({ detail: { value } }) => panel.show(craft.parts[value]));
```

## Right and wrong

```html right
<spx-schematic label="Oxidizer" width="560" height="100"><spx-fitting value="ox-supply" x="60" y="50" state="open" label="Oxidizer supply valve"></spx-fitting></spx-schematic>
```

The label says which system the valve is in. The drawing shows that to someone who sees it, and the label tells the rest.

```html wrong
<spx-schematic label="Oxidizer" width="560" height="100"><spx-fitting value="ox-supply" x="60" y="50" state="ok" label="Valve"></spx-fitting></spx-schematic>
```

Every valve is "Valve" in a screen reader then, and `ok` doesn't say whether it is open.

## Accessibility

A toolbar with one stop for Tab. Each part is a button with its name and its state: "Oxidizer supply valve, open", "Oxidizer tank 2, 94% full". The pipes are left out, because what they show follows from the parts. With reduced motion the dashes stand still and keep their color.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab`, `Shift+Tab` | Goes to the current part, and out of the drawing |
| `←`, `→`, `↑`, `↓` | Goes to the nearest part that way, along the same pipe first |
| `Home`, `End` | Goes to the first and the last part |
| `Enter`, `Space` | Picks the part |

## Where it comes from

The Prop screen in [demo1_3](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/demo1_3.jpg), a photograph of two people in suits in front of the displays: two halves of a drawing that mirror each other, three tanks in each, the valves in front of the tanks in green and the ones behind them in slate. Its rows are 48 px apart in two places, so the parts there share 12 px. A regulator is white in it, and the panel beside it has eight values, so a part can be picked. What is empty, what moves, what is stuck, what nobody knows, the pump and every word are ours.
