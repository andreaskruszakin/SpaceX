---
title: Keys
group: Cabin and keys
order: 2
elements: qd-keys, qd-key
related: guard, handle, button
---

Physical keys in their tray: a word that glows, a lamp over it, and travel you can see. They are for the few things that have to work when a screen doesn't.

## Use it for

- Execute and Cancel, which answer a command armed on a screen.
- The power of the computers and the screens themselves.

## Use something else when

- It belongs to what a screen shows. Use `qd-button`.
- A brush of a sleeve must not set it off. Put the key in a `qd-guard`.

## Examples

### Execute and Cancel

`action` connects a key to whatever command is armed on the page. Its lamp lights while one is waiting.

```html
<qd-keys label="Answer" columns="2" lip="red">
  <qd-key label="Cancel" icon="cancel" action="cancel"></qd-key>
  <qd-key label="Execute" icon="execute" action="execute"></qd-key>
</qd-keys>
```

### Keys that have to be held

```html
<qd-keys label="Flight computers" note="Press and hold to select string for reset" columns="3">
  <qd-key label="Power 1" icon="power-key" lamp="on"></qd-key>
  <qd-key label="String 1A" hold="900" lamp="on"></qd-key>
  <qd-key label="Reset 1" icon="reset"></qd-key>
</qd-keys>
```

## Right and wrong

```html right
<qd-keys label="Displays" columns="2"><qd-key label="Display 1" icon="screen" lamp="blue"></qd-key><qd-key label="Display 2" icon="screen"></qd-key></qd-keys>
```

A blue lamp is a system that is running.

```html wrong
<qd-keys label="Displays" columns="2"><qd-key label="Display 1" icon="screen" lamp="green"></qd-key><qd-key label="Display 2" icon="screen"></qd-key></qd-keys>
```

The lamps are `off`, `on`, `blue` and `red`. Green belongs to errors inside their limit, on the screens.

## Accessibility

Each key is a button. A key that has to be held says so in its name, and Space or Enter can hold it too.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab`, `Shift+Tab` | Goes from key to key |
| `Enter`, `Space` | Presses the key. Held down, it still counts once |
| `Enter` or `Space`, held | Presses a key that has `hold`, once the time is up |

## Where it comes from

NASA's photographs `jsc2022e068616` and `jsc2022e068617`, and the inflight video. The words are set in Barlow, close to the engraved face, which we couldn't identify.
