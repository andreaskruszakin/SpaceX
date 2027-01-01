---
title: Guard
group: Cabin and keys
order: 3
elements: spx-guard
related: keys, handle
---

A clear cover over keys. They don't answer until someone lifts it.

## Use it for

- Emergency keys that nobody may press by accident.

## Use something else when

- The mistake can be taken back. Use a plain `spx-key`.
- It is the last resort. Use `spx-handle`.

## Examples

### Two rows under one cover

```html
<spx-guard label="Vehicle emergencies" label-below="Cabin emergencies">
  <spx-key label="Far field pointing"></spx-key>
  <spx-key label="Emergency deorbit"></spx-key>
  <spx-key label="Breakout"></spx-key>
  <spx-key label="Depress response"></spx-key>
  <spx-key label="Suppress fire"></spx-key>
  <spx-key label="Fire response"></spx-key>
</spx-guard>
```

### With Cancel and Execute in its corners

The slots `start` and `end` each hold a key that the cover leaves free.

```html
<spx-keys label="Commander's emergency keys" lip="red" mark="Emergency">
  <spx-guard label="Vehicle emergencies" label-below="Cabin emergencies">
    <spx-key slot="start" label="Cancel" icon="cancel" action="cancel"></spx-key>
    <spx-key label="Far field pointing"></spx-key>
    <spx-key label="Emergency deorbit"></spx-key>
    <spx-key label="Breakout"></spx-key>
    <spx-key label="Depress response"></spx-key>
    <spx-key label="Suppress fire"></spx-key>
    <spx-key label="Fire response"></spx-key>
    <spx-key slot="end" label="Execute" icon="execute" action="execute"></spx-key>
  </spx-guard>
</spx-keys>
```

### Only the cover

`outline="none"` leaves out the red line and the words.

```html
<spx-keys label="Pyrotechnics" lip="red" mark="Pyros">
  <spx-guard label="Pyrotechnics" outline="none">
    <spx-key label="Enable backup pyros"></spx-key>
    <spx-key label="Jettison nose cone"></spx-key>
    <spx-key label="Fire pyro" icon="fire-pyro"></spx-key>
  </spx-guard>
</spx-keys>
```

Leave room under the plate. The open cover hangs there.

## Right and wrong

```html right
<spx-guard label="Cabin emergencies"><spx-key label="Suppress fire"></spx-key></spx-guard>
```

```html wrong
<spx-guard label="Lights"><spx-key label="Cabin light"></spx-key></spx-guard>
```

Leave everyday keys open, or people learn to lift a cover without thinking.

## Accessibility

The cover is one button, "Lift the cover over Vehicle emergencies". The keys under it are `inert` until then, so Tab can't reach them either. Once it is lifted focus stays on it and the same button closes it, so a second Enter never lands on a key. Tab goes on to the first one.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab` | Goes to the cover. The keys under it are passed over until it is lifted |
| `Enter`, `Space` | Lifts the cover, or closes it again |

## Where it comes from

`jsc2022e068616` and `jsc2022e068617`: every plate has a clear cover, hinged on the lip under it. The one over the emergency keys is cut round Cancel and Execute, and a red line is printed round the six keys below it, with a line of words over and under them.
