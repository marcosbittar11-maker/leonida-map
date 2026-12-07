// Compara o catálogo do Leonida Map com o conjunto aberto do GTA6Help (github.com/clientswebynite-blip/gta6-leonida-data).
// Uso: node scripts/compare-gta6help.mjs <pasta do clone>
//
// Licença (ATTRIBUTION.md do repositório): CC BY 4.0 vale só para linhas com source "gta6help" (lojas de roupa e
// encontros de carros) e para os campos acrescentados pelo GTA6Help. Linhas "gtavimap" seguem os termos do GTAVIMap,
// que não puderam ser conferidos na página original (host bloqueado na rede da sessão de 07/12/2026): ficam só como
// referência de cobertura, nunca republicadas. Linhas "gtadb" vêm do GTADB (CC BY 4.0) e são comparadas na fonte primária.
// Só relatório (audit/gta6help-comparison-latest.json); não altera dados. Em 07/12/2026 as 84 lojas próprias tinham par de mesmo
// nome a 3–4,5 unidades (aproximação de quarteirão) e os 7 encontros foram posicionados à mão a partir de texto: nada importado.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { applyGuides, visible } from '../src/model.js';

const dir = process.argv[2];
if (!dir) throw new Error('Informe a pasta do clone de gta6-leonida-data.');
const root = new URL('../', import.meta.url);
const catalog = JSON.parse(await readFile(new URL('public/data/catalog.json', root), 'utf8'));
// Pontos já publicados, sem os complementos do próprio GTA6Help (para a reexecução não se comparar consigo mesma).
const points = applyGuides(catalog).filter(p => visible(p) && p.x != null && p.collection !== 'gta6help');
// Conversão documentada pelo GTA6Help (metros do jogo, mesmo sistema do GTADB) → unidades do mapa local; validada abaixo.
const toMap = ({x, y}) => ({x:(x + 16384) / 32, y:(16384 - y) / 32});
const kinds = {
  'jewelry-stores':['jewelry'], 'pawn-shops':['pawn','fence'], banks:['bank','bigbank'], 'payday-loans':['payday'], safes:['safe'],
  meteorites:['meteorite'], doubloons:['doubloon'], 'cocaine-flamingos':['flamingo'], underwater:['underwater','treasure'],
  'towable-atms':['towatm'], atms:['atm'], 'ev-chargers':['ev'], 'bus-stops':['transport'], 'scoop-containers':['scoop'],
  'random-events':['event','mystery'], 'kenton-treasures':['treasure','underwater'], 'illegal-operations':['gang'], 'criminal-compounds':['gang'],
  'luxury-watches':['watch'], 'ahol-street-art':['streetart'], 'waink-scans':['waink'], 'standout-vehicles':['vehicle'],
  'stunt-jumps':['stunt'], 'under-the-bridge':['bridge'], 'knife-flights':['knife'], 'base-jumps':['basejump'], 'drone-races':['drone'],
  races:['race'], 'race-challenges':['race'], basketball:['hoop'], fishing:['fishing'], meditations:['meditation'], murals:['mural'],
  playlists:['playlist'], 'book-swaps':['bookswap'], 'easter-eggs':['easter','mystery'], 'style-magazines':['magazine'],
  'tattoo-magazines':['magazine'], reading:['magazine'], 'gun-stores':['ammushop'], 'gas-stations':['gas'],
  'convenience-stores':['store'], 'liquor-stores':['store','bar'], 'fast-food':['store','food'], 'car-meets':['carmeet'],
  'casual-street':['clothes'], sportswear:['clothes'], formal:['clothes'], 'souvenir-swimwear':['clothes'], thrift:['clothes'],
  footwear:['clothes','style'], contacts:['contact'], 'contact-cars':['vehicle'], garages:['safehouse'], gyms:['gym'],
  'pay-n-spray':['spray'], 'mod-shops':['workshop'], 'car-washes':['carservice'], barbers:['style'], tattoos:['style'],
  electronics:['electronics'], 'shooting-ranges':['range'], arcade:['arcade'], 'mini-golf':['arcade'], golf:['leisure','arcade'],
  pool:['arcade','leisure','bar'], 'bars-clubs':['bar'], cafes:['food'], 'street-food':['food'], 'train-stations':['transport'],
  'ferry-terminals':['transport'], airports:['transport'], marinas:['transport'], 'public-services':['civic'], safehouses:['safehouse'],
  sights:['building','nature'], ...Object.fromEntries(['amhero','bywrestling','clubfutbol','corkers','delights','eduni','flamingos','hooker',
    'jack-of-hearts','manatees','narcos','nine1nine','panic','penetrators','pounders','ratface','swingers','wrath'].map(s => ['cards-' + s, ['card']]))
};
const norm = s => (s ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const grid = new Map();
for (const p of points) { const k = Math.floor(p.x / 4) + ':' + Math.floor(p.y / 4); (grid.get(k) ?? grid.set(k, []).get(k)).push(p); }
function nearest(q, accept) {
  let best = null, bestDistance = Infinity;
  const [cx, cy] = [Math.floor(q.x / 4), Math.floor(q.y / 4)];
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of grid.get((cx + i) + ':' + (cy + j)) || []) {
    if (!accept(p)) continue;
    const d = Math.hypot(p.x - q.x, p.y - q.y);
    if (d < bestDistance) { best = p; bestDistance = d; }
  }
  return [best, bestDistance];
}

