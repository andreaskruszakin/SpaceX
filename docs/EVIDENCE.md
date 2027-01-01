# Where the values come from

SpaceX has never published the design of these displays. Everything here was read from photographs, a NASA video, a film on the designer's site, and what SpaceX's engineers wrote in public. This page says what was measured, how, how far off the result is, and what is a guess.

Each token carries the same information in a form a program can read: `spacex-unofficial-design-system/tokens.json` holds a `basis` and an `evidence` for every one.

<!-- basis -->

| Basis | Means | Tokens |
| --- | --- | --- |
| `measured` | Read off a photograph, with a number behind it | 30 |
| `inferred` | Visible in a photograph, but glare, blur or exposure made the number a judgment | 24 |
| `standard` | From NASA-STD-3001 Volume 2 | 4 |
| `ours` | Chosen here, because nothing shows it | 5 |

<!-- /basis -->

## How close it is

Each photograph was laid flat at 1920 by 1080, the size of our screens. Then we measured how far each part is from ours.

<!-- fidelity -->

| Screen | Photograph | Parts | Mean | Median | Worst |
| --- | --- | --- | --- | --- | --- |
| [orbit](../examples/orbit.html) | discovery7 | 123 | 0.7 px | 0.6 px | 3.4 px |
| [orbit](../examples/orbit.html) | discovery6 | 125 | 0.7 px | 0.6 px | 3.4 px |
| [map](../examples/map.html) | discovery10 | 104 | 1.7 px | 1.4 px | 5.6 px |
| [map](../examples/map.html) | discovery11 | 105 | 1.5 px | 1.2 px | 4.7 px |
| [forward-view](../examples/forward-view.html) | discovery9 | 82 | 1.4 px | 1.1 px | 4.9 px |
| [procedure](../examples/procedure.html) | discovery1 | 63 | 1.1 px | 0.9 px | 3 px |
| [procedure](../examples/procedure.html) | discovery2 | 57 | 1.6 px | 0.9 px | 7 px |
| [cabin](../examples/cabin.html) | discovery7 | 46 | 0.9 px | 0.6 px | 5.2 px |
| [audio](../examples/audio.html) | discovery6 | 73 | 1.1 px | 0.9 px | 4.8 px |
| [audio](../examples/audio.html) | discovery11 | 42 | 1.2 px | 0.9 px | 5.6 px |
| [vehicle](../examples/vehicle.html) | ui1 | 46 | 0.9 px | 0.6 px | 5.7 px |
| [ascent](../examples/ascent.html) | crew2_2 | 65 | 3.1 px | 2.8 px | 8.2 px |
| [mechanisms](../examples/mechanisms.html) | inspiration4_2 | 65 | 1.8 px | 1.5 px | 7.5 px |
| [propulsion](../examples/propulsion.html) | demo1_3 | 20 | 1.9 px | 1.4 px | 5.3 px |
| **All ten** |  | **1016** | **1.3 px** | **0.9 px** | **8.2 px** |

825 of the 1016 parts are within 2 px. Two photographs of one screen differ by 0.6 px themselves, over 306 parts.

<!-- /fidelity -->

<details>
<summary>Why the worst rows are off</summary>

- **Ascent, 3.1 px.** The photograph shows that screen at a quarter of its size. One pixel there is about four of ours, so the parts sit within one pixel of the picture. Its left corners are outside the picture, so it was laid flat with the words on it.
- **discovery2.** It shows another revision of the leak check, with its rows 6 to 7 px lower. We drew the one in discovery1.
- **Map.** The edges of the camera buttons read 4 to 5 px too wide, because they shine over bright land.
- **Mechanisms.** The worst part is the foot of the white button, which glows into the dark under it.

</details>

<details>
<summary>Measure it again</summary>

`node fidelity/run.mjs` in the repo repeats the measurement, and `--all` prints each part with its distance. `fidelity/landmarks.json` holds every position a photograph gave. If you have a better photograph, `fidelity/read.py` reads it.

</details>

<details>
<summary>What version 0.1.0 had wrong</summary>

Version 0.1.0 said its parts were 1.9 px off on average, over 171 of them. Those positions were read by hand from pictures flattened by four corners, without the bend of the lens. The bar came out 84 px high where it is 72, and the Forward View seemed skewed. Every screen has been drawn again since.

</details>

## The frames

