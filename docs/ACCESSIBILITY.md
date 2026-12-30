# Accessibility

A flight display is read in a hurry, with gloves on and through a visor. What helps there helps everywhere, so most of these rules come from NASA-STD-3001 and are stricter than WCAG.

## What every element does

- **It works from the keyboard.** Tab reaches every control, focus shows, and each one answers the keys its role has. The accessibility tab of a component lists them.
- **It has a name and says its state in words.** A warning is read out as "warning", so nobody depends on seeing red.
- **Its text measures 6 to 1 or more** on the ground of a screen, where WCAG asks for 4.5. A choice that is off measures 4.5.
- **It can be pressed with a glove.** A target is 60 display px or more, and 44 px or more on a phone.
- **It stands still when someone asks for less motion.** Nothing flashes, glides or fades then, and every state still shows. A vehicle you turn stops where your finger leaves it.
- **A picture says what it shows.** A globe reads out where the craft is, and a model its name and, with `measures`, its size. What can be turned by hand can be turned with the arrow keys.

## How it is tested

| Check | How | When |
| --- | --- | --- |
| Roles, names, contrast | axe-core over every example and every page of these docs | Each change, in Chromium, Firefox and WebKit |
| Keyboard | Scripts that press Tab, arrows, Enter, Space and Escape | Each change, in all three |
| What is read out | The names and live messages the browser gives to a screen reader | Each change, in all three |
| Target size | Every button measured, on a phone as well | Each change |
| Contrast of tokens | Every text color on every ground | Each change |

## What nobody has checked

- **No person has used it with VoiceOver, NVDA or JAWS yet.** The browser says the right words to them in our tests, and that isn't the same as a person getting through a task.
- **Nobody has tried it in Safari itself.** The tests use WebKit on Linux.
- **A whole screen is small on a phone.** `spx-display` scales like a picture, so its words do too. Show single elements there.

Found something that doesn't work for you? [Open an issue](https://github.com/andreaskruszakin/SpaceX/issues/new?template=bug.yml).
