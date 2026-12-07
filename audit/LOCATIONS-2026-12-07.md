# Auditoria de localizações · 07/12/2026 · versão 1.12.0

Antes: versão 1.11.0 (commit `310f6e2`), snapshot do Open GTA 6 Map `d8609016`. Depois: versão 1.12.0, snapshot `670dc19f8178ce6590ea9966b48f90c1c239465e` (07/12/2026, 18:41 UTC).
As contagens dos dois lados usam o código de cada versão (categorização, curadoria e aliases próprios), ou seja, o que o usuário via e o que verá.

Dados reproduzíveis:
- [locations-delta-2026-12-07.json](locations-delta-2026-12-07.json): `node scripts/locations-delta.mjs <worktree da 1.11.0> audit/locations-delta-2026-12-07.json`. Traz os IDs novos por categoria, os absorvidos, os removidos com alias e os alterados.
- [reconciliation-latest.json](reconciliation-latest.json): `node scripts/reconcile.mjs`. Traz os aliases automáticos e manuais e as 50 duplicatas prováveis deixadas para revisão.
- [gtadb-comparison-latest.json](gtadb-comparison-latest.json) e [gta6help-comparison-latest.json](gta6help-comparison-latest.json): só comparação.

## Resultado líquido

| | 1.11.0 | 1.12.0 | Delta |
|---|--:|--:|--:|
| Registros do snapshot | 5.665 | 9.174 | +3.509 |
| Pontos consultáveis (busca e ficha) | 5.704 | 8.850 | **+3.146** |
| Pontos com pino | 5.685 | 8.846 | **+3.161** |
| IDs antigos que resolvem para outro (aliases) | 51 | 171 | +120 |

O snapshot novo tem 3.518 IDs que não existiam antes, mas eles **não são 3.518 pinos novos**:
- 117 são registros do mesmo lugar ou item já publicado por outra fonte. Foram fundidos ao ID mais antigo e viraram alias.
- 252 ficam fora do mapa pela regra existente de veículos: 247 aparecimentos de modelos comuns, que não são variantes pessoais, e 5 pedidos de veículo. A regra não mudou nesta versão.
- 3 IDs publicados antes saíram da fonte como duplicatas e hoje resolvem para o sobrevivente.

Resta um ganho líquido de **3.146 pontos consultáveis**. Os pinos sobem 15 a mais que isso porque 15 itens que eram só pista ou ficha ganharam posição. São 13 laboratórios de Kitty Litter, o naufrágio Nuestra Señora del Ocio e a concessionária Übermacht, cada um com o registro de origem citado na ficha.

Nenhum ponto publicado na 1.11.0 deixou de ser consultável. Nenhum ID foi renumerado. Conclusões, favoritos e links antigos migram pelos aliases (`catalogAliases`).

## Por categoria (consultáveis; com pino entre parênteses quando diferente)

