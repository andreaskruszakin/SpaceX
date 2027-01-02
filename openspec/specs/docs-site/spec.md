# docs-site Specification

## Purpose

The website of the SpaceX Unofficial Design System. A person finds an element, tries it with their own values and takes the code away in the language they use, and an agent reads the same pages as text.

## Requirements

### Requirement: Everything about an element is on one page

Each element SHALL have one page, in the same order as every other: the element with its controls and its code, more examples, when to use it, right and wrong, accessibility, the API and where it comes from. It MUST come from the element's Markdown file and its source, so the site has no text of its own about an element.

#### Scenario: Someone opens a page from before there was one

- **WHEN** a link leads to `components/gauge/usage`, which was a page of its own
- **THEN** the page of the gauge opens

#### Scenario: An attribute is renamed in the source

- **WHEN** the site is built after the change
- **THEN** the table and the controls show the new name, and the build fails if an example still uses the old one

### Requirement: A control changes the element and its code together

The page of an element SHALL open with one of it, with a control for each attribute. Changing one MUST change the live element and the code under it at once, and the code MUST be what a person would write by hand: no default values and no empty attributes.

#### Scenario: Someone tries a kind

- **WHEN** they set `kind` to `command` on the button
- **THEN** the button on the page turns into a command and the code reads `<spx-button kind="command">`

#### Scenario: Someone types half a number

- **WHEN** a number field holds only a minus sign
- **THEN** the element keeps the last number there was, and the next step counts from it

#### Scenario: Someone types a word where a number goes

- **WHEN** a number field holds "abc"
- **THEN** the field is marked and says that nothing changed

#### Scenario: Someone puts it back

- **WHEN** they press the reset button
- **THEN** the element, the code and every control are as they were when the page opened

### Requirement: An element shows its states by itself, once

When an element at the top of its page comes into view it SHALL go through its states once and end as it began. The controls and the code MUST say the same as the element at every step. On a card of the index it does so while the pointer is on the card.

#### Scenario: Someone takes hold of it

- **WHEN** a reader presses the element or one of its controls, or gets there with Tab
- **THEN** it goes back to what the code said at first, and doesn't play again on that page

#### Scenario: Someone asked for less motion

- **WHEN** the page opens
- **THEN** nothing plays

### Requirement: Code comes in the reader's language

Every example SHALL offer its code as HTML, React and Vue. The choice MUST hold on every example and every page until it changes. The code of each MUST compile.

#### Scenario: Someone works in React

- **WHEN** they pick React on one example and open another page
- **THEN** the examples there show React

### Requirement: The search finds a page from the word a person has

Search SHALL open from its button and from Ctrl or ⌘ with K, and find a page by its title, a heading or a word in its text. It MUST work with the keyboard alone, and Escape closes it and puts focus back.

#### Scenario: Nothing matches

- **WHEN** the words match no page
- **THEN** the panel says so and offers the page of all components

#### Scenario: The index is slow

- **WHEN** someone opens the search, types and picks a kind before the index has arrived
- **THEN** the index is fetched once, and what they pressed keeps the focus when it arrives

#### Scenario: The index can't be loaded

- **WHEN** the connection drops before the index arrives
- **THEN** the panel says the search couldn't load and gives a button to try again

### Requirement: The places stand on the lower edge and the menu stands beside the page

A bar with the places of the site SHALL stand on the lower edge of the window with no gap under it, its sides at the slope of `spx-dock`, and mark the place the reader is in. From 1000 px the pages of that place MUST stand beside the text with no button to open them. Below that the bar has the first four places and a button for the menu, and the menu opens over the page. Nothing MUST ever be wider than the window.

#### Scenario: At the slanted ends

- **WHEN** a reader presses inside the slant beside the first or the last place
- **THEN** that place opens, and a press beside the slant reaches the page

#### Scenario: On a phone

- **WHEN** a reader opens the menu at 390 px wide
- **THEN** it comes up from the bottom with every place in it, takes the focus, and Escape or a press beside it gives the focus back

#### Scenario: From one page to the next

- **WHEN** a reader has scrolled the menu and opens a page from it
- **THEN** the menu stands where it stood

