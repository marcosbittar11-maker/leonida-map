import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { applyGuides, visible } from '../src/model.js';
// Contagens esperadas calculadas dos dados publicados: novas sincronizações não exigem números fixos nos testes.
const catalog=JSON.parse(await readFile(new URL('../public/data/catalog.json',import.meta.url),'utf8'));
const { version }=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));
const consultable=applyGuides(catalog).filter(visible);
const total=kind=>consultable.filter(p=>p.kind===kind).length;
const pinned=(kind,filter=()=>true)=>consultable.filter(p=>p.kind===kind&&p.x!=null&&filter(p)).length;

const map = page => page.locator('#map');
const detail = page => page.locator('#detail');
const tap = (page,name) => page.getByRole('button',{name,exact:true});
const query = page => page.getByRole('searchbox',{name:'Buscar em Leonida'});
async function ready(page) {
  await page.goto('/');
  await expect(map(page)).toHaveAttribute('data-points',/^\d+$/);
}
async function filters(page) {
  // Decide pelo estado do app, não pela visibilidade: durante a animação do painel no celular, isVisible respondia
  // "visível" num painel que fechava (ou "oculto" num que abria) e o botão, que alterna, ficava no estado errado.
  const open=await page.evaluate(()=>{const w=document.getElementById('workspace');
    return matchMedia('(max-width: 760px)').matches?w.classList.contains('panel-open'):!w.classList.contains('panel-collapsed');});
  if(!open) await tap(page,'Abrir filtros').click();
  await expect(query(page)).toBeVisible();
}
async function enableLayer(page,name) {
  await filters(page);
  await page.getByRole('checkbox',{name,exact:true}).check();
}
async function search(page,value) {
  await filters(page);
  await query(page).fill(value);
  await expect(page.getByRole('heading',{name:'Resultados'})).toBeVisible();
}
/** Recarrega como se a última visita tivesse sido há mais de 12 horas (envelhece a sessão antes de o app lê-la). */
async function reloadExpired(page) {
  await page.evaluate(()=>sessionStorage.setItem('test:expire-session','1'));
  await page.reload();
  await expect(map(page)).toHaveAttribute('data-points',/^\d+$/);
}
test.beforeEach(async({page})=>{
  await page.addInitScript(()=>{
    if(sessionStorage.getItem('test:expire-session')!=='1')return;
    sessionStorage.removeItem('test:expire-session');
    const key='leonida-map:session:v1', saved=JSON.parse(localStorage.getItem(key)||'null');
    if(saved){saved.savedAt-=13*3600e3;localStorage.setItem(key,JSON.stringify(saved));}
  });
});
async function settings(page, fn) {
  await page.locator('.chapter').click();
  await fn(page.locator('#dialog'));
  await tap(page,'Salvar configurações').click();
}
async function zoomPast(page,target) {
  // Um clique por vez: o Leaflet ignora cliques durante a animação de zoom.
  for(let i=0;i<12&&Number(await map(page).getAttribute('data-zoom'))<=target;i++) {
    const before=Number(await map(page).getAttribute('data-zoom'));
    await tap(page,'Aproximar').click();
    await expect.poll(async()=>Number(await map(page).getAttribute('data-zoom'))).toBeGreaterThan(before);
  }
  expect(Number(await map(page).getAttribute('data-zoom'))).toBeGreaterThan(target);
}
async function pick(page,text,id) {
  await search(page,text);
  await page.locator('[data-point="'+id+'"]').first().click();
  await expect(detail(page).locator('h2')).toBeVisible();
}

