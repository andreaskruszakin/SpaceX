---
title: Scroll
group: Screen
order: 8
elements: spx-scroll
related: column, step
---

A part of a screen that scrolls, with a thick thumb beside it that shows how much is left. Someone strapped into a seat won't scroll to find out.

## Use it for

- A procedure longer than the screen, or a list beside something that stays.

## Use something else when

- The part has a title that should stay on top. Use `spx-column`, which has a scroll inside.
- The whole page scrolls. Leave that to the browser.

## Examples

### Open at the step the crew has reached

`opens-on` takes the id of a child. `scroll-margin-top` on that child keeps some of what came before in view.

```html
<div style="height: calc(260 * var(--spx-u)); width: calc(700 * var(--spx-u)); max-width: 100%">
  <spx-scroll label="Steps" opens-on="visors">
    <spx-panel>
      <spx-step number="2.1" done>Sit back and fasten both shoulder straps.</spx-step>
      <spx-step number="2.2" done>Connect the suit umbilical and check that it is locked.</spx-step>
      <spx-step number="2.3" id="visors" style="scroll-margin-top: calc(48 * var(--spx-u))">Close and lock visors.</spx-step>
      <spx-step number="2.4">Start the leak check and stay still until it is done.</spx-step>
      <spx-step number="2.5">Report the result to the ground.</spx-step>
      <spx-step number="2.6">Open visors when the ground says so.</spx-step>
    </spx-panel>
  </spx-scroll>
</div>
```

### A button that waits until everything has been read

`end` is sent once, the first time the foot is reached. It comes straight away when nothing has to be scrolled.

```html
<div style="display: grid; gap: calc(var(--spx-space-row) * var(--spx-u)); justify-items: start; width: calc(700 * var(--spx-u)); max-width: 100%">
  <div style="height: calc(180 * var(--spx-u)); width: 100%">
    <spx-scroll id="after-check" label="After the check">
      <spx-panel>
        <spx-step number="3.1">Keep visors closed until the pressure has been steady for a minute.</spx-step>
        <spx-step number="3.2">Leave the umbilical connected.</spx-step>
        <spx-step number="3.3">Tell the ground that the check is done.</spx-step>
      </spx-panel>
    </spx-scroll>
  </div>
  <spx-button id="finish" disabled caption="Scroll to continue">Finish</spx-button>
</div>
```

```js live
document.querySelector('#after-check').addEventListener('end', () => {
  document.querySelector('#finish').disabled = false;
});
```

## Right and wrong

```html right
<div style="height: calc(120 * var(--spx-u)); width: 100%"><spx-scroll label="Rates"><spx-panel><spx-row label="Pitch" value="0.1°/m"></spx-row><spx-row label="Yaw" value="0.2°/m"></spx-row><spx-row label="Roll" value="0.0°/m"></spx-row></spx-panel></spx-scroll></div>
```

It fills the height of its box, so the box needs one.

```html wrong
<div style="width: 100%"><spx-scroll title="Rates"><spx-panel><spx-row label="Pitch" value="0.1°/m"></spx-row><spx-row label="Yaw" value="0.2°/m"></spx-row><spx-row label="Roll" value="0.0°/m"></spx-row></spx-panel></spx-scroll></div>
```

The name goes in `label`. Without a box of a set height nothing ever scrolls, and the thumb never shows.

## Accessibility

A region named by `label`. It takes focus only when there is something to scroll, and then the arrow keys, Page Down and End move it. The thumb is a picture of how far you are and can't be dragged: with a finger you move the content itself.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab` | Goes to the list when there is something to scroll |
| `↑`, `↓` | Scrolls a little |
| `Page Up`, `Page Down` | Scrolls by one screenful |
| `Home`, `End` | Goes to the first or the last line |

## Where it comes from

The center of the leak check in `discovery1` and `discovery2`, whose thumb is 12 px wide. In `discovery2` the button at the foot is off and says "Scroll to continue".