| Categoria | 1.11.0 | 1.12.0 | Delta com pino | Observação |
|---|--:|--:|--:|---|
| Caixas de loot amarelas `lootbox` (nova) | 0 | 794 | +794 | 250 vinham de "Outros" e 2 de Cartas; 542 IDs novos (um substitui a carta `collectible-card-115`) |
| Eventos aleatórios `event` | 276 | 759 | +483 | |
| Contêineres SCOOP `scoop` (nova) | 0 | 342 | +342 | 53 estavam em "Outros"; 289 novos |
| Meteoritos `meteorite` | 78 | 321 | +243 | Referência GTAVIMap: 304 |
| Cofres `safe` | 96 | 316 | +220 | 1 fundido ao ponto do Leonida Lab |
| Pacotes escondidos `package` (nova) | 0 | 212 | +212 | 71 estavam em "Outros"; 141 novos |
| Easter eggs `easter` | 22 | 200 | +178 | |
| Cartas `card` | 447 | 601 | +154 | 3 viraram caixas de loot na fonte; 1 duplicata removida pela fonte |
| Armas e coletes no chão `pickup` | 86 | 212 | +126 | |
| Transporte `transport` | 520 | 614 | +94 | 13 vieram de "Outros"; 10 pontos de ônibus fundidos ao Gameta |
| Dobrões `doubloon` (nova) | 0 | 92 | +92 | 1 era tesouro; referência GTAVIMap: 99 |
| Revistas `magazine` | 93 | 179 | +86 | 6 quadrinhos vieram de "Lojas" |
| Flamingos de cocaína `flamingo` | 55 | 121 | +66 | 1 fundido a pacote escondido; referência GTAVIMap: 123 |
| Arte de rua `streetart` | 62 | 114 | +52 | |
| Caça `hunting` | 9 | 51 | +42 | |
| ATMs `atm` | 181 | 213 | +32 | |
| WAiNK `waink` | 101 | 131 | +30 | |
| ATMs rebocáveis `towatm` | 96 | 123 | +27 | |
| Comida `food` | 296 | 323 | +27 | |
| Armas `weapon` | 87 | 110 | +23 | |
| Drogas `drug` | 16 | 38 | +22 | |
| Paraquedismo `parachute` | 7 | 28 | +21 | |
| Laboratórios de Kitty Litter `kitty` | 13 (0) | 20 (20) | +20 | 13 pistas ganharam posição; 7 novos; 14 declarados no jogo, ver nota |
| Descobertas subaquáticas `underwater` | 6 (5) | 25 (25) | +20 | 10 registros fundidos aos naufrágios do Gameta; referência GTAVIMap: 33 |
| Relógios de luxo `watch` | 23 | 42 | +19 | 1 fundido |
| Edifícios `building` | 517 | 535 | +18 | |
| Roupas para coletar `outfit` (nova) | 0 | 17 | +17 | |
| Veículos `vehicle` | 262 | 279 | +17 | |
| Peças de carros do Wyman `wyman` (nova) | 0 | 15 | +15 | |
| Mistérios `mystery` | 12 (9) | 26 (23) | +14 | 14 portais de Vice City |
| Roupas `clothes` | 69 | 80 | +11 | |
| Serviços públicos `civic` | 123 | 130 | +7 | |
| Encontros de carros `carmeet` (nova) | 0 | 6 | +6 | |
| Esconderijos `safehouse` | 22 | 28 | +6 | 1 garagem fundida |
| Serviços automotivos `carservice` | 10 | 14 | +4 | |
| Eletrônicos `electronics` | 15 | 18 | +3 | |
| Bares `bar`, Pesca `fishing`, Tesouros `treasure` | 143 · 36 · 6 | 145 · 38 · 8 | +2 cada | |
| Carregadores `ev`, Meditação, Lojas assaltáveis `store` | 124 · 10 · 106 | 125 · 11 · 107 | +1 cada | 35 carregadores fundidos ao Gameta |
| Concessionárias `dealership` | 8 (6) | 8 (7) | +1 | Übermacht ganhou posição |
| Lojas `shop` | 118 | 114 | −4 | 6 quadrinhos foram para Revistas; 2 novos |
| Outros `other` | 388 | 0 | −388 | Dividida nas categorias novas acima |

Sem alteração: Operações ilegais (43), joalherias, penhores, bancos, financeiras, receptadores e as demais categorias.

**Operações ilegais.** São 43 pontos: 39 no checklist do 100%, 1 da Ultimate Edition (PTT Youngin$) e 3 extras fora do checklist (Drumboyz, Small Weed Farm e o armazém Apollo Aggregates, sem gangue publicada). O registro novo `gang-compound-003` ("Gang Compound" sem nome) fica a 0,17 unidade da Watson Bay Safehouse e foi fundido a ela.

**Kitty Litter.** O jogo declara 14 laboratórios. O snapshot traz 20 registros, e 13 deles correspondem às 13 pistas da 1.8.0, uma a uma, pela descrição. As justificativas estão em `data/reconciliation-reviewed.json`. Os 7 restantes ficam publicados como registros do Open GTA 6 Map, sem afirmar que são laboratórios do checklist.

## Reconciliação (scripts/reconcile.mjs)

Regras automáticas, aplicadas só contra complementos publicados antes (Gameta e Leonida Lab), nunca entre dois registros do próprio snapshot. Cada regra exige o mesmo tipo e, quando há nome, o mesmo nome, dentro de um raio por tipo. O pareamento é 1:1 pela menor distância.

