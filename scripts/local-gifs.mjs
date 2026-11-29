// Antes de dev/build: lista los GIF de public/systems y detecta si existe public/cv.pdf
import { existsSync, readdirSync, writeFileSync } from 'node:fs';

const dir = 'public/systems';
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const map = {};
if (existsSync(dir)) {
  for (const f of readdirSync(dir)) {
    if (/\.gif$/i.test(f)) map[norm(f.replace(/\.gif$/i, ''))] = `/systems/${f}`;
  }
}
writeFileSync('lib/local-gifs.json', JSON.stringify(map, null, 2));
writeFileSync('lib/site-flags.json', JSON.stringify({ cv: existsSync('public/cv.pdf') }, null, 2));
console.log('GIFs locales:', Object.keys(map).length, '| CV:', existsSync('public/cv.pdf'));