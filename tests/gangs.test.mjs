import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { applyGuides, onMap, matches, freshProgress, decodeProgress, categoryCounts, categoryShown, gangGroups, gangState, toggleGang, setGangs, revealCategory, catalogAliases } from '../src/model.js';
import { gangKey, gangList } from '../src/curation.js';

const catalog = JSON.parse(readFileSync(new URL('../public/data/catalog.json', import.meta.url), 'utf8'));
const data = applyGuides(catalog);
const byId = new Map(data.map(p => [p.id, p]));
const gangPoints = data.filter(p => p.kind === 'gang');
const rows = gangGroups(data);
const keys = rows.map(r => r.key);
const progress = freshProgress();
const fresh = () => ({show:new Set(), gangs:new Set()});
const visibleGangs = filters => gangPoints.filter(p => onMap(p, filters, progress));
const count = key => rows.find(r => r.key === key)?.total;

test('toda operação ilegal tem chave de gangue estável; contagens vêm dos dados', () => {
  assert.ok(gangPoints.every(p => typeof p.gangKey === 'string' && p.gangKey));
  assert.equal(rows.reduce((n, r) => n + r.total, 0), gangPoints.length);
  assert.equal(count('m7'), 2);
  assert.equal(count('san4san'), 5);
  assert.deepEqual(gangPoints.filter(p => p.gangKey === 'm7').map(p => p.id).sort(), ['gang-operation-009', 'gang-operation-010']);
  assert.deepEqual(gangPoints.filter(p => p.gangKey === 'san4san').map(p => p.id).sort(),
    ['gang-operation-015', 'gang-operation-016', 'gang-operation-017', 'gang-operation-018', 'gang-operation-019']);
  // Checklist de 39 + Ultimate Edition + extras separados, sem inventar requisito de 100%.
  const sum = key => rows.reduce((n, r) => n + r[key], 0);
  assert.equal(sum('checklist'), 39);
  assert.equal(sum('ultimate'), 1);
  assert.equal(rows.find(r => r.key === 'ptt').ultimate, 1);
  assert.equal(sum('extra'), gangPoints.length - 40);
  // Saber Yard e Facility continuam com as correções anteriores.
  assert.equal(byId.get('gang-operation-022').name, 'Saber Shipping Yard');
  assert.equal(byId.get('gang-operation-024').gangKey, 'guardia');
  // Ordem do menu do jogo; extras sem gangue nunca são atribuídos a outra.
  assert.deepEqual(keys.slice(0, 3), ['kingfishers', 'kolts', 'm7']);
  assert.equal(byId.get('L2453').gangKey, 'none');
  assert.equal(byId.get('gang-compound-002').gangKey, 'drumboyz');
});

test('normalização de aliases de gangue é conservadora', () => {
  assert.equal(gangKey('Kolts and Associates'), 'kolts');
  assert.equal(gangKey('The Guardia Brothers'), 'guardia');
  assert.equal(gangKey('Guardia Brothers'), 'guardia');
  assert.equal(gangKey('PTT Youngins'), 'ptt');
  assert.equal(gangKey(''), 'none');
  assert.equal(gangKey(undefined), 'none');
  assert.equal(gangKey('Gangue Nova'), 'gang-gangue-nova', 'nome desconhecido não cai em outra gangue');
  assert.equal(new Set(gangList.map(g => g.key)).size, gangList.length);
});

test('M7 sozinha, San4San, combinação, limpar e pai', () => {
  const f = fresh();
  assert.equal(visibleGangs(f).length, 0);
  toggleGang(f, 'm7', true, keys);
  assert.equal(visibleGangs(f).length, 2, 'com todas desligadas, marcar M7 liga só a M7');
  assert.equal(gangState(f, keys), 'partial');
  toggleGang(f, 'san4san', true, keys);
  assert.equal(visibleGangs(f).length, 7, 'seleção múltipla');
  toggleGang(f, 'm7', false, keys);
  assert.equal(visibleGangs(f).length, 5);
  toggleGang(f, 'san4san', false, keys);
  assert.equal(gangState(f, keys), 'none', 'desmarcar a última desliga a categoria');
  assert.equal(f.show.has('gang'), false);
  assert.equal(f.gangs.size, 0, 'sem exclusões pendentes');
  setGangs(f, true);
  assert.equal(visibleGangs(f).length, gangPoints.length);
  assert.equal(gangState(f, keys), 'all');
  toggleGang(f, 'm7', false, keys);
  assert.equal(visibleGangs(f).length, gangPoints.length - 2);
  setGangs(f, true);
  assert.equal(f.gangs.size, 0, 'selecionar todos limpa exclusões');
  setGangs(f, false);
  assert.equal(visibleGangs(f).length, 0);
});

test('migração: preferência antiga gang ligada = todas; desligada = nenhuma; gangue nova aparece para quem via todas', () => {
  assert.equal(visibleGangs({show:new Set(['gang'])}).length, gangPoints.length, 'sem campo gangs (formato antigo)');
  assert.equal(visibleGangs({show:new Set()}).length, 0);
  const future = {...gangPoints[0], gangKey:'gang-futura'};
  assert.equal(onMap(future, {show:new Set(['gang']), gangs:new Set(['m7'])}, progress), true);
});

test('filtros cumulativos, favoritos, busca temporária e contadores', () => {
  const f = fresh();
  toggleGang(f, 'm7', true, keys);
  const done = decodeProgress({version:1, custom:[], favorites:['gang-operation-015'], completed:{'gang-operation-009':'2026-12-07T10:00:00.000Z'}}, catalogAliases(catalog));
  assert.deepEqual(gangPoints.filter(p => onMap(p, {...f, status:'done'}, done)).map(p => p.id), ['gang-operation-009']);
  assert.deepEqual(gangPoints.filter(p => onMap(p, {...f, status:'pending'}, done)).map(p => p.id), ['gang-operation-010']);
  const san = byId.get('gang-operation-015');
  assert.equal(onMap(san, f, done), false);
  assert.equal(onMap(san, {...f, favoritePins:true}, done), true, 'favoritos independem da gangue');
  assert.equal(onMap(san, f, done, new Set([san.id])), true, 'resultado de busca selecionado aparece temporariamente');
  assert.equal(matches(san, {words:['san4san']}, progress), true, 'a busca global encontra pelo nome da gangue');
  const shown = gangPoints.filter(p => onMap(p, f, progress));
  const counts = categoryCounts(data, shown);
  assert.equal(counts.get('gang').shown, 2);
  assert.equal(counts.get('gang').total, gangPoints.length);
});

test('Mostrar categoria na ficha liga a gangue do ponto', () => {
  const san = byId.get('gang-operation-015');
  const off = fresh();
  revealCategory(off, san, keys);
  assert.equal(categoryShown(san, off), true);
  assert.equal(visibleGangs(off).length, 5, 'categoria desligada: liga só a gangue do ponto');
  const partial = fresh();
  toggleGang(partial, 'm7', true, keys);
  revealCategory(partial, san, keys);
  assert.equal(visibleGangs(partial).length, 7);
  const other = fresh();
  revealCategory(other, byId.get('safe-015'), keys);
  assert.ok(other.show.has('safe'));
});