test('navegação, zoom, filtros de grupo e individuais, busca e seleção',async({page},info)=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await ready(page);
  await expect(map(page).locator('.tiles-overview img.leaflet-tile-loaded').first()).toBeVisible();
  // Sem faixa de atribuição nem substituto sobre a cartografia.
  await expect(page.locator('.leaflet-control-attribution, .leaflet-bottom.leaflet-left > *')).toHaveCount(0);
  if(info.project.name==='desktop') {
    const position=await map(page).boundingBox();
    const pane=map(page).locator('.leaflet-map-pane');
    const beforePan=await pane.evaluate(el=>el.style.transform);
    await page.mouse.move(position.x+75,position.y+position.height/2);
    await page.mouse.down();
    await page.mouse.move(position.x+190,position.y+position.height/2+30,{steps:9});
    await page.mouse.up();
    await expect.poll(()=>pane.evaluate(el=>el.style.transform)).not.toBe(beforePan);
    await tap(page,'Centralizar mapa').click();
  }
  const before=Number(await map(page).getAttribute('data-zoom'));
  await tap(page,'Aproximar').click();
  await expect.poll(async()=>Number(await map(page).getAttribute('data-zoom'))).toBeGreaterThan(before);
  await tap(page,'Centralizar mapa').click();
  await expect(map(page).locator('.map-cluster')).toHaveCount(0);
  await filters(page);
  await expect(map(page)).toHaveAttribute('data-points','0');
  await page.getByRole('checkbox',{name:'Operações',exact:true}).check();
  await expect.poll(async()=>Number(await map(page).getAttribute('data-points'))).toBeGreaterThan(300);
  const full=Number(await map(page).getAttribute('data-points'));
  await page.getByRole('checkbox',{name:/Bancos · caixa/}).uncheck();
  await expect.poll(async()=>Number(await map(page).getAttribute('data-points'))).toBeLessThan(full);
  await expect(page.getByRole('checkbox',{name:'Operações',exact:true})).toHaveJSProperty('indeterminate',true);
  await page.getByRole('checkbox',{name:/Bancos · caixa/}).check();
  await expect(page.getByRole('checkbox',{name:'Operações',exact:true})).toHaveJSProperty('indeterminate',false);
  await page.getByRole('checkbox',{name:'Operações',exact:true}).uncheck();
  await expect(map(page)).toHaveAttribute('data-points','0');
  await page.getByRole('checkbox',{name:'Operações',exact:true}).check();
  await enableLayer(page,'Exploração');
  await pick(page,'caranguejo pelican','safe-070');
  await tap(page,'Fechar detalhes').click();
  const pin=map(page).getByRole('button',{name:'Laboratório do Caranguejo',exact:true});
  if(info.project.name==='iphone') {
    await pin.tap();
    await expect.poll(async()=>{
      const pinBox=await pin.boundingBox(), sheet=await detail(page).boundingBox();
      return !!pinBox && !!sheet && pinBox.y+pinBox.height < sheet.y;
    }).toBe(true);
  } else await pin.click();
  await expect(detail(page)).toContainText('0072');
  await expect(detail(page)).toContainText('0212');
  await expect(page.locator('body')).toHaveJSProperty('scrollWidth',info.project.name==='desktop'?1440:393);
  expect(errors).toEqual([]);
});

test('sem capítulo: joalherias, penhores e bancos consultáveis; cadeado e filtros de disponibilidade',async({page})=>{
  await ready(page);
  await enableLayer(page,'Operações');
  await expect(page.locator('#chapter-gate')).toHaveCount(0);
  await expect(page.locator('#settings-label')).toHaveText('Configurações');
  await search(page,'lombank downtown');
  await expect(page.locator('[data-point="bank-021"]')).toBeVisible();
  await search(page,'avery pawn');
  await expect(page.locator('[data-point="smash-n-grab-034"]')).toBeVisible();
  await query(page).fill('');
  const counters=page.locator('.category-row');
  await expect(counters.filter({hasText:'Joalherias'}).locator('.counter')).toHaveText('20/20');
  await expect(counters.filter({hasText:'Casas de penhores'}).locator('.counter')).toHaveText('15/15');
  await expect(counters.filter({hasText:'Financeiras'}).locator('.counter')).toHaveText('7/7');
  await page.locator('#availability-filter').selectOption('unmet');
  await expect(counters.filter({hasText:'Joalherias'}).locator('.counter')).toHaveText('0/20');
  await expect(counters.filter({hasText:'Grandes bancos'}).locator('.counter')).toHaveText('8/8');
  await expect(map(page).locator('.map-pin.locked .pin-lock').first()).toBeAttached();
  await settings(page,async d=>{
    await d.getByRole('checkbox',{name:/Assaltos a caixas de bancos/}).check();
    await d.getByRole('checkbox',{name:/Assaltos a cofres de bancos/}).check();
  });
  await expect(page.locator('#settings-label')).toHaveText('Equipamentos 2/5');
  await expect(counters.filter({hasText:'Grandes bancos'}).locator('.counter')).toHaveText('0/8');
  await page.getByRole('button',{name:'Limpar filtros'}).first().click();
  await page.locator('[data-equipment-filter="snapgun"]').click();
  await expect(counters.filter({hasText:'Joalherias'}).locator('.counter')).toHaveText('20/20');
  await expect(counters.filter({hasText:'Casas de penhores'}).locator('.counter')).toHaveText('0/15');
  await page.locator('[data-clear="equipment:snapgun"]').click();
  await expect(counters.filter({hasText:'Casas de penhores'}).locator('.counter')).toHaveText('15/15');
  await pick(page,'donovan banks','smash-n-grab-007');
  await expect(detail(page)).toContainText('0104');
  await expect(detail(page)).toContainText('Snap Gun');
  await expect(detail(page)).toContainText('informativo');
});

test('configurações cabem no celular com rolagem interna e áreas seguras',async({page},info)=>{
  test.skip(info.project.name!=='iphone','Somente no perfil móvel');
  await page.setViewportSize({width:375,height:520});
  await ready(page);
  await page.locator('.chapter').click();
  const dialog=page.locator('#dialog');
  await expect(dialog.getByRole('heading',{name:'Configurações'})).toBeVisible();
  const box=await dialog.boundingBox();
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y+box.height).toBeLessThanOrEqual(520);
  const scroll=dialog.locator('.dialog-scroll');
  expect(await scroll.evaluate(el=>el.scrollHeight>el.clientHeight)).toBe(true);
  await expect(dialog.getByRole('button',{name:'Salvar configurações'})).toBeInViewport();
  await dialog.getByRole('checkbox',{name:/Assaltos a cofres de bancos/}).scrollIntoViewIfNeeded();
  await dialog.getByRole('checkbox',{name:/Assaltos a cofres de bancos/}).check();
  await dialog.getByRole('button',{name:'Salvar configurações'}).click();
  await expect(page.locator('#settings-label')).toHaveText('Equipamentos 1/5');
});