### Requirement: A list says what is on the page and where the reader is

A page with more than one part SHALL list its parts beside the text, and in a row above it where there is no room beside. One mark MUST move to the part that is being read.

#### Scenario: Someone picks a part

- **WHEN** they press "State" in the list of the colors
- **THEN** the page goes there, the heading stands clear of the strip on top, and the mark is at "State"

### Requirement: The stars are GitHub's number

The header SHALL link to the repository with its number of stars. The page MUST ask GitHub at most once an hour, and after everything else has loaded.

#### Scenario: Nobody has starred it, or GitHub doesn't answer

- **WHEN** there is no number
- **THEN** the button says "Star" and shows none

### Requirement: The site is drawn with the system it documents

The site SHALL use this system for its own pages: its typeface, the strip on top, the bar below and its white mode, whatever the reader's system is set to. It MUST take every color from the tokens. The SpaceX logo stands in the header with the word "Unofficial" beside it.

#### Scenario: A color is corrected

- **WHEN** a token's white value changes and the site is built
- **THEN** the pages show the new color with nothing edited in the site

#### Scenario: The reader's system is dark

- **WHEN** they open a page, or their system turns dark while it is open
- **THEN** the page and the bar of the browser are white, and the displays on it are as dark as before

#### Scenario: Someone wonders whose site it is

- **WHEN** they read the header, the title of the tab or the foot of any page
- **THEN** each says that it is unofficial, and the foot names the person who made it with a link to their site

#### Scenario: Someone got to the end of a page

- **WHEN** they look for what comes next
- **THEN** the foot of every page leads to the frameworks, the pages for agents, the project and help, and above it a page has its own source, its Markdown and the pages beside it

### Requirement: A table is drawn for what it holds

A table SHALL be drawn by its columns: sizes in groups by how sure they are with the number largest, numbers to compare with a bar on one scale per unit, keys as key caps. It MUST have the same words as the docs, and stay a table to a screen reader at every width.

#### Scenario: Someone looks up how tall a craft is

- **WHEN** they open the page of Starship
- **THEN** its published sizes come first under that word, then what was measured in a photograph, then what was judged by eye

#### Scenario: A table of sentences on a phone

- **WHEN** the window is 390 px wide
- **THEN** each row is a block with every value beside the name of its column, and nothing scrolls sideways

### Requirement: Every table and list of values has one look

Every table, and every list with a name on one side and a value on the other, SHALL be drawn as light rows on a tinted ground, a decision tree included. A list inside a screen of the spacecraft keeps the look of that screen.

#### Scenario: A table inside another part of a page

- **WHEN** someone opens the changelog, where a table stands inside a list
- **THEN** it has the same rows and the same ground as the table of a component

#### Scenario: Someone follows a decision tree on a phone

- **WHEN** the window is 390 px wide
- **THEN** each answer stands under its question, further in than the question, and nothing is cut off

### Requirement: Words on a photograph can be read

Words that stand on a photograph SHALL be white, and MUST measure 4.5 to 1 or more against the lightest pixel behind them at every width.

#### Scenario: The clouds behind a sentence

- **WHEN** the home page is 320 px wide and its photograph fills the window with clouds
- **THEN** the heading, the sentence and the credit are white and each still measures 4.5 to 1 or more

### Requirement: What space changes is said with its source

The page "Design for space" SHALL list what a spacecraft takes away from an interface and which rules hold anywhere, and each row MUST have a clause of NASA's, a guideline or a sentence of a SpaceX engineer behind it. What is our own reading is called that.

#### Scenario: Someone shakes the screen

- **WHEN** a reader presses the button under the reading test
- **THEN** the same values in three sizes move 1.2 mm each way at 12 Hz for four seconds and stop

#### Scenario: Someone asked for less motion

- **WHEN** they press the same button
- **THEN** nothing moves, and a faint copy above and below shows how far each word would go

### Requirement: A reader decides whether the screens are white

The live elements SHALL be dark at first, as they are on the craft. A control under its settings MUST turn all of them white, on every page, until the reader turns it back.

#### Scenario: Someone prefers white

