---
title: Docking hooks
group: Flight instruments
order: 4
elements: spx-docking-hooks
related: state-tile, docking-ring, docking-camera
---

The docking mechanism from the front: twelve hooks, three latches and two umbilicals, each with a tile.

## Use it for

- A screen where someone has to know which hook it is.

## Use something else when

- Someone only needs the number of closed hooks. Use `spx-docking-ring`.
- It is another mechanism. Use `spx-state-tile` for each of its facts.

## Examples

### Shut and docked

```html
<spx-docking-hooks engaged="h2 h3 h6 h7 h10 h11 latches umbilicals"></spx-docking-hooks>
<spx-docking-hooks engaged="all"></spx-docking-hooks>
```

In the first one, six hooks [hold the nosecone shut](https://ntrs.nasa.gov/citations/20205009766).

### A sensor that failed

```html
<spx-docking-hooks engaged="all" wrong="h5"></spx-docking-hooks>
```

It happened to [Crew-6](https://www.cbsnews.com/news/spacex-crew-dragon-docks-space-station-four-man-crew-six-month-stay/) on 3 March 2023.

<details>
<summary>What Crew-6 did</summary>

A sensor on one of the twelve hooks failed. The craft waited near the station until a change to the software let it go on without that sensor.

</details>

## Right and wrong

```html right
<spx-docking-hooks engaged="hooks latches" moving="umbilicals"></spx-docking-hooks>
```

```html wrong
<spx-docking-hooks engaged="12"></spx-docking-hooks>
```

`engaged` takes names, so a crew sees which hook is open.

## Accessibility

One image with its state in words: "Docking hooks. Engaged: 6 of 12 hooks, 3 of 3 latches, 2 of 2 umbilicals". What moves and what can't be trusted is named after that, hook by hook.

## Where it comes from

A latch sits on each of the three petals. The first example is the middle of the Mech screen in [inspiration4_2](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/inspiration4_2.jpg). The petals are so faint there that we laid the picture over itself three times, turned by 120° each time, before they could be measured. They stand where they stand in Figure 4 of [SpaceX's own paper on the mechanism](https://ntrs.nasa.gov/citations/20205009766), which also has the twelve hooks, the three latches and the umbilicals. The paper says that the hooks hold the nosecone shut on the way up and on the way home. The umbilicals carry power and data. The order in which we number them is ours.