test('favorito, conclusão, checklist e round-trip de backup',async({page})=>{
  await ready(page);
  await pick(page,'apollo aggregates','L2453');
  await tap(page,'Favoritar ponto').click();
  await tap(page,'Concluir ponto').click();
  await expect(detail(page).getByText('Concluído',{exact:true})).toBeVisible();
  await page.reload();
  await tap(page,'Progresso').click();
  await expect(page.locator('#panel-content [data-point="L2453"]')).toBeVisible();
  const downloadPromise=page.waitForEvent('download');
  await tap(page,'Exportar').click();
  const download=await downloadPromise;
  const content=await readFile(await download.path());
  const backup=JSON.parse(content.toString());
  expect(backup.favorites).toContain('L2453');
  expect(backup.completed.L2453).toBeTruthy();
  await page.evaluate(()=>localStorage.clear());
  await page.reload();
  await tap(page,'Progresso').click();
  await page.locator('#backup-input').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:content});
  await expect(page.getByRole('status')).toHaveText('Progresso importado.');
  await expect(page.locator('#panel-content [data-point="L2453"]')).toBeVisible();
});

test('criação e edição de ponto personalizado',async({page})=>{
  await ready(page);
  await tap(page,'Adicionar ponto personalizado').click();
  await map(page).click({position:{x:180,y:129}});
  await page.getByLabel('Nome',{exact:true}).fill('Meu teste');
  await tap(page,'Salvar ponto').click();
  await expect(detail(page).getByRole('heading',{name:'Meu teste'})).toBeVisible();
  await tap(page,'Editar').click();
  await page.getByLabel('Nome',{exact:true}).fill('Meu ponto editado');
  await tap(page,'Salvar ponto').click();
  await expect(detail(page).getByRole('heading',{name:'Meu ponto editado'})).toBeVisible();
});

test('catálogo completo de milhares, pinos independentes e busca responsiva',async({page},info)=>{
  await ready(page);
  await filters(page);
  await tap(page,'Mostrar tudo').click();
  await expect.poll(async()=>Number(await map(page).getAttribute('data-points'))).toBeGreaterThan(8000);
  expect(Number(await map(page).getAttribute('data-drawn'))).toBeGreaterThan(1000);
  await expect(map(page).locator('.map-cluster')).toHaveCount(0);
  await filters(page);
  const start=Date.now();
  await query(page).fill('vice city');
  await expect.poll(async()=>Number(await map(page).getAttribute('data-points'))).toBeLessThan(5000);
  const elapsed=Date.now()-start;
  expect(elapsed).toBeLessThan(2500);
  await info.attach('medição de busca',{body:Buffer.from(elapsed+' ms para filtrar 5.665 pinos'),contentType:'text/plain'});
});

test('PWA carrega catálogo e mapa base com conexão bloqueada',async({page,context})=>{
  await ready(page);
  await enableLayer(page,'Exploração');
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
  await context.setOffline(true);
  await page.reload();
  await expect(map(page)).toHaveAttribute('data-points',/^\d+$/);
  await pick(page,'caranguejo','safe-070');
  await expect(detail(page)).toContainText('CLEAVES');
  // A visão geral (z0–z2) vem do precache; o mapa não fica vazio sem rede.
  const overview=map(page).locator('.tiles-overview img.leaflet-tile-loaded');
  await expect(overview.first()).toBeVisible();
  expect(await overview.first().evaluate(img=>img.naturalWidth)).toBe(256);
});


test('ranking de revenda abre ficha do catálogo consolidado',async({page})=>{
  await ready(page);
  await tap(page,'Rankings').click();
  await expect(page.getByRole('heading',{name:'Revenda de veículos'})).toBeVisible();
  const entry=page.locator('#vehicle-ranking [data-rank-vehicle]').first();
  await expect(entry).toBeVisible();
  await entry.click();
  await expect(page.locator('#vehicle-dialog')).toContainText('Revenda no modo livre');
});