- **WHEN** they press "White" and open another page
- **THEN** its elements are white from the first frame, with no flash of the dark ones

### Requirement: The home page shows an air leak from the first sign to the end

The home page SHALL tell of a cabin that loses its air in five parts: a quiet screen, a lower pressure, an alert, the key that answers it, and a quiet screen again. The pressure and what the camera shows MUST follow the scroll alone, in both directions. What a part speaks of MUST be in the picture beside its words, on a phone as on a desk. The page MUST say that the leak is made up.

#### Scenario: Someone scrolls down and up again

- **WHEN** the pressure falls under 14.1 psia, and then under 13.55
- **THEN** the gauge, the tabs that lead to it and the alert turn yellow, then red, and on the way up they go back the same way

#### Scenario: Someone presses the key

- **WHEN** the cover is open and they press "Depress response", with a pointer or from the keyboard
- **THEN** the page goes on to the last part, where the pressure is back and the alert is gone

#### Scenario: Someone looks at the craft on the screen

- **WHEN** the story goes from its first part to its last
- **THEN** the 3D Dragon goes round once with the scroll, and it stands still for a reader who asked for less motion or on a machine that needs too long to draw it

#### Scenario: Someone is in another part of the story

- **WHEN** the keys are not what the part is about
- **THEN** they are `inert`, so Tab goes past them

#### Scenario: Nothing may move

- **WHEN** the reader asked for less motion
- **THEN** the picture changes from one part to the next at once, and without a script the five parts are there to read with no empty box beside them

### Requirement: The Earth on the home page turns, with craft round it

The Earth on the first screen SHALL turn by itself, with a Dragon, the space station, Fram2 and a Starship on its way round it. The page SHALL end over the edge of one that turns the same way, with a Dragon and the space station. The ground and the craft MUST run at one speed, so that each keeps its real pace against the others. The ground is drawn 30 times a second, whatever the screen can show.

#### Scenario: Someone takes hold of it

- **WHEN** they drag the Earth or turn it with the arrow keys
- **THEN** the ground follows them, everything round it turns along, and once they let go it turns on from there

#### Scenario: Someone asked for less motion

- **WHEN** the page opens
- **THEN** one still picture shows the Earth with the craft in their places

#### Scenario: The screen has two or three dots to a px

- **WHEN** somebody gets to the end of the page
- **THEN** the edge of the Earth is drawn with every dot the screen has, and its coast is a sharp line

#### Scenario: Nobody can see it, or the machine is slow

- **WHEN** the Earth is out of the window
- **THEN** nothing is drawn, and with fewer than 40 pictures in a second the ground stands still for a while and the craft fly on

#### Scenario: The computer has no graphics card

- **WHEN** the browser lets the processor draw the ground
- **THEN** the ground stands still from the start, the craft fly round it, and it still follows a drag and the arrow keys

#### Scenario: The words beside it

- **WHEN** the window is wider than it is high
- **THEN** the title, the sentence and the buttons are clear of everything that flies round the Earth

### Requirement: The first screen of the home page pays for itself alone

The home page SHALL load the screens below its first one only after a scroll, a key or a pointer that moves.

#### Scenario: Nobody is there yet

- **WHEN** the page has loaded and nothing has been touched
- **THEN** no file with screens has been asked for, and the first sign of a person asks for it

### Requirement: The home page shows the measuring before the screen

The home page SHALL draw the orbit screen as lines with its measurements, and turn that drawing into the live screen while the reader scrolls. The drawing MUST be written from the real screen, so that the two match.

#### Scenario: Someone scrolls through it

- **WHEN** the section reaches the top of the window and the reader scrolls on
- **THEN** the parts of the drawing light up one after the other, and the live screen fades in over it at the same size and place

#### Scenario: The window is low

- **WHEN** the window is 640 px high or more
- **THEN** the whole drawing is in view while the section stands still, and in a lower window the section scrolls with the page

#### Scenario: Nothing may move

- **WHEN** the reader asked for less motion or has a narrow window
- **THEN** the finished screen is there from the start, and without a script the drawing is

### Requirement: The home page shows more than it says

