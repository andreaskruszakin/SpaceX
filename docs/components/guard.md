---
title: Guard
group: Cabin and keys
order: 3
elements: spx-guard
related: keys, handle
---

A clear cover over keys nobody should brush by accident. The keys under it don't answer until it is lifted.

## Use it for

- Emergency keys, which are pressed in a hurry and never by chance.

## Use something else when

- The mistake can be taken back. A plain `spx-key` is enough.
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

## Right and wrong

```html right
<spx-guard label="Cabin emergencies"><spx-key label="Suppress fire"></spx-key></spx-guard>
```

```html wrong
<spx-guard label="Lights"><spx-key label="Cabin light"></spx-key></spx-guard>
```

A cover over a light switch teaches people to lift covers without thinking.

## Accessibility

The cover is one button, "Lift the cover over Vehicle emergencies". The keys under it are `inert` until then, so Tab can't reach them either. Once it is lifted focus stays on it and the same button closes it, so a second Enter never lands on a key. Tab goes on to the first one.

### Keyboard

| Key | What it does |
| --- | --- |
| `Tab` | Goes to the cover. The keys under it are passed over until it is lifted |
| `Enter`, `Space` | Lifts the cover, or closes it again |

## Where it comes from

`jsc2022e068617`: a hinged clear cover with a red edge over six keys, two rows of three.