test('preferências antigas migram sem capítulo nem filtros removidos e sem perder conclusões',async({page})=>{
  await page.addInitScript(()=>{
    const key='leonida-map:progress:v1';
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
      version:1,chapter:1,chapterSelected:true,spoilers:true,showUnknown:false,strictAccess:true,
      equipment:['jewelry','randy','cloner'],custom:[],favorites:['L2453'],completed:{L2453:'2026-11-24T12:00:00.000Z'},route:['L2453']
    }));
  });
  await page.goto('/');
  await expect(map(page)).toHaveAttribute('data-points',/^\d+$/);
  await expect(page.locator('#settings-label')).toHaveText('Equipamentos 1/5');
  await search(page,'richardson');
  await expect(page.locator('[data-point="smash-n-grab-011"]')).toBeVisible();
  await tap(page,'Progresso').click();
  await expect(page.locator('#panel-content [data-point="L2453"]')).toBeVisible();
  const progress=await page.evaluate(()=>JSON.parse(localStorage.getItem('leonida-map:progress:v1')));
  expect(progress.favorites).toEqual(['L2453']);
  expect(progress.equipment).toEqual(['cloner']);
  for(const key of ['chapter','chapterSelected','spoilers','showUnknown','strictAccess']) expect(progress).not.toHaveProperty(key);
});

test('busca com categorias ocultas: exibe o pino temporariamente e permite ativar a categoria',async({page})=>{
  await ready(page);
  await filters(page);
  await expect(page.getByRole('checkbox',{name:'Locais e serviços',exact:true})).not.toBeChecked();
  await search(page,'Port Gellhorn city town');
  const result=page.locator('[data-point="city-town-008"]');
  await expect(result).toBeVisible();
  await expect(map(page)).toHaveAttribute('data-points','0');
  await result.click();
  await expect(detail(page).locator('h2')).toBeVisible();
  await expect(map(page)).toHaveAttribute('data-points','1');
  await expect(map(page).locator('.map-pin.active')).toHaveCount(1);
  await tap(page,'Fechar detalhes').click();
  await expect(map(page)).toHaveAttribute('data-points','0');
  await filters(page);
  await result.click();
  await tap(page,'Mostrar categoria').click();
  await expect(tap(page,'Mostrar categoria')).toHaveCount(0);
  await expect(map(page)).toHaveAttribute('data-points','1');
  await page.waitForTimeout(400); // fim da animação do painel no celular
  await filters(page);
  await page.locator('[data-toggle-group="Locais e serviços"]').click();
  await expect(page.getByRole('checkbox',{name:/Edifícios e marcos/})).toBeChecked();
  await expect(page.getByRole('checkbox',{name:'Locais e serviços',exact:true})).toHaveJSProperty('indeterminate',true);
});

test('pinos, resultados, legenda e ficha usam os mesmos símbolos',async({page})=>{
  await ready(page);
  await search(page,'fleeca washington beach');
  const result=page.locator('[data-point="bank-001"]');
  const use=locator=>locator.locator('svg use').first().getAttribute('href');
  expect(await use(result.locator('.point-icon'))).toBe('#g-bank');
  await expect(page.getByRole('checkbox',{name:/Bancos · caixa/})).toHaveCount(0);
  await page.locator('[data-toggle-group="Operações"]').click();
  const row=page.getByRole('checkbox',{name:/Bancos · caixa/}).locator('..');
  expect(await use(row.locator('.category-symbol'))).toBe('#g-bank');
  await result.click();
  expect(await use(detail(page).locator('.point-icon'))).toBe('#g-bank');
  const pin=map(page).getByRole('button',{name:'Fleeca - Washington Beach (bloqueado)',exact:true});
  expect(await use(pin)).toBe('#g-bank');
  const colours=await pin.evaluate(el=>{const css=getComputedStyle(el);return [css.backgroundColor,css.color];});
  expect(colours[0]).not.toBe(colours[1]);
});

test('início limpo, Mostrar tudo, Ocultar tudo e contadores dinâmicos',async({page})=>{
  await ready(page);
  await expect(page.locator('#app-version')).toHaveText('v'+version);
  await filters(page);
  await expect(page.locator('[data-group]:checked')).toHaveCount(0);
  await expect(map(page)).toHaveAttribute('data-points','0');
  await expect(page.locator('#map-count')).toHaveText('0 pinos');
  await tap(page,'Mostrar tudo').click();
  await expect.poll(async()=>Number(await map(page).getAttribute('data-points'))).toBeGreaterThan(5000);
  await expect(page.locator('[data-group]:checked')).toHaveCount(8);
  await tap(page,'Ocultar tudo').click();
  await expect(map(page)).toHaveAttribute('data-points','0');
  await expect(page.locator('[data-group]:checked')).toHaveCount(0);
  await page.getByRole('button',{name:/^Atividades/}).click();
  await expect(page.locator('.category-row').filter({hasText:'Alvos do Bret'}).locator('.counter')).toHaveText('0/0');
  await expect(page.locator('.category-row').filter({hasText:'Alvos do Bret'}).getByRole('checkbox')).toBeDisabled();
  await page.getByRole('button',{name:/^Colecionáveis/}).click();
  await page.locator('.category-row').filter({hasText:'Cartas colecionáveis'}).getByRole('checkbox').check();
  await expect(page.locator('.category-row').filter({hasText:'Cartas colecionáveis'}).locator('.counter')).toHaveText(new RegExp('^\\d+/'+total('card')+'$'));
  await expect(page.locator('.category-row').filter({hasText:'Cartas colecionáveis'}).locator('.counter')).not.toHaveText('0/'+total('card'));
  await page.getByRole('searchbox',{name:'Buscar categoria'}).fill('flamingo');
  await expect(page.locator('.category-row')).toHaveCount(1);
  // Categoria nova da 1.5.0: caixas de paraquedas saíram dos BASE jumps (25 no checklist e no MapGenie).
  await page.getByRole('searchbox',{name:'Buscar categoria'}).fill('caixas de paraquedas');
  const parachute=page.locator('.category-row').filter({hasText:'Caixas de paraquedas'});
  await expect(page.locator('.category-row')).toHaveCount(1);
  await parachute.getByRole('checkbox').check();
  await expect(parachute.locator('.counter')).toHaveText(total('parachute')+'/'+total('parachute'));
});

