---
title: State tile
group: Values
order: 6
elements: spx-state-tile
related: docking-hooks, check, status
---

A yes or no about a mechanism. A ring means no, and a square means yes.

## Use it for

- What a switch says: a latch is closed, a parachute was fired.
- A column of facts to scan for the odd one.

## Use something else when

- It has to be true before going on. Use `spx-check`, which has the expected value and says whether it is met.
- There is a number to read. Use `spx-readout`.
- Someone can change it. Use `spx-options`.

## Examples

### The four states

```html
<spx-state-tile label="Ring retracted"></spx-state-tile>
<spx-state-tile label="Trunk separated" state="yes"></spx-state-tile>
<spx-state-tile label="Latches closed" state="moving"></spx-state-tile>
<spx-state-tile label="Fully open" state="wrong"></spx-state-tile>
```

Stripes mean the mechanism is moving. A cross means its switches disagree.

### Words under the tile

```html
<spx-state-tile look="under" label="UMB1" state="yes"></spx-state-tile>
<spx-state-tile look="under" label="UMB2"></spx-state-tile>
```

## Right and wrong

```html right
<spx-state-tile label="Mains fired" state="yes"></spx-state-tile>
```

Yes or no answers "Mains fired".

```html wrong
<spx-state-tile label="Mains" state="yes"></spx-state-tile>
```

Yes to what? They could be packed, fired or cut.

```html wrong
<spx-state-tile label="Fully open" state="moving"></spx-state-tile>
<spx-state-tile label="Fully closed" state="yes"></spx-state-tile>
```

Two switches on one door contradict each other. Set the one you don't trust to `wrong`.

## Accessibility

The words are read with their answer: "Drogues fired: no". Stripes are read as "moving" and the cross as "its switches disagree". Every state has a shape of its own.

## Where it comes from

The tiles on the Mech screen in [inspiration4_2](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/inspiration4_2.jpg), a photograph of the crew of Inspiration4 in training: 44 px square, 60 px from one to the next, with a white ring or a small white square inside. The words beside the right column can be read, "Drogues fired", "Mains fired", "Ballast pumps", and on the ground all of them show the ring. That is how we know which one means no. One tile in the photograph is amber, and its sign is too blurred to read. The cross is ours, and so are the stripes.

The Space Shuttle's indicators [turned to barberpole](https://ibiblio.org/apollo/Shuttle/Shuttle%20Crew%20Operations%20Manual%20OI-25%20Part%203.pdf) while a pair of valves was on its way, and when the two didn't agree. We split those two: stripes for moving, a cross for switches that disagree.
