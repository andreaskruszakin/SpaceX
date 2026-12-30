// The home page, in the order of Porsche Design System's: the name beside something large, what it is, where to start,
// what is inside, why use it, and the questions people ask. The live console is ours.
import { code } from './code.mjs';
import { ICONS, NAME, REPO } from './shell.mjs';

/** The marks of what it works with, from Simple Icons (CC0). */
const MARKS = {
  'HTML': 'M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z',
  'React': 'M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38-.318-.184-.688-.277-1.092-.278zm-.005 1.09v.006c.225 0 .406.044.558.127.666.382.955 1.835.73 3.704-.054.46-.142.945-.25 1.44-.96-.236-2.006-.417-3.107-.534-.66-.905-1.345-1.727-2.035-2.447 1.592-1.48 3.087-2.292 4.105-2.295zm-9.77.02c1.012 0 2.514.808 4.11 2.28-.686.72-1.37 1.537-2.02 2.442-1.107.117-2.154.298-3.113.538-.112-.49-.195-.964-.254-1.42-.23-1.868.054-3.32.714-3.707.19-.09.4-.127.563-.132zm4.882 3.05c.455.468.91.992 1.36 1.564-.44-.02-.89-.034-1.345-.034-.46 0-.915.01-1.36.034.44-.572.895-1.096 1.345-1.565zM12 8.1c.74 0 1.477.034 2.202.093.406.582.802 1.203 1.183 1.86.372.64.71 1.29 1.018 1.946-.308.655-.646 1.31-1.013 1.95-.38.66-.773 1.288-1.18 1.87-.728.063-1.466.098-2.21.098-.74 0-1.477-.035-2.202-.093-.406-.582-.802-1.204-1.183-1.86-.372-.64-.71-1.29-1.018-1.946.303-.657.646-1.313 1.013-1.954.38-.66.773-1.286 1.18-1.868.728-.064 1.466-.098 2.21-.098zm-3.635.254c-.24.377-.48.763-.704 1.16-.225.39-.435.782-.635 1.174-.265-.656-.49-1.31-.676-1.947.64-.15 1.315-.283 2.015-.386zm7.26 0c.695.103 1.365.23 2.006.387-.18.632-.405 1.282-.66 1.933-.2-.39-.41-.783-.64-1.174-.225-.392-.465-.774-.705-1.146zm3.063.675c.484.15.944.317 1.375.498 1.732.74 2.852 1.708 2.852 2.476-.005.768-1.125 1.74-2.857 2.475-.42.18-.88.342-1.355.493-.28-.958-.646-1.956-1.1-2.98.45-1.017.81-2.01 1.085-2.964zm-13.395.004c.278.96.645 1.957 1.1 2.98-.45 1.017-.812 2.01-1.086 2.964-.484-.15-.944-.318-1.37-.5-1.732-.737-2.852-1.706-2.852-2.474 0-.768 1.12-1.742 2.852-2.476.42-.18.88-.342 1.356-.494zm11.678 4.28c.265.657.49 1.312.676 1.948-.64.157-1.316.29-2.016.39.24-.375.48-.762.705-1.158.225-.39.435-.788.636-1.18zm-9.945.02c.2.392.41.783.64 1.175.23.39.465.772.705 1.143-.695-.102-1.365-.23-2.006-.386.18-.63.406-1.282.66-1.933zM17.92 16.32c.112.493.2.968.254 1.423.23 1.868-.054 3.32-.714 3.708-.147.09-.338.128-.563.128-1.012 0-2.514-.807-4.11-2.28.686-.72 1.37-1.536 2.02-2.44 1.107-.118 2.154-.3 3.113-.54zm-11.83.01c.96.234 2.006.415 3.107.532.66.905 1.345 1.727 2.035 2.446-1.595 1.483-3.092 2.295-4.11 2.295-.22-.005-.406-.05-.553-.132-.666-.38-.955-1.834-.73-3.703.054-.46.142-.944.25-1.438zm4.56.64c.44.02.89.034 1.345.034.46 0 .915-.01 1.36-.034-.44.572-.895 1.095-1.345 1.565-.455-.47-.91-.993-1.36-1.565z',
  'Vue': 'M24,1.61H14.06L12,5.16,9.94,1.61H0L12,22.39ZM12,14.08,5.16,2.23H9.59L12,6.41l2.41-4.18h4.43Z',
  'Tailwind CSS': 'M12.001,4.8c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 C13.666,10.618,15.027,12,18.001,12c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C16.337,6.182,14.976,4.8,12.001,4.8z M6.001,12c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 c1.177,1.194,2.538,2.576,5.512,2.576c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C10.337,13.382,8.976,12,6.001,12z',
};
const go = (words) => `<span class="go">${ICONS.right}</span>${words ? `<span class="hush">${words}</span>` : ''}`;

