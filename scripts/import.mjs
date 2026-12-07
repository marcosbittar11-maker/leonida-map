// Importa o snapshot do Open GTA 6 Map (fbritoferreira/gta6, CC BY 4.0) numa revisão FIXA.
//
// Uso:
//   node scripts/import.mjs <sha> --stage   → baixa, normaliza e grava em data/staging/ (não toca no catálogo publicado)
//                                             e imprime o diff contra public/data/catalog.json.
//   node scripts/import.mjs <sha>           → mesmo processo, gravando public/data/catalog.json.
//   node scripts/import.mjs                 → usa `defaultRevision` (a última revisão validada).
//   --from <pasta>                          → lê locations/places/categories/labels/removed.json de uma pasta local.
// Depois de importar: node scripts/reconcile.mjs (aliases contra os complementos) e node scripts/audit.mjs.
// Idempotente: a mesma revisão e o mesmo catálogo anterior geram o mesmo resultado.
import { mkdir, readFile, writeFile, rename } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { prepareCatalog } from './normalize.mjs';

const repo = 'fbritoferreira/gta6';
// Atualizado em 07/12/2026 depois do staging, da reconciliação e dos testes (ver audit/LOCATIONS-2026-12-07.md).
export const defaultRevision = '670dc19f8178ce6590ea9966b48f90c1c239465e';
const args = process.argv.slice(2);
const flag = name => args.includes(name);
const option = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const revision = args.find(arg => /^[a-f0-9]{40}$/i.test(arg)) ?? defaultRevision;
if (args.some(arg => /^[a-f0-9]{7,39}$/i.test(arg))) throw new Error('Use o SHA completo da revisão.');
const stage = flag('--stage'), from = option('--from');
const base = 'https://raw.githubusercontent.com/' + repo + '/' + revision + '/public/';
const publicDir = new URL('../public/data/', import.meta.url);
const dir = stage ? new URL('../data/staging/', import.meta.url) : publicDir;
await mkdir(dir, { recursive: true });
const hashes = {};
const previous = await readFile(new URL('catalog.json', publicDir), 'utf8').then(JSON.parse).catch(error => {
  if (error.code !== 'ENOENT') throw error;
  return { aliases: {}, points: [] };
});
const names = ['locations', 'places', 'categories', 'labels', 'removed'];
const inputs = Object.fromEntries(await Promise.all(names.map(async name => {
  const content = await fetchBytes('data/' + name + '.json');
  hashes[name] = createHash('sha256').update(content).digest('hex');
  return [name, JSON.parse(content)];
})));

// IDs retirados pela fonte com sobrevivente declarado ("Duplicate of X", "now X") viram aliases: conclusões e favoritos migram.
const removedAliases = {};
const known = new Set([...inputs.locations, ...inputs.places].map(record => record.id));
const previousIds = new Set([...(previous.points || []).map(point => point.id), ...Object.keys(previous.aliases || {})]);
for (const { id, reason } of inputs.removed || []) {
  const target = /(?:Duplicate of|now)\s+([a-z0-9][a-z0-9_-]+)/i.exec(reason || '')?.[1];
  if (previousIds.has(id) && target && known.has(target)) removedAliases[id] = target;
}
const { removed, ...sources } = inputs;
const metadata = { revision, verified: new Date().toISOString().slice(0, 10), hashes };
const catalog = prepareCatalog(sources, metadata, { ...previous.aliases, ...removedAliases });
// A cartografia base vem do GTADB: scripts/import-tiles.mjs.
await save('catalog.json', catalog);
console.log(JSON.stringify(catalog.stats));
console.log('Aliases por remoção na fonte:', JSON.stringify(removedAliases));
const before = new Set((previous.points || []).map(point => point.id));
const after = new Set(catalog.points.map(point => point.id));
const added = [...after].filter(id => !before.has(id));
const dropped = [...before].filter(id => !after.has(id));
console.log(JSON.stringify({ previousRevision: previous.metadata?.revision, revision, added: added.length,
  droppedWithAlias: dropped.filter(id => catalog.aliases[id]).length,
  droppedWithoutAlias: dropped.filter(id => !catalog.aliases[id]) }));
if (stage) console.log('Staging em data/staging/catalog.json. O catálogo publicado não foi alterado.');

async function save(name, data) {
  await writeFile(new URL(name + '.tmp', dir), JSON.stringify(data));
  await rename(new URL(name + '.tmp', dir), new URL(name, dir));
}

async function fetchBytes(path) {
  if (from) return readFile(from.replace(/\/$/, '') + '/' + path.split('/').pop());
  const response = await fetch(base + path, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(path + ' → ' + response.status);
  return Buffer.from(await response.arrayBuffer());
}