A section of the home page SHALL have a name and something to look at, and MUST have no more than 32 words outside of screens, code and closed answers. No paragraph on it is longer than eight words.

#### Scenario: Someone wants to know what is in the system

- **WHEN** they read the home page from top to bottom
- **THEN** each part shows the thing itself, with a link to the page that explains it

#### Scenario: Someone uses what is on a card

- **WHEN** they press the stepper beside the gauge, a copy button or the mark of a framework
- **THEN** that control answers, and the rest of the card leads to its page

### Requirement: A docs page shows before it explains

A docs page SHALL keep to the number of words its place allows, and MUST NOT have a sentence under its title of more than 18 words or a paragraph of more than 24. Background stands in a part that is folded.

#### Scenario: Someone asks whether an element is the right one

- **WHEN** they read "When to use it" on its page
- **THEN** the element stands there as a picture with its use, beside each element to take instead and the case for it

#### Scenario: Someone follows a link to a folded part

- **WHEN** a link, the search or the list of contents leads to it
- **THEN** it opens and the page goes there

#### Scenario: Someone asks where a value was read

- **WHEN** they open the badge of a token
- **THEN** its source and the link to the photograph show under it

#### Scenario: The code of an example is long

- **WHEN** the code under an example has more than nine lines
- **THEN** it is cut in the ninth and scrolls, by touch, wheel and keys, and Copy takes all of it

### Requirement: An agent without the package gets the look in one file

The site SHALL serve `/DESIGN.md`, in Google's DESIGN.md format, with every value, rule and part that a screen needs in plain HTML and CSS. Its first lines MUST say that it is unofficial and that it doesn't describe spacex.com. The file is written from the tokens and the docs, and its parts MUST draw what the elements draw.

#### Scenario: An agent has this file and nothing else

- **WHEN** it is asked for a screen about something that isn't a spacecraft
- **THEN** it can build the frame, the bar, readouts, gauges, panels, commands and alerts without opening another page

#### Scenario: Someone takes the file from its page

- **WHEN** they press "Copy the file" or "Download"
- **THEN** they have all of it, the same as at `/DESIGN.md`

#### Scenario: A token changes

- **WHEN** a value in `src/tokens` changes and the file isn't written again
- **THEN** the unit tests fail

### Requirement: The page about the font draws a reader's own words in both fonts

The site SHALL have a page that names the font of SpaceX's website and the most likely font of Crew Dragon's displays, and shows both. Its field MUST draw the same words in both at one size. No other page SHALL load D-DIN, and its files MUST be the ones its makers published.

#### Scenario: Someone writes in the field

- **WHEN** a letter is added or taken away
- **THEN** both lines show the new words at once, as large as they fit on one line, and the address keeps them

#### Scenario: The field is empty

- **WHEN** nothing is in the field
- **THEN** both lines show a phase and a clock that stood on a real display

#### Scenario: A font lacks a letter

- **WHEN** the words hold an emoji, or a letter that D-DIN doesn't have
- **THEN** the line still shows it, and names it as drawn in another font

#### Scenario: One word of 200 letters

- **WHEN** it is written on a window 390 px wide
- **THEN** it breaks inside both lines, and nothing is wider than the window

### Requirement: A control of the site is a solid fill

A button, a field and a switch of the site SHALL be a solid fill in sentence case that stands out from what it lies on. It MUST have no line round it, except for the focus ring.

#### Scenario: A control lies on a gray ground

- **WHEN** a button or a switch is in a caption, a panel or a menu
- **THEN** its fill differs from that ground

#### Scenario: Someone uses the keyboard

- **WHEN** a control has the focus
- **THEN** a ring shows it

### Requirement: The home page has a cockpit you can use

The home page SHALL hold the cabin with three working displays and the whole row of keys. Three phases of the flight, launch, orbit and docking, put their screens on the displays. A command that is armed on a display MUST take the camera to the keys that answer it, and back once they have. What is too small to press MUST be `inert`: a display seen narrower than 1056 px and the keys in a picture narrower than 720 px. The camera goes there all the same.

#### Scenario: There is no graphics card

