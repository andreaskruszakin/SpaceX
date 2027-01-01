# Accessibility

Made for gloves, a visor and a hurry. Most rules come from NASA-STD-3001 and are stricter than WCAG.

## What every element does

- **Keyboard.** Tab reaches every control, and focus shows.
- **State in words.** A warning is read out as "warning", so nobody has to see red.
- **Contrast.** Text measures 6 to 1 or more. WCAG asks for 4.5.
- **Gloves.** A target is 60 display px or more, and 44 px or more on a phone.
- **Less motion.** When someone asks for it, nothing flashes, glides or fades. Every state still shows.
- **Pictures.** A globe reads out where the craft is, and a model its name.

<details>
<summary>Keys, models and choices that are off</summary>

Each control answers the keys its role has. They are listed under Accessibility on the page of a component.

What can be turned by hand can be turned with the arrow keys. With less motion, a vehicle you turn stops where your finger leaves it. With `measures`, a model reads out its size.

A choice that is off measures 4.5 to 1 on the ground of a screen.

</details>

## How it is tested

| Check | How | When |
| --- | --- | --- |
| Roles, names, contrast | axe-core over every example and every page of these docs | Each change, in Chromium, Firefox and WebKit |
| Keyboard | Scripts that press Tab, arrows, Enter, Space and Escape | Each change, in all three |
| What is read out | The names and live messages the browser gives to a screen reader | Each change, in all three |
| Target size | Every button measured, on a phone as well | Each change |
| Contrast of tokens | Every text color on every ground | Each change |

## What nobody has checked

- **Screen readers.** No person has used it with VoiceOver, NVDA or JAWS yet.
- **Safari.** Nobody has tried it there. The tests use WebKit on Linux.
- **A whole screen on a phone.** `spx-display` scales down, and its words with it. Show single elements.

Does something not work for you? [Open an issue](https://github.com/andreaskruszakin/SpaceX/issues/new?template=bug.yml).
