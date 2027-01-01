import { live } from './parts.mjs';

const figure = (html) => `<figure class="figure">${html}</figure>`;
/** A view that fills its stage to the edge. */
const full = (html) => figure(`<div class="stage spx spx-dark" style="min-height:0;padding:0;aspect-ratio:16/9"><div style="width:100%;height:100%">${html}</div></div>`);
/** The same thing on both grounds, side by side, or under each other on a phone. */
const both = (html, height) =>
  figure(`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:8px">${['dark', 'white'].map((mode) => `<div class="stage spx spx-${mode}" style="flex-direction:column;flex-wrap:nowrap;min-height:${height}px;--spx-u:0.75px${mode === 'white' ? ';box-shadow:inset 0 0 0 1px var(--line)' : ''}">${html}</div>`).join('')}</div>`);

const modes = both('<spx-gauge label="Cabin" unit="psia" value="14.70" max="20" caution-low="13.9" warning-low="12"></spx-gauge><spx-button>Cabin light</spx-button>', 300);

/** An element, and what the browser gives a screen reader for it, word for word. */
const SPOKEN = [
  ['<spx-alert status="warning" time="14:31:09">Cabin temperature high</spx-alert>', 'Warning, Cabin temperature high, 14:31:09, press to acknowledge'],
  ['<spx-gauge label="Cabin" unit="psia" value="11.8" max="20" caution-low="13.9" warning-low="12"></spx-gauge>', 'Cabin, 11.80 psia, warning'],
  ['<spx-level label="Battery 1" value="27" caution="30" warning="10"></spx-level>', 'Battery 1, 27%, caution'],
];
const spoken = figure(`<div class="stage spx spx-dark" style="display:grid;grid-template-columns:minmax(0,1fr);gap:40px;--spx-u:0.75px">${SPOKEN.map(([html, words]) => `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));align-items:center;gap:16px 40px"><div style="display:grid;justify-items:center">${html}</div><p style="font-size:18px;line-height:1.5">"${words}"</p></div>`).join('')}</div><figcaption>In quotes, what a screen reader gets.</figcaption>`);

const craft = '<div style="width:100%;height:280px"><spx-model name="dragon" yaw="-30" pitch="14"></spx-model></div>';
const cockpit = `<spx-cockpit>
<spx-display slot="left" label="Attitude"><spx-forward-view pitch="4" yaw="-12" roll="3" style="margin-inline:auto"></spx-forward-view></spx-display>
<spx-display slot="center" label="Cabin" floor><div style="display:flex;justify-content:center;align-items:center;height:100%;gap:calc(40 * var(--spx-u));transform:scale(2.6)"><spx-gauge label="Cabin" unit="psia" value="14.70" max="20" caution-low="13.9" warning-low="12"></spx-gauge><spx-gauge label="CO2" unit="mmHg" value="0.07" max="5"></spx-gauge></div></spx-display>
<spx-display slot="right" label="Orbit"><spx-globe></spx-globe></spx-display>
<div slot="keys" style="display:flex;justify-content:center;gap:calc(12 * var(--spx-u))"><spx-keys label="Answer" columns="2" lip="red" mark="Answer"><spx-key label="Cancel" icon="cancel" action="cancel"></spx-key><spx-key label="Execute" icon="execute" action="execute"></spx-key></spx-keys></div>
</spx-cockpit>`;
const seats = '<spx-seats label="Audio for" value="2"><spx-seat value="1" label="Seat 1"></spx-seat><spx-seat value="2" label="Seat 2" occupant="Commander"></spx-seat><spx-seat value="3" label="Seat 3" occupant="Pilot"></spx-seat><spx-seat value="4" label="Seat 4"></spx-seat></spx-seats>';

export default {
  'developing/html': { 'dark-or-white': modes },
  'developing/bundler': { 'the-vehicles': live('<div style="width:100%;height:100%"><spx-model name="dragon" yaw="-30" pitch="14" turnable></spx-model></div>', { height: 340 }) },
  'help/questions': {
    'what-font-does-spacex-use': live('<p style="font-size:clamp(22px,4cqi,44px);line-height:1.3;text-align:center">Crew Dragon 0123456789</p>', { height: 160 }),
    'is-there-a-light-theme': modes,
  },
  'must-know/accessibility': { 'what-every-element-does': spoken },
  'must-know/security': { 'never-fly-it': figure('<div class="stage spx spx-dark" style="--spx-u:0.75px"><spx-button kind="command">Initiate suit leak check</spx-button><spx-keys label="Answer" columns="2" lip="red"><spx-key label="Cancel" icon="cancel" action="cancel"></spx-key><spx-key label="Execute" icon="execute" action="execute"></spx-key></spx-keys></div>') },
  'vehicles/introduction': {
    'the-light': both(craft, 340),
    'the-cockpit': full(cockpit),
    'the-docking-port': full('<spx-docking-camera range="4.44" marks="guides"></spx-docking-camera>'),
    'the-seat': live(seats, { height: 400, unit: 0.55 }),
  },
};
