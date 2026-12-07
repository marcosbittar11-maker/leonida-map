import { guides, bankSummary, officialPlaces, rockstarPlaces } from './guides.js';
import { categories as registry, categoryByKey, fallbackCategory, placeCategory } from './registry.js';
import { additionalVariants, isPersonalVariant, variantNotes, variantSeries, standoutIndex } from './standout.js';
import { duplicateAliases, reclassified, renames, regions, gangOperations, fences, fenceTypes, fastFoodStickUps,
  storeFacts, operationFacts, safeFacts, pointFacts, valueConflicts, categoryRules, typeCategories, gangList, gangKey } from './curation.js';
import { configurableKeys, requirementState, usesEquipment } from './requirements.js';
import safeCodes from './data/safe-codes.js';
import gameta from './data/gameta.js';
import clues from './data/clues.js';
import reconciliation from './data/reconciliation.js';
import { mysteryGuides, mysteryPoints } from './mysteries.js';
import { dealershipGuides, dealershipPoints } from './dealerships.js';

const lockNames = {safe:'Cofre', keypad:'Teclado', password:'Senha do computador'};
const statusNames = {checked:'verificada (duas fontes ou teste)', reported:'relato de uma fonte'};
/** Campos de senha a partir dos fatos importados do Leonida Lab. */
function codeFields(facts = [], curated = {}, guided = false) {
  const fields = {};
  if (guided) {
    const text = Object.values(curated).join(' ');
    const confirmed = facts.filter(f => f.kind === 'fixed' && text.includes(f.code));
    return confirmed.length ? {'Confirmação':'Senhas ' + confirmed.map(f => f.code).join(', ') + ' corroboradas pelo Leonida Lab.'} : {};
  }
  for (const f of facts) {
    const label = facts.length > 1 ? (lockNames[f.lock] || 'Senha') + ' · ' + f.name : 'Senha';
    const value = f.kind === 'fixed' ? f.code + ' · ' + statusNames[f.status] : f.kind === 'none' ? 'Sem senha: arrombe no local.' : 'Aleatória a cada assalto.';
    fields[label] = value;
    if (f.where) fields[facts.length > 1 ? 'Local · ' + f.name : 'Local exato (fonte em inglês)'] = f.where + (f.inside ? ' Contém: ' + f.inside : '');
  }
  const code = facts.find(f => f.kind === 'fixed')?.code;
  if (code && String(curated['Senha'] || '').startsWith(code)) fields['Confirmação'] = 'Senha corroborada por Leonida Lab e GTA6Wiki.';
  return fields;
}

export const normalize = value => (value ?? '').toString().normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export const freshProgress = () => ({ version:1, equipment:[], completed:{}, favorites:[], vehicleFavorites:[], custom:[] });

export function resolveId(id, aliases) {
  const visited = new Set();
  while (Object.hasOwn(aliases, id) && !visited.has(id)) {
    visited.add(id);
    id = aliases[id];
  }
  return id;
}
/** Aliases do importador somados às duplicatas revisadas manualmente. */
export function catalogAliases(catalog) {
  return {...(catalog.aliases || {}), ...absorbedAliases};
}
/** Duplicatas revisadas (curation.js) e equivalências entre fontes (scripts/reconcile.mjs): o primeiro ID sai do mapa. */
export const absorbedAliases = {...reconciliation.aliases, ...duplicateAliases};
const ogm = 'https://github.com/fbritoferreira/gta6';
/**
 * Leva para o ponto que fica o que o registro absorvido acrescenta: posição (só se o ponto não tinha), fontes,
 * descrição (se vazia), nomes pesquisáveis e a identificação do registro equivalente.
 */
