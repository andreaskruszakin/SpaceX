# Security

Report a security problem through [the private form](https://github.com/andreaskruszakin/SpaceX/security/advisories/new). Don't open a public issue.

## What to send

Say what it reaches, how to reproduce it, and which version you have. One person looks after this, so give it a few days.

The newest release gets the fixes. Older ones don't.

## Never fly it

Don't put it between a person and anything that can hurt them: a vehicle, a machine, a patient.

It was read from photographs, and nobody who works on spacecraft has checked it.

A command takes two presses, against a slip of the hand. It is no interlock. Your server still decides what is allowed.

## What the package trusts

- **The page it runs on.** Attributes and slots are text and elements, never HTML from a string.
- **Your framework.** Pass a stranger's markup through it before it gets here.
- **The files you name.** `npx spacex-unofficial-design-system check` reads them and writes nothing.
- **Two files.** `npx spacex-unofficial-design-system init` writes `AGENTS.md` and `.mcp.json` in the folder you run it in.
- **No network.** Nothing is sent or fetched. The fonts and the Earth load from the package's own folder.

Tell us when you see one of these:

- A value that ends up as markup
- A request to anywhere
- A file written outside those two
- A command that is sent by one press