const files = (await readdir(dir + '/data/map/categories')).filter(f => f.endsWith('.json')).sort();
const hash = createHash('sha256');
const rows = [];
for (const file of files) {
  const text = await readFile(dir + '/data/map/categories/' + file, 'utf8');
  hash.update(file + '\n' + text);
  for (const item of JSON.parse(text).items) rows.push({...item, ...toMap(item), slug:file.replace(/\.json$/, '')});
}

// 1. Validação da conversão: pares de nome único (mesma grafia nos dois lados), metade para conferência reservada.
const byName = new Map();
for (const p of points) { const k = norm(p.name); if (k.length > 5) (byName.get(k) ?? byName.set(k, []).get(k)).push(p); }
const seen = new Map();
for (const r of rows) { const k = norm(r.name); if (k.length > 5) seen.set(k, (seen.get(k) || 0) + 1); }
const pairs = rows.filter(r => seen.get(norm(r.name)) === 1 && byName.get(norm(r.name))?.length === 1 && r.source !== 'gtadb')
  .map(r => ({name:r.name, d:Math.hypot(r.x - byName.get(norm(r.name))[0].x, r.y - byName.get(norm(r.name))[0].y)}))
  .sort((a, b) => a.name.localeCompare(b.name));
const heldOut = pairs.filter((_, i) => i % 2).map(p => p.d).sort((a, b) => a - b);
const quantile = (list, q) => list.length ? +list[Math.min(list.length - 1, Math.floor(q * list.length))].toFixed(3) : null;
const validation = {pairs:pairs.length, heldOut:heldOut.length, median:quantile(heldOut, 0.5), p90:quantile(heldOut, 0.9),
  within1:heldOut.filter(d => d <= 1).length, over5:heldOut.filter(d => d > 5).length};

// 2. Cobertura por categoria: par local da mesma categoria a até 1 unidade (≈32 m); lojas e encontros aproximados, até 3.
const coverage = {}, unmatched = [];
for (const r of rows) {
  if (r.source === 'gtadb') continue;
  const accepted = kinds[r.slug];
  const row = coverage[r.slug] ??= {source:r.source, local:accepted?.join('+') || '—', rows:0, matched:0, unmatched:0};
  row.rows++;
  const limit = r.source === 'gta6help' ? 3 : 1;
  const [best, d] = accepted ? nearest(r, p => accepted.includes(p.kind)) : [null, Infinity];
  if (best && d <= limit) row.matched++;
  else { row.unmatched++;
    // Coordenadas de linhas GTAVIMap não vão para o relatório publicado (termos não conferidos).
    unmatched.push({slug:r.slug, source:r.source, key:r.key, name:r.name, ...(r.source === 'gtavimap' ? {} : {x:+r.x.toFixed(3), y:+r.y.toFixed(3)}), nearest:best?.id, distance:Number.isFinite(d) ? +d.toFixed(2) : null}); }
}
for (const [slug, row] of Object.entries(coverage)) row.localTotal = (kinds[slug] || []).reduce((n, kind) => n + points.filter(p => p.kind === kind).length, 0);

const head = (await readFile(dir + '/data/map/summary.json', 'utf8').then(JSON.parse));
const report = {source:'https://github.com/clientswebynite-blip/gta6-leonida-data', documentation:'https://gta6help.com/map/data/',
  updated:head.updated, total:head.total, categories:head.categoryCount, perSource:head.perSource.map(({id, count}) => ({id, count})),
  sha256:hash.digest('hex'), validation, coverage, unmatched};
await writeFile(new URL('audit/gta6help-comparison-latest.json', root), JSON.stringify(report, null, 1) + '\n');
console.log(JSON.stringify(validation), Object.keys(coverage).length + ' categorias', unmatched.length + ' sem par');
console.log(Object.entries(coverage).filter(([, r]) => r.unmatched).sort((a, b) => b[1].unmatched - a[1].unmatched).slice(0, 40)
  .map(([slug, r]) => slug + ' ' + r.source + ' ' + r.matched + '/' + r.rows + ' local=' + r.localTotal).join('\n'));

