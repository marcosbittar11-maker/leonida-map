import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {applyGuides, categoryCounts, onMap, freshProgress} from '../src/model.js';
import {categoryByKey} from '../src/registry.js';
const catalog=JSON.parse(readFileSync(new URL('../public/data/catalog.json',import.meta.url),'utf8'));
test('concessionárias têm IDs estáveis, fontes, modelos e posição com evidência',()=>{
 const points=applyGuides(catalog), dealers=points.filter(p=>p.kind==='dealership');
 assert.equal(dealers.length,8);
 // 7 com pino: dealer-ubermacht ganhou a posição do registro car-dealership-002 (Open GTA 6 Map 670dc19).
 assert.equal(dealers.filter(p=>p.x!=null).length,7);
 assert.equal(points.find(p=>p.id==='dealer-ubermacht').absorbed[0],'car-dealership-002');
 assert.ok(!points.some(p=>p.id==='car-dealership-001'||p.id==='car-dealership-002'),'sem pino duplicado');
 assert.equal(new Set(dealers.map(p=>p.id)).size,8);
 assert.equal(categoryByKey.get('dealership').group,'Veículos');
 for(const p of dealers){assert.ok(p.refs.length);assert.ok(p.fields['Marcas documentadas']);assert.ok(p.fields['Precisão da posição']);}
 assert.equal(points.find(p=>p.id==='fence-009').kind,'fence');
 assert.equal(points.find(p=>p.id==='dealer-sunrise-premium-autos').x,points.find(p=>p.id==='vehicle-request-014').x);
 assert.match(points.find(p=>p.id==='L1599').search,/growler/);
 const shown=dealers.filter(p=>onMap(p,{show:new Set(['dealership'])},freshProgress()));
 assert.equal(shown.length,7);
 assert.equal(categoryCounts(points,shown).get('dealership').total,8);
});