- **WHEN** the browser can't draw the cabin
- **THEN** the displays and the keys are there within two seconds and work, on a dark ground

#### Scenario: Someone sends a command

- **WHEN** they press "Far field pointing" on the left display and then Execute under it
- **THEN** the camera goes to the keys, the craft turns, and the camera goes back to the display

#### Scenario: Someone docks

- **WHEN** they press "Docking"
- **THEN** the center display is the docking, which flies itself until a control on it is touched

#### Scenario: Someone launches

- **WHEN** they press "Launch"
- **THEN** the center display is the way up, a few seconds before liftoff, and all three displays say the same time and the same state

#### Scenario: Someone passes by with the keyboard

- **WHEN** Tab reaches the cockpit
- **THEN** the first stop is a link that skips it

#### Scenario: Someone is on a phone

- **WHEN** a finger taps a display, where a button would be 12 px high
- **THEN** the camera goes to it and nothing on it can be pressed by accident, and the way back is a 44 px button

### Requirement: A launch can be watched and left

The page of the ascent screen SHALL open on the moment of its photograph, 2 minutes 14 seconds after liftoff, and fly on from there by itself. What happens when MUST follow the published timeline of Crew-2. It has a button each for liftoff, max Q, separation and orbit, and the escape handle, which works until the craft is in orbit.

#### Scenario: Someone jumps to a moment

- **WHEN** they press "Separation"
- **THEN** the screen is a few seconds before it, and the engines stop and the first stage falls away in front of them

#### Scenario: Someone pulls the handle on the way up

- **WHEN** the handle is pulled and turned before orbit
- **THEN** Dragon leaves the rocket with 3.3 g, the state and an alert say so, and it comes down under its parachutes

### Requirement: The hooks can be watched, and one can fail

The page of the mechanisms screen SHALL open on its photograph and go on by itself to an open nosecone and a docking. It has a button each for the seats, the nosecone, soft capture, hard capture, a failed switch and splashdown. What a motor moves MUST show its time on the way before it says yes. What a charge fires is there at once. The list on the left names every caution, and all the parts when someone asks for them.

#### Scenario: Someone watches a switch fail

- **WHEN** they press "Failed switch"
- **THEN** a hook turns amber, the list names it, the Mech item in the dock turns orange, and the umbilicals wait until the switch is checked

#### Scenario: Someone opens the screen during a docking in the cockpit

- **WHEN** the center display docks and another display shows the mechanisms
- **THEN** the hooks close as the docking counts them, and both displays say the same time

### Requirement: The pipes can be watched, and a stuck valve freed

The page of the propulsion screen SHALL open on its photograph and go on to a burn by itself. It has a button each for the burn, a stuck check valve, a leaking tank and an escape. Every part MUST be read out in the panel when it is pressed, and a valve MUST move only after Execute. What a person has moved, the moment leaves alone. Pressure MUST NOT rise from a lower one to a higher one.

#### Scenario: Someone frees the valve

- **WHEN** they press "Stuck check valve" and send three pulses to the regulator
- **THEN** the valve opens, the tanks fill, and the caution and the amber in the dock are gone

#### Scenario: Someone closes a valve

- **WHEN** they press an open valve, "Close valve" and Execute
- **THEN** the valve is striped on its way, then closed, and the button says "Open valve"

#### Scenario: Someone opens the pipes in the cockpit

- **WHEN** another display flies the craft
- **THEN** the pipes have its state and its time, and something flows in them while its thrusters fire

### Requirement: A screen shows what it was read from

The page of every finished screen SHALL name its photographs or film with a link to each, what was read from them, and what in the screen is our own. A screen that was measured MUST say how many parts were compared and how far off they are, and MUST have a switch between Live and Measured.

#### Scenario: Someone doubts a screen

- **WHEN** they press "Measured"
- **THEN** the screen stands as it was photographed, at the same size and place, with a ring where the photograph has each part, and pointing at a ring says how far off that part is

#### Scenario: Someone goes on with the flight

- **WHEN** they press "Live", a moment, a key or the handle under the screen
- **THEN** the rings are gone and the screen flies

#### Scenario: Nobody measured the screen

