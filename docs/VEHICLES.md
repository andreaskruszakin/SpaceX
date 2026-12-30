# How each vehicle was drawn

`spx-model` draws six things: Dragon, Falcon 9, Super Heavy, Starship, the last two stacked, and a crew seat. `spx-docking-camera` draws a seventh, the station's docking port, and `spx-cockpit` an eighth, the cabin round the displays. SpaceX has published the large measurements and nothing else. NASA's library has no model of any of them. So every shape here is made in code (`src/model/craft.ts`), in meters, from the numbers in the tables below. We copied nobody's model, and no photograph is in the repository.

## How sure each number is

Each number says how we know it.

| Basis | Means |
| --- | --- |
| `published` | SpaceX or NASA wrote the number down |
| `measured` | Read off a photograph, against a published length in the same picture |
| `judged` | Nobody published it and no photograph shows it squarely. We chose what looks right beside the pictures |

A camera on the ground is further from the top of a rocket than from its foot, so a height read off a photograph can be a few tenths of a meter out.

**No craft carries a name, a logo, a flag or a mission patch.** The real ones do. Those are other people's marks, and this is a fan project.

## Dragon

Crew Dragon as it flies now, with its trunk. `capsule` takes the trunk away, and `nose` opens the cap.

| What | Size | Basis | Source |
| --- | --- | --- | --- |
| Height with the trunk | 8.1 m | published | [SpaceX, Dragon](https://www.spacex.com/vehicles/dragon/) |
| Width of the capsule | 4 m | published | The same page |
| Height of the capsule alone | 4.5 m | published | [Wikipedia](https://en.wikipedia.org/wiki/SpaceX_Dragon_2), which cites SpaceX. Ours is 4.66 m with its heat shield |
| Escape engines | 8, in four pairs | published | SpaceX, Dragon |
| Small thrusters | 16 | published | SpaceX, Dragon |
| Solar cells | half of the trunk | published | SpaceX, Dragon |
| Width of the trunk | 3.77 m | measured | `ui1`, against the 4 m of the capsule |
| Slope of the wall, the four bulges, the scoops | | measured | `ui1`, and NASA's [iss064e004635](https://images.nasa.gov/details/iss064e004635) and [iss069e082511](https://images.nasa.gov/details/iss069e082511) |
| Bulges at 58° and 122° from the hatch, windows at 35° | | measured | NASA's [iss068e014178](https://images.nasa.gov/details/iss068e014178) |
| Docking ring and four thrusters under the cap | | measured | NASA's [iss073e0249716](https://images.nasa.gov/details/iss073e0249716), taken with the cap open |
| Four fins, 0.7 m deep | | measured | `ui1` |
| Hinge of the cap, 115° at most | | judged | |

**Where it differs from the real one.** On the vehicle screen the dark half of the trunk is to the right of the claw, and our drawing and this model follow the screen. In NASA's photographs the cells are on the half away from the hatch, about a quarter turn further round. The screen may have its own reason. We kept to it, because this system is about the screens. The screen also draws that half in mid gray, where a photograph shows it nearly black. Ours is in between.

## Falcon 9

Block 5, the version that has flown since 2018. `payload="dragon"` puts Dragon on top in place of the fairing. `payload="none"` leaves the first stage alone, 47 m tall and open at the top, the way it lands. `legs` and `fins` fold out.

| What | Size | Basis | Source |
| --- | --- | --- | --- |
| Height with the fairing | 70 m | published | [SpaceX, Falcon User's Guide, May 2025](https://www.spacex.com/assets/media/falcon-users-guide-2025-05-09.pdf) |
| Width of both stages | 3.66 m | published | The same guide |
| Fairing | 5.2 m wide, 13.2 m high | published | The same guide |
| First stage engines | 9, eight round one | published | The same guide |
| Grid fins and legs | 4 of each | published | The same guide |
| Black interstage | 39.6 m to 47 m up | measured | NASA's [KSC-20211027-PH-SPX02_0001](https://images.nasa.gov/details/KSC-20211027-PH-SPX02_0001) and [KSC-20220419-PH-SPX02_0002](https://images.nasa.gov/details/KSC-20220419-PH-SPX02_0002) |
| Top of the second stage | 56.8 m | measured | The same two. With the 13.2 m of the fairing that makes 70 |
| Height with Dragon | 64.9 m | measured | 56.8 m and the 8.1 m of Dragon |
| Grid fin | 1.45 by 2.15 m | measured | NASA's [KSC-20250731-PH-CSH01-0003](https://images.nasa.gov/details/KSC-20250731-PH-CSH01-0003) |
| Leg | 8.5 m long, hinge 1.6 m up | measured | The same two of 2021 and 2022 |
| Span with the legs out | about 18 m | published | Elon Musk wrote "~60 ft span" in 2014, [as Fox News quotes it](https://www.foxnews.com/science/spacexs-amazing-grasshopper-rocket-lands-on-legs). That was before Block 5 |
| Engine bell | 0.92 m wide, 1.25 m high | judged | |
| Where the soot ends in a hard line | 18 m up | measured | NASA's [KSC-20240928-PH-KLS03_0159](https://images.nasa.gov/details/KSC-20240928-PH-KLS03_0159) and [KSC-20261129-PH-SPX01_0006](https://images.nasa.gov/details/KSC-20261129-PH-SPX01_0006), two stages about to land |
| Clean paint where a leg was folded, black pods at the top | | measured | The same two |
| What you see inside the open top | | judged | No photograph we found looks into it |
| How dirty a stage is after a flight | | judged | |

## Super Heavy

Block 3, the booster that flies now.

| What | Size | Basis | Source |
| --- | --- | --- | --- |
| Height | 72.3 m | published | [Wikipedia](https://en.wikipedia.org/wiki/SpaceX_Super_Heavy), which cites SpaceX. [SpaceX's page](https://www.spacex.com/vehicles/starship/) rounds it to 72 |
| Width | 9 m | published | SpaceX, Starship |
| Engines | 33: 13 in the middle, 20 round the edge | published | SpaceX, Starship |
| Raptor bell | 1.3 m wide | published | SpaceX, Starship |
| Grid fins | 3, at 90°, 90° and 180° | published | Wikipedia, which cites SpaceX |
| Open ring at the top | 40 struts, from 68.9 m up | measured | NASA's [KSC-20261212-PH-SPX_0001](https://images.nasa.gov/details/KSC-20261212-PH-SPX_0001) |
| Grid fin | about 5.1 by 4.1 m, 65.8 m up | measured | NASA's [NHQ20261217_admin_0001](https://images.nasa.gov/details/NHQ20261217_admin_0001) |
| Long and short chines | up to 34.8 m and 28.3 m | measured | The same two |
| Channel up the side | 5 m to 67 m | measured | The same two |
| Rings the engines stand in | 0.93, 2.45 and 4.12 m from the middle | judged | 13 and 20 bells of 1.3 m leave little choice |
| Pipes over the engines | | judged | The photographs show a dark mass there, and so do we |

## Starship

Block 3, the ship that flies now. `flaps="0"` folds all four back.

| What | Size | Basis | Source |
| --- | --- | --- | --- |
| Height | 52.1 m | published | [SpaceX, Starship](https://www.spacex.com/vehicles/starship/) says 52 m and 171 feet |
| Height on Super Heavy | 124.4 m | published | The same page says 124 m. 72.3 and 52.1 make 124.4 |
| Width | 9 m | published | The same page |
| Engines | 6: 3 Raptor and 3 for vacuum | published | The same page |
| Vacuum bell | 2.3 m wide | published | The same page |
| Tip to tip of the rear flaps | 17 m | published | [Wikipedia](https://en.wikipedia.org/wiki/SpaceX_Starship_(spacecraft)). It has carried that number since Block 1 |
| Tiles | about 18,000, six-sided | published | Wikipedia |
| Curve of the nose | 13.2 m long | measured | [Proxima Report](https://proximareport.com/first-block-3-starship-may/), the ship on its transporter |
| Front flap | from 2.8 to 8.8 m under the tip | measured | The same photograph |
| Rear flap | 12.8 m high, full width to 8.3 m | measured | The same photograph |
| Docking sockets | 16.2 m under the tip | measured | The same photograph |
| Edge between tile and steel | 100° from the middle of the tiled side, 132° at the tail | measured | The same photograph |
| Width of a tile | 0.27 m | judged | 18,000 of them have to cover that side |
| How far a flap folds | 66° | judged | |

## The seat

Nobody has published its size. It follows the drawing in `spx-seat`, which was set to the photographs of the audio screen.

| What | Size | Basis | Source |
| --- | --- | --- | --- |
| Proportions | | measured | `discovery5` and `discovery6`, through our drawing |
| Height and width | 1.33 by 0.63 m | judged | A person has to fit in it |
| What is black leather and what is white shell | | measured | NASA's [jsc2022e068616](https://images.nasa.gov/details/jsc2022e068616) and [jsc2026e034342](https://images.nasa.gov/details/jsc2026e034342) |
| The back and the underside | | judged | No photograph shows them |

It stands upright, as on the audio screen. In the craft the seats lean back.

## The docking port

What a craft sees in front of it at the station, which `spx-docking-camera` draws. The ring and the parts that touch it follow the drawings of the standard. What stands round them follows [Mielke's film of a docking](https://shanemielke.com/media/spacex-crew-dragon-displays/iss_docking.mp4), where the camera is 19.82 m away and then 4.44 m.

| What | Size | Basis | Source |
| --- | --- | --- | --- |
| Ring the three guides stand on, passage their tips reach | 1.2 m and 0.8 m across | published | [International Docking System Standard, IDD Rev F](https://ntrs.nasa.gov/citations/20220011643) |
| Guides at 30°, 150° and 270°, latch plates between them | | published | The same drawings |
| Hooks round the ring | 12 | published | The same drawings |
| Outer and inner edge of the ring's face | 1.48 and 1.12 m across | measured | The film, against the 19.82 m on the screen. NASA gives the adapter as [about 63 inches wide](https://www.nasa.gov/feature/meet-the-international-docking-adapter), or 1.6 m |
| Target, behind the face of the ring | 1.53 m | measured | The film, from how the target grows between the two distances |
| End of the module the port is on | 4.4 m across | published | [Wikipedia, Harmony](https://en.wikipedia.org/wiki/Harmony_%28ISS_module%29). NASA rounds it to [14 ft](https://www.nasa.gov/international-space-station/harmony-module/) |
| Module on the left | 6.9 by 4.5 m | published | [Wikipedia, Columbus](https://en.wikipedia.org/wiki/Columbus_%28ISS_module%29) |
| Module on the right | 11.2 by 4.4 m | published | [Wikipedia, Kibō](https://en.wikipedia.org/wiki/Kib%C5%8D_%28ISS_module%29) |
| Cables, panels, mirrors for the lidar, the plate with holes | | judged | Placed by eye over a frame of the film |
| Adapter between the ring and the module | 2.5 m long | judged | |
| Marks on the target | | judged | Placed by eye over a frame of the film at 4.59 m |

Nothing on it is written. The real port has serial numbers and labels, and ours has none.

## The cockpit

What stands round the displays, which `spx-cockpit` draws. Nobody has published a size of it. The scale comes from a tablet strapped beside a display in a photograph, and the rest is counted in widths of that display.

| What | Size | Basis | Source |
| --- | --- | --- | --- |
| Width of a display | 0.42 m | measured | NASA's [jsc2022e068616](https://images.nasa.gov/details/jsc2022e068616), against the tablet |
| From the middle of one display to the next | 0.465 m | measured | The same photograph |
| Row of keys | 1.36 by 0.09 m | measured | The same photograph and [jsc2022e068617](https://images.nasa.gov/details/jsc2022e068617) |
| How far the keys lean back | 15° | judged | Both photographs look down on them |
| Covers 5 and 6, their hinges and latches, the bolt between them | | measured | The photographs on [Mielke's page](https://shanemielke.com/work/spacex/crew-dragon-displays/), against the display under them |
| Trays under the displays | 0.05 m deep | judged | The two photographs from NASA |
| Grilles, the two dark patches, the sockets on the wings | | judged | Placed by eye against the photographs |
| The white room behind it and the roof over it | | judged | Only their edges are in a photograph |

The two signs on the covers are ours. In the photographs they are too small to read, apart from the numbers.

## The skin

Every surface has wear and joints, and all of it is worked out on the graphics card. The page loads no picture for it. The card paints one square of grain once, 512 dots wide, and each material takes what it needs from that: clouds in the paint, runs in the soot, a dent here and there.

| What | Size | Basis | Source |
| --- | --- | --- | --- |
| Steel rings of Super Heavy and Starship | 1.83 m tall | judged | The coil is 6 feet wide. Weld heat and waves follow the photographs |
| Heat tiles | hexagons, 0.27 m across | judged | |
| Hatch, parachute cover and engine lids on Dragon | | judged | Placed by eye against photographs |
| Solar cells, rivets, taped welds, weave of the belts | | judged | |

The dark in a scoop or between the engines is measured on the model itself. Right after the first picture the card looks at it from 32 sides, and keeps for each corner how much of the sky it sees.

## The light

The gray model on the vehicle screen is lit softly from the upper left, with a bright rim. Ours is too: five soft boxes, worked out in the shader, that steel and paint reflect. On a white page the boxes change places with a pale sky. The first box also throws a shadow, so a fin darkens the tank behind it. Colors and roughness are judged.

## If you know better

Every number above is one line in `src/model/craft.ts`, `src/model/port.ts` or `src/model/cabin.ts`. If you have a better source and may share it, [open an issue](https://github.com/andreaskruszakin/SpaceX/issues).
