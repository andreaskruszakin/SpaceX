# Words

The reader is wearing a helmet, has two other things to watch, and may read your sentence aloud over a radio.

## Labels

- Name the quantity: "Altitude", "Splashdown time". Never "Value" or "Info".
- One to three words. A label that wraps is a sentence.
- Write it in ordinary case. The component sets the capitals.

## Buttons

The verb, then what it acts on: "Initiate suit leak check", "Halt suit leak check". A pair keeps the same words after the verb, so the difference is the first thing read. Never "OK", "Submit" or "Yes".

```html
<!-- Correct -->
<spx-button kind="halt">Halt suit leak check</spx-button>

<!-- Incorrect: stop what? -->
<spx-button kind="halt">Stop</spx-button>
```

## Steps

- One action per step. "And" in a step usually means two steps.
- Start with the verb: Verify, Monitor, Close, Report.
- Name the thing exactly as it is written on the screen or the key: "Select FAR FIELD POINTING".
- When a step depends on something, the condition comes first: "After ground GO for deorbit, verify entry is enabled".

## Notes

`caution` can damage something or spoil a result, `warning` can hurt someone, `note` helps. Say what to do and what happens otherwise: "Keep still for the last 15 seconds, or the pressure reading is wrong and the check starts over."

## Alerts

The system, then what it is doing: "Loop A flow low", "Cabin temperature high". Four words are enough. No "error", no "please", no exclamation mark. The color and the glyph already say how bad it is.

## Numbers

- A unit on every number, a zero before a decimal point: 0.6°, never .6.
- The same count of decimals for one quantity everywhere. 393.3 on one screen and 393 on another looks like two readings.
- `T−` before an event, `T+` after it.
- A value that stopped updating gets `stale`. Never leave the last number standing as if it were live.
- Attitude is P, Y, R in degrees. Rates are degrees a minute in the Forward View, `°/m`.

## Borrowed words

The example screens use words from the photographs, with "ground" and "the craft" where the originals name SpaceX and Dragon. Do the same in anything you publish. The names are trademarks, and this project has no right to lend them to you.
