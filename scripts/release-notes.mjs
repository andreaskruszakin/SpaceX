// Prints the notes of a GitHub release from the version's entry in docs/CHANGELOG.md, so the two can't disagree.
//
//   node scripts/release-notes.mjs 0.1.0
//
// An entry opens with its date and a sentence on what the version is about. Without them the release stops here.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const REPO = 'https://github.com/andreaskruszakin/SpaceX';
const DATE = /^\d{1,2} (?:January|February|March|April|May|June|July|August|September|October|November|December) \d{4}$/;

/** A version that isn't on npm installs from the file of its GitHub release, which holds the same package. */
export const releaseNotes = (changelog, version, npm = process.env.NPM_PUBLISH === 'yes') => {
  const entry = changelog.split(/^## /m).find((part) => part.split('\n')[0] === version)?.slice(version.length);
  if (!entry?.trim()) throw new Error(`docs/CHANGELOG.md has no entry for ${version}`);
  const [date, about, ...lists] = entry.trim().split(/\n{2,}/);
  if (!DATE.test(date)) throw new Error(`the entry for ${version} opens with its date, such as 29 December 2026`);
  if (!about || /^[#-]/.test(about)) throw new Error(`the entry for ${version} says in a sentence what it is about, under its date`);
  return `${about}

\`\`\`sh
npm install ${npm ? `spacex-unofficial-design-system@${version}` : `${REPO}/releases/download/v${version}/spacex-unofficial-design-system-${version}.tgz`}
\`\`\`

${lists.join('\n\n').replace(/^### (.+)$/gm, '**$1**').replace(/\]\((?!https:)/g, `](${REPO}/blob/v${version}/docs/`)}

[Get started](${REPO}/blob/v${version}/docs/START.md) | [Where the values come from](${REPO}/blob/v${version}/docs/EVIDENCE.md) | [Every change](${REPO}/blob/main/docs/CHANGELOG.md)

Unofficial. SpaceX and NASA did not make this and are not connected with it.
`;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) process.stdout.write(releaseNotes(readFileSync(new URL('../docs/CHANGELOG.md', import.meta.url), 'utf8'), process.argv[2]));