Shane Mielke led the interface design from 2018 to 2020 and [shows the displays online](https://shanemielke.com/work/spacex/crew-dragon-displays/). The pictures belong to Mielke.

| Frame | What it shows | What we took from it |
| --- | --- | --- |
| [discovery1](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery1.jpg), [2](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery2.jpg) | A suit leak check, on the center screen | `procedure.html`, the command and halt buttons, the caution note |
| [discovery3](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery3.jpg) | "Procedure complete" over one screen | The dialog |
| [discovery4](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery4.jpg), [8](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery8.jpg) | All three screens, with a hand over part of them | The bend of the lens, the strip and the rail |
| [discovery5](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery5.jpg) | Audio settings, close and from the side | The words on `audio.html`, the seats |
| [discovery6](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery6.jpg) | All three screens, audio settings on the right | `audio.html`, and a second reading of `orbit.html` |
| [discovery7](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery7.jpg) | All three screens, cabin settings on the right | `orbit.html`, `cabin.html`, most sizes and spaces |
| [discovery9](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery9.jpg), [16](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery16.jpg) | The Forward View, close | `forward-view.html`, the ring, the ball, the thrusters |
| [discovery10](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery10.jpg), [11](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery11.jpg) | The flat map | `map.html`, and a second reading of `audio.html` |
| [discovery15](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery15.jpg) | Manual chute deploy | The next state in the bar |
| [ui1](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/ui1.jpg) | The vehicle screen | `vehicle.html`, gauges, levels, the dock |
| [crew2_2](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/crew2_2.jpg) | The crew of Crew-2 in training, with the Forward View as it is during a launch | `ascent.html`, `spx-tape`, `spx-engines`, the target on the acceleration, the outline with a waist |
| [inspiration4_2](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/inspiration4_2.jpg) | The crew of Inspiration4 in training, with the Mech screen on the right | `mechanisms.html`, `spx-state-tile`, `spx-docking-hooks`, the second line of the clock |
| [demo1_3](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/demo1_3.jpg) | Two people in suits in front of the displays, with the Prop screen seen from far to the side | `propulsion.html`, `spx-schematic` with its pipes, fittings and tanks |
| [iss_docking](https://shanemielke.com/media/spacex-crew-dragon-displays/iss_docking.mp4) | A film of 17 seconds: the Forward View 19.82 m and 4.44 m from the station, and the flight commands beside it | `docking.html`, the port, the range, the sun, what `zoom` does, the ring round a command that runs |
| [jsc2022e068616](https://images.nasa.gov/details/jsc2022e068616), [jsc2022e068617](https://images.nasa.gov/details/jsc2022e068617) | The console with its keys, in daylight | `spx-cockpit`, the plates and the lips under them, the clear covers, the handle, the trays |
| discovery1, 3, 7 and 10, [training2](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/training2.jpg) | The panel over the screens and the keys under them | Covers 5 and 6, the words on the pyrotechnic and display keys, EJECT on the disc, the small screen beside the handle |
| [Dragon Downlink](https://images.nasa.gov/details/Dragon%20Downlink) | Inside the craft in orbit. The Forward View from 2:46, the keys from 3:20 | The color of lit keys, the ring in motion |

<details>
<summary>More work by the same designer</summary>

The names in the table are the file names on that site. It also has a page for each of [the Starship displays](https://www.shanemielke.com/work/spacex/starship-displays/), Mielke's work since 2023, [the graphics of the webcasts](https://www.shanemielke.com/work/spacex/webcast/) and [the docking simulator](https://www.shanemielke.com/work/spacex/iss-docking-simulator/). The hand controls take their arrangement from the simulator. Nothing here is drawn from the other two yet.

</details>

## The screens

[What is a guess](#what-is-a-guess) has the full list of what is ours.

| Screen | Seen in | Read from it | Ours |
| --- | --- | --- | --- |
| [cockpit](../examples/cockpit.html) | jsc2022e068616, jsc2022e068617 | The three displays and the row of keys to scale, the plates and the lips under them, the clear covers, the handle and the trays | The small screen beside the handle, which stays empty, and the room behind the panel |
| [orbit](../examples/orbit.html) | discovery7, discovery6 | The strip, the rail, the panels and the cut corners. The place of the camera over the Earth, and [an orbit](#the-globe-the-map-and-the-orbit) that stays within 3.4 px of the one in the picture | What the red part of the path means, and the two small arrows beside a radio link |
| [ascent](../examples/ascent.html) | crew2_2 | [The waist in the field](#at-a-launch), the two tapes, nine engines seen from below, and the 3.35 g that the green point marks. The flight runs on the times of Crew-2 | The names of the states before liftoff and in orbit, and the time on the clock |
| [forward-view](../examples/forward-view.html) | discovery9, discovery16 | [A camera](#the-forward-view-is-a-camera) with a focal length of 1650 px, which puts every figure where it stands. Sixteen dots for sixteen thrusters, and a ball with its poles at the sides | What an alert looks like under "Alert activity", and which thrusters fire for which push |
| [docking](../examples/docking.html) | [iss_docking](https://shanemielke.com/media/spacex-crew-dragon-displays/iss_docking.mp4) | [The same camera with twice the focal length](#at-a-docking), the range and its rate inside the ring, a port 1.48 m across, and the square that takes over from the guides | Where the hand controls stand, and the limits for a contact. Dragon's own aren't public, so these are from the docking standard |
| [procedure](../examples/procedure.html) | discovery1, discovery2 | The steps, their values, the command and the halt, and the caution beside them | Steps 2.1, 2.2, 2.5 and 2.6, which are under the fold |
| [vehicle](../examples/vehicle.html) | ui1 | [Gauges](#the-vehicle-screen) that run through 280° with a tick at each limit, numbers that stay white, and the outline of the craft | The names in the list on the left, which is a blur, and the scale of most gauges |
| [propulsion](../examples/propulsion.html) | demo1_3 | [Two halves that mirror each other](#at-the-pipes), green valves in front of the tanks and slate ones behind them, the shape of a tank, and a panel with eight values for the part that is picked | Every word and every number. None of them can be read in the photograph |
| [mechanisms](../examples/mechanisms.html) | inspiration4_2 | [Twelve hooks](#at-the-hooks) 30° apart with six of them closed, a ring for no and a square for yes, the turns of the four seats, and the words beside the right column | The words of the left column, and which hooks close first |
| [map](../examples/map.html) | discovery10, discovery11 | [4.6 px to a degree](#the-globe-the-map-and-the-orbit), the path, the pad of buttons, and a night side that agrees with the clock | The word "Burn" on the ring, where the photograph has a word that can't be read |
| [audio](../examples/audio.html) | discovery6, discovery11, discovery5 | The four seats and the cabin between them, the five values of a seat with their keys, and the tray they stand in | The drawing of the seat, set to the proportions in the photographs |
| [cabin](../examples/cabin.html) | discovery7 | The four columns of options, what is picked in each, and the light in the room behind them | The drawing of the room and its seats, set to the proportions in the photograph |
| [console](../examples/console.html) | discovery3, discovery7, discovery10 | Three displays over one row of keys, the words on the pyrotechnic and display keys, the covers, and EJECT on the disc | The face on the keys, which is close and not the same, and the words on the lips under them |

## How a number was read

### Position

Undone, the bend of the lens leaves the outline of a screen straight to between 0.05 and 0.3 px.

<details>
<summary>How a photograph is laid flat</summary>

Eight of the frames come from one wide camera, and a wide lens bends straight lines. The frames and hairlines of the screens are straight, so they give the bend: a point at distance r from the middle of the picture moves to r (1 + 0.358 r² + 0.265 r⁴), with r counted in half widths. After that, four corners are enough to lay a screen flat at 1920 by 1080. The two numbers and the matrix for every photograph are in `fidelity/cameras.json`.

The two outer screens stand at an angle, and glare hides one of their corners. We laid those flat with the words and glyphs on them. One part in the wrong place still shows up there, but a whole outer screen shifted by the same amount would not.

</details>

<details>
<summary>How a part is found</summary>

`fidelity/read.py` takes a word, a glyph or an edge from our screen, blurs it as much as the photograph is blurred, and slides it over the photograph until the two shapes agree best. A part counts when they agree by 0.8 or more and when no other place within 14 px does nearly as well. Edges next to burned-out white are left out, because light spills over them. Edges with another edge close by are left out too.

</details>

### Type size

35 strings fell on seven sizes: 11, 16, 20, 24, 32, 40 and 72 px.

<details>
<summary>How a size is measured</summary>

Each string was measured from its first letter to its last. The same words in Lato have a known width per px of size, and the division gives the size. A few parts use a size between two of the seven, such as the next state in the bar at 14 px and the number in the acceleration dial at 28 px. The elements set those themselves.

</details>

### Typeface

Words from the photographs were compared with the same words in ten typefaces. Lato overlaps them most.

<details>
<summary>What else points to Lato</summary>

- The score is the overlap of the shapes: Lato 0.83, Nunito Sans 0.81, Open Sans 0.73. Raleway, which most fan versions use, scored 0.64.
- SpaceX's [public docking simulator](https://iss-sim.spacex.com) loads Lato in 300, 400 and 700. Mielke writes that it was "designed & built based upon the actual UI/UX designs I created".
- Someone who writes on Hacker News that they used to work at SpaceX answered a question about the typefaces of future spaceships with ["If SpaceX has anything to say about it, it'll be Lato"](https://news.ycombinator.com/item?id=28157696) (12 August 2021). We can't check who they are.
- SpaceX itself has never named the typeface.

</details>

### Blurred numbers

The words on crew2_2 are 3 to 5 pixels tall. We drew each possible number with the same blur and compared.

| Value | How many we tried | Where it came |
| --- | --- | --- |
| Pitch, 41.7° | 40 | First |
| Yaw, −11.3° | 30 | First |
| Altitude, 48.37 km | 100 | First |
| Acceleration, 3.25 g | 100 | First |
| Cabin pressure, 14.77 psia | 100 | First |
| Cooling loop, 57.31 psi | 100 | Second, by a hair |
| Roll rate | 199 | Second, by a hair |
| Velocity, 1256 m/s | 31 | Third, by a hair |

<details>
<summary>How the roll was settled</summary>

The digits left two readings, −176.8° and −178.8°. Seven figures on the scales round the ring put it at −177.0°, give or take 0.15.

</details>

### Color

A photograph says how light a color is. [Other sources](#where-the-blue-comes-from) say which hue it has.

<details>
<summary>How a color is read</summary>

A photograph of a lit screen is blurred, brighter than the screen, and has a haze of stray light over it. We fitted those three things on words whose color is known to be white, one color channel at a time, and then ran them backwards. That takes the haze out. It also shows our own screen as the same camera would, so the two can be compared side by side.

What is left still depends on the camera's exposure and on where it stood. Most colors are marked `inferred`: trust which one is lighter than which, and don't trust the last digit.

There are two blues. The path, the live links and the rates are a cyan, `rate`. The arc of a gauge and the bar of a level are deeper, `fill`.

</details>

## Where the blue comes from

Crew Dragon's displays are close to black, with a trace of blue. Photographs show them navy.

### One ground in twelve photographs

The same plain part of a screen, as each camera saw it.

<details>
<summary>The twelve readings</summary>

| Photograph | The ground |
| --- | --- |
| [training2](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/training2.jpg) | `#03249e` |
| [demo1_3](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/demo1_3.jpg) | `#4530b6` |
| [ui2](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/ui2.jpg) | `#2021a8` |
| [crew2_1](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/crew2_1.jpg) | `#6687ee` |
| [demo1_2](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/demo1_2.jpg) | `#7876c3` |
| [inspiration4_2](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/inspiration4_2.jpg) | `#021737` |
| ui1 | `#5f668c` |
| discovery7 | `#5d6c8a` |
| discovery1 | `#313852` |
| [crew2_2](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/crew2_2.jpg) | `#414158` |
| [inspiration4_1](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/inspiration4_1.jpg) | `#45485b` |
| [crew3_1](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/crew3_1.jpg) | `#919199` |

In ui1 a single ground goes from `#060608` at the top of the screen to `#5f668c` near its foot, where the camera looks along the glass.

</details>

### What the designer said

Shane Mielke, June 2020: ["Colors are way off. The blue comes from the cameras."](https://x.com/shanemielke/status/1273700757393387521)

<details>
<summary>The rest of the answer</summary>

["It's definitely not Black/White. But like how in the movies when the camera adds 10lbs, the colors aren't blue. You can get a small sense of the color palette from the simulator"](https://x.com/shanemielke/status/1273702650077343745). This system was navy too, until 0.5.0.

</details>

### One screen in one film

[A film of a docking](https://shanemielke.com/media/spacex-crew-dragon-displays/iss_docking.mp4) shows one map from the front, and two seconds later past the pilot's helmet.

| Where the camera is | Second | The ground of the map |
| --- | --- | --- |
| In front of the screen | 3 | `#010003` |
| Beside it, the upper edge | 5 | `#070b16` |
| Beside it, the lower edge | 5 | `#101248` |

### Where the colors come from now

From that film, and from SpaceX's [docking game for the web](https://iss-sim.spacex.com), which Mielke designed as well.

| For | In the simulator | In the film, from the front | Here |
| --- | --- | --- | --- |
| The ground of a button | `#151c23` | `#14202d` to `#18212f` | `surface`, `#151c23` |
| A button while it is pressed | | `#395071` | `raised`, `#395071` |
| A rate | `#24d2fd` | `#3cebf7` to `#4af0fb` | `rate`, `#24d2fd` |
| An error inside its limit | `#2aff00` | `#5effb5` | `nominal`, `#2aff00` |
| The ring on a round button | | `#00a2ff` | `fill`, `#00a2ff` |
| A label | `#818991` | `#c4d4ef` | `text-soft`, `#cad3dc` |

<details>
<summary>How the other grays were set</summary>

Most of the simulator's grays share one hue, a blue so weak that it reads as gray. The buttons in the film are nearly the simulator's button. The other grays here have the simulator's hue. How light each one is comes from the photographs, because a camera that shifts a color still shows which of two is lighter.

</details>

### What could still be off

The simulator is a web page. The film was graded, so its darkest grays may be too dark. A color card would settle it.

## The Forward View is a camera

Each figure is a direction in the world, drawn as a pinhole camera sees it.

| What | Measure |
| --- | --- |
| Focal length | 1650 display px |
| Figures on the scales | One every 4°, with a chevron halfway that points to zero |
| A rate on the ring | 0.111° of arc for each degree a minute |
| The blue ring, while its target is out of view | On the rim, 338 px from the center |
| Half a corridor, d px from the center | 99.2 + d² ÷ 6400 px |
| Dots in the four thruster blocks | 16, one for each Draco thruster |
| The ball | 33 figures within 2.3 px of the photographs, half of them within 0.9 px |

<details>
<summary>How the view was fitted</summary>

- `spx-forward-view` takes an attitude and draws the rest. None of the figures is placed by hand.
- The green mark sits at the yaw error and the pitch error through the same camera. That held in two frames.
- Four corridors hold the scales and get wider towards the edge. Eight of their edges, followed from 310 to 630 px out, lie within a pixel of one parabola.
- Dragon has sixteen Draco thrusters, so we read one dot as one thruster.

</details>

<details>
<summary>How the ball was fitted</summary>

The ball has its poles at the sides, like the one Apollo flew with. Pitch goes all the way round it, and yaw stops at 90° either way. Two photographs show the ball with the attitude written on the same screen: 5.9°, −48.0°, 4.3° and 101.3°, 30.4°, 45.5°. We fitted where each ball sits in its photograph and how it tilts. `onBall` then puts the figures where the table says. In 0.1.0 the poles were at the top and bottom, which was wrong.

</details>

### At a docking

The same camera with a lens twice as long.

| What | Measure |
| --- | --- |
| Focal length | 3300 display px, which is `zoom="2"` |
| Figures on the scales | One every 2° |
| The ring of the port | 1.48 m across, at 19.82 m and at 4.44 m |
| The target | 1.53 m behind the face of the ring |
| The range, from two sensors | 19.82 m and 19.89 m |
| The rate, from two sensors | +0.01 m/s and +0.02 m/s |

<details>
<summary>What else the film shows</summary>

- The range and its rate are inside the ring, at the lower left and the lower right. Under each stands a second, dimmer number that differs by a few centimeters. Two sensors would explain that. The film doesn't say.
- The blue ring is the way the craft is moving, as we read it. The port stands still while the ring goes from one side of it to the other in two seconds, and the range changes by 0.01 m/s. A craft that hardly moves changes its direction that easily. Over the port the ring means that you will get there.
- The guides of the port are green for 1.7 seconds. Then they turn gray, and in the same frame a green square on its corner stands round the target behind the ring. It is one or the other, and `marks` on `spx-docking-camera` does both.
- A yellow sun rides just outside the rim, with a point toward where the real one is.
- The target gets bigger faster than the ring does, which gives its distance behind the ring.
- In the dial of the thrusters the middle one of each pod has a ring round it, and the two beside it blow along the hull. Four pale tiles with a minus cover the ones in front.
- A command that runs stays raised, with a filled blue ring in front of its word. HOLD turns into RESUME in the same place. RETREAT is under it, and a third button under that is cut off after PROXIM.

</details>

### At a launch

The Forward View in crew2_2, a photograph of the crew of Crew-2 in training.

| What | Measure |
| --- | --- |
| Velocity | A figure every 100 m/s, at the left |
| Altitude | A figure every kilometer, at the right |
| Target of the acceleration | 3.35 g, "Stage 1 Peak" |
| Engines that burn | 9 white discs |
| Attitude | The nose 41.7° up, the crew's heads down |

<details>
<summary>What else the photograph shows</summary>

- The field has a waist. Its edge runs in at the height of the ring, and the two tapes stand in the room that leaves. A tape is a scale that slides behind a number that stands still.
- Nine white discs stand the way the nine engines of a Falcon 9 do, so we read a disc as an engine that burns.
- A green point on the arc of the acceleration marks the second number, and under the value it says "Target" and "Stage 1 Peak".
- All sixteen thrusters wear the pale tile with a minus, because the rocket does the steering. Outside them stand eight white dots in four pairs.
- The bar says "Stage 1B" for the state and "None" for the pointing mode.
- The figures round the ring fit the same camera.

</details>

<details>
<summary>The flight on the website</summary>

Its moments are the ones of [the Crew-2 timeline](https://spaceflightnow.com/2021/04/22/crew-2-mission-timeline/), and [NASA's own](https://www.nasa.gov/blogs/commercialcrew/2021/04/23/a-look-at-todays-key-milestones-for-nasas-spacex-crew-2-mission) agrees with it. Between them the speed and the height are worked out from the published thrust of a Falcon 9, and fitted so that 2:14 after liftoff the screen says what the photograph says.

| After liftoff | What happens | The state on the bar |
| --- | --- | --- |
| 0:00 | Liftoff | Stage 1A |
| 1:02 | The air presses hardest | |
| 1:14 | | Stage 1B |
| 2:35 | | Stage 2A |
| 2:36 | The nine engines stop, and three seconds later the first stage falls away | |
| 2:47 | The engine of the second stage starts | |
| 8:05 to 8:44 | | Stage 2B to 2E |
| 8:47 | Orbit | Orbit Insertion |
| 11:58 | Dragon leaves the second stage | Dragon Separation |

The states are the ways to leave the rocket. 2B to 2E and their times were written down for Demo-2, and we found them in [a copy of that article](https://www.hjkc.de/_blog/15359-raumfahrt-examining-crew-dragons-launch-abort-modes-and-splashdown-locations/) only.

</details>

<details>
<summary>The escape</summary>

Pull the handle and Dragon leaves the rocket. The crew feels 3.3 g at most, as in [the test of January 2020](https://spaceflightnow.com/2020/01/23/spacex-releases-preliminary-results-from-crew-dragon-abort-test/), which used the same eight engines. The parachutes come from [NASA](https://www.nasa.gov/humans-in-space/top-10-things-to-know-for-nasas-spacex-demo-2-return/): two small ones 18,000 feet up and four big ones at 6,000 feet, where the craft still falls at 119 miles an hour.

</details>

### At the hooks

The Mech screen, in inspiration4_2 only.

| What | Measure |
| --- | --- |
| A tile | 44 px square. A ring means no and a square means yes |
| Hooks | 12, standing 30° apart |
| Closed in the photograph | 6, two and two with a gap of two |
| Outer two seats | 79805.00, "Max ~80k" |
| Inner two seats | 75970.00, "Max ~76k" |

<details>
<summary>How the screen was read</summary>

- The photograph shows the crew of Inspiration4 in training. The dock calls the screen on the right Mech.
- Beside the right column the words can be read: "Drogues fired", "Mains fired", "Mains released", "Ballast pumps", "Bilge pumps". All of those show the ring, and none of them had happened, so a ring means no. One tile in the left column is amber.
- SpaceX's paper on [the docking system](https://ntrs.nasa.gov/citations/20205009766) has twelve hard capture hooks on the outer ring, three petals with a latch each inside them, and an umbilical on either side. The petals are too faint to measure, so we laid the picture over itself three times, turned by 120° each time.
- The same paper says why any hooks are closed that far from the station: "the hard capture hooks are also utilized to retain the nosecone during launch and re-entry".
- Each seat has a tachometer. The seats [turn on motors](https://www.nasa.gov/blogs/commercialcrew/2023/02/26/communication-checks-completed-seats-being-rotated-to-launch-position-2/) before a launch, so we read the number as how far.
- The clock has a second line that starts with T+12, under a day and a time. It is the time since liftoff. The photograph of the ascent has two lines there too, 2 minutes and 14 seconds into its flight.

</details>

<details>
<summary>The parts on the website</summary>

What moves takes seconds there and minutes in the craft. The rest has a source.

| Moment | What the screen does | From |
| --- | --- | --- |
| Seats | The four numbers count up | About two hours before liftoff, on [Demo-2](https://blogs.nasa.gov/commercialcrew/2020/05/30/crew-seats-rotated-into-launch-position-2/) and since |
| Nosecone | Six hooks let go, and it opens | The paper on the docking system |
| Soft capture | The petals meet, three latches catch, the ring draws the two together | The same paper |
| Hard capture | Twelve hooks close, 11 minutes after the ring touched | [Demo-2](https://www.nasa.gov/blogs/spacestation/2020/05/31/crew-dragon-docks-to-space-station/), 10:16 and 10:27 a.m. |
| Failed switch | One hook closes and its switches disagree | [Crew-6](https://www.cbsnews.com/news/spacex-crew-dragon-docks-space-station-four-man-crew-six-month-stay/), March 2023 |
| Splashdown | Two parachutes, four parachutes, the cut, the pumps | NASA's times above, and [the bags that turn it upright](https://pressreader.com/usa/houston-chronicle/20200803/281487868688283) |

</details>

### At the pipes

The Prop screen, in demo1_3 only. Its shapes and colors can be read, and its words can't.

| What | Measure |
| --- | --- |
| The drawing | Two halves that mirror each other, three tanks in each |
| Valves in front of a tank | Green, which we read as open |
| Valves behind a tank | Slate blue, which we read as closed |
| The gap in a tank | 24 px, at the top and the bottom |
| The one caution | 272 px wide, with an amber dot |

<details>
<summary>How the screen was read</summary>

- The camera stood so far to the side that one pixel of the photograph covers nine of the screen's at the left end and two at the right.
- Dragon's thrusters burn [a fuel and an oxidizer](https://en.wikipedia.org/wiki/SpaceX_Draco), so we read one half as each.
- Nothing is burning, so we read green as open and blue as closed.
- A tank is two brackets that face each other. We left its size, its corners, the gap and the wall open, blurred each try as the photograph is blurred, and took what agrees best with the average of four tanks. The corners are closed, and the wall is as thick as a pipe.
- One regulator is white, and the panel on the right has a heading with eight values under it. So a part can be picked, and the panel is about that part.
- The caution stands on the left, on a single line. The glyphs in the dock are all white.
- There are gaps in the pipes with something dark in them. We put a check valve in each, because that is what stands between a regulator and a tank on [the Space Shuttle](https://ibiblio.org/apollo/Shuttle/Shuttle%20Crew%20Operations%20Manual%20OI-25%20Part%203.pdf) and on Dragon.

</details>

<details>
<summary>What moves on the website</summary>

A burn takes seconds there and minutes in the craft. Dragon's pressures aren't public, so the limits are the Space Shuttle's from [its manual](https://ibiblio.org/apollo/Shuttle/Shuttle%20Crew%20Operations%20Manual%20OI-25%20Part%203.pdf): a regulator holds 242 to 248 psi, and a tank under 200 or over 300 sets off an alarm.

| Moment | What the screen does | From |
| --- | --- | --- |
| Burn | The valves behind the tanks open, and helium takes the place of what leaves | What the parts are for |
| Stuck check valve | Three oxidizer tanks are low. Three pulses of pressure free the valve | [CRS-2](https://www.universetoday.com/articles/how-the-air-force-and-spacex-saved-dragon-from-doom), 1 March 2013: software built up pressure in front of the check valves and let it go |
| Leaking tank | One tank loses its pressure, and the valves on both sides of it close | Ours |
| Escape | Helium goes round the regulator, and all six tanks empty | What an escape needs. The way there is ours |

An escape line is where a check valve failed once. In a test on 20 April 2019, oxidizer that had leaked into the helium tubes [was driven through one at high speed](https://satnews.com/2019/07/16/spacexs-update-in-flight-abort-static-fire-test-anomaly-investigation/) and the craft was lost. Dragon has had burst disks there since. The file is called demo1, after a flight of March 2019, so we drew the valves from before.

</details>

## The globe, the map and the orbit

The coasts in discovery7 say where the camera stands.

| What | Globe | Flat map |
| --- | --- | --- |
| Scale | 3.6 Earth radii from the center | 4.6 px to a degree, both ways |
| In the middle | 19.9° N 20.5° E, turned by −13.9° | |
| Coasts from the photograph | 0.4 to 4.6 px | |
| Tilt of the orbit | 51.4°, and the strip says 51.62° | 52.0° |
| Node of the orbit | −80.2° | −80.2° |
| Height of the orbit | 427 km, and the strip says 393.3 km | |
| Path from the photograph | 1.2 px, and 3.4 px at worst | |

<details>
<summary>How the globe was fitted</summary>

- **The camera.** We slid NASA's picture of the Earth over discovery7 until the coasts agreed. Four different amounts of blur gave 3.54 to 3.61 radii. Six stretches of coast were checked one by one.
- **The orbit.** It was fitted to 72 points on the path in discovery7. The station flies at about 420 km.
- **The map.** It is equirectangular, and it ends at the poles.

</details>

<details>
<summary>How the two agree with the clock</summary>

- **One check on both.** The clocks on the two screens read 14:23:55 and 14:54:51, 30 min 56 s apart. Between the photographs the craft went 119.8° further round. Something at the station's height goes 120.1° in that time.
- **The night side.** The clock gives the day and the hour, which gives the place where the sun is overhead. The shadow that follows from it falls where the photograph has it.

</details>

<details>
<summary>Where the ground comes from</summary>

It is NASA's Blue Marble in gray. Its tones agree with the photograph's better than those of the newer Blue Marble Next Generation do. NASA's picture has sea ice on it and the screens don't, so the ice was cut along the outlines of land and ice shelves from Natural Earth. The southern coast on the map follows them bay by bay.

</details>

## The vehicle screen

Its gauges are sharp in ui1, the only photograph of it.

| What | Measure |
| --- | --- |
| A gauge | 280°, from the lower left to the lower right |
| The dial over the Forward View | 230° |
| Ticks on the cabin temperature | 6, 18, 27 and 30, on a scale from 0 to 33 °C |
| The model against its outline | 0.7 px on average, 3 px at worst |

<details>
<summary>How the screen was read</summary>

- The photograph was taken from the side and is out of focus at one end.
- A thin needle marks the value on the arc. Small ticks stand where the limits are. A number stays white when its arc turns yellow or red.
- The list on the left is too blurred to read. The names in it are ours.
- In the middle stands a gray model of the craft, nose up, lit from the upper left. We drew its outline first, and then `spx-model` in three dimensions to fit that drawing. The distances are for a screen 1920 wide.
- [VEHICLES.md](VEHICLES.md) has the size of every part of that model, and of Falcon 9, Super Heavy, Starship and the seat, with where each number comes from.

</details>

## What SpaceX has said

From two sessions on Reddit, in [June 2020](https://web.archive.org/web/20200607052550/https://www.reddit.com/r/spacex/comments/gxb7j1/we_are_the_spacex_software_team_ask_us_anything/) and [May 2021](https://web.archive.org/web/20210604070016/https://www.reddit.com/r/spacex/comments/ncj4vz/we_are_the_spacex_software_team_ask_us_anything/).

| Who | Words | What it decided here |
| --- | --- | --- |
| Asher Dunn | "we aim for a 'quiet-dark' philosophy–if the vehicle is behaving nominally, the interface is streamlined and minimal, but still shows overall system status" | The rule that a healthy value is white |
| Sofian Hnaide | "The Crew Displays onboard Dragon runs Chromium with HTML, Javascript & CSS." and "We use Web Components extensively." | Web components |
| Jeff Dexter | "we have physical Execute and Cancel buttons on the control panel for most commands that you can initiate from the displays" | A command arms first |
| Jarrett Farnitano | "All buttons in the UI have a minimum size which we do not go past and which still works with thicker gloved fingers." | A floor of 60 px |
| Jarrett Farnitano | "the primary navigation elements are at the bottom of the UI because the crew must lift their arms up to interact with the displays" | The bar |
| Jarrett Farnitano | "The Forward View features a unique circular contrast filter... All units are readable even if the video feed behind the UI is pure white or black." | The dark disc in the ring |

### From the people who designed, tested and flew it

| Who | Words | What it tells us |
| --- | --- | --- |
| The principal designer for the last three years of the project, to Adobe in 2022 | ["More important UI elements like the command buttons are in the top of the interface, outside of high activity areas, so that interacting with them was always intentional."](https://blog.adobe.com/en/publish/2022/01/20/ux-in-space-the-role-of-human-centered-design-in-space-exploration) | Where a [command](patterns/command.md) goes |
| The same | "We designed the interface with a lot of padding and white space to let the information breathe" | A screen with room left over is finished |
| Adobe, on the tests | People in crew helmets sat in crew seats on a vibration table, and read words and numbers of random sizes, colors and places that shook as well. "This helped confirm that the readability decisions the team had made held up under extreme environmental conditions." | The reading test on [Design for space](patterns/space.md) is a small copy of it |
| Doug Hurley, after flying Dragon by hand, in RocketSTEM | ["you've got to be very deliberate when you're putting in input, relative to what you would do with a stick"](https://www.rocketstem.org/2020/11/12/from-cell-phones-to-spacecraft-touchscreens-are-taking-over-ui/) | A touch screen gives nothing back to the hand, so the state on it has to |
| Shane Mielke, in June 2020 | ["Colors are way off. The blue comes from the cameras."](https://x.com/shanemielke/status/1273700757393387521) | So our grounds are a dark gray. [We measured it](#where-the-blue-comes-from) |

## Where we used a standard

[NASA-STD-3001 Volume 2, Revision F](https://standards.nasa.gov/system/files/tmp/NASA-STD-3001%20Vol%202%20Rev%20F.pdf) fills four gaps. It is newer than the displays, so it can't tell how Dragon was designed.

| What | Value |
| --- | --- |
| Contrast | 6:1 |
| The flash of an unseen alert | 0.8 Hz |
| The answer to a press | 0.1 s |
| A value | Always with its unit |

## What is a guess

No photograph shows these. They follow the rest, and they may be wrong.

### On every screen

| Part | What we guessed |
| --- | --- |
| The white mode | Every color |
| [`spx-button`](components/button.md) | How it looks while its command waits for Execute |
| [`spx-alert`](components/alert.md) | Its shape |
| [`spx-note`](components/note.md) | The `warning` and `note` kinds |
| [`spx-gauge`](components/gauge.md) | The scale of most of them on the vehicle screen |
| Words under the fold | Steps 2.1, 2.2, 2.5 and 2.6 of the leak check, and the list on the vehicle screen |
| Motion | Every duration and easing that isn't from the standard |

### In flight

| Part | What we guessed |
| --- | --- |
| [`spx-docking-ring`](components/docking-ring.md) | The `contact` and `latched` states |
| [`spx-thrusters`](components/thrusters.md) | That a minus means switched off, which ones fire for which push, and that the eight dots are the engines of the escape |
| [`spx-docking-camera`](components/docking-camera.md) | Why the film marks the guides in green and then the target |
| [`spx-hand-control`](components/hand-control.md) | Where the controls stand on a docking screen |
| Contact limits | Taken from the [docking standard](https://ntrs.nasa.gov/citations/20220011643) |
| [`spx-engines`](components/engines.md) | The other rockets, a lost engine, and the numbers in the discs |
| [`spx-forward-view`](components/forward-view.md) | What the rounded diamond round the middle mark is for. `waist` draws it |
| The ascent | The names of the states before liftoff, in orbit and during an escape, and the time on the clock |
| The flight | 4.2 g on the second stage, how the rocket rolls and yaws, and how fast the craft meets the water |
| [`spx-globe`](components/globe.md) | The two small arrows beside a radio link, the red part of the path, and the word "Burn" on the flat map |

### On the mechanisms and the pipes

| Part | What we guessed |
| --- | --- |
| The mechanisms | The words of the left column, the heading "Descent", the list on the far left, and the digits of the clock after 344/16:31 and T+12 |
| [`spx-state-tile`](components/state-tile.md) | Stripes for on the way, and a cross for switches that disagree |
| [`spx-docking-hooks`](components/docking-hooks.md) | Which six close first, their numbers, and that the fifth had the bad switch on Crew-6 |
| The umbilicals | What a square means while nothing is docked. Ours let go when the nosecone opens |
| The propulsion screen | Every word and every number, 3480 psi of helium included, and the day on its clock |
| [`spx-schematic`](components/schematic.md) | The pump, the dotted pipe, and how an empty pipe, a moving valve and a stuck one look |

### On the panel and the models

| Part | What we guessed |
| --- | --- |
| [`spx-key`](components/keys.md) | The typeface. Barlow is close, and it isn't the same |
| The lips under the keys | Their words |
| [`spx-cockpit`](components/cockpit.md) | The small screen beside the handle, which stays empty, and the room behind the panel |
| [`spx-guard`](components/guard.md) | The signs beside the 5 and the 6 on the covers |
| [`spx-model`](components/model.md) | Every size that [VEHICLES.md](VEHICLES.md) marks as `judged` |

<details>
<summary>What each guess rests on</summary>

- **Alerts.** The heading "Alert activity" is in discovery9 with nothing under it. Of the notes, only a caution is visible.
- **Gauges.** A tick shows how far round a limit is. Which value that is depends on where the scale starts and ends.
- **The marks on the port.** On our docking screen the square is what to aim at, and the guides turn green once the craft is inside the limits for a contact. Dragon's own limits aren't public.
- **The escape.** How the gas of its eight engines looks is a guess too.
- **The diamond.** It is on the ascent only.
- **The ascent's clock.** The photograph has two lines at that end of the bar, too blurred to read. Ours has the ones that follow from the height and the speed.
- **The words on the mechanisms.** They are SpaceX's own terms, set where a word of that length stands.
- **Stripes and the cross.** The Space Shuttle's indicators [had stripes for both](https://ibiblio.org/apollo/Shuttle/Shuttle%20Crew%20Operations%20Manual%20OI-25%20Part%203.pdf). In our photograph the sign on the amber tile is a blur.
- **The propulsion screen.** No word on it can be read. That includes what the parts are called, the pipes we call escape and purge, the filter, and the two words on the switch at the lower left. Everything in the photograph is full and still.
- **The pump.** The circle with a triangle in it is what a pump looks like in an engineer's [drawing of pipes](https://en.wikipedia.org/wiki/Piping_and_instrumentation_diagram). The dots of the pipe are ours.
- **The day on that clock.** It is the one Demo-1 flew on. Nobody was on board, so the two people in the photograph were practising.
- **The ring on the flat map.** Its label can't be read, and "Burn" is our word.
- **The lips under the keys.** No photograph is sharp enough, so ours say what the keys are for.
- **The models.** A size is judged where nobody has published it and no photograph looks straight at the part.

</details>

## Where we differ on purpose, and where we know we are off

| Part | Here | In the photographs |
| --- | --- | --- |
| Names | "Ground" and "the craft" | SpaceX or Dragon |
| Seats, cabin and craft | Our own drawings and models, with no name, logo, flag or badge | The real ones, which gave the proportions |
| Faint text | Lighter, to reach 4.5:1 on a panel | Darker |
| Chips over the map | Cover 62% of what is behind them, so white words read over the ice | About 38% |
| Back and forward arrows | In the middle of their buttons | 2.5 px to the left, in two of them |
| The bar under the pipes | The bar of all the other photographs | An earlier one in demo1_3, with five items close together and the fourth picked |
| Three place names on the map | Off by about 3 px | |
| Minus and plus | A bit larger and thinner | |

### Not drawn

| Part | Where it is |
| --- | --- |
| The box with the range | At the left edge of the Forward View in discovery10. The film has it inside the ring |
| The 0 on the pitch line | On the ball |
| A third gauge under the two loops | On the ascent. The edge of the photograph leaves only "R PRESS" of its label |
| A small panel with two marks | At the commander's far left. No photograph shows it whole |
| An engraved line | At the right of the pyrotechnic keys |

## What nobody has published

The size, resolution and frame rate of the screens, the exact colors, the alert limits, and what "Sun + GEO" stands for.

If you know and may say so, [open an issue](https://github.com/andreaskruszakin/SpaceX/issues).
