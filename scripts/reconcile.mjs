// Reconcilia o snapshot do Open GTA 6 Map com os pontos já publicados por outras fontes (complementos Gameta,
// Leonida Lab, pistas e fichas curadas) e com as equivalências revisadas em data/reconciliation-reviewed.json.
//
// Uso: node scripts/reconcile.mjs [catálogo]   (padrão: public/data/catalog.json; para staging: data/staging/catalog.json)
// Saídas: src/data/reconciliation.js (aliases aplicados pelo app) e audit/reconciliation-latest.json (inclui revisão manual).
//
// Regras automáticas (só contra complementos, nunca entre dois registros do próprio snapshot):
//   mesma identidade semântica (tipo e, quando há nome, o mesmo nome normalizado), dentro de um limiar por tipo,
//   correspondência 1:1 pela menor distância. O ID publicado mais antigo (o do complemento) fica; o do snapshot vira alias.
// Determinístico: com as mesmas entradas, a saída é idêntica. Não depende do catálogo publicado anterior.
import { readFile, writeFile } from 'node:fs/promises';
import { curatedKind } from '../src/model.js';
import gameta from '../src/data/gameta.js';
import safeCodes from '../src/data/safe-codes.js';
import clues from '../src/data/clues.js';
import { dealershipGuides } from '../src/dealerships.js';

const root = new URL('../', import.meta.url);
const catalogPath = process.argv[2] || 'public/data/catalog.json';
const catalog = JSON.parse(await readFile(new URL(catalogPath, root), 'utf8'));
const reviewed = JSON.parse(await readFile(new URL('data/reconciliation-reviewed.json', root), 'utf8'));
const norm = s => (s ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const snapshot = catalog.points.filter(p => p.x != null);
const type = p => (p.type || '').toLowerCase();

// [prefixo do complemento, filtro de candidatos do snapshot, limiar em unidades, exige mesmo nome]
const rules = [
  ['gameta-kenton-', p => curatedKind(p) === 'kenton', 0.5, (c, p) => norm(c.name.replace(' · ', ' ')) === norm(p.name)],
  ['gameta-wreck-', p => ['underwater discovery', 'shipwreck'].includes(type(p)), 1.0, (c, p) => norm(c.name) === norm(p.name)],
  ['gameta-ev-', p => type(p) === 'ev charger', 0.25], // pares do Gameta: P90 de 0,146; o par Millport #2 fica a 0,21
  ['gameta-bus-', p => type(p) === 'bus stop', 0.15],
  ['gameta-atm-', p => type(p) === 'atm', 0.15],
  ['gameta-towatm-', p => p.kind === 'towatm', 0.15],
  ['leonidalab-', p => p.kind === 'safe', 0.3]
];
const complements = [...gameta.created, ...safeCodes.created];
const aliases = {}, reasons = {}, automatic = [];
for (const [prefix, candidate, limit, sameName] of rules) {
  const mine = complements.filter(c => c.id.startsWith(prefix));
  const pool = snapshot.filter(candidate);
  const pairs = [];
  for (const c of mine) for (const p of pool) {
    const d = dist(c, p);
    if (d <= limit && (!sameName || sameName(c, p))) pairs.push({c, p, d});
  }
  pairs.sort((a, b) => a.d - b.d || a.p.id.localeCompare(b.p.id));
  const usedC = new Set(), usedP = new Set();
  for (const {c, p, d} of pairs) {
    if (usedC.has(c.id) && !prefix.startsWith('gameta-wreck-')) continue; // um naufrágio pode ter registro de descoberta e de sítio
    if (usedP.has(p.id)) continue;
    usedC.add(c.id); usedP.add(p.id);
    aliases[p.id] = c.id;
    reasons[p.id] = 'Mesmo ' + (sameName ? 'nome e tipo' : 'tipo') + ' a ' + d.toFixed(2).replace('.', ',') + ' unidade do ponto ' + c.id + ' (' + c.collection + ').';
    automatic.push({from:p.id, to:c.id, distance:+d.toFixed(3), rule:prefix.replace(/-$/, '')});
  }
}

// Equivalências revisadas. Alvo precisa existir (snapshot, complemento, pista ou ficha curada).
const targets = new Set([...catalog.points.map(p => p.id), ...complements.map(p => p.id), ...clues.created.map(p => p.id), ...Object.keys(dealershipGuides)]);
const manual = [];
for (const {from, to, reason} of reviewed.aliases) {
  if (!catalog.points.some(p => p.id === from) && !catalog.aliases[from]) throw new Error('Alias revisado de ID inexistente: ' + from);
  if (!targets.has(to)) throw new Error('Alias revisado para ID inexistente: ' + to);
  if (aliases[from] && aliases[from] !== to) throw new Error('Conflito entre regra automática e revisão: ' + from);
  aliases[from] = to; reasons[from] = reason; manual.push({from, to});
}
for (const [from, to] of Object.entries(aliases)) if (aliases[to]) throw new Error('Cadeia de aliases: ' + from + ' → ' + to);

// Revisão: registros do snapshot do mesmo tipo e nome-núcleo a até 0,5 unidade que NÃO foram fundidos.
const generic = new Set('the a of and card standard yellow loot box scoop container atm ev charger bus stop luxury watch cocaine flamingo hidden package easter egg random event weapon pickup safe meteorite magazine number no gold doubloon'.split(' '));
const core = p => new Set(norm(p.name).split(' ').filter(t => t && !generic.has(t)));
const subset = (a, b) => a.size > 0 && [...a].every(t => b.has(t));
const review = [];
const grid = new Map(), cell = p => Math.floor(p.x) + ':' + Math.floor(p.y);
for (const p of snapshot) (grid.get(cell(p)) ?? grid.set(cell(p), []).get(cell(p))).push(p);
for (const p of snapshot) {
  if (aliases[p.id]) continue;
  const [cx, cy] = [Math.floor(p.x), Math.floor(p.y)], kp = curatedKind(p), tp = core(p);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of grid.get((cx + i) + ':' + (cy + j)) || []) {
    if (q.id <= p.id || aliases[q.id] || curatedKind(q) !== kp) continue;
    const d = dist(p, q);
    if (d > 0.5) continue;
    const tq = core(q);
    if (subset(tp, tq) || subset(tq, tp) || (!tp.size && !tq.size && d < 0.05)) review.push({a:p.id, b:q.id, kind:kp, names:[p.name, q.name], distance:+d.toFixed(3)});
  }
}
review.sort((a, b) => a.kind.localeCompare(b.kind) || a.distance - b.distance);

const sorted = Object.fromEntries(Object.entries(aliases).sort(([a], [b]) => a.localeCompare(b)));
const output = {checked:reviewed.checked, revision:catalog.metadata?.revision,
  stats:{automatic:automatic.length, manual:manual.length, review:review.length},
  aliases:sorted, reasons:Object.fromEntries(Object.keys(sorted).map(id => [id, reasons[id]]))};
await writeFile(new URL('src/data/reconciliation.js', root),
  '// Gerado por scripts/reconcile.mjs. Não edite à mão: revise data/reconciliation-reviewed.json.\nexport default ' + JSON.stringify(output, null, 1) + ';\n');
await writeFile(new URL('audit/reconciliation-latest.json', root), JSON.stringify({...output, automatic, manual, review}, null, 1) + '\n');
console.log(JSON.stringify(output.stats), Object.entries(automatic.reduce((m, a) => (m[a.rule] = (m[a.rule] || 0) + 1, m), {})));
