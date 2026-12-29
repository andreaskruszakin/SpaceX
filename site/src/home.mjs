// The home page: the console first, then the three ideas behind it, then how to start.
const INSTALL = 'npm install https://github.com/andreaskruszakin/quietdark/releases/download/v0.1.0/quietdark-0.1.0.tgz';

const WALL = [
  ['gauge', '<qd-gauge label="PPO2" unit="psia" value="2.69" max="5" caution-low="2.8" warning-low="2.4"></qd-gauge>'],
  ['attitude-ball', '<qd-attitude-ball pitch="12" yaw="-48" roll="14" pitch-error="-1" yaw-error="8"></qd-attitude-ball>'],
  ['thrusters', '<qd-thrusters firing="f2 b1 b2"></qd-thrusters>'],
  ['docking-ring', '<qd-docking-ring state="latched" hooks="7"></qd-docking-ring>'],
  ['stepper', '<qd-stepper label="Intercom" value="9" min="-30" max="12" unit="dB" signed></qd-stepper>'],
  ['clock', '<qd-clock label="Splashdown time" seconds="-5091" running></qd-clock>'],
  ['options', '<qd-options label="Cabin" value="high"><qd-option value="high">High</qd-option><qd-option value="low">Low</qd-option><qd-option value="off">Off</qd-option></qd-options>'],
  ['level', '<div style="width:260px"><qd-level label="Battery 1 charge" value="98"></qd-level><qd-level label="Battery 2 charge" value="41"></qd-level></div>'],
  ['signal', '<qd-signal label="SPX"><qd-pass label="GND" seconds="387" left="0.96"></qd-pass><qd-pass label="TDRS" seconds="205" left="0.5"></qd-pass></qd-signal>'],
  ['keys', '<qd-keys label="Displays" columns="2"><qd-key label="Display 1" icon="screen" lamp="blue"></qd-key><qd-key label="Display 2" icon="screen"></qd-key></qd-keys>'],
];

export const home = ({ base, meta, results, screens, code }) => {
  const screen = (name) => screens.find((item) => item.name === name).html;
  const markup = (name) => screen(name).replace(/<style>[\s\S]*?<\/style>/g, '').trim();
  const styles = screens.map(({ html }) => [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((match) => match[1])).flat();
  const consoleHtml = screen('console').replace(/<style>[\s\S]*?<\/style>/g, '');
  return `<style>${[...new Set(styles)].join('')}</style>
<section class="hero s-wrap">
  <h1>The flight displays of Crew Dragon, as web components</h1>
  <div><p class="lead">An unofficial design system, rebuilt from photographs. ${meta.elements.length} elements, the photograph behind every value, and docs that a person and an agent can both build from.</p>
  <p class="acts"><a class="button first" href="${base}/start">Get started</a><a class="button" href="${base}/components">See the components</a></p></div>
</section>
<section class="flight" data-cabin aria-label="The console">
  <div class="pick" role="group" aria-label="Where to look"><button type="button" data-look="console" aria-pressed="true">Console</button><button type="button" data-look="left" aria-pressed="false">Left<span> display</span></button><button type="button" data-look="center" aria-pressed="false">Center<span> display</span></button><button type="button" data-look="right" aria-pressed="false">Right<span> display</span></button></div>
  <div class="window">${consoleHtml}</div>
  ${['orbit', 'forward-view', 'vehicle', 'procedure', 'audio', 'cabin'].map((name) => `<template data-screen="${name}">${markup(name)}</template>`).join('')}
</section>

<section class="idea s-wrap">
  <div><h2>Color means something is happening</h2><p>A value that is fine is white. Take the cabin below 13.9 psia and it turns yellow. Below 12 it turns red, and an alert says why.</p><p><a href="${base}/design/color">How color works</a></p></div>
  <div class="stage qd" data-trial><qd-gauge label="Cabin pressure" unit="psia" value="14.7" min="0" max="20" caution-low="13.9" warning-low="12"></qd-gauge><qd-stepper label="Trim" value="14.7" min="8" max="20" step="0.7" unit="psia"></qd-stepper><div class="alerts"></div></div>
</section>

<section class="idea flip s-wrap">
  <div><h2>A command takes two presses</h2><p>A finger on the screen arms it. A finger on a key sends it. SpaceX puts Execute and Cancel on the panel under the displays. One touch can be an accident. Two rarely are.</p><p><a href="${base}/design/commands">How commands work</a></p></div>
  <div class="stage qd" data-pair><qd-button kind="command">Far field pointing</qd-button><qd-keys label="Answer" columns="2" lip="red"><qd-key label="Cancel" icon="cancel" action="cancel"></qd-key><qd-key label="Execute" icon="execute" action="execute"></qd-key></qd-keys><p class="log" role="status">Nothing is waiting.</p></div>
</section>

<section class="idea s-wrap">
  <div><h2>Every value names its photograph</h2><p>${results ? `We measured ${results.all.readings} positions on three screens against the photographs. They are off by ${results.all.mean} px on average, on a display 1920 px wide.` : 'Positions, sizes and colors were read from photographs.'} What glare hid is marked as a judgement, and what nobody has photographed is marked as ours.</p><p><a href="${base}/evidence">See the readings</a></p></div>
  <ul class="proof">
    ${[['size', 'readout'], ['shape', 'chamfer'], ['color', 'rate'], ['motion', 'flash-slow']].map(([category, key]) => {
      const token = meta.tokens[category][key];
      return `<li><b>--qd-${category}-${key}</b><span>${token.value}</span><p>${token.evidence}</p><i class="basis ${token.basis}">${token.basis[0].toUpperCase()}${token.basis.slice(1)}</i></li>`;
    }).join('')}
  </ul>
</section>

<section class="wall qd" aria-label="A few of the elements"><ul>${WALL.map(([slug, html]) => `<li><div>${html}</div><a href="${base}/components/${slug}">${meta.pages.find((page) => page.slug === slug).title}</a></li>`).join('')}</ul></section>

<section class="idea s-wrap">
  <div><h2>Your agent can read all of it</h2><p>One command tells the agents in a project how the system works. They look an element up before they write it, start from a finished screen, and check what they wrote.</p><p><a href="${base}/start#with-an-agent">Set it up</a></p></div>
  <div class="talk">${code('npx quietdark init', 'sh')}<p>Made AGENTS.md<br>Added the quietdark server to .mcp.json</p>${code('npx quietdark check src', 'sh')}<p>src/cabin.html:4:7 kind="danger" doesn't exist on &lt;qd-button&gt;. It takes outline, command, halt, pill.</p></div>
</section>

<section class="end"><qd-display label="Get started" plain><div class="go"><p>Ready</p><h2>Build a screen</h2><div class="line"><span>${INSTALL}</span></div><qd-button data-copy="${INSTALL}">Copy the install line</qd-button></div></qd-display></section>`;
};