function absorb(point, others) {
  if (!others?.length) return point;
  const positioned = point.x == null ? others.find(other => other.x != null) : null;
  const fields = {...(point.fields || {})};
  fields['Também catalogado como'] = others.map(other => other.name + ' (' + other.id + (point.x != null && other.x != null ?
    ', a ' + Math.hypot(point.x - other.x, point.y - other.y).toFixed(2).replace('.', ',') + ' unidade' : '') + ')').join('; ');
  const reason = others.map(other => reconciliation.reasons[other.id]).filter(Boolean).join(' ');
  if (reason) fields['Equivalência'] = reason;
  if (positioned) fields['Precisão da posição'] = 'Posição do registro ' + positioned.id + ' do Open GTA 6 Map, associado a esta ficha. Não aferida no jogo.';
  // Fonte única deixa de ser verdade, mas as duas fontes podem ter a mesma origem: não vira "confirmação".
  const single = point.evidence === 'single';
  if (single) fields['Posição'] = 'Coordenada do ' + (point.collection === 'gameta' ? 'Gameta' : 'complemento') + ' mantida. O mesmo objeto aparece no Open GTA 6 Map; a independência entre as fontes não foi verificada.';
  return {...point, fields, absorbed:others.map(other => other.id), absorbedNames:others.map(other => other.name),
    description:point.description || others.find(other => other.description)?.description || '',
    sources:[...new Set([...(point.sources || []), ...others.flatMap(other => other.sources || []), ...(others.some(o => o.collection === 'locations' || o.collection === 'places') ? [ogm] : [])])],
    ...(single ? {evidence:'community'} : {}),
    ...(positioned ? {x:positioned.x, y:positioned.y, evidence:'community', approx:false} : {})};
}

const money = /Take value:\s*\$([\d,]+)\s*[-–]\s*\$([\d,]+)/i;
const securityText = {low:'Baixa', medium:'Média', high:'Alta'};
const metaPart = /^\s*(Security|Take value|Gang|Robbery|Unlocked|Set):/i;
function parseReward(description) {
  const value = money.exec(description || '');
  return value ? value.slice(1).map(n => Number(n.replaceAll(',',''))) : undefined;
}
/** Remove os metadados estruturados ("Security: …; Take value: …") da descrição exibida. */
export function cleanDescription(description) {
  return (description || '').split(';').filter(part => part.trim() && !metaPart.test(part)).join(';').trim();
}