test('filtros preservam a navegação interna; depois que a sessão vence, só voltam com a preferência ativa',async({page})=>{
  await ready(page);
  await enableLayer(page,'Colecionáveis');
  const cards=Number(await map(page).getAttribute('data-points'));
  expect(cards).toBeGreaterThan(100);
  await tap(page,'Rankings').click();
  await tap(page,'Veículos').click();
  await tap(page,'Mapa').click();
  await expect(map(page)).toHaveAttribute('data-points',String(cards));
  await page.reload();
  await expect(map(page)).toHaveAttribute('data-points',String(cards));
  await reloadExpired(page);
  await expect(map(page)).toHaveAttribute('data-points','0');
  await settings(page,async d=>{await d.getByRole('checkbox',{name:/Memorizar filtros/}).check();});
  await enableLayer(page,'Colecionáveis');
  await expect.poll(async()=>Number(await map(page).getAttribute('data-points'))).toBe(cards);
  await reloadExpired(page);
  await expect(map(page)).toHaveAttribute('data-points',String(cards));
  await settings(page,async d=>{await d.getByRole('checkbox',{name:/Memorizar filtros/}).uncheck();});
  await reloadExpired(page);
  await expect(map(page)).toHaveAttribute('data-points','0');
});

test('recarregar retoma mapa, busca, filtros, painel e ponto aberto; sessão vencida abre limpa',async({page},info)=>{
  await ready(page);
  await enableLayer(page,'Exploração');
  await search(page,'caranguejo');
  await page.locator('[data-point="safe-070"]').click();
  await expect(detail(page)).toContainText('CLEAVES');
  const zoom=await map(page).getAttribute('data-zoom');
  const points=await map(page).getAttribute('data-points');
  await page.reload();
  await expect(map(page)).toHaveAttribute('data-points',points);
  await expect(map(page)).toHaveAttribute('data-zoom',zoom);
  await expect(detail(page)).toContainText('CLEAVES');
  await filters(page);
  await expect(query(page)).toHaveValue('caranguejo');
  await expect(page.getByRole('checkbox',{name:'Exploração',exact:true})).toBeChecked();
  // Minimizar no iPhone: a página fica oculta e é descartada; o estado gravado nesse momento é o que volta.
  await tap(page,'Rankings').click();
  await page.evaluate(()=>{Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});document.dispatchEvent(new Event('visibilitychange'));});
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('leonida-map:session:v1')));
  expect(saved.panel).toBe('rank');
  await page.reload();
  await expect(page.locator('#panel-title')).toHaveText('Rankings');
  await reloadExpired(page);
  await expect(page.locator('#panel-title')).toHaveText('Explorar Leonida');
  await expect(map(page)).toHaveAttribute('data-points','0');
  await expect(detail(page)).toBeHidden();
  await filters(page);
  await expect(query(page)).toHaveValue('');
});

test('tamanho dos pinos: Pequeno, Normal e Grande',async({page})=>{
  await ready(page);
  await enableLayer(page,'Atividades');
  const pin=map(page).locator('.map-pin:not(.dot)').first();
  const size=async()=>(await pin.boundingBox()).width;
  await expect(pin).toBeVisible();
  const normal=await size();
  await settings(page,async d=>{await d.getByText('Grande',{exact:true}).click();});
  await expect.poll(size).toBeGreaterThan(normal);
  await settings(page,async d=>{await d.getByText('Pequeno',{exact:true}).click();});
  await expect.poll(size).toBeLessThan(normal);
  await page.reload();
  await enableLayer(page,'Atividades');
  await expect.poll(size).toBeLessThan(normal);
});

test('galeria de símbolos sem categorias ausentes ou repetidas, também offline',async({page,context})=>{
  await page.goto('/icons.html');
  await expect(page.getByRole('heading',{name:'Símbolos do Leonida Map'})).toBeVisible();
  await expect(page.locator('.gallery-check')).toContainText('Categorias sem símbolo: nenhuma');
  await expect(page.locator('.gallery-check')).toContainText('Símbolo repetido entre categorias: nenhum');
  expect(await page.locator('.gallery-card').count()).toBeGreaterThan(150);
  await page.goto('/');
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
  await context.setOffline(true);
  await page.goto('/icons.html');
  await expect(page.locator('.gallery-check')).toBeVisible();
});

