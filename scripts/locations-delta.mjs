// Delta auditável de localizações entre uma versão publicada (código + catálogo) e o estado atual.
// Uso:
//   git worktree add /tmp/base <ref>     (ex.: 1.11.0 = 310f6e2)
//   node scripts/locations-delta.mjs /tmp/base audit/locations-delta-AAAA-MM-DD.json
//   git worktree remove /tmp/base
// Conta com o código de cada lado (categorização, curadoria e aliases de cada versão), então o "antes" é o que o usuário via.
// Idempotente: mesmas entradas, mesma saída. Não altera dados.
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const [baseDir, output] = process.argv.slice(2);
if (!output) throw new Error('Uso: node scripts/locations-delta.mjs <pasta da versão base> <saída.json>');
const here = new URL('../', import.meta.url);
const there = pathToFileURL(resolve(baseDir) + '/');

async function load(root) {
  const model = await import(new URL('src/model.js', root));
  const catalog = JSON.parse(await readFile(new URL('public/data/catalog.json', root), 'utf8'));
  const version = JSON.parse(await readFile(new URL('package.json', root), 'utf8')).version;
  const points = model.applyGuides(catalog).filter(p => model.visible(p));
  const kinds = {};
  for (const p of points) { const row = kinds[p.kind] ??= {total:0, pinned:0}; row.total++; if (p.x != null) row.pinned++; }
  return {version, revision:catalog.metadata?.revision, inputs:catalog.stats.inputs, records:catalog.points.length,
    total:points.length, pinned:points.filter(p => p.x != null).length,
    aliases:Object.keys(model.catalogAliases(catalog)).length, kinds, catalog, points, model};
}
const [before, after] = await Promise.all([load(there), load(here)]);

// Registros brutos do snapshot (antes da curadoria do app).
const raw = c => new Map(c.points.map(p => [p.id, p]));
const [rawBefore, rawAfter] = [raw(before.catalog), raw(after.catalog)];
const kindOf = new Map(after.points.map(p => [p.id, p.kind]));
const absorbed = (await import(new URL('src/data/reconciliation.js', here))).default;
const added = {}, absorbedAdded = [];
for (const id of rawAfter.keys()) {
  if (rawBefore.has(id)) continue;
  if (absorbed.aliases[id]) { absorbedAdded.push({id, into:absorbed.aliases[id]}); continue; }
  (added[kindOf.get(id) ?? 'hidden'] ??= []).push(id);
}
const removed = [...rawBefore.keys()].filter(id => !rawAfter.has(id)).map(id => ({id, alias:after.catalog.aliases[id] ?? null}));
const changed = [];
for (const [id, p] of rawAfter) {
  const q = rawBefore.get(id);
  if (!q) continue;
  const fields = ['name', 'type', 'description'].filter(f => (p[f] ?? '') !== (q[f] ?? ''));
  const moved = p.x != null && q.x != null ? Math.hypot(p.x - q.x, p.y - q.y) : 0;
  if (moved > 0.01) fields.push('position');
  if (fields.length) changed.push({id, fields, ...(moved > 0.01 ? {moved:+moved.toFixed(3)} : {})});
}
// Antes/depois por categoria (código de cada versão). "other" da versão anterior foi dividido em categorias próprias.
const kinds = [...new Set([...Object.keys(before.kinds), ...Object.keys(after.kinds)])].sort();
const byKind = Object.fromEntries(kinds.map(k => {
  const b = before.kinds[k] ?? {total:0, pinned:0}, a = after.kinds[k] ?? {total:0, pinned:0};
  return [k, {before:b, after:a, deltaTotal:a.total - b.total, deltaPinned:a.pinned - b.pinned}];
}));
const summary = side => ({version:side.version, revision:side.revision, inputs:side.inputs, records:side.records,
  consultable:side.total, pinned:side.pinned, aliases:side.aliases});
const report = {generated:'scripts/locations-delta.mjs', before:summary(before), after:summary(after),
  net:{consultable:after.total - before.total, pinned:after.pinned - before.pinned, records:after.records - before.records},
  snapshot:{added:Object.values(added).reduce((n, l) => n + l.length, 0) + absorbedAdded.length,
    addedPublished:Object.values(added).reduce((n, l) => n + l.length, 0), addedAbsorbed:absorbedAdded.length,
    removed:removed.length, changed:changed.length},
  reconciliation:absorbed.stats, byKind,
  addedByKind:Object.fromEntries(Object.entries(added).sort().map(([k, l]) => [k, l.sort()])),
  absorbedAdded, removed, changed};
await writeFile(new URL(output, here), JSON.stringify(report, null, 1) + '\n');
console.log(JSON.stringify({before:report.before, after:report.after, net:report.net, snapshot:report.snapshot}));
