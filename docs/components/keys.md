---
title: Keys
group: Cabin and keys
order: 2
elements: spx-keys, spx-key
related: guard, handle, button
---

Physical keys with a lamp over the words. They work when a screen doesn't.

## Use it for

- Execute, Cancel, and the power of computers and screens.

## Use something else when

- It belongs to what a screen shows. Use `spx-button`.
- A sleeve could press it by accident. Put it in a `spx-guard`.

## Examples

### Execute and Cancel

`action` connects a key to the armed command on the page. Its lamp is then on.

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

`mark` is the word on the lip.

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

There is no green lamp. Use `off`, `on`, `blue` or `red`.

## Accessibility

Each key is a button. A key that has to be held says so in its name, and Space or Enter can hold it too.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab`, `Shift+Tab` | Goes from key to key |
| `Enter`, `Space` | Presses the key. Held down, it still counts once |
| `Enter` or `Space`, held | Presses a key that has `hold`, once the time is up |

## Where it comes from

NASA's photographs `jsc2022e068616` and `jsc2022e068617`, SpaceX's photographs of the cabin, and the inflight video. The keys are flat, a hairline apart, and the plate ends in a lip that stands out toward the crew. No photograph is sharp enough to read the word on a lip, so ours say what the keys are for. The words are set in Barlow, close to the engraved face, which we couldn't identify. No lamp is green, because on the screens green is an error inside its limit.
