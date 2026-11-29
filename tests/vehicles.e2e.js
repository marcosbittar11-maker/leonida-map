
import { test, expect } from '@playwright/test';

const catalog = page=>page.locator('#vehicle-finder');
const dialog = page=>page.locator('#vehicle-dialog');
const finderSearch = page=>page.getByRole('searchbox',{name:'Buscar veículos'});
const tab = (page,name)=>page.getByRole('navigation',{name:'Navegação principal'}).getByRole('button',{name,exact:true});
const card = (page,id)=>catalog(page).locator('[data-vehicle-detail="'+id+'"]');
async function enter(page) {
  await page.goto('/');
  await tab(page,'Veículos').click();
  await expect(catalog(page).locator('.vf-count')).toHaveText(/\d+ veículos/);
}

test('Car Finder pesquisa, filtra, alterna visualização e guarda favoritos',async({page},info)=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await enter(page);
  await expect(tab(page,'Rotas')).toHaveCount(0);
  await expect(catalog(page).getByRole('heading',{name:/Supercarros/})).toBeVisible();
  await finderSearch(page).fill('Obéy dra');
  const drafter=card(page,'obey-8f-drafter');
  await expect(drafter).toBeVisible();
  await catalog(page).getByText('Filtros',{exact:true}).click();
  await catalog(page).getByLabel('Revenda mínima').fill('10000');
  await expect(drafter).toHaveCount(0);
  await catalog(page).getByRole('button',{name:'Limpar filtros'}).click();
  await catalog(page).getByText('Filtros',{exact:true}).click();
  await expect(drafter).toBeVisible();
  await catalog(page).getByLabel('Ordenar').selectOption('speed');
  await catalog(page).getByRole('button',{name:'Galeria'}).click();
  await expect(catalog(page).locator('.vf-cards.gallery')).toBeVisible();
  await drafter.click();
  await expect(dialog(page).getByRole('heading',{name:/8F Drafter/})).toBeVisible();
  await expect(dialog(page)).toContainText('Desempenho');
  await dialog(page).getByRole('button',{name:/Favoritar/}).click();
  await expect(dialog(page).getByRole('button',{name:/Favoritar/})).toHaveAttribute('aria-pressed','true');
  await dialog(page).getByRole('button',{name:'Fechar ficha'}).click();
  await page.reload();
  await tab(page,'Veículos').click();
  await catalog(page).getByRole('button',{name:'Favoritos',exact:true}).click();
  await expect(drafter).toBeVisible();
  await expect(catalog(page).locator('.vf-count')).toHaveText('1 veículo');
  expect(await page.locator('body').evaluate(e=>e.scrollWidth)).toBe(info.project.name==='iphone'?393:1440);
  expect(errors).toEqual([]);
});

test('ficha de variante fixa abre mapa temporário e ponto relatado é opcional',async({page})=>{
  await enter(page);
  await finderSearch(page).fill('Big Cat Furia');
  await card(page,'variant-piccia-big-cat-furia').click();
  await expect(dialog(page)).toContainText('Avançado');
  await dialog(page).getByRole('button',{name:'Mostrar no mapa',exact:true}).click();
  await expect(tab(page,'Mapa')).toHaveAttribute('aria-current','page');
  const fixed=page.locator('.car-finder-pin.fixed');
  await expect(fixed).toHaveCount(1);
  await expect(page.locator('#map')).toHaveAttribute('data-zoom','4');
  await fixed.click();
  await expect(page.locator('.vehicle-map-popup')).toContainText('Mansão');
  await page.locator('.vehicle-map-back').click();
  await expect(dialog(page)).toBeVisible();
  await expect(page.locator('.car-finder-pin')).toHaveCount(0);
  await dialog(page).getByRole('button',{name:'Fechar ficha'}).click();
  await finderSearch(page).fill('Battler Picador');
  await card(page,'variant-declasse-battler-picador').click();
  await expect(dialog(page).getByRole('button',{name:'Mostrar no mapa',exact:true})).toHaveCount(0);
  await dialog(page).getByRole('button',{name:'Ver locais conhecidos no mapa'}).click();
  await expect(page.locator('.car-finder-pin.reported')).toHaveCount(2);
  await page.getByRole('button',{name:'Ocultar locais do veículo'}).click();
  await expect(page.locator('.car-finder-pin')).toHaveCount(0);
});

