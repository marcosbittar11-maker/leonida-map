# Leonida Map

Aplicativo web em português brasileiro para consultar GTA VI no computador ou no celular enquanto você joga no PS5. É uma ferramenta de consulta de gameplay. O mapa abre direto, sem perguntar o capítulo, e todos os pontos catalogados ficam disponíveis. Só os filtros que você escolher limitam o que aparece.

[Abrir o Leonida Map no GitHub Pages](https://marcosbittar11-maker.github.io/leonida-map/)

## Executar

Requer Node.js 22.12 ou posterior compatível com Vite 8 e npm.

~~~sh
npm ci
npm run dev
~~~

Abra [http://localhost:5173](http://localhost:5173). A compilação que permite testar offline fica em `dist/`.

~~~sh
npm run build
npm run preview
~~~

O servidor de prévia abre em [http://localhost:4173](http://localhost:4173). O endereço de rede exibido pelo Vite pode ser usado no iPhone na mesma rede, se o firewall permitir. O service worker exige HTTPS ou `localhost`, então a instalação e o modo offline pelo celular usam a opção HTTPS abaixo.

## Hospedar grátis e instalar no iPhone

Publique o conteúdo de `dist/` em um host estático HTTPS. Para GitHub Pages, crie um repositório público, envie este projeto e escolha **Settings → Pages → GitHub Actions**. O fluxo **Publicar Leonida Map** roda a cada push na branch `main` e também pode ser disparado manualmente em **Actions**. O endereço HTTPS aparece na execução. [Documentação do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

Abra o endereço no Safari. Use **Compartilhar → Adicionar à Tela de Início**, ative **Abrir como App da Web** e toque em **Adicionar**. Abra o app instalado online uma vez para gravar os recursos locais. Quando uma versão nova do catálogo é instalada, o app avisa e oferece **Recarregar**. [Instruções da Apple](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios)

## Consultar

- Na primeira visita o mapa abre **limpo**, sem nenhuma categoria ativa. Recarregar a página ou voltar ao app em até 12 horas retoma de onde parou (posição, zoom, busca, filtros, painel, ponto aberto e Car Finder); depois disso o mapa volta limpo. Use **Mostrar tudo**, **Ocultar tudo**, a busca por categoria ou os oito grupos expansíveis (caixa de seleção com estado parcial e contador visíveis/total) para escolher o que aparece. Em **Operações > Operações ilegais**, a lista de gangues (Kingfishers, Kolts, M7, San4San e as demais, mais "Sem gangue publicada") filtra por gangue: com todas desligadas, marcar uma mostra só ela; a seleção é múltipla e entra na sessão e em "Memorizar filtros". A busca por pontos funciona com tudo oculto: o resultado selecionado ganha um pino temporário e a ficha oferece **Mostrar categoria**. Em **Configurações** há **Memorizar filtros ao reabrir o mapa** (desativado por padrão; mantém as categorias ativas também depois das 12 horas) e o tamanho dos pinos (Pequeno, Normal, Grande). Os símbolos podem ser conferidos em `icons.html`.
- Abra a aba **Veículos** para buscar um modelo ou fabricante, alternar entre lista e galeria, selecionar filtros e abrir uma ficha. A ordem por revenda usa a maior estimativa WAiNK conhecida da faixa. Valores observados por comprador aparecem separados.
- Na ficha, **Mostrar no mapa** centraliza um ponto fixo documentado. **Ver locais conhecidos no mapa** também inclui pontos comunitários com coordenadas. Essa visualização temporária é encerrada ao sair dela. Regiões e pontos de história sem local fixo comprovado ficam na ficha.
- A camada do mapa **Veículos variantes**, em **Mapa → Filtros → Veículos**, continua disponível. Em **Coleções de variantes**, escolha famílias como Street Racer, Ultra-Luxe ou Girlypop.
- Em **Configurações**, no cabeçalho, marque o que você já tem. São três equipamentos (Slim Jim, clonador de chaves e Snap Gun) e dois desbloqueios (assaltos a caixas de bancos e a cofres de bancos). As financeiras usam o desbloqueio de caixas, porque o jogo libera as duas no mesmo momento.
- O cadeado no canto do pino indica um equipamento ou desbloqueio obrigatório ainda desmarcado. O ponto continua no mapa e na busca.
- A Snap Gun aparece como opcional, porque chutar a porta também funciona.
- Contatos, edições, barco e oficinas aparecem na ficha como informação. Eles não bloqueiam pontos e não são dados como atendidos.
- Em **Filtros → Disponibilidade**, escolha entre todas as atividades, requisitos atendidos, pendentes ou desconhecidos. Também é possível filtrar por equipamento.
- Os filtros ativos aparecem como etiquetas removíveis, e **Limpar filtros** desfaz todos.
- Cada categoria mostra *visíveis/catalogados*, por exemplo Joalherias 20/20. A contagem não depende da área visível no mapa.
- O capítulo, quando conhecido, aparece na ficha apenas como informação de desbloqueio.
- As fichas reúnem senhas e como obtê-las, cofres, entradas, itens-chave, valores e fontes. Campos sem informação aparecem como desconhecidos.
- **Outros itens no local** liga cofres, armas, relógios e veículos ao complexo onde ficam. Os rankings não somam duas vezes o mesmo dinheiro.
- Marque conclusões na ficha do ponto e salve favoritos do mapa e do catálogo de veículos no mesmo backup.
- Use **Progresso → Exportar** para levar um backup ao celular. A importação combina favoritos, datas e pontos e mantém os equipamentos marcados no aparelho de destino. Backups e preferências de versões anteriores são convertidos: capítulo, proteção contra spoilers e requisitos que deixaram de ser configuráveis são descartados. O progresso permanece no navegador até que seja exportado ou removido pelo sistema.
- O mapa geral, os catálogos e os guias ficam disponíveis após a instalação do service worker. As fotos de veículos são armazenadas quando exibidas. O detalhe cartográfico também é armazenado conforme a navegação, até 3.000 tiles (≈ 9 MB), os mais antigos saem primeiro. Áreas ainda não vistas usam a visão geral offline. Os links externos precisam de conexão.

## Manutenção

| Caminho | Responsabilidade |
|---|---|
| `src/main.js`, `src/style.css` | Controles, fichas e interface responsiva |
| `src/map.js` | CRS.Simple, pinos individuais e visualização temporária |
| `public/data/catalog.json` | Catálogo, aliases, revisão e hashes SHA-256 |
| `public/data/vehicles.json`, `public/vehicles/` | Fichas consolidadas e capturas oficiais em WebP |
| `src/car-finder.js`, `src/vehicles.js` | Interface, fichas, busca e filtros de veículos |
| `src/guides.js` | Guias autorais, evidências e requisitos |
| `src/curation.js` | Correções manuais sobre o snapshot importado: duplicatas, reclassificações, nomes, subcategorias, fatos de operações, lojas e receptadores |
| `src/requirements.js` | Os cinco itens configuráveis, requisitos informativos e estados de disponibilidade |
| `src/data/safe-codes.js` | Senhas importadas do Leonida Lab, gerado por `scripts/import-safe-codes.mjs` |
| `scripts/audit.mjs`, `audit/`, `data/reference/` | Auditoria de cobertura, linha de base e listas externas de referência |
| `src/model.js` | Filtros, progresso versionado, validação e consolidação |
| `scripts/import.mjs`, `scripts/normalize.mjs` | Aquisição e deduplicação |
| `scripts/reconcile.mjs`, `data/reconciliation-reviewed.json`, `src/data/reconciliation.js` | Reconciliação do snapshot com os complementos já publicados (o ID antigo fica e o novo vira alias) |
| `scripts/locations-delta.mjs`, `scripts/compare-gtadb.mjs`, `scripts/compare-gta6help.mjs` | Delta auditável entre versões e comparações só de relatório |
| `scripts/update-vehicles.mjs`, `scripts/vehicles-normalize.mjs` | Atualização incremental dos veículos |
| `scripts/vehicle-overrides.json` | Aliases, correções e fontes verificadas manualmente |
| `src/tiles.js`, `scripts/import-tiles.mjs`, `public/tiles/game/` | Cartografia base GTADB (revisão fixa, sparse checkout); detalhes em CARTOGRAPHY.md |
| `scripts/offline.mjs`, `scripts/service-worker.js` | Empacotamento offline (visão geral em precache, detalhes sob demanda) |
| `scripts/perf/`, `src/perf.js`, `PERFORMANCE.md`, `docs/performance/` | Harness de desempenho (Chrome e WebKit, rede moldada), método, resultados e dados brutos |

~~~sh
npm run data:sync -- SHA_COMPLETO_DA_REVISAO --stage   # staging em data/staging/, sem tocar no catálogo publicado
node scripts/reconcile.mjs data/staging/catalog.json      # conferir aliases e revisão
npm run data:sync -- SHA_COMPLETO_DA_REVISAO             # depois de validar
node scripts/reconcile.mjs
npm run tiles:sync
npm run data:vehicles
node scripts/import-safe-codes.mjs
node scripts/audit.mjs
npm test
npm run build
npx playwright install chrome
npx playwright install webkit
npm run test:e2e
~~~

`npm run data:sync` sem argumento usa a última revisão validada (`defaultRevision` em `scripts/import.mjs`), nunca a mais recente da fonte. O sincronizador mantém IDs e aliases observados. Para corrigir um veículo, edite `scripts/vehicle-overrides.json` e mantenha o ID que já foi publicado. As observações anteriores são preservadas se uma fonte complementar falhar. O JSON do Leonida Lab é necessário para executar a atualização. Os catálogos ficam no repositório e permitem executar o app sem rodar a importação. Os dados importados (`public/data/catalog.json`) e as correções manuais (`src/curation.js`) ficam separados. Uma nova importação não sobrescreve correções verificadas. A auditoria grava `audit/AUDIT.md` e `audit/latest.json` sem alterar dados. Consulte [FONTES.md](FONTES.md) para atribuições, [COVERAGE.md](COVERAGE.md) para a cobertura e [PROGRESS.md](PROGRESS.md) para testes.

Projeto comunitário independente. Cartografia: GTA VI Map Tiles (CC BY 4.0), de [GTADB.ORG e contribuidores](https://map.gtadb.org), servidos sem alteração (a arte do mapa é da Rockstar Games; veja [CARTOGRAPHY.md](CARTOGRAPHY.md)). Locais e coordenadas adaptados de [Open GTA 6 Map](https://github.com/fbritoferreira/gta6) sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Os ícones são do [Lucide](https://lucide.dev/license). A legenda segue a associação de categorias do Open GTA 6 Map, com ajustes para os serviços do Leonida Map.

