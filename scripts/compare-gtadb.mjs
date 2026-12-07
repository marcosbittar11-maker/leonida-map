// Compara os marcos (IDs L…) do catálogo com landmarks.json do GTADB (rolux/gtadb.org, dados CC BY 4.0) em duas revisões.
// Só relatório: não altera catálogo, tiles nem CRS. Os marcos chegam ao app pelo Open GTA 6 Map, que os copia do GTADB;
// posições novas do GTADB entram quando o Open GTA 6 Map as absorver (scripts/import.mjs), não por aqui.
// Uso: node scripts/compare-gtadb.mjs <landmarks antigo> <revisão antiga> <landmarks novo> <revisão nova>
//   (arquivos de map/data/6/landmarks.json obtidos por clone parcial: git fetch --depth 1 --filter=blob:none)
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const [oldPath, oldRev, newPath, newRev] = process.argv.slice(2);
if (!newRev) throw new Error('Uso: node scripts/compare-gtadb.mjs <antigo> <rev> <novo> <rev>');
const root = new URL('../', import.meta.url);
const read = async path => { const text = await readFile(path, 'utf8'); return [JSON.parse(text), createHash('sha256').update(text).digest('hex')]; };
const [[old, oldHash], [neu, newHash]] = await Promise.all([read(oldPath), read(newPath)]);
const catalog = JSON.parse(await readFile(new URL('public/data/catalog.json', root), 'utf8'));
// Metros do jogo → unidades do mapa (mesma grade dos tiles; transformação documentada em CARTOGRAPHY.md).
const toMap = ([x, y]) => ({x:(x + 16384) / 32, y:(16384 - y) / 32});
const round = n => +n.toFixed(3);
const oldIds = Object.keys(old), newIds = Object.keys(neu);
const upstream = {before:oldIds.length, after:newIds.length,
  added:newIds.filter(id => !(id in old)).length, removed:oldIds.filter(id => !(id in neu)).length,
  moved:newIds.filter(id => id in old && JSON.stringify(old[id][1]) !== JSON.stringify(neu[id][1])).length,
  renamed:newIds.filter(id => id in old && old[id][0] !== neu[id][0]).length};
const landmarks = catalog.points.filter(p => /^L\d+$/.test(p.id) && p.x != null);
const rows = landmarks.map(p => {
  const before = old[p.id] && toMap(old[p.id][1]), after = neu[p.id] && toMap(neu[p.id][1]);
  return {id:p.id, name:p.name, missing:!after, toOld:before ? Math.hypot(before.x - p.x, before.y - p.y) : null,
    toNew:after ? Math.hypot(after.x - p.x, after.y - p.y) : null, upstreamName:neu[p.id]?.[0], ...(after ? {x:round(after.x), y:round(after.y)} : {})};
});
const quantiles = list => { const s = list.filter(d => d != null).sort((a, b) => a - b);
  return {median:round(s[Math.floor(s.length / 2)] ?? 0), p90:round(s[Math.floor(0.9 * (s.length - 1))] ?? 0), max:round(s.at(-1) ?? 0)}; };
const report = {source:'https://github.com/rolux/gtadb.org', file:'map/data/6/landmarks.json', license:'CC BY 4.0 (LICENSE-DATA)',
  revisions:{old:oldRev, new:newRev}, sha256:{old:oldHash, new:newHash}, upstream,
  catalog:{revision:catalog.metadata?.revision, landmarks:landmarks.length, missingUpstream:rows.filter(r => r.missing).length,
    distanceToOld:quantiles(rows.map(r => r.toOld)), distanceToNew:quantiles(rows.map(r => r.toNew)),
    over1ToNew:rows.filter(r => r.toNew > 1).length},
  // Marcos do catálogo que o GTADB reposicionou mais de 1 unidade (≈32 m): candidatos a atualização via Open GTA 6 Map.
  review:rows.filter(r => r.toNew > 1).sort((a, b) => b.toNew - a.toNew)
    .map(({id, name, upstreamName, toNew, x, y}) => ({id, name, upstreamName, distance:round(toNew), x, y}))};
await writeFile(new URL('audit/gtadb-comparison-latest.json', root), JSON.stringify(report, null, 1) + '\n');
console.log(JSON.stringify({upstream, catalog:report.catalog}));
