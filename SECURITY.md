# Security

Please report a security problem through
[the private form](https://github.com/andreaskruszakin/spacex-unofficial-design-system/security/advisories/new) and not in a public issue. Say what it
reaches, how to reproduce it, and which version you have. One person looks after this, so give it a few days.

The newest release gets the fixes. Older ones don't.

## Never fly it

This package draws screens. It was read from photographs, and nobody who works on spacecraft has checked it. Don't put it between a
person and anything that can hurt them: a vehicle, a machine, a patient.

`<spx-button kind="command">` waits for a second press before it sends its event. That guards against a slip of the hand. It is no
interlock, and your server still has to decide whether a command is allowed.

## What the package trusts

- **The page it runs on.** Attributes and slots are text and elements, never HTML from a string. If you pass it markup from a
  stranger, that markup goes through your framework first.
- **The files you name.** `npx spacex-unofficial-design-system check` reads the files you give it and writes nothing. `npx spacex-unofficial-design-system init` writes
  `AGENTS.md` and `.mcp.json` in the folder you run it in and nothing else.
- **Nothing on the network.** No component, command or tool sends or fetches anything. The fonts and the Earth load from the
  package's own folder.

So these are bugs we want to hear about: a value that ends up as markup, a request to anywhere, a file written outside those two,
and a command that is sent by one press.