| Regra | Raio (unidades) | Fundidos |
|---|--:|--:|
| Tesouros do Kenton (mesmo nome) | 0,5 | 41 |
| Carregadores elétricos | 0,25 | 35 |
| Naufrágios (mesmo nome) | 1,0 | 10 |
| Pontos de ônibus | 0,15 | 10 |
| Cofres do Leonida Lab | 0,3 | 1 |
| **Automáticos** | | **97** |
| Revisados à mão (`data/reconciliation-reviewed.json`) | | **21** |

O ID que fica é sempre o publicado antes. O registro absorvido entrega à ficha a fonte, o nome alternativo (que passa a valer na busca) e, se faltava, a posição, com a origem citada em "Precisão da posição".

**Duplicatas prováveis deixadas para revisão: 50**, todas entre registros do próprio snapshot. São 24 de transporte, 7 de serviços públicos (por exemplo, os quatro "Prison Building"), 5 cartas com "Second spot for this card", 4 edifícios, 3 veículos e 2 dobrões (`treasure-006` e `doubloon-037`, a 0,4 unidade, com descrições diferentes), além de casos isolados. Nada foi fundido porque a própria fonte mantém os dois registros e não há segunda evidência independente.

## Removidos e alterados na fonte

- 9 IDs saíram. Todos têm alias para o sobrevivente: 6 marcos `L…` que a fonte já ligava a boates, postos e receptadores, `gang-compound-001` → `gang-operation-039`, `collectible-card-115` → `yellow-loot-box-9115` e `card-americas-next-top-hooker-025` → `card-americas-next-top-hooker-009`.
- 58 registros mudaram de nome, tipo, descrição ou posição: veja `changed` no JSON. A fonte também mudou o `kind` de 134 registros (55 flamingos, 70 armas únicas, 6 quadrinhos e outros). No app só os 6 quadrinhos mudaram de categoria, porque os demais já tinham a categoria certa pela curadoria.

## Outras fontes

| Fonte | Situação em 07/12/2026 | Uso |
|---|---|---|
| Open GTA 6 Map (CC BY 4.0) | `670dc19` baixado por SHA fixo, primeiro em staging | **Integrado** |
| GTADB, `map/data/6/landmarks.json` (CC BY 4.0) | `b6334a3` → `7c64dae` (05/12): 4.195 → 5.742 marcos (+1.547), nenhum removido, 1.381 reposicionados e 601 renomeados | **Só comparação**. Os 978 marcos `L…` do catálogo existem nas duas revisões. Mediana até o GTADB novo: 0,04 unidade. P90: 0,49. Há 83 marcos a mais de 1 unidade, listados para conferência. Nada importado; tiles e CRS intactos |
| GTA6Help / gta6-leonida-data (`ffc0b54`, 30/11) | 10.247 linhas: 5.112 GTAVIMap, 5.044 GTADB, 91 próprias | **Só comparação**. As 84 lojas próprias (CC BY) têm par local de mesmo nome a 3–4,5 unidades (precisão de quarteirão) e os 7 encontros de carros foram posicionados a partir de texto: nada a ganhar. As linhas GTAVIMap servem de referência de cobertura, sem republicar coordenadas: os termos do GTAVIMap não puderam ser conferidos (host bloqueado) |
| Leonida Lab, `api/data.json` | **Bloqueado** (proxy 403 / DNS) | Mantida a importação de 23/11 (`sha256 6ebe4b4b…`) |
| MapGenie, IGN | **Bloqueado** (fetch recusado) | Contagens de 24/11 continuam em `data/reference/`, **com essa data**: não são números atuais |
| Gameta, GTABase, GTA6Wiki, PowerPyx, GTA6GPS, ViceCityDB | **Bloqueados** (DNS fora da rede da sessão) | Não reconferidos. Os complementos Gameta da 1.8.0 continuam e não foram regenerados |
| GTA Town, MapPulse, Leonida Trail | Não consultados (sem endereço documentado e rede restrita) | — |
| Vice City API | `/map/pins` segue no plano Developer | Não usado: sem cadastro, sem chave, sem contorno |

## Limitações

- As referências de cobertura do GTAVIMap (dobrões 99, cofres 342, flamingos 123, meteoritos 304, subaquáticas 33) mostram onde ainda faltam itens, mas a fonte não pôde ter os termos verificados e não foi usada para criar pinos.
- Nenhuma categoria é declarada completa.
- Em algumas linhas do snapshot, a evidência é "unknown". As fichas mantêm o selo de evidência da fonte.