/** The package is a file on a release until it is on npm. */
export const installLine = (version) => `npm install ${REPO}/releases/download/v${version}/spacex-unofficial-design-system-${version}.tgz`;

export const home = ({ base, meta, results, screens, questions, small }) => {
  const install = installLine(meta.version);
  const screen = (name) => screens.find((item) => item.name === name).html;
  const plain = (name) => screen(name).replace(/<style>[\s\S]*?<\/style>/g, '').trim();
  const styles = [...new Set(screens.flatMap(({ html }) => [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((match) => match[1])))].join('');
  const tile = ({ href, title, words, picture, kind = '' }) => `<li class="tile ${kind}"><div class="picture" aria-hidden="true">${picture}</div><a href="${href}"><b>${title}</b><span>${words}</span>${go()}</a></li>`;
  const start = (href, title, icon) => `<a class="start" href="${base}/${href}/"><span class="glyph spx"><spx-icon name="${icon}"></spx-icon></span><b>${title}</b>${go()}</a>`;
  const benefit = (label, words, picture, link) => `<li class="benefit"><div class="picture">${picture}</div><div><h3>${label}</h3><p>${words}</p>${link ? `<p><a href="${base}/${link[0]}/">${link[1]}</a></p>` : ''}</div></li>`;
  const swatches = ['rate', 'nominal', 'caution', 'warning', 'text', 'line-strong', 'raised', 'surface', 'canvas'].map((key) => `<i style="background:${meta.tokens.color[key].value}"></i>`).join('');
  const readings = [['size', 'readout'], ['shape', 'chamfer'], ['color', 'rate'], ['line', 'frame']]
    .map(([category, key]) => {
      const token = meta.tokens[category][key];
      return `<li><b>${category} ${key.replaceAll('-', ' ')}</b><span>${token.value}${category === 'color' ? '' : ' px'}</span><i class="basis ${token.basis}">${token.basis[0].toUpperCase()}${token.basis.slice(1)}</i></li>`;
    })
    .join('');

  return `<style>${styles}</style>
<section class="intro">
  <h1>${NAME.replace(' Unofficial ', ' <span>Unofficial</span> ')}</h1>
  <div class="earth" data-earth><spx-globe turnable latitude="24" longitude="-38" tilt="-13.9" inclination="51.64" node="-96" along="40" near="120" ahead="360" sun-latitude="8" sun-longitude="-70" tag="A2" events='[{"at":48}]'></spx-globe></div>
  <div class="note"><div><b>Release notes</b><p>What changed in ${meta.version}</p></div><a href="${base}/news/changelog/">${go(`Release notes for ${meta.version}`)}</a></div>
</section>

<section class="about">
  <p>The flight displays of Crew Dragon, rebuilt from photographs as ${meta.elements.length} web components. Every color, size and line names its source, and the docs are written so a person or an agent can build from them.</p>
  <p class="soft">A fan project under Apache 2.0. SpaceX didn't make it and isn't connected to it. Report a fault or ask for a component in the <a href="${REPO}/issues">issues</a>.</p>
</section>

<section class="starts" aria-label="Where to start">${start('designing/introduction', 'Start designing', 'orbit')}${start('developing/introduction', 'Start coding', 'procedures')}</section>

<section class="flight" data-cabin aria-labelledby="console">
  <div class="flight-top"><h2 id="console">The whole console</h2><div class="pick" role="group" aria-label="Where to look"><button type="button" data-look="console" aria-pressed="true">Console</button><button type="button" data-look="left" aria-pressed="false">Left</button><button type="button" data-look="center" aria-pressed="false">Center</button><button type="button" data-look="right" aria-pressed="false">Right</button></div></div>
  <div class="window">${plain('console')}</div>
  ${['orbit', 'forward-view', 'vehicle', 'procedure', 'audio', 'cabin'].map((name) => `<template data-screen="${name}">${plain(name)}</template>`).join('')}
</section>

<section aria-label="What is inside"><ul class="tiles">
  ${tile({ href: `${base}/components/introduction/`, title: 'Components', words: `${meta.elements.length} elements, from a gauge to a globe`, picture: `<div class="some spx" inert><spx-attitude-ball pitch="12" yaw="-48" roll="14" pitch-error="-1" yaw-error="8"></spx-attitude-ball><spx-gauge label="PPO2" unit="psia" value="2.69" max="5" caution-low="2.8" warning-low="2.4"></spx-gauge><spx-docking-ring state="latched" hooks="7"></spx-docking-ring><spx-stepper label="Intercom" value="9" min="-30" max="12" unit="dB" signed></spx-stepper></div>` })}
  ${tile({ href: `${base}/tokens/introduction/`, title: 'Tokens', words: `${Object.values(meta.tokens).reduce((sum, group) => sum + Object.keys(group).length, 0)} values and where each was read`, picture: `<div class="swatchboard">${swatches}</div>` })}
  ${tile({ href: `${base}/patterns/introduction/`, title: 'Patterns', words: 'Commands, alerts, procedures and time', picture: `<div class="some two spx" inert><spx-button kind="command">Far field pointing</spx-button><spx-keys label="Answer" columns="2" lip="red"><spx-key label="Cancel" icon="cancel"></spx-key><spx-key label="Execute" icon="execute"></spx-key></spx-keys></div>` })}
  ${tile({ href: `${base}/templates/introduction/`, title: 'Templates', words: `${screens.length} finished screens to start from`, picture: `<div class="face whole" inert>${plain('vehicle')}</div>` })}
  ${tile({ href: `${base}/news/changelog/`, title: 'Release notes', words: 'What changed, and why', picture: `<p class="huge">v${meta.version.split('.').slice(0, 2).join('.')}</p>` })}
  ${tile({ href: `${base}/evidence/closeness/`, title: 'Evidence', words: 'Every reading, over the live screens', picture: results ? `<p class="huge">${results.all.mean}<small>px off</small></p>` : '' })}
  ${tile({ kind: 'long', href: `${base}/must-know/accessibility/`, title: 'Accessibility', words: 'A state has a shape and a word as well as a color', picture: `<div class="some states spx" inert><spx-status state="running" seconds="1377"></spx-status><spx-alert status="caution" acknowledged>Cabin temperature high</spx-alert><spx-alert status="warning" acknowledged>Cabin pressure low</spx-alert></div>` })}
</ul></section>

<section class="benefits" aria-labelledby="benefits">
  <h2 id="benefits">Benefits</h2>
  <p class="soft">What you get that a dark theme wouldn't give you.</p>
  <ul>
    ${benefit('Color means something', 'The number stays white. Take the cabin under 13.9 psia and the arc around it turns yellow, and under 12 it turns red. Both times an alert says what is wrong in words, so the color is never alone.', '<div class="stage spx" data-trial><spx-gauge label="Cabin pressure" unit="psia" value="14.7" min="0" max="20" caution-low="13.9" warning-low="12"></spx-gauge><spx-stepper label="Trim" value="14.7" min="8" max="20" step="0.7" unit="psia"></spx-stepper><div class="alerts"></div></div>', ['designing/color', 'How color works'])}
    ${benefit('A command takes two presses', 'A finger on the screen arms it. A finger on a key sends it. SpaceX puts Execute and Cancel on the panel under the displays, because one touch can be an accident.', '<div class="stage spx" data-pair><spx-button kind="command">Far field pointing</spx-button><spx-keys label="Answer" columns="2" lip="red"><spx-key label="Cancel" icon="cancel" action="cancel"></spx-key><spx-key label="Execute" icon="execute" action="execute"></spx-key></spx-keys><p class="log" role="status">Nothing is waiting.</p></div>', ['patterns/command', 'How a command works'])}
    ${benefit('Every value has a source', `${results ? `We compared ${results.all.parts} words, glyphs and edges on seven screens with the photographs. They are ${results.all.mean} px off on average, on a display 1920 px wide.` : 'Positions, sizes and colors were read from photographs.'} A guess says that it is one.`, `<ul class="proof">${readings}</ul>`, ['evidence/closeness', 'See the readings'])}
    ${benefit('Your agent can read all of it', 'One command tells the agents in a project how the system works. They look an element up before they write it, and a checker catches an attribute that doesn\'t exist.', `<div class="talk">${code('npx spacex-unofficial-design-system check src', 'sh')}<p>src/cabin.html:4:7 kind="danger" doesn't exist on &lt;spx-button&gt;. It takes outline, command, halt, pill.</p></div>`, ['agents/introduction', 'Set it up'])}
    ${benefit('Works where you already work', 'Web components run in plain HTML, React 19, Vue and every other framework. TypeScript knows each attribute, and Tailwind gets the tokens as a theme.', `<ul class="frameworks">${[['developing/html', 'HTML'], ['developing/react', 'React'], ['developing/vue', 'Vue'], ['developing/tailwind', 'Tailwind CSS']].map(([href, words]) => `<li><a href="${base}/${href}/"><svg class="solid" viewBox="0 0 24 24" aria-hidden="true"><path d="${MARKS[words]}"/></svg>${words}</a></li>`).join('')}</ul>`, ['developing/speed', 'How fast it loads'])}
  </ul>
</section>

<section class="faq" aria-labelledby="faq">
  <h2 id="faq">Questions people ask</h2>
  ${questions.map(({ title, html }) => `<details name="faq"><summary>${title}${ICONS.down}</summary><div>${html}</div></details>`).join('')}
</section>

<section class="last" aria-labelledby="last">
  <spx-display label="Get started"><div class="ready"><p>Ready</p><h2 id="last">Build a screen</h2><spx-button data-copy="${install}">Copy the install line</spx-button></div></spx-display>
</section>`;
};