- **WHEN** the screen is the docking, the cockpit or the console
- **THEN** its page has no switch and claims no closeness

### Requirement: The cockpit has one craft

What flies the craft in the cockpit SHALL go on while no display shows it. Every display MUST have its time and its state from its first frame, and the time since liftoff when its liftoff is known.

#### Scenario: Someone looks at the globe during the docking

- **WHEN** they switch the center display to the orbit and back a while later
- **THEN** the docking is that much further along

### Requirement: The site works before its script does

Every page SHALL be plain HTML with its text, its examples and its links in it. With no script, or before it arrives, a reader MUST be able to read a page and follow every link. The page MUST hold the room of each live example until it has drawn.

#### Scenario: Only the page has arrived

- **WHEN** the HTML is there and no other file is
- **THEN** the words are on the screen in their place, in a font the device has, and they stay there when Lato arrives

#### Scenario: The connection is slow

- **WHEN** the script hasn't arrived yet
- **THEN** the text, the menu and the code are there, and nothing under an example moves when it draws

### Requirement: Each vehicle has a page, and one page has them all

The site SHALL have a page for Dragon, Falcon 9, Super Heavy and Starship, with the vehicle in three dimensions, its sizes and their sources. One page MUST show all of them on one line at one scale. A picture of each stands in its place until the model is there, and for good where there is no WebGL.

#### Scenario: Someone compares two heights

- **WHEN** they look at all vehicles side by side
- **THEN** each reaches as high as its own number says, against lines at every 25 meters

#### Scenario: Someone wants a view for a page of their own

- **WHEN** they pick a view, or turn the vehicle by hand
- **THEN** the code under it draws the vehicle the way it stands now

### Requirement: A page loads and runs only what it shows

A page SHALL load the elements that are on it and no others. While no display is in the window and nothing is being used, it MUST NOT ask for a single frame.

#### Scenario: A display scrolls out of the window

- **WHEN** a reader scrolls past a running screen
- **THEN** it stops, and goes on when it is back

### Requirement: A search engine finds one address for each page

Every page SHALL have a title and a description of its own, its address on the site, a place in the site map, and data that says what it is. An address that was once a page MUST lead to where its content is now.

#### Scenario: A link to the old site

- **WHEN** someone opens a page on `andreaskruszakin.github.io/SpaceX` or on `spacex-unofficial-design-system.vercel.app`
- **THEN** the same page on `spacexdesign.dev` opens

### Requirement: A search result says what the page is

The title of a page in a search result SHALL name its subject to somebody who has never seen the site, in at most 52 characters before the name of the system. It MUST NOT promise what the page doesn't show. The build stops at a title or a description that is missing, too long or the same on two pages.

#### Scenario: Someone looks for the cabin

- **WHEN** they read the result for the cockpit's page
- **THEN** it says "Crew Dragon cockpit and interior in 3D", and the cabin is the first thing on the page

#### Scenario: An agent reads a page

- **WHEN** a page is written from a Markdown file
- **THEN** its head names that file, so an agent can read it without the frame around it

### Requirement: Search engines hear about a changed page

After a merge, the search engines that take part in IndexNow SHALL be told the address of each page whose title, description or words changed, once the new page is live. A merge that changed none of them MUST NOT send any.

#### Scenario: A merge changes one pattern

- **WHEN** the site with the change is live
- **THEN** the address of that pattern is sent, and no other

#### Scenario: A search engine doesn't answer

- **WHEN** the addresses can't be sent
- **THEN** the same pages are sent after the next merge

### Requirement: Text follows the size a reader has set

What people read on a page SHALL grow with the text size of their browser. At twice the usual size nothing MUST be wider than the window.

#### Scenario: Someone reads with large text

- **WHEN** their browser's text size is 200% and they open the page of colors at 390 px wide
- **THEN** the words are twice as large and wrap inside the window

### Requirement: A dead link stops the build

The build SHALL fail when a link points to a page, a file or a heading that isn't there, and MUST name the page and the link.

#### Scenario: A heading is renamed

- **WHEN** another page still links to the old heading
- **THEN** the build stops and prints both