test('sem capítulo, a ficha mostra os pontos e o catálogo funciona offline',async({page,context})=>{
  await enter(page);
  await finderSearch(page).fill('Big Cat Furia');
  await card(page,'variant-piccia-big-cat-furia').click();
  await expect(dialog(page).getByRole('button',{name:'Mostrar no mapa',exact:true})).toBeVisible();
  await expect(dialog(page)).toContainText('Starfish Island');
  await dialog(page).getByRole('button',{name:'Fechar ficha'}).click();
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await finderSearch(page).fill('Grotti Cheetah');
  await card(page,'grotti-cheetah-95').click();
  await expect.poll(()=>dialog(page).locator('img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
  await context.setOffline(true);
  await page.reload();
  // A ficha aberta antes de recarregar volta sozinha (sessão), também sem conexão.
  await expect(dialog(page)).toContainText('Cheetah');
  await expect(finderSearch(page)).toHaveValue('Grotti Cheetah');
  await expect.poll(()=>dialog(page).locator('img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
  await dialog(page).getByRole('button',{name:'Fechar ficha'}).click();
  await finderSearch(page).fill('Zorrusso');
  await card(page,'granforma-zorrusso').click();
  await expect(dialog(page)).toContainText('Revenda no modo livre');
});

test('filtro de classe lista só classes com veículos pessoais',async({page})=>{
  await enter(page);
  await catalog(page).getByText('Filtros',{exact:true}).click();
  const classes=catalog(page).locator('select[name="class"]');
  const labels=await classes.locator('option').allTextContents();
  for (const name of ['Todas','Muscle','Supercarros','Motos','SUVs']) expect(labels).toContain(name);
  for (const name of ['Peruas','Compactos','Karts','Trens','Monopostos','Embarcações','Aviões','Helicópteros','Militares','Emergência']) expect(labels).not.toContain(name);
  // Nenhuma classe da lista fica vazia.
  for (const value of await classes.locator('option').evaluateAll(list=>list.map(o=>o.value).filter(Boolean))) {
    await classes.selectOption(value);
    await expect(catalog(page).locator('.vf-count')).toHaveText(/^[1-9][\d.]* veículos?$/);
  }
});

test('compatibilidade combina comprador, segurança e desbloqueios informados',async({page})=>{
  await enter(page);
  await finderSearch(page).fill('vapid caracara 4x4');
  const car=card(page,'vapid-caracara-4x4');
  await expect(car).toBeVisible();
  await catalog(page).getByText('Filtros',{exact:true}).click();
  await catalog(page).getByRole('combobox',{name:'Comprador',exact:true}).selectOption('pay');
  await catalog(page).getByRole('combobox',{name:'Rastreador',exact:true}).selectOption('standard');
  await catalog(page).getByRole('combobox',{name:'Alarme',exact:true}).selectOption('true');
  await catalog(page).getByRole('combobox',{name:'Clonador de chaves',exact:true}).selectOption('true');
  await expect(car).toBeVisible();
  await catalog(page).getByLabel('Apenas compatíveis com meus equipamentos').check();
  await expect(car).toHaveCount(0);
  await page.locator('.chapter').click();
  const settings=page.locator('#dialog');
  await settings.getByRole('checkbox',{name:/Clonador de chaves/}).check();
  await expect(settings.getByRole('checkbox',{name:/Oficina/})).toHaveCount(0);
  await settings.getByRole('button',{name:'Salvar configurações'}).click();
  await expect(car).toBeVisible();
  await catalog(page).getByRole('combobox',{name:'Disponibilidade',exact:true}).selectOption('fixed');
  await expect(car).toHaveCount(0);
});

test('revenda separa scan observado, referência do modelo base e cotações de outro escopo',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await enter(page);
  await finderSearch(page).fill('purple drank');
  await card(page,'variant-progen-purple-drank-emerus').click();
  await expect(dialog(page)).toContainText('Revenda no modo livre');
  await expect(dialog(page).getByText('Scans de rua e fontes de preço')).toHaveCount(0);
  await dialog(page).getByText('Outras cotações (fora da faixa de revenda livre)').click();
  await expect(dialog(page)).toContainText('NiaDB');
  await expect(dialog(page).locator('a[href="https://meowdb.com/gta6/vehicles/progen-purple-drank-emerus"]').first()).toBeVisible();
  await dialog(page).getByRole('button',{name:'Fechar ficha'}).click();
  await finderSearch(page).fill('gold rope infernus');
  const variant=card(page,'variant-pegassi-gold-rope-infernus');
  await expect(variant).toBeVisible();
  await catalog(page).getByText('Filtros',{exact:true}).click();
  await catalog(page).getByLabel('Apenas com valor de revenda conhecido').check();
  await expect(variant).toHaveCount(0);
  await catalog(page).getByLabel('Apenas com valor de revenda conhecido').uncheck();
  await variant.click();
  await expect(dialog(page)).not.toContainText('Referência do modelo base');
  await expect(dialog(page).getByText('Scans de rua e fontes de preço')).toHaveCount(0);
  await dialog(page).getByRole('button',{name:'Fechar ficha'}).click();
  await finderSearch(page).fill('comet s2');
  await card(page,'pfister-comet-s2').click();
  await dialog(page).getByText('Outras cotações').click();
  await expect(dialog(page)).toContainText('Veículo destruído');
  expect(errors).toEqual([]);
});


test('GTA+ aparece como nota compacta sem duplicar a cotação principal',async({page})=>{
  await enter(page);
  await finderSearch(page).fill('Comet S2');
  const comet=card(page,'pfister-comet-s2');
  await expect(comet).toBeVisible();
  await expect(catalog(page).locator('.vf-bonus-hint')).toHaveText('GTA+: +10% sobre o valor-base');
  await expect(comet).not.toContainText('GTA+ observado');
  await comet.click();
  await expect(dialog(page).locator('.vf-bonus-hint')).toHaveText('GTA+: +10% sobre o valor-base');
  await expect(dialog(page).getByText('Outras cotações (fora da faixa de revenda livre)')).toBeVisible();
});
