# docs-site Specification

## Purpose

The website of the SpaceX Unofficial Design System. A person finds an element, tries it with their own values and takes the code away in the language they use, and an agent reads the same pages as text.

## Requirements

### Requirement: Every element has the same five pages

Each element SHALL have a page where it can be changed, a page of examples, a page of right and wrong uses, a page on accessibility, and its API, under one address and in that order. They MUST come from the element's Markdown file and its source, so the site has no text of its own about an element.

#### Scenario: Someone moves from one tab to the next

- **WHEN** a reader on `components/gauge` presses "Usage"
- **THEN** `components/gauge/usage` opens, and the row of tabs and the title stay where they were, whether or not the settings stand beside them

#### Scenario: An attribute is renamed in the source

- **WHEN** the site is built after the change
- **THEN** the API page and the settings show the new name, and the build fails if an example still uses the old one

### Requirement: A setting changes the element and its code together

The first page of an element SHALL show one of it, with a control for each attribute. Changing one MUST change the live element and the code under it at once, and the code MUST be what a person would write by hand: no default values and no empty attributes.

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

#### Scenario: The index can't be loaded

- **WHEN** the connection drops before the index arrives
- **THEN** the panel says the search couldn't load and gives a button to try again

### Requirement: The menu and the settings make room for the page

The menu and the settings SHALL each open and close from the header. On a window of 1280 px or more both stand beside the page. Below that the settings take the menu's place, and below 1000 px each opens over the page. Nothing MUST ever be wider than the window.

#### Scenario: On a phone

- **WHEN** a reader opens the settings of an element at 390 px wide
- **THEN** they come up from the bottom and the element stays in view above them

### Requirement: The site is drawn with the system it documents

The site SHALL use this system for its own pages: its typeface, the strip on top, the bar below, the frame around them, and its white mode where the reader's system is light or its flight colors where that is dark. It MUST take every color from the tokens. The SpaceX logo stands in the header with the word "Unofficial" beside it.

#### Scenario: A color is corrected

- **WHEN** a token's white value changes and the site is built
- **THEN** the pages show the new color with nothing edited in the site

#### Scenario: The reader's system turns dark

- **WHEN** it does so while a page is open
- **THEN** the page and the bar of the browser turn dark with it, and every word still measures 4.5 to 1 or more

#### Scenario: Someone wonders whose site it is

- **WHEN** they read the header, the title of the tab or the foot of any page
- **THEN** each says that it is unofficial, and the foot names the person who made it with a link to their site

### Requirement: Words on a photograph can be read

Words that stand on a photograph SHALL be white in both modes, and MUST measure 4.5 to 1 or more against the lightest pixel behind them at every width.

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

The live elements SHALL be dark at first, as they are on the craft. A setting MUST turn all of them white, on every page, until the reader turns it back.

#### Scenario: Someone prefers white

- **WHEN** they pick "White" under Displays and open another page
- **THEN** its elements are white from the first frame, with no flash of the dark ones

### Requirement: The home page shows the measuring before the screen

The home page SHALL draw the orbit screen as lines with its measurements, and turn that drawing into the live screen while the reader scrolls. The drawing MUST be written from the real screen, so that the two match.

#### Scenario: Someone scrolls through it

- **WHEN** the section reaches the top of the window and the reader scrolls on
- **THEN** the measurements light up one after the other, and the live screen fades in over the drawing at the same size and place

#### Scenario: The window is low

- **WHEN** the window is 640 px high or more
- **THEN** every measurement is in view while the section stands still, and in a lower window the section scrolls with the page

#### Scenario: Nothing may move

- **WHEN** the reader asked for less motion or has a narrow window
- **THEN** the finished screen stands beside its measurements from the start, and without a script the drawing does

### Requirement: What is too small to press is a picture

The console on the home page SHALL fly with its own buttons and keys where a finger or a pointer can hit them. From the whole console only the keys can be pressed, and a display can once the camera stands at it. Under 1240 px wide all of it MUST be a picture with a name, and the buttons above it still move the camera from display to display.

#### Scenario: Someone presses a display from the whole console

- **WHEN** a pointer or a finger lands on one of the three
- **THEN** the camera goes to it, and nothing on it is pressed

#### Scenario: Someone passes by with the keyboard

- **WHEN** Tab reaches the console
- **THEN** the first stop is a link that skips it

#### Scenario: Someone taps the console on a phone

- **WHEN** a finger lands on its keys, which are 5 px wide there
- **THEN** nothing is sent, and a screen reader hears what the picture shows

### Requirement: The site works before its script does

Every page SHALL be plain HTML with its text, its examples and its links in it. With no script, or before it arrives, a reader MUST be able to read a page and follow every link. The page MUST hold the room of each live example until it has drawn.

#### Scenario: The connection is slow

- **WHEN** the styles have loaded and the script hasn't
- **THEN** the text, the menu and the code are there, and nothing under an example moves when it draws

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