test('variantes de veículos continuam filtráveis por coleção',async({page})=>{
  await ready(page);
  await enableLayer(page,'Veículos');
  await page.getByText('Coleções de variantes',{exact:true}).click();
  await expect(page.getByRole('checkbox',{name:/Stock Car/})).toBeChecked();
  await search(page,'Battler Picador');
  await expect(page.locator('[data-point="gameta-standout-1105"]')).toBeVisible();
  await page.getByRole('checkbox',{name:/Stock Car/}).uncheck();
  await expect(page.locator('[data-point="gameta-standout-1105"]')).toHaveCount(0);
  await search(page,'Zorrusso entrega inicial');
  await expect(page.locator('[data-point="vehicle-request-013"]')).toHaveCount(0);
});

test('cartografia do jogo: tiles nativos no nível certo, detalhe ao aproximar e créditos nas configurações',async({page},info)=>{
  const failed=[];page.on('requestfailed',r=>{if(r.url().includes('/tiles/')&&!/abort|cancel/i.test(r.failure()?.errorText||''))failed.push(r.url());});
  page.on('response',r=>{if(r.url().includes('/tiles/')&&r.status()>=400)failed.push(r.status()+' '+r.url());});
  await ready(page);
  const retina=await page.evaluate(()=>devicePixelRatio>=1.5);
  await zoomPast(page,4.5);
  const detail=map(page).locator('.tiles-detail img.leaflet-tile-loaded');
  await expect(detail.first()).toBeVisible();
  const levels=await detail.evaluateAll(list=>[...new Set(list.map(img=>Number(new URL(img.src).pathname.split('/').at(-2))))]);
  const zoom=Number(await map(page).getAttribute('data-zoom'));
  // Nível pedido = zoom arredondado (+1 em telas de alta densidade), limitado ao nível 6 da fonte.
  expect(levels).toEqual([Math.min(6,Math.round(zoom)+(retina?1:0))]);
  const size=await detail.first().evaluate(img=>img.getBoundingClientRect().width);
  expect(Math.round(size/2**(zoom-Math.round(zoom)))).toBe(retina?128:256);
  if(info.project.name==='desktop') {
    // Roda do mouse: zoom fracionário (passo 0,75) para os dois lados, sem falhas de tile.
    const box=await map(page).boundingBox();
    await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
    await page.mouse.wheel(0,240);
    await expect.poll(async()=>Number(await map(page).getAttribute('data-zoom'))).toBeLessThan(zoom);
    await page.mouse.wheel(0,-120);
    await expect.poll(async()=>Number(await map(page).getAttribute('data-zoom'))%1).not.toBe(0);
    await expect(map(page).locator('.tiles-detail img.leaflet-tile-loaded').first()).toBeVisible();
  }
  await expect(page.locator('#map')).not.toHaveAttribute('data-detail-failures',/.+/);
  expect(failed).toEqual([]);
  await page.locator('.chapter').click();
  const credits=page.locator('#dialog fieldset.credits');
  await expect(credits).toContainText('GTA VI Map Tiles (CC BY 4.0)');
  await expect(credits.getByRole('link',{name:/map\.gtadb\.org/})).toHaveAttribute('href','https://map.gtadb.org');
  await expect(credits.getByRole('link',{name:/Open GTA 6 Map/})).toBeVisible();
  await info.attach('níveis de tile',{body:Buffer.from(JSON.stringify({zoom,levels,size,retina})),contentType:'application/json'});
});

