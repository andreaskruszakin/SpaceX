// The home page. One thing to a screen, as on spacex.com: the picture does the telling, and the words over it are its name. The order is a
// visit: the cockpit, an air leak on its screen, the drawing that screen came from, how close it is, and what there is to take home.
// A section has a name and no sentence under it. `site.spec.ts` counts the words, so a paragraph that creeps back in fails.
import { readFileSync } from 'node:fs';
import { code, verdict } from './code.mjs';
import { ICONS, NAME } from './shell.mjs';
import { lineUp } from './vehicles.mjs';

/** The marks of what it works with, from Simple Icons (CC0). */
export const MARKS = {
  'HTML': 'M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z',
  'React': 'M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38-.318-.184-.688-.277-1.092-.278zm-.005 1.09v.006c.225 0 .406.044.558.127.666.382.955 1.835.73 3.704-.054.46-.142.945-.25 1.44-.96-.236-2.006-.417-3.107-.534-.66-.905-1.345-1.727-2.035-2.447 1.592-1.48 3.087-2.292 4.105-2.295zm-9.77.02c1.012 0 2.514.808 4.11 2.28-.686.72-1.37 1.537-2.02 2.442-1.107.117-2.154.298-3.113.538-.112-.49-.195-.964-.254-1.42-.23-1.868.054-3.32.714-3.707.19-.09.4-.127.563-.132zm4.882 3.05c.455.468.91.992 1.36 1.564-.44-.02-.89-.034-1.345-.034-.46 0-.915.01-1.36.034.44-.572.895-1.096 1.345-1.565zM12 8.1c.74 0 1.477.034 2.202.093.406.582.802 1.203 1.183 1.86.372.64.71 1.29 1.018 1.946-.308.655-.646 1.31-1.013 1.95-.38.66-.773 1.288-1.18 1.87-.728.063-1.466.098-2.21.098-.74 0-1.477-.035-2.202-.093-.406-.582-.802-1.204-1.183-1.86-.372-.64-.71-1.29-1.018-1.946.303-.657.646-1.313 1.013-1.954.38-.66.773-1.286 1.18-1.868.728-.064 1.466-.098 2.21-.098zm-3.635.254c-.24.377-.48.763-.704 1.16-.225.39-.435.782-.635 1.174-.265-.656-.49-1.31-.676-1.947.64-.15 1.315-.283 2.015-.386zm7.26 0c.695.103 1.365.23 2.006.387-.18.632-.405 1.282-.66 1.933-.2-.39-.41-.783-.64-1.174-.225-.392-.465-.774-.705-1.146zm3.063.675c.484.15.944.317 1.375.498 1.732.74 2.852 1.708 2.852 2.476-.005.768-1.125 1.74-2.857 2.475-.42.18-.88.342-1.355.493-.28-.958-.646-1.956-1.1-2.98.45-1.017.81-2.01 1.085-2.964zm-13.395.004c.278.96.645 1.957 1.1 2.98-.45 1.017-.812 2.01-1.086 2.964-.484-.15-.944-.318-1.37-.5-1.732-.737-2.852-1.706-2.852-2.474 0-.768 1.12-1.742 2.852-2.476.42-.18.88-.342 1.356-.494zm11.678 4.28c.265.657.49 1.312.676 1.948-.64.157-1.316.29-2.016.39.24-.375.48-.762.705-1.158.225-.39.435-.788.636-1.18zm-9.945.02c.2.392.41.783.64 1.175.23.39.465.772.705 1.143-.695-.102-1.365-.23-2.006-.386.18-.63.406-1.282.66-1.933zM17.92 16.32c.112.493.2.968.254 1.423.23 1.868-.054 3.32-.714 3.708-.147.09-.338.128-.563.128-1.012 0-2.514-.807-4.11-2.28.686-.72 1.37-1.536 2.02-2.44 1.107-.118 2.154-.3 3.113-.54zm-11.83.01c.96.234 2.006.415 3.107.532.66.905 1.345 1.727 2.035 2.446-1.595 1.483-3.092 2.295-4.11 2.295-.22-.005-.406-.05-.553-.132-.666-.38-.955-1.834-.73-3.703.054-.46.142-.944.25-1.438zm4.56.64c.44.02.89.034 1.345.034.46 0 .915-.01 1.36-.034-.44.572-.895 1.095-1.345 1.565-.455-.47-.91-.993-1.36-1.565z',
  'Vue': 'M24,1.61H14.06L12,5.16,9.94,1.61H0L12,22.39ZM12,14.08,5.16,2.23H9.59L12,6.41l2.41-4.18h4.43Z',
  'Tailwind CSS': 'M12.001,4.8c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 C13.666,10.618,15.027,12,18.001,12c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C16.337,6.182,14.976,4.8,12.001,4.8z M6.001,12c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 c1.177,1.194,2.538,2.576,5.512,2.576c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C10.337,13.382,8.976,12,6.001,12z',
};
const go = () => `<span class="go">${ICONS.right}</span>`;

const DRAFT = readFileSync(new URL('draft.svg', import.meta.url), 'utf8').trim();

