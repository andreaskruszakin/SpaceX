---
title: Keys
group: Cabin and keys
order: 2
elements: spx-keys, spx-key
related: guard, handle, button
---

Physical keys on their black plate: a word that glows, a lamp over it, and travel you can see. They are for the few things that have to work when a screen doesn't.

## Use it for

- Execute and Cancel, which answer a command armed on a screen.
- The power of the computers and the screens themselves.

## Use something else when

- It belongs to what a screen shows. Use `spx-button`.
- A brush of a sleeve must not set it off. Put the key in a `spx-guard`.

## Examples

### Execute and Cancel

`action` connects a key to whatever command is armed on the page. Its lamp lights while one is waiting.

```html
<spx-keys label="Answer" columns="2" lip="red">
  <spx-key label="Cancel" icon="cancel" action="cancel"></spx-key>
  <spx-key label="Execute" icon="execute" action="execute"></spx-key>
</spx-keys>
```

### Keys that have to be held

```html
<spx-keys label="Flight computers" note="Press and hold to select string for reset" columns="3">
  <spx-key label="Power 1" icon="power-key" lamp="on"></spx-key>
  <spx-key label="String 1A" hold="900" lamp="on"></spx-key>
  <spx-key label="Reset 1" icon="reset"></spx-key>
</spx-keys>
```

### Keys that show a glyph alone

`mark` is the word on the lip under the plate. The `label` of a `glyph-only` key still names it for a screen reader.

```html
<spx-keys label="Displays" columns="3" mark="Displays">
  <spx-key label="Display 1" icon="display-1" glyph-only lamp="blue"></spx-key>
  <spx-key label="Display 2" icon="display-2" glyph-only lamp="blue"></spx-key>
  <spx-key label="Display 3" icon="display-3" glyph-only></spx-key>
</spx-keys>
```

## Right and wrong

```html right
<spx-keys label="Displays" columns="2"><spx-key label="Display 1" icon="screen" lamp="blue"></spx-key><spx-key label="Display 2" icon="screen"></spx-key></spx-keys>
```

A blue lamp is a system that is running.

```html wrong
<spx-keys label="Displays" columns="2"><spx-key label="Display 1" icon="screen" lamp="green"></spx-key><spx-key label="Display 2" icon="screen"></spx-key></spx-keys>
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

NASA's photographs `jsc2022e068616` and `jsc2022e068617`, SpaceX's photographs of the cabin, and the inflight video. The keys are flat, a hairline apart, and the plate ends in a lip that stands out toward the crew. No photograph is sharp enough to read the word on a lip, so ours say what the keys are for. The words are set in Barlow, close to the engraved face, which we couldn't identify.