test.describe('falha do fornecedor de tiles',()=>{
  test.use({serviceWorkers:'block'});
  test('tile de detalhe que falha fica transparente sobre a visão geral e avisa uma vez',async({page})=>{
    await page.route(/\/tiles\/game\/[3-6]\//,route=>route.abort());
    await ready(page);
    await zoomPast(page,4.5);
    await expect(map(page)).toHaveAttribute('data-detail-failures',/^[1-9]/,{timeout:15000});
    await expect(page.locator('#toast')).toContainText('mostrando a visão geral');
    const hidden=await map(page).locator('.tiles-detail img').evaluateAll(list=>list.filter(img=>img.style.visibility==='hidden').length);
    expect(hidden).toBeGreaterThan(0);
    await expect(map(page).locator('.tiles-overview img.leaflet-tile-loaded').first()).toBeVisible();
  });
});

// Versão 1.8.0: pontos do Gameta, flamingos reclassificados e pistas sem pino.
test('Tesouros do Kenton: filtro, 41 pinos, conclusão individual persistente e fonte',async({page})=>{
  await ready(page);
  await filters(page);
  await page.getByRole('button',{name:/^Colecionáveis/}).click();
  const row=page.locator('.category-row').filter({hasText:'Tesouros do Kenton'});
  await expect(row.locator('.counter')).toHaveText('0/41');
  await row.getByRole('checkbox').check();
  await expect(row.locator('.counter')).toHaveText('41/41');
  await expect(map(page)).toHaveAttribute('data-points','41');
  await search(page,'Golden Llama');
  await page.locator('[data-point="gameta-kenton-2716"]').click();
  await expect(detail(page).locator('h2')).toContainText('Golden Llama');
  await expect(detail(page)).toContainText('Nuestra Señora Lujuriosa');
  await expect(detail(page)).toContainText('Também catalogado como');
  await expect(detail(page).locator('.point-icon use')).toHaveAttribute('href','#g-kenton');
  await tap(page,'Concluir ponto').click();
  await expect(tap(page,'Reabrir ponto')).toBeVisible();
  await page.reload();
  await expect(map(page)).toHaveAttribute('data-points',/^\d+$/);
  await search(page,'Golden Llama');
  await page.locator('[data-point="gameta-kenton-2716"]').click();
  await expect(tap(page,'Reabrir ponto')).toBeVisible();
});

test('naufrágios aproximados e laboratórios (pistas com posição da fonte) aparecem com todas as categorias desligadas',async({page})=>{
  await ready(page);
  await filters(page);
  await expect(map(page)).toHaveAttribute('data-points','0');
  // A pista antiga mantém o ID e ganhou a posição do registro equivalente do Open GTA 6 Map: pino temporário pela busca.
  await search(page,'Kitty Litter Balsero');
  await expect(page.locator('[data-point="clue-kitty-balsero-2"]')).toBeVisible();
  await page.locator('[data-point="clue-kitty-balsero-2"]').click();
  await expect(detail(page)).toContainText('Posição do registro kitty-litter-lab-008');
  await expect(tap(page,'Mostrar categoria')).toBeVisible();
  await expect(map(page)).toHaveAttribute('data-points','1');
  // Naufrágio aproximado: não se apresenta como exato
  await tap(page,'Fechar detalhes').click();
  await page.waitForTimeout(400); // fim da animação do painel no celular
  await search(page,'Nuestra Señora Lujuriosa');
  await page.locator('[data-point="gameta-wreck-lujuriosa"]').click();
  await expect(detail(page)).toContainText('posição aproximada');
  await expect(detail(page)).toContainText('Precisão da posição');
});

test('flamingos de cocaína: categoria própria, contagem dos dados',async({page})=>{
  await ready(page);
  await filters(page);
  await query(page).fill('');
  await page.getByRole('searchbox',{name:'Buscar categoria'}).fill('flamingos');
  const row=page.locator('.category-row').filter({hasText:'Flamingos de cocaína'});
  await expect(row.locator('.counter')).toHaveText('0/'+total('flamingo'));
  await row.getByRole('checkbox').check();
  await expect(map(page)).toHaveAttribute('data-points',String(pinned('flamingo')));
});

test('ATMs, carregadores e pontos de ônibus do Gameta usam as categorias e símbolos existentes',async({page})=>{
  await ready(page);
  await filters(page);
  await page.getByRole('button',{name:/^Locais e serviços/}).click();
  const ev=page.locator('.category-row').filter({hasText:'Carregadores elétricos'});
  await expect(ev.locator('.counter')).toHaveText('0/'+total('ev'));
  await ev.getByRole('checkbox').check();
  await expect.poll(async()=>Number(await map(page).getAttribute('data-points'))).toBe(pinned('ev'));
  const atm=page.locator('.category-row').filter({hasText:'Caixas eletrônicos (ATMs)'});
  await expect(atm.locator('.counter')).toHaveText('0/'+total('atm'));
  await expect(page.locator('.category-row').filter({hasText:'Contatos'}).locator('.counter')).toHaveText('0/10');
  // Kitty Litter deixou de ser só pista: 13 pistas da PowerPyx ganharam posição e o snapshot trouxe mais laboratórios.
  await page.getByRole('button',{name:/^Operações/}).click();
  const kitty=page.locator('.category-row').filter({hasText:'Kitty Litter'});
  await expect(kitty.locator('.counter')).toHaveText('0/'+total('kitty'));
  await expect(kitty.getByRole('checkbox')).toBeEnabled();
});

// Versão 1.9.0: o mapa abre antes do catálogo.
test.describe('inicialização com o mapa antes do catálogo',()=>{
  test.use({serviceWorkers:'block'});
  test('tiles aparecem enquanto o catálogo não chegou; controles de dados ficam inertes e depois liberam',async({page})=>{
    let release;const gate=new Promise(resolve=>{release=resolve;});
    await page.route('**/data/catalog.json',async route=>{await gate;await route.continue();});
    await page.goto('/?perf');
    await expect(map(page).locator('.tiles-overview img.leaflet-tile-loaded').first()).toBeVisible();
    await expect(page.locator('#map-count')).toHaveText('Carregando…');
    await expect(page.locator('#sidebar')).toHaveAttribute('inert','');
    await expect(page.locator('nav[aria-label="Navegação principal"]')).toHaveAttribute('inert','');
    await expect(page.locator('.chapter')).toHaveAttribute('inert','');
    expect(await page.locator('#map .leaflet-map-pane').count()).toBe(1);
    // Zoom e centralização já funcionam com o mapa base
    const zoom=()=>page.evaluate(()=>window.__leonida.map.getZoom());
    const before=await zoom();
    await tap(page,'Aproximar').click();
    await expect.poll(zoom).toBeGreaterThan(before);
    release();
    await expect(map(page)).toHaveAttribute('data-points',/^\d+$/);
    await expect(page.locator('#sidebar')).not.toHaveAttribute('inert','');
    await expect(page.locator('#panel-content')).toHaveAttribute('aria-busy','false');
    expect(await page.locator('#map .leaflet-map-pane').count()).toBe(1);
    await expect(page.locator('#startup-error')).toBeHidden();
  });

  test('falha do catálogo mantém o mapa, oferece nova tentativa e recupera sem duplicar mapa nem ouvintes',async({page})=>{
    let failures=0;
    await page.route('**/data/catalog.json',route=>failures++<1?route.abort():route.continue());
    await page.goto('/');
    await expect(page.locator('#startup-error')).toBeVisible();
    await expect(page.locator('#startup-error')).toContainText('O mapa continua disponível');
    await expect(map(page).locator('.tiles-overview img.leaflet-tile-loaded').first()).toBeVisible();
    await expect(map(page)).not.toHaveAttribute('data-points',/.*/);
    await page.getByRole('button',{name:'Tentar novamente'}).click();
    await expect(map(page)).toHaveAttribute('data-points',/^\d+$/);
    await expect(page.locator('#startup-error')).toBeHidden();
    expect(await page.locator('#map .leaflet-map-pane').count()).toBe(1);
    // Um único ouvinte de clique: concluir e reabrir alternam uma vez cada.
    await pick(page,'caranguejo','safe-070');
    await tap(page,'Concluir ponto').click();
    await expect(tap(page,'Reabrir ponto')).toBeVisible();
    await tap(page,'Reabrir ponto').click();
    await expect(tap(page,'Concluir ponto')).toBeVisible();
  });
});

test('subfiltros por gangue: M7, San4San, pai indeterminado, busca de categoria, ficha e sessão',async({page})=>{
  await ready(page);
  await filters(page);
  await page.getByRole('button',{name:/^Operações/}).click();
  const parent=page.locator('.subgroup-head input[data-kind="gang"]');
  await expect(parent).not.toBeChecked();
  await page.getByRole('button',{name:'Expandir gangues'}).click();
  const gang=name=>page.locator('#gang-list .category-row').filter({hasText:name});
  await expect(page.locator('#gang-list')).toContainText('39 no checklist do 100%');
  await expect(page.locator('#gang-list')).toContainText('1 da Ultimate Edition');
  await expect(gang('M7').locator('.counter')).toHaveText('0/2');
  await gang('M7').getByRole('checkbox').check();
  await expect(map(page)).toHaveAttribute('data-points','2');
  await expect(gang('M7').locator('.counter')).toHaveText('2/2');
  expect(await parent.evaluate(box=>box.indeterminate)).toBe(true);
  await gang('San4San').getByRole('checkbox').check();
  await expect(map(page)).toHaveAttribute('data-points','7');
  // Filtro cumulativo: só pendentes (nada concluído ainda) mantém os 7.
  await page.reload();
  await expect(map(page)).toHaveAttribute('data-points','7');
  await filters(page);
  await expect(gang('M7').getByRole('checkbox')).toBeChecked();
  await expect(gang('Kingfishers').getByRole('checkbox')).not.toBeChecked();
  // Pai marcado seleciona todas; desmarcado, nenhuma.
  await parent.check();
  await expect(map(page)).toHaveAttribute('data-points',String(pinned('gang')));
  expect(await parent.evaluate(box=>box.indeterminate)).toBe(false);
  await parent.uncheck();
  await expect(map(page)).toHaveAttribute('data-points','0');
  // Recolhida, a busca de categoria acha a gangue.
  await page.getByRole('button',{name:'Recolher gangues'}).click();
  await expect(page.locator('#gang-list')).toHaveCount(0);
  await page.getByRole('searchbox',{name:'Buscar categoria'}).fill('san4san');
  await expect(page.locator('#gang-list .category-row')).toHaveCount(1);
  await page.getByRole('searchbox',{name:'Buscar categoria'}).fill('');
  // Mostrar tudo inclui todas as gangues; a ficha liga a gangue do ponto.
  await tap(page,'Mostrar tudo').click();
  await expect(parent).toBeChecked();
  await tap(page,'Ocultar tudo').click();
  await search(page,'San4San');
  await page.locator('[data-point="gang-operation-015"]').click();
  await tap(page,'Mostrar categoria').click();
  // A busca 'San4San' continua ativa; com a gangue ligada, os 5 pinos dela ficam no mapa.
  await expect(map(page)).toHaveAttribute('data-points','5');
  await expect(tap(page,'Mostrar categoria')).toHaveCount(0);
});