export const INSTALL = 'npm install spacex-unofficial-design-system';

/** The gauge from the air leak, as somebody would write it. */
const GAUGE = '<spx-gauge label="Cabin pressure" value="14.7" unit="psia" min="13" max="19" caution-low="14.1" warning-low="13.55"></spx-gauge>';

// A slow line can take seconds to bring the cockpit. A press on one of its buttons counts from the start, and the cockpit opens there.
const PICK = `document.currentScript.parentElement.addEventListener('click',({target,currentTarget:root})=>{const on=target.closest('button[data-phase]');if(!on||'ready'in root.dataset)return;root.dataset.phase=on.dataset.phase;for(const each of on.parentElement.children)each.ariaPressed=each===on})`;

/** The HTML of a screen without its styles. Those stand on the page once, under the first screen, so its words don't wait for them. */
export const bare = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, '').trim();

/** What the pressure is at each part of the air leak, and what the crew calls it. The line under a number runs from 13 to 15 psia, with a tick at each limit. */
const LEAK = [['14.7', 'Normal'], ['14.0', 'Caution'], ['13.5', 'Warning'], ['13.3', 'Depress response', 'Warning'], ['14.7', 'Normal']];
/** The questions that stand on this page. The rest are on theirs. */
export const ASKED = 4;

