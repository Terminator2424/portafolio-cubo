import { GITHUB_USER, PROFILE, FALLBACK_PROJECTS, FEATURED, EXCLUDE, TOP_PROJECTS, SKILLS, HIDE_SKILLS } from './profile';
import { MAX_PROJECTS, shapeFor } from './shape';
import { OVERRIDES } from './systems';
import { classify, detectTech, findGif, findShots, mergeSkills, prettyTitle } from './insights';
import LOCAL_GIFS from './local-gifs.json';

const REVALIDATE = process.env.GITHUB_TOKEN ? 600 : 3600;
const MAX_SYSTEMS = 11;

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const destacados = FEATURED.map(norm);
const excluidos = EXCLUDE.map(norm);
const posicion = (name) => destacados.indexOf(norm(name));

const placeholder = (i) => ({
  id: `soon-${i}`,
  name: 'Próximamente',
  description: 'Un nuevo proyecto está en camino. Mientras tanto, mira mi perfil completo en GitHub.',
  language: 'Soon',
  topics: [],
  url: `https://github.com/${GITHUB_USER}`,
  stars: 0,
  placeholder: true,
});

// Primero los destacados (en el orden de FEATURED); después los repos más grandes.
function ordenar(list) {
  return list.sort((a, b) => {
    const pa = posicion(a.name);
    const pb = posicion(b.name);
    if (pa !== -1 || pb !== -1) {
      if (pa === -1) return 1;
      if (pb === -1) return -1;
      return pa - pb;
    }
    return (b.size || 0) - (a.size || 0);
  });
}

async function pedir(url, tipo = 'text') {
  try {
    const headers = {};
    if (url.startsWith('https://api.github.com')) {
      headers.Accept = 'application/vnd.github+json';
      if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }
    let res = await fetch(url, { headers, next: { revalidate: REVALIDATE }, signal: AbortSignal.timeout(6000) });
    if (res.status === 401 && headers.Authorization) {
      delete headers.Authorization;
      res = await fetch(url, { headers, next: { revalidate: REVALIDATE }, signal: AbortSignal.timeout(6000) });
    }
    if (!res.ok) return null;
    return tipo === 'json' ? await res.json() : await res.text();
  } catch {
    return null;
  }
}

// README + lenguajes de un repo (en paralelo y con caché de 1 hora)
async function enriquecer(r) {
  const branch = r.default_branch || 'HEAD';
  const raw = `https://raw.githubusercontent.com/${GITHUB_USER}/${r.name}/${branch}`;
  const [md, bytes] = await Promise.all([
    pedir(`${raw}/README.md`),
    pedir(`https://api.github.com/repos/${GITHUB_USER}/${r.name}/languages`, 'json'),
  ]);
  let readme = md;
  for (const n of ['Readme.md', 'readme.md', 'README.MD', 'README']) {
    if (readme != null) break;
    readme = await pedir(`${raw}/${n}`);
  }
  readme = readme ?? '';
  const total = Object.values(bytes || {}).reduce((a, b) => a + b, 0) || 1;
  const langs = Object.entries(bytes || {})
    .map(([name, n]) => ({ name, pct: (n / total) * 100 }))
    .sort((a, b) => b.pct - a.pct);
  return { readme, langs, gif: findGif(readme, GITHUB_USER, r.name, branch), shots: findShots(readme, GITHUB_USER, r.name, branch) };
}

const DIAS = 86400000;
// "En desarrollo" por topic (wip / en-desarrollo); "Activo" si hubo push en los últimos 30 días.
function estado(b) {
  const t = (b.topics || []).map((x) => x.toLowerCase());
  if (t.some((x) => ['wip', 'en-desarrollo', 'in-progress', 'en-progreso'].includes(x))) return 'En desarrollo';
  if (b.archived) return 'Archivado';
  if (b.pushed && Date.now() - new Date(b.pushed).getTime() < 30 * DIAS) return 'Activo';
  return null;
}
function armar(base, x) {
  const topics = base.topics || [];
  const langNames = x.langs.map((l) => l.name);
  const meta = [base.name, base.description, topics.join(' ')].join(' ').toLowerCase();
  const readme = x.readme.toLowerCase();
  const { art, kind } = classify(`${meta} ${langNames.join(' ').toLowerCase()}`, readme);
  const top = x.langs.filter((l) => l.pct >= 5).slice(0, 2).map((l) => l.name);
  const tags = [...new Set([...(top.length ? top : [base.language]), ...topics])]
    .filter((t) => t && t !== 'Code' && t !== 'Soon')
    .slice(0, 4);
  return { p: { ...base, gif: LOCAL_GIFS[norm(base.name)] || x.gif, shots: x.shots || [], art, kind, tags, status: estado(base), languages: x.langs.filter((l) => l.pct >= 3).slice(0, 5).map((l) => ({ name: l.name, pct: Math.round(l.pct) })) }, tech: detectTech(meta, readme, x.langs) };
}

