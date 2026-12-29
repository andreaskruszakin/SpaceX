# Where the values come from

SpaceX has never published the design of these displays. Everything here was read from photographs, two NASA videos, and what SpaceX's engineers wrote in public. This page says what was measured, how, how far off the result is, and what is a guess.

Each token carries the same information in a form a program can read: `quietdark/tokens.json` holds a `basis` and an `evidence` for every one.

<!-- basis -->

| Basis | Means | Tokens |
| --- | --- | --- |
| `measured` | Read off a photograph, with a number behind it | 31 |
| `inferred` | Visible in a photograph, but glare, blur or exposure made the number a judgment | 21 |
| `standard` | From NASA-STD-3001 Volume 2 | 4 |
| `ours` | Chosen here, because nothing shows it | 2 |

<!-- /basis -->

## How close it is

`node fidelity/run.mjs` opens our screens at 1920 by 1080 and measures how far each part sits from the same part in the photograph, after the photograph was flattened to the same size.

<!-- fidelity -->

| Screen | Photograph | Positions | Mean | Median | Worst |
| --- | --- | --- | --- | --- | --- |
| [orbit](../examples/orbit.html) | discovery7 | 95 | 1 px | 0.5 px | 7.6 px |
| [forward-view](../examples/forward-view.html) | discovery9 | 30 | 5.3 px | 2.3 px | 20 px |
| [map](../examples/map.html) | discovery10 | 46 | 1.6 px | 1.2 px | 5 px |
| **All three** | | **171** | **1.9 px** | **1 px** | **20 px** |

24 of the readings on the map screen come from a photograph that was never used to place them. They are off by 2.1 px on average and 5 px at worst.

<!-- /fidelity -->

The Forward View scores worst because its photograph was taken from the side. The four corner instruments miss in four different directions, which is what a camera at an angle does. They stay symmetric here.

`fidelity/landmarks.json` holds every position we read. If you have a better photograph, change the number there, run it again and send a pull request.

## The frames

Shane Mielke led the interface design from 2018 to 2020 and [shows the displays on his own site](https://shanemielke.com/work/spacex/crew-dragon-displays/). His images belong to him, so none is in this repository. The names below are the file names there.

| Frame | What it shows | What we took from it |
| --- | --- | --- |
| [discovery1](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery1.jpg), [2](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery2.jpg) | A suit leak check, on the center screen | `procedure.html`, the command and halt buttons, the caution note |
| [discovery3](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery3.jpg) | "Procedure complete" over one screen | The dialog |
| [discovery5](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery5.jpg), [6](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery6.jpg) | Audio settings, close and from the front | `audio.html`, seats, steppers |
| [discovery7](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery7.jpg) | All three screens, almost square on | `orbit.html`, `cabin.html`, most sizes and spaces |
| [discovery9](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery9.jpg), [16](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery16.jpg) | The Forward View, close | `forward-view.html`, the ring, the ball, the thrusters |
| [discovery10](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery10.jpg) | The flat map | `map.html`, and the check on positions taken from discovery7 |
| [discovery15](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/discovery15.jpg) | Manual chute deploy | The next state in the bar |
| [ui1](https://shanemielke.com/img/projects/spacex/crew-dragon-displays/ui1.jpg) | The vehicle screen | `vehicle.html`, gauges, levels, the dock |
| [jsc2022e068616](https://images.nasa.gov/details/jsc2022e068616), [jsc2022e068617](https://images.nasa.gov/details/jsc2022e068617) | The console with its keys, in daylight | Keys, trays, the guard, the handle |
| [Dragon Downlink](https://images.nasa.gov/details/Dragon%20Downlink) | Inside the craft in orbit. The Forward View from 2:46, the keys from 3:20 | The color of lit keys, the ring in motion |

## How a number was read

**Position.** Four corners of the screen's frame give the projection of the photograph. Undoing it puts the screen flat at 1920 by 1080, and positions are read there. The ring of the Forward View comes out round only at 16 by 9, which settled the shape of the screens.

**Type size.** 35 strings were measured from their first letter to their last. Setting the same words in Lato gives a width per px of size, and the division gives the size. The results fall on seven values: 11, 16, 20, 24, 32, 40 and 72.

**Typeface.** Words were cut from the photographs and compared with the same words set in ten typefaces, by the overlap of their shapes. Lato came first with 0.83, then Nunito Sans 0.81 and Open Sans 0.73. Raleway, which most fan versions use, scored 0.64. SpaceX's [public docking simulator](https://iss-sim.spacex.com) loads Lato in 300, 400 and 700, and Mielke writes that it was "designed & built based upon the actual UI/UX designs I created". Someone who writes on Hacker News that they used to work at SpaceX answered a question about the typefaces of future spaceships with ["If SpaceX has anything to say about it, it'll be Lato"](https://news.ycombinator.com/item?id=28157696) (12 August 2021). We can't check who they are, and SpaceX itself has never named the typeface.

**Color.** A photograph of a lit screen adds glare. We took the darkest point beside each color as the glare and subtracted it. What is left still depends on the camera's exposure, so most colors are marked `inferred`. Trust which color is lighter than which, and don't trust the last digit.

## The Forward View is a camera

The figures around the ring aren't placed by hand. They are directions in the world seen through a pinhole camera with a focal length of 1600 display px. With the attitude shown in discovery9 (pitch 5.9°, yaw −48.0°, roll 4.3°), that camera puts every figure within 24 px of where the photograph has it. So `qd-forward-view` takes an attitude and draws the rest.

- A figure stands every 4°, and a chevron halfway between two figures points towards zero.
- The green mark sits at the yaw error and the pitch error through the same camera. That held in two frames.
- The yellow or blue arc on the ring is a rate: 0.116° of arc for every degree a minute.
- The target rides the rim, 336 px from the center, while it is out of view.
- The four thruster blocks hold sixteen dots. Dragon has sixteen Draco thrusters, so we read one dot as one thruster.

## The globe, the map and the orbit

Eleven points on the coast in discovery7 give the camera over the globe: 3.14 Earth radii out, over 21.2° N 18.3° E, turned by −10.5°. Its mean error is 14 px. Six points on the path give an orbit inclined 51.62°, which is also the number the strip shows, with its node at −82°.

The flat map in discovery10 is equirectangular, 4.64 px to a degree. Its craft and its figures give a node of −81.4°, from a different photograph and a different projection. The two agree to 0.6°, which is the best evidence we have that both readings are right.

The Earth's surface is NASA's Blue Marble, turned gray.

## What SpaceX has said

From two sessions on Reddit, [June 2020](https://web.archive.org/web/20200607052550/https://www.reddit.com/r/spacex/comments/gxb7j1/we_are_the_spacex_software_team_ask_us_anything/) and [May 2021](https://web.archive.org/web/20210604070016/https://www.reddit.com/r/spacex/comments/ncj4vz/we_are_the_spacex_software_team_ask_us_anything/).

| Who | Words | What it decided here |
| --- | --- | --- |
| Asher Dunn | "we aim for a 'quiet-dark' philosophy–if the vehicle is behaving nominally, the interface is streamlined and minimal, but still shows overall system status" | The name, and the rule that a healthy value is white |
| Sofian Hnaide | "The Crew Displays onboard Dragon runs Chromium with HTML, Javascript & CSS." and "We use Web Components extensively." | Web components |
| Jeff Dexter | "we have physical Execute and Cancel buttons on the control panel for most commands that you can initiate from the displays" | A command arms first |
| Jarrett Farnitano | "All buttons in the UI have a minimum size which we do not go past and which still works with thicker gloved fingers." | A floor of 60 px |
| Jarrett Farnitano | "the primary navigation elements are at the bottom of the UI because the crew must lift their arms up to interact with the displays" | The bar |
| Jarrett Farnitano | "The Forward View features a unique circular contrast filter... All units are readable even if the video feed behind the UI is pure white or black." | The dark disc in the ring |

## Where we used a standard

[NASA-STD-3001 Volume 2, Revision F](https://standards.nasa.gov/system/files/tmp/NASA-STD-3001%20Vol%202%20Rev%20F.pdf) fills gaps the photographs leave: a contrast of 6:1, the flash of an unseen alert at 0.8 Hz, 0.1 s to answer a press, a unit on every value. Revision F is newer than the displays, so it can't tell us how Dragon was designed.

## What is a guess

No frame shows these. They follow the rest, and they may be wrong.

- How a button looks while its command waits for Execute.
- The shape of an alert. The heading "Alert activity" is in discovery9 with nothing under it.
- The `warning` and `note` kinds of a note. Only a caution is visible.
- The `contact` and `latched` states of the docking ring.
- The limits on the gauges in `vehicle.html`. The photograph shows which values were yellow or red, never where the limit is.
- What the two small arrows beside a radio link mean, and the red part of the path on the globe.
- The label of the ring on the flat map. It can't be read, and "Burn" is our word.
- The face on the physical keys. Barlow is close, and it isn't the same.
- Every duration and easing that isn't from the standard.

## What nobody has published

The size and resolution of the screens, their frame rate, the exact colors, the alert limits, and what "Sun + GEO" stands for. If you know and may say so, [open an issue](https://github.com/andreaskruszakin/quietdark/issues).
