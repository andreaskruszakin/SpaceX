# docs-site Specification

## Purpose

The website of the SpaceX Unofficial Design System. A person finds an element, tries it with their own values and takes the code away in the language they use, and an agent reads the same pages as text.

## Requirements

### Requirement: Every element has the same five pages

Each element SHALL have a page where it can be changed, a page of examples, a page of right and wrong uses, a page on accessibility, and its API, under one address and in that order. They MUST come from the element's Markdown file and its source, so the site has no text of its own about an element.

#### Scenario: Someone moves from one tab to the next

- **WHEN** a reader on `components/gauge` presses "Usage"
- **THEN** `components/gauge/usage` opens and the row of tabs stays where it was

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

### Requirement: What is too small to press is a picture

The console on the home page SHALL fly with its own buttons and keys where a finger or a pointer can hit them. Under 720 px wide it MUST be a picture with a name, and the buttons above it still move the camera from display to display.

#### Scenario: Someone taps the console on a phone

- **WHEN** a finger lands on its keys, which are 5 px wide there
- **THEN** nothing is sent, and a screen reader hears what the picture shows

### Requirement: The site works before its script does

Every page SHALL be plain HTML with its text, its examples and its links in it. With no script, or before it arrives, a reader MUST be able to read a page and follow every link. The page MUST hold the room of each live example until it has drawn.

#### Scenario: The connection is slow

- **WHEN** the styles have loaded and the script hasn't
- **THEN** the text, the menu and the code are there, and nothing under an example moves when it draws

### Requirement: A dead link stops the build

The build SHALL fail when a link points to a page, a file or a heading that isn't there, and MUST name the page and the link.

#### Scenario: A heading is renamed

- **WHEN** another page still links to the old heading
- **THEN** the build stops and prints both