const paraCubo = ({ id, name, description, language, topics, url, homepage, stars, featured, gif, status, languages, descEn, shots }) => ({
  id, name, description, language, topics, url, homepage, stars, featured, gif, status, languages, descEn, shots,
});

// Una tarjeta por cada repo público (sin tarjetas manuales). OVERRIDES en lib/systems.js ajusta detalles.
function armarSistemas(all) {
  return all.slice(0, MAX_SYSTEMS).map((p) => ({
    title: prettyTitle(p.name),
    kind: p.kind,
    description: p.description,
    tags: p.tags,
    image: null,
    art: p.art,
    repo: p.url,
    gif: p.gif || null,
    shots: p.shots || [],
    featured: posicion(p.name) === 0,
    status: p.status || null,
    descEn: p.descEn || null,
    ...(OVERRIDES[norm(p.name)] || {}),
  }));
}

// Traduce al inglés una descripción (gratis y sin clave). Se guarda 7 días; si falla, queda en español.
async function traducir(texto) {
  if (!texto) return null;
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(texto.slice(0, 450))}&langpair=es|en&de=${encodeURIComponent(PROFILE.contact.email)}`;
    const res = await fetch(url, { next: { revalidate: 604800 }, signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    const j = await res.json();
    const out = j?.responseData?.translatedText;
    if (Number(j?.responseStatus) !== 200 || !out || /MYMEMORY|INVALID|QUERY LENGTH|PLEASE SELECT/i.test(out)) return null;
    return out.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  } catch {
    return null;
  }
}
function ordenarSkills(groups, uso, ocultas) {
  return groups
    .map((g) => {
      const items = g.items.filter((s) => !ocultas.includes(norm(s))).sort((a, b) => (uso[b] || 0) - (uso[a] || 0));
      return { group: g.group, items, counts: Object.fromEntries(items.filter((s) => uso[s]).map((s) => [s, uso[s]])) };
    })
    .filter((g) => g.items.length > 0);
}
export async function getPortfolioData() {
  let items = [];
  let source = 'github';

  try {
    const data = await pedir(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=100`, 'json');
    if (!Array.isArray(data)) throw new Error('GitHub no devolvió la lista de repos');

    const repos = data.filter(
      (r) =>
        !r.private &&
        !r.fork &&
        r.description &&
        r.name.toLowerCase() !== GITHUB_USER.toLowerCase() &&
        !excluidos.includes(norm(r.name))
    );

    items = await Promise.all(
      repos.map(async (r) => {
        const base = {
          id: String(r.id),
          name: r.name,
          description: r.description,
          language: r.language || 'Code',
          topics: r.topics || [],
          url: r.html_url,
          homepage: /^https?:\/\//i.test(r.homepage || '') ? r.homepage : null,
          stars: r.stargazers_count || 0,
          size: r.size || 0,
          pushed: r.pushed_at || null,
          archived: !!r.archived,
          featured: posicion(r.name) !== -1,
        };
        const x = await enriquecer(r).catch(() => ({ readme: '', langs: [], gif: null }));
        return armar(base, x);
      })
    );
  } catch (err) {
    console.error('[getPortfolioData] falló la API de GitHub:', err.message);
  }

  if (items.length === 0) {
    source = 'fallback';
    items = FALLBACK_PROJECTS.map((p) =>
      armar({ ...p, featured: posicion(p.name) !== -1 }, { readme: '', langs: [], gif: null })
    );
  }

  const all = ordenar(items.map((i) => i.p));
  await Promise.all(all.slice(0, 12).map(async (p) => { p.descEn = await traducir(p.description); }));
  const projects = all.slice(0, Math.min(TOP_PROJECTS, MAX_PROJECTS)).map(paraCubo);

  // Completa hasta las caras de la forma que toca (6, 8, 12 o 20)
  const faces = shapeFor(projects.length).faces;
  let i = 0;
  while (projects.length < faces) projects.push(placeholder(i++));

  const ocultas = HIDE_SKILLS.map(norm);
  const found = new Map(items.flatMap((it) => it.tech).filter(([l]) => !ocultas.includes(norm(l))));
  const uso = {};
  items.forEach((it) => it.tech.forEach(([l]) => { uso[l] = (uso[l] || 0) + 1; }));
  const reciente = items
    .map((it) => it.p)
    .filter((p) => p.pushed)
    .sort((a, b) => new Date(b.pushed) - new Date(a.pushed))[0];
  const latest = reciente ? { name: prettyTitle(reciente.name), url: reciente.url, pushed: reciente.pushed } : null;
  const skills = source === 'github' ? ordenarSkills(mergeSkills(SKILLS, found), uso, ocultas) : SKILLS;

  return { projects, source, systems: armarSistemas(all), skills, latest };
}