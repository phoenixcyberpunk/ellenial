// Checks that every Ellenial app still carries an unchanged copy of the shared files.
//
// Why: the ☰ settings sheet, the "?" help sheet and the theme switch are the same files in every
// app. Each app keeps its own copy (an app may only run scripts from its own address, and must
// work offline), so nothing stops one copy from quietly being edited on its own. This check does.
//
// How it works: the originals live in this repo, in site/. For each app below, the check reads
// the app's copy straight from GitHub (the apps are public) and compares it with the original,
// byte for byte. Any difference, or a file that can't be read, fails the check, and GitHub
// e-mails the owner.
//
// Run it by hand:  node ops/check-shared-copies.mjs
// To change a shared file: edit it in site/, copy it unchanged into every app listed here.
// A new app that uses the shared files gets a line in APPS.
import { readFileSync } from 'node:fs';

const OWNER = 'phoenixcyberpunk';
const ORIGINALS_REPO = 'ellenial';
const ORIGINALS_FOLDER = 'site';

const THEME = ['ellenial-theme.js'];
const SETTINGS = ['ellenial-settings.js', 'ellenial-settings.css'];
const HELP = ['ellenial-help.js', 'ellenial-help.css'];

// `folder` is where the app keeps the files ('' = the top of the repo).
const APPS = [
  { repo: 'ellenial-bingo', folder: '', files: [...THEME, ...SETTINGS, ...HELP] },
  { repo: 'ellenial-luncheon', folder: '', files: [...THEME, ...SETTINGS] },
  { repo: 'ellenial-maps', folder: 'site', files: [...THEME, ...SETTINGS] },
  { repo: 'ellenial-party-games', folder: '', files: [...THEME, ...SETTINGS, ...HELP] },
  { repo: 'ellenial-poll', folder: '', files: [...THEME, ...SETTINGS, ...HELP] },
  { repo: 'ellenial-present', folder: '', files: [...THEME, ...SETTINGS, ...HELP] },
  { repo: 'ellenial-puzzles', folder: '', files: [...THEME, ...SETTINGS, ...HELP] },
  { repo: 'ellenial-quiz', folder: '', files: [...THEME, ...SETTINGS, ...HELP] },
  { repo: 'ellenial-split', folder: 'public', files: [...THEME, ...SETTINGS] },
  { repo: 'ellenial-weather', folder: '', files: [...THEME, ...SETTINGS] },
];

// Files shared by a few apps whose original lives in one of them, not here.
const OTHER_PAIRS = [
  {
    file: 'qr.js',
    original: { repo: 'ellenial-bingo', folder: '' },
    copies: [{ repo: 'ellenial-party-games', folder: '' }],
  },
];

function addressOf(repo, folder, file) {
  const path = folder ? `${folder}/${file}` : file;
  return `https://raw.githubusercontent.com/${OWNER}/${repo}/main/${path}`;
}

// Returns the file's text, or null when it can't be read (missing, renamed, GitHub down).
async function readFromGitHub(repo, folder, file) {
  try {
    const answer = await fetch(addressOf(repo, folder, file), { cache: 'no-store' });
    return answer.ok ? await answer.text() : null;
  } catch {
    return null;
  }
}

function describe(repo, folder, file) {
  return `${repo}/${folder ? folder + '/' : ''}${file}`;
}

async function compare(originalText, originalName, copy, file, problems) {
  const copyText = await readFromGitHub(copy.repo, copy.folder, file);
  const name = describe(copy.repo, copy.folder, file);
  if (copyText === null) problems.push(`${name}: could not be read`);
  else if (copyText !== originalText) problems.push(`${name}: differs from ${originalName}`);
}

const problems = [];
let checked = 0;

for (const app of APPS) {
  for (const file of app.files) {
    const originalText = readFileSync(`${ORIGINALS_FOLDER}/${file}`, 'utf8');
    const originalName = describe(ORIGINALS_REPO, ORIGINALS_FOLDER, file);
    await compare(originalText, originalName, app, file, problems);
    checked += 1;
  }
}

for (const pair of OTHER_PAIRS) {
  const originalName = describe(pair.original.repo, pair.original.folder, pair.file);
  const originalText = await readFromGitHub(pair.original.repo, pair.original.folder, pair.file);
  if (originalText === null) {
    problems.push(`${originalName}: could not be read`);
    continue;
  }
  for (const copy of pair.copies) {
    await compare(originalText, originalName, copy, pair.file, problems);
    checked += 1;
  }
}

if (problems.length) {
  console.error(`${problems.length} of ${checked} shared copies need a look:`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log(`All ${checked} shared copies match their original.`);