export const home = ({ base, meta, results, screens, questions, cabin }) => {
  const plain = (name) => bare(screens.find((item) => item.name === name).html);
  const styles = [...new Set(screens.flatMap(({ html }) => [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((match) => match[1])))].join('');
  const tile = ({ href, title, count = '', picture, wide = false }) => `<li class="tile${wide ? ' wider' : ''}"><div class="picture"${wide ? '' : ' aria-hidden="true"'}>${picture}</div><a href="${base}/${href}/"><b>${title}</b>${count ? `<span>${count}</span>` : ''}${go()}</a></li>`;
  const swatches = ['rate', 'nominal', 'caution', 'warning', 'text', 'line-strong', 'raised', 'surface', 'canvas'].map((key) => `<i style="background:${meta.tokens.color[key].value}"></i>`).join('');
  const number = (value, words, unit = '') => `<li><b>${value}${unit ? `<small>${unit}</small>` : ''}</b><p>${words}</p></li>`;
  const pressure = ([value, words, level = words]) => `<li data-level="${level.toLowerCase()}"><h3><b>${value}<small>psia</small></b><span class="limits spx-dark" aria-hidden="true" style="--at:${((value - 13) * 50).toFixed(0)}%"></span><span>${words}</span></h3></li>`;

  return `<section class="intro wide">
  <div class="earth" data-earth><spx-globe turnable latitude="24" longitude="-38" tilt="-13.9" inclination="51.64" node="-96" along="40" near="120" ahead="360" sun-latitude="8" sun-longitude="-70" tag="A2"></spx-globe></div>
  <div>
    <h1>${NAME}</h1>
    <p>Crew Dragon's flight displays as web components</p>
    <div class="acts"><a class="button first" href="${base}/developing/introduction/">Get started</a><a class="button" href="${base}/components/introduction/">Components</a></div>
  </div>
</section>

<style>${styles}</style>
<section class="flight wide" data-cabin="${cabin}" aria-labelledby="cockpit">
  <a class="skip" href="#leak">Skip the cockpit</a>
  <div class="flight-top">
    <h2 id="cockpit">Cockpit</h2>
    <div class="picks"><div class="pick" role="group" aria-label="What the craft is doing"><button type="button" data-phase="launch" aria-pressed="false">Launch</button><button type="button" data-phase="coast" aria-pressed="true">In orbit</button><button type="button" data-phase="docking" aria-pressed="false">Docking</button></div><div class="pick" role="group" aria-label="Colors of the displays"><button type="button" data-mode-to="" aria-pressed="true">Dark</button><button type="button" data-mode-to="white" aria-pressed="false">White</button></div></div>
  </div>
  <script>${PICK}</script>
  <div class="window spx-dark"></div>
</section>

<section class="leak wide" data-leak aria-labelledby="leak">
  <div class="opening"><h2 id="leak">Simulated air leak</h2></div>
  <div class="scene spx-dark" role="group" aria-label="The vehicle screen, and the keys under it"></div>
  <ol>${LEAK.map(pressure).join('')}</ol>
</section>

<section class="draft wide" data-draft aria-labelledby="draft">
  <div>
    <h2 id="draft">Measured from photographs</h2>
    <div class="sheet">${DRAFT}<div class="real spx-dark" role="img" aria-label="The orbit screen of Crew Dragon"></div></div>
  </div>
</section>

<section class="flown wide" aria-labelledby="flown">
  <picture><source media="(max-width: 700px)" srcset="${base}/photos/crew-dragon-resilience-phone.webp" width="900" height="1227"><img src="${base}/photos/crew-dragon-resilience.webp" width="1920" height="1078" loading="lazy" alt="Crew Dragon Resilience over white clouds with its nose open, a few minutes from the space station"></picture>
  <div>
    <h2 id="flown">How close it is</h2>
    ${results ? `<ul class="numbers">${number(results.all.mean, 'off on average', 'px')}${number(results.all.worst, 'off at the worst', 'px')}${number(results.all.parts, 'parts compared')}</ul>` : ''}
    <a class="button first" href="${base}/evidence/closeness/">Evidence</a>
  </div>
  <p class="credit"><a href="https://images.nasa.gov/details/iss064e004635">Photo: NASA</a></p>
</section>

<section class="fleet" data-fleet aria-labelledby="fleet">
  <div><h2 id="fleet">Vehicles</h2><a class="button" href="${base}/vehicles/introduction/">All vehicles</a></div>
  ${lineUp(base)}
</section>

<section class="inside" aria-labelledby="inside"><h2 id="inside">What's inside</h2><ul class="tiles">
  ${tile({ href: 'components/introduction', title: 'Components', count: meta.elements.length, picture: `<div class="some spx spx-dark" inert><spx-attitude-ball pitch="12" yaw="-48" roll="14" pitch-error="-1" yaw-error="8"></spx-attitude-ball><spx-gauge label="PPO2" unit="psia" value="2.69" max="5" caution-low="2.8" warning-low="2.4"></spx-gauge><spx-docking-ring state="latched" hooks="7"></spx-docking-ring><spx-stepper label="Intercom" value="9" min="-30" max="12" unit="dB" signed></spx-stepper></div>` })}
  ${tile({ href: 'templates/introduction', title: 'Templates', count: screens.length, picture: `<div class="face whole spx-dark" inert>${plain('vehicle')}</div>` })}
  ${tile({ href: 'patterns/introduction', title: 'Patterns', picture: `<div class="some two spx spx-dark" inert><spx-button kind="command">Far field pointing</spx-button><spx-keys label="Answer" columns="2" lip="red"><spx-key label="Cancel" icon="cancel"></spx-key><spx-key label="Execute" icon="execute"></spx-key></spx-keys></div>` })}
  ${tile({ href: 'tokens/introduction', title: 'Tokens', count: Object.values(meta.tokens).reduce((sum, group) => sum + Object.keys(group).length, 0), picture: `<div class="swatchboard">${swatches}</div>` })}
  ${tile({ href: 'must-know/accessibility', title: 'Accessibility', picture: `<div class="some states spx spx-dark" inert><spx-status state="running" seconds="1377"></spx-status><spx-alert status="caution" acknowledged>Cabin temperature high</spx-alert><spx-alert status="warning" acknowledged>Cabin pressure low</spx-alert></div>` })}
  ${tile({ href: 'news/changelog', title: 'Release notes', picture: `<p class="huge">${meta.version.split('.').slice(0, 2).join('.')}</p>` })}
</ul></section>

<section class="use" aria-labelledby="use"><h2 id="use">Put it on your page</h2><ul class="tiles">
  ${tile({ href: 'components/gauge', title: 'Gauge', wide: true, picture: `<div class="trial"><div class="stage spx spx-dark" data-trial>${GAUGE}<spx-stepper label="Pressure" value="14.7" min="13.3" max="16.1" step="0.35" unit="psia"></spx-stepper></div>${code(GAUGE, 'html')}</div>` })}
  ${tile({ href: 'agents/introduction', title: 'Agents', wide: true, picture: `<div class="talk">${code('npx spacex-unofficial-design-system check src', 'sh')}<ul>${[['wrong', 'danger'], ['right', 'halt']].map(([kind, value]) => `<li class="${kind}"><span class="verdict">${verdict(kind)}<span class="hush">${kind}:</span></span>${code(`<spx-button kind="${value}">`, 'html', '')}</li>`).join('')}</ul></div>` })}
  ${tile({ href: 'developing/introduction', title: 'Frameworks', wide: true, picture: `<ul class="frameworks">${[['developing/html', 'HTML'], ['developing/react', 'React'], ['developing/vue', 'Vue'], ['developing/tailwind', 'Tailwind CSS']].map(([href, words]) => `<li><a href="${base}/${href}/"><svg class="solid" viewBox="0 0 24 24" aria-hidden="true"><path d="${MARKS[words]}"/></svg>${words}</a></li>`).join('')}</ul>` })}
</ul></section>

<section class="faq" aria-labelledby="faq">
  <div><h2 id="faq">Questions</h2><a class="button" href="${base}/help/questions/">All questions</a></div>
  ${questions.slice(0, ASKED).map(({ title, html }) => `<details name="faq"><summary>${title}${ICONS.down}</summary><div>${html}</div></details>`).join('')}
</section>

<section class="last wide spx-dark" aria-labelledby="last">
  <div class="earth" data-below></div>
  <div><h2 class="line" id="last">${INSTALL.replace(/\S+$/, '<span>$&</span>')}</h2><div class="acts"><button class="button first" type="button" data-copy="${INSTALL}">Copy</button><a class="button" href="${base}/developing/introduction/">Get started</a></div></div>
</section>`;
};