export function curatedKind(point) {
  if (reclassified[point.id]) return reclassified[point.id];
  const type = point.type?.toLowerCase() || '';
  // Itens individuais do Kenton e dobrões vêm como "Treasure" no snapshot; o naufrágio em si continua em Tesouros.
  if (type === 'treasure' && /one of kenton's treasures/i.test(point.description)) return 'kenton';
  if ((type === 'treasure' || type === 'doubloon') && /\bdoubloons?\b/i.test(point.name)) return 'doubloon';
  if (point.kind === 'bank' && type === 'atm') return 'atm';
  // Pacotes com nome de droga já vêm como 'drug' do normalizador e continuam lá.
  // Só para registros do snapshot: complementos (Gameta, pistas, fichas) já chegam na categoria certa.
  const snapshot = point.collection === 'locations' || point.collection === 'places';
  if (snapshot && Object.hasOwn(typeCategories, type) && !(type === 'hidden package' && point.kind !== 'package')) return typeCategories[type];
  if (point.kind === 'smash') return /pawn shop/i.test(point.description) ? 'pawn' : 'jewelry';
  if (point.kind === 'bank') return /Robbery:\s*Vault/i.test(point.description) ? 'bigbank' : 'bank';
  if (point.kind === 'food' && fastFoodStickUps.has(point.id)) return 'store';
  if (point.kind === 'other' && /luxury watch/i.test(point.type)) return 'watch';
  if (point.kind === 'weapon' && /weapon pickup/i.test(point.type)) return 'pickup';
  return placeCategory(point);
}

const anchorKinds = new Set(['gang','jewelry','pawn','bank','bigbank','payday']);
const complexItems = new Set(['safe','weapon','pickup','watch','drug','package','vehicle','tablet']);
const shopItems = new Set(['safe','fence']);

export function applyGuides(catalog) {
  const categories = categoryByKey;
  const merged = [...catalog.points,...additionalVariants,...safeCodes.created,...gameta.created,...clues.created];
  const absorbedBy = new Map();
  for (const point of merged) {
    const target = absorbedAliases[point.id];
    if (target) (absorbedBy.get(target) ?? absorbedBy.set(target, []).get(target)).push(point);
  }
  const original = merged.map(point => absorb(point, absorbedBy.get(point.id)));
  const derived = [...mysteryPoints(original),...dealershipPoints(original)].map(point => absorb(point, absorbedBy.get(point.id)));
  const points = [...original,...derived].filter(point => !absorbedAliases[point.id]).map(point => {
    const kindKey = curatedKind(point);
    const rule = categoryRules[kindKey] || {};
    const guide = dealershipGuides[point.id] || mysteryGuides[point.id] || guides[point.id] || bankSummary(point);
    const variant = isPersonalVariant(point);
    const excludedVehicle = point.kind==='vehicle' && !variant || /^vehicle-request-/.test(point.id);
    const notes = variantNotes[point.id];
    const series = variant ? variantSeries(point) : null;
    const official = officialPlaces.has(point.id);
    const category = categories.get(point.id==='safe-070'?'mystery':guide?.kind || kindKey) || fallbackCategory;
    const rename = renames[point.id];
    const gangFact = gangOperations[point.id] || (category?.key === 'gang' ? {gang:/Gang:\s*([^;]+)/i.exec(point.description)?.[1]?.trim(), checklist:false} : null);
    // Toda operação ilegal tem chave de subfiltro; sem gangue na fonte, vai para "Sem gangue publicada" (nunca para outra gangue).
    const gang = gangFact && category?.key === 'gang' ? {...gangFact, gang:gangFact.gang || gangName('none'), key:gangKey(gangFact.gang)} : gangFact;
    const fence = fences[point.id];
    const name = notes?.name || guide?.name || rename?.name || point.name;
    const region = notes?.region || guide?.region || point.region || regions[point.id] || '';
    const reward = guide?.reward || parseReward(point.description);
    const security = /Security:\s*(\w+)/i.exec(point.description)?.[1]?.toLowerCase();
    const description = cleanDescription(point.description);
    const toolText = variant ? point.description : '';
    const guideRequires = notes?.requirements || guide?.requires || [];
    const requires = [...new Set([...(rule.requires || []), ...guideRequires,
      ...(/key cloner|cloner/i.test(toolText) ? ['cloner'] : []), ...(/slim jim/i.test(toolText) ? ['slim'] : [])])];
    const reqStatus = guide?.reqStatus || rule.reqStatus || (guide?.requires || notes?.requirements ? 'known' : requires.length ? 'partial' : undefined);
    const fields = {
      ...(rule.unlock ? {'Desbloqueio':rule.unlock} : {}),
      ...(fence?.unlock ? {'Desbloqueio':fence.unlock} : {}),
      ...(fence ? {'Compra':fenceTypes[fence.type], ...(fence.rates ? {'Pagamento por tipo':fence.rates} : {})} : {}),
      ...(gang?.gang ? {'Gangue':gang.gang} : {}),
      ...(gang && category?.key === 'gang' ? {'100%':gang.checklist ? 'Conta para as 39 operações do checklist' : gang.note || 'Não contabilizada no checklist de 39'} : {}),
      ...(security && !guide?.fields?.['Segurança'] ? {'Segurança':securityText[security] || security} : {}),
      ...(reward && !guide?.reward ? {'Valor da fonte':rangeText(reward)+' · faixa do cartão do jogo publicada pelo Open GTA 6 Map'} : {}),
      ...(rule.fields || {}), ...codeFields(point.facts || safeCodes.records[point.id], {...safeFacts[point.id], ...operationFacts[point.id]?.fields, ...guide?.fields}, !!guide?.fields && !guide.summary),
      ...(operationFacts[point.id]?.fields || {}), ...(safeFacts[point.id] || {}), ...(pointFacts[point.id] || {}), ...(point.fields || {}), ...(guide?.fields || {}), ...(storeFacts[point.id] || {}),
      ...(valueConflicts[point.id] ? {'Divergência de valor':valueConflicts[point.id]} : {}),
      ...(rename?.conflict ? {'Divergência':rename.conflict} : {}),
      ...(fence?.note ? {'Local':fence.note} : {})
    };
    const refs = [...new Set([
      ...(official?[rockstarPlaces]:[]), ...(guide?.refs||[]), ...(notes?.refs||[]), ...(operationFacts[point.id]?.refs||[]),
      ...(safeCodes.records[point.id] || point.facts ? [safeCodes.source.replace('/api/data.json','/safe-codes/')] : []), ...(rule.refs||[]),
      ...(variant?[standoutIndex]:[]), ...(point.kind==='electronics'?['https://gamemaps.gg/game/grand-theft-auto-6/guides/electronics']:[])
    ])];
    return {...point, ...guide, guide, category, official, variant, excludedVehicle, series, name, region, refs, reward,
      sourceName:point.name, description, fields, gang, fenceType:fence?.type,
      chapter:notes?.chapter || guide?.chapter || rule.chapter,
      requires, optional:[...new Set([...(rule.optional || []), ...(guide?.optional || [])])],
      infoRequires:[...new Set([...(rule.infoRequires || [])])], reqStatus,
      intro:guide?.intro || rename?.note || gang?.note,
      variantNote:notes?.note || point.note,
      kind:category?.key || kindKey, ...(gang?.key ? {gangKey:gang.key} : {}),
      search:normalize([name, point.name, rename?.alias, ...(point.absorbedNames || []), region, category?.name, category?.group, point.type, series, gang?.gang,
        variant?'variante colecionável veículo carro':'', normalize(point.name).includes('fleeca')?'banco assalto':'',
        point.id==='L2453'?'armazém abandonado contrabando':'',
        category?.key==='dealership' ? [guide?.fields?.['Marcas documentadas'],guide?.fields?.['Modelos documentados']].join(' ') : '',
        point.id==='safe-070'?'crabshack cofre armas caranguejo':''].join(' '))};
  });
  linkComplexes(points);
  return points;
}

/** Associa cofres, armas, relógios, drogas e variantes ao complexo mais próximo. */
function linkComplexes(points) {
  const anchors = points.filter(p => anchorKinds.has(p.kind) && p.x != null);
  for (const item of points) {
    if (item.x == null || anchorKinds.has(item.kind)) continue;
    let best, bestDistance = Infinity;
    for (const anchor of anchors) {
      const items = anchor.kind === 'gang' ? complexItems : shopItems;
      if (!items.has(item.kind) || item.kind === 'vehicle' && !item.variant) continue;
      const radius = anchor.kind === 'gang' ? 1.6 : 0.45;
      const distance = Math.hypot(item.x - anchor.x, item.y - anchor.y);
      const named = anchor.kind === 'gang' && normalize(item.sourceName).includes(normalize(anchor.name.split(' · ')[0]));
      if ((distance <= radius || named && distance <= 4) && distance < bestDistance) {best = anchor; bestDistance = distance;}
    }
    if (best) {
      item.partOf = best.id;
      (best.related ??= []).push(item.id);
    }
  }
}

export function visible(point) {
  return !point.excludedVehicle;
}
/** Pontos consultáveis (todos, exceto pedidos de veículo). A visibilidade dos pinos é outro conceito: veja onMap. */
export function availableOnMap(point) {
  return visible(point);
}
/**
 * Pino exibido no mapa: passa nos filtros e a categoria está ativa, ou os favoritos estão ativos,
 * ou o ponto foi exibido temporariamente (resultado de busca selecionado).
 */
export function onMap(point, filters, progress, temporary) {
  if (point.x == null) return false;
  if (temporary?.has(point.id)) return true;
  if (!matches(point, filters, progress)) return false;
  return categoryShown(point, filters) || (!!filters.favoritePins && progress.favorites.includes(point.id));
}
/** A categoria do ponto (e, em Operações ilegais, a gangue) está ativa. `filters.gangs` guarda as gangues OCULTAS. */
export function categoryShown(point, filters) {
  return !!filters.show?.has(point.kind) && !(point.gangKey && filters.gangs?.has(point.gangKey));
}

// ---- Subfiltros de gangue (Operações ilegais) ----
// Estado: `show` contém 'gang' quando ao menos uma gangue aparece; `gangs` lista as ocultas (exclusões).
// Assim, preferências antigas migram sem conversão (gang ligada = todas; desligada = nenhuma) e uma gangue
// nova publicada depois aparece para quem já via todas.
export const gangName = key => gangList.find(g => g.key === key)?.name;
/** Gangues presentes nos pontos, na ordem do menu, com totais do checklist de 39, da Ultimate Edition e extras. */
export function gangGroups(points) {
  const rows = new Map();
  for (const p of points) {
    if (p.kind !== 'gang' || !visible(p)) continue;
    const key = p.gangKey || 'none';
    const row = rows.get(key) ?? {key, name:gangName(key) || p.gang?.gang || key, total:0, checklist:0, ultimate:0, extra:0};
    row.total++;
    if (p.gang?.checklist) row.checklist++; else if (p.gang?.edition === 'ultimate') row.ultimate++; else row.extra++;
    rows.set(key, row);
  }
  const order = key => { const i = gangList.findIndex(g => g.key === key); return i < 0 ? gangList.length - 1 : i; };
  return [...rows.values()].sort((a, b) => order(a.key) - order(b.key) || a.name.localeCompare(b.name, 'pt-BR'));
}
/** 'all', 'none' ou 'partial' para as gangues `keys` (as presentes no catálogo). */
export function gangState(filters, keys) {
  if (!filters.show?.has('gang')) return 'none';
  const hidden = keys.filter(key => filters.gangs?.has(key)).length;
  return hidden === 0 ? 'all' : hidden === keys.length ? 'none' : 'partial';
}
/** Marca ou desmarca uma gangue. Com todas desligadas, marcar uma liga só ela. Desmarcar a última desliga a categoria. */
export function toggleGang(filters, key, checked, keys) {
  filters.gangs ??= new Set();
  if (checked) {
    if (gangState(filters, keys) === 'none') filters.gangs = new Set(keys.filter(other => other !== key));
    else filters.gangs.delete(key);
    filters.show.add('gang');
  } else if (filters.show.has('gang')) {
    filters.gangs.add(key);
    if (keys.every(other => filters.gangs.has(other))) setGangs(filters, false);
  }
}
/** Pai (checkbox de Operações ilegais), grupo, Mostrar tudo e Ocultar tudo: todas ou nenhuma, sem exclusões pendentes. */
export function setGangs(filters, on) {
  filters.gangs = new Set();
  if (on) filters.show.add('gang'); else filters.show.delete('gang');
}
/** "Mostrar categoria" na ficha: o ponto precisa continuar visível, então a gangue dele também é ligada. */
export function revealCategory(filters, point, keys) {
  if (point.gangKey) toggleGang(filters, point.gangKey, true, keys);
  else filters.show.add(point.kind);
}
export function availability(point, progress) {
  return requirementState(point, progress.equipment);
}
export function matches(point, filters, progress) {
  if (!visible(point)) return false;
  if (point.variant && filters.series?.has(point.series)) return false;
  if (filters.status === 'done' && !progress.completed[point.id]) return false;
  if (filters.status === 'pending' && progress.completed[point.id]) return false;
  if (filters.status === 'favorite' && !progress.favorites.includes(point.id)) return false;
  if (filters.repeat && point.repeatable !== true) return false;
  if (filters.peace && point.noGunfire !== true) return false;
  if (filters.guides && !point.guide) return false;
  if (filters.availability && filters.availability !== 'all' && availability(point, progress).state !== filters.availability) return false;
  if (filters.equipment?.size && ![...filters.equipment].every(key => usesEquipment(point, key))) return false;
  return !filters.words?.length || filters.words.every(word => point.search.includes(word));
}
const idPattern = /^[a-z0-9][a-z0-9_-]{0,110}$/i;
const customPattern = /^custom-[0-9a-f-]{36}$/i;
const validCoord = v => Number.isFinite(v) && v >= 0 && v <= 1024;
const safeId = id => typeof id === 'string' && idPattern.test(id) && !['constructor','prototype'].includes(id.toLowerCase());
const cleanText = (text, max) => typeof text === 'string' ? text.trim().slice(0, max) : '';

/**
 * Lê progresso salvo ou importado. Campos do antigo antisspoiler (chapter, spoilers, showUnknown,
 * strictAccess) e requisitos que deixaram de ser configuráveis são descartados.
 */
export function decodeProgress(payload, aliases = {}) {
  if (!payload || payload.version !== 1 || !Array.isArray(payload.custom) || !Array.isArray(payload.favorites) ||
      !payload.completed || typeof payload.completed !== 'object' || Array.isArray(payload.completed)) throw new Error('Formato de progresso inválido.');
  const defaults = freshProgress();
  const ids = values => [...new Set(values.filter(safeId).map(id => resolveId(id, aliases)))];
  const custom = new Map();
  for (const p of payload.custom) {
    if (!p || !customPattern.test(p.id) || !validCoord(p.x) || !validCoord(p.y) || !cleanText(p.name, 90)) {
      throw new Error('O arquivo contém um ponto personalizado inválido.');
    }
    custom.set(p.id, { id:p.id, name:cleanText(p.name, 90), region:cleanText(p.region, 90), description:cleanText(p.description, 500), x:p.x, y:p.y });
  }
  const completed = {};
  for (const [id, date] of Object.entries(payload.completed)) {
    if (!safeId(id) || typeof date !== 'string' || !Number.isFinite(Date.parse(date))) continue;
    const canonical = resolveId(id, aliases);
    const iso = new Date(date).toISOString();
    if (!completed[canonical] || completed[canonical] < iso) completed[canonical] = iso;
  }
  return {
    ...defaults,
    equipment:Array.isArray(payload.equipment) ? [...new Set(payload.equipment.filter(key => configurableKeys.includes(key)))] : [],
    completed, favorites:ids(payload.favorites), custom:[...custom.values()],
    vehicleFavorites:Array.isArray(payload.vehicleFavorites) ? [...new Set(payload.vehicleFavorites.filter(safeId))] : []
  };
}
export function mergeProgress(current, imported) {
  const completed = {...current.completed};
  for (const [id, value] of Object.entries(imported.completed)) if (!completed[id] || completed[id] < value) completed[id] = value;
  const custom = new Map([...current.custom, ...imported.custom].map(p => [p.id,p]));
  return {...current, completed, custom:[...custom.values()], favorites:[...new Set([...current.favorites,...imported.favorites])],
    vehicleFavorites:[...new Set([...current.vehicleFavorites,...imported.vehicleFavorites])] };
}
/** Soma recompensas pendentes sem contar itens já incluídos no valor de um complexo. */
export function remaining(points, completed) {
  const byId = new Map(points.map(p => [p.id, p]));
  return points.filter(p => p.reward && !completed[p.id] && !(p.partOf && byId.get(p.partOf)?.reward))
    .reduce(([lo,hi,n],{reward}) => [lo+reward[0],hi+reward[1],n+1],[0,0,0]);
}
export const moneyText = value => 'US$ ' + new Intl.NumberFormat('pt-BR', { maximumFractionDigits:0 }).format(value);
export const rangeText = ([min,max]) => min === max ? moneyText(min) : moneyText(min) + ' – ' + moneyText(max);

/** Contagem por categoria do registro (inclui as sem pontos): exibidos no mapa / total catalogado. */
export function categoryCounts(all, onScreen) {
  const counts = new Map(registry.map(category => [category.key, {shown:0, total:0, category}]));
  for (const p of all) if (visible(p)) (counts.get(p.kind) ?? counts.get('other')).total++;
  for (const p of onScreen) (counts.get(p.kind) ?? counts.get('other')).shown++;
  return counts;
}
