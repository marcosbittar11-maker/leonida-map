# Auditoria de cobertura · 2026-12-07

Gerado por `node scripts/audit.mjs`. Revisão do catálogo: `670dc19f8178ce6590ea9966b48f90c1c239465e`. Linha de base: versão 1.2.0 (commit a5aef22), capítulo 3, todas as camadas.

## Listas nominais externas

| Lista | Esperado | Local | Encontrados | Ausentes | Em outra categoria |
| --- | --: | --: | --: | --- | --- |
| jewelry | 20 | 20 | 20 | — | — |
| pawn | 15 | 15 | 15 | — | — |
| bank | 14 | 14 | 14 | — | — |
| bigbank | 8 | 8 | 8 | — | — |
| payday | 7 | 7 | 7 | — | — |
| gang | 39 + 1 | 43 | 40 | — | — |
| fastfood | 21 | 107 | 21 | — | — |
| liquor | 14 | 107 | 13 | — | Three Sheets Liquor → liquor-store-002 (easter) |

### Pontos locais fora das listas

- **gang**: Drumboyz (`gang-compound-002`), Small Weed Farm (`gang-operation-046`), Armazém Apollo Aggregates (`L2453`)

## Categorias

| Categoria | Grupo | Antes (cap. 3) | Agora | Recuperados | Com valor | Requisitos conhecidos | Desconhecidos | Vinculados |
| --- | --- | --: | --: | --: | --: | --: | --: | --: |
| Voos sob pontes `bridge` | Atividades | 0 | 202 | 202 | 0 | 0 | 0 | 0 |
| Saltos acrobáticos `stunt` | Atividades | 0 | 130 | 130 | 0 | 0 | 0 | 0 |
| Basquete `hoop` | Atividades | 0 | 100 | 100 | 0 | 0 | 0 | 0 |
| Corridas `race` | Atividades | 0 | 54 | 54 | 0 | 0 | 0 | 0 |
| Minijogos · arcades e minigolfe `arcade` | Atividades | 0 | 51 | 51 | 0 | 0 | 0 | 0 |
| Caça `hunting` | Atividades | 0 | 51 | 9 | 0 | 0 | 0 | 0 |
| Corridas de drone `drone` | Atividades | 0 | 42 | 42 | 0 | 0 | 0 | 0 |
| Voos de faca `knife` | Atividades | 0 | 40 | 40 | 0 | 0 | 0 | 0 |
| Pesca `fishing` | Atividades | 0 | 38 | 36 | 0 | 0 | 0 | 0 |
| Paraquedismo `basejump` | Atividades | 0 | 25 | 25 | 0 | 0 | 0 | 0 |
| Estandes de tiro `range` | Atividades | 0 | 15 | 15 | 0 | 0 | 0 | 0 |
| Meditação `meditation` | Atividades | 0 | 11 | 10 | 0 | 0 | 0 | 0 |
| Academias `gym` | Atividades | 9 | 9 | 0 | 0 | 0 | 0 | 0 |
| Cartas colecionáveis `card` | Colecionáveis | 0 | 601 | 443 | 0 | 0 | 0 | 0 |
| Meteoritos `meteorite` | Colecionáveis | 0 | 321 | 78 | 0 | 0 | 0 | 0 |
| Livros e revistas `magazine` | Colecionáveis | 0 | 179 | 93 | 0 | 0 | 0 | 0 |
| Escaneamentos WAiNK `waink` | Colecionáveis | 0 | 131 | 101 | 0 | 0 | 0 | 0 |
| Flamingos de cocaína `flamingo` | Colecionáveis | — | 121 | 55 | 0 | 0 | 0 | 0 |
| Arte de rua `streetart` | Colecionáveis | 0 | 114 | 62 | 0 | 0 | 0 | 0 |
| Dobrões `doubloon` | Colecionáveis | — | 92 | 1 | 0 | 0 | 0 | 0 |
| Tesouros do Kenton `kenton` | Colecionáveis | — | 41 | 0 | 0 | 0 | 0 | 0 |
| Peças de carros do Wyman `wyman` | Colecionáveis | — | 15 | 0 | 0 | 0 | 0 | 0 |
| Troca de livros `bookswap` | Colecionáveis | 0 | 7 | 7 | 0 | 0 | 0 | 0 |
| Playlists `playlist` | Colecionáveis | 0 | 7 | 7 | 0 | 0 | 0 | 0 |
| Mensagens na garrafa `bottle` | Colecionáveis | 0 | 6 | 6 | 0 | 0 | 0 | 0 |
| Murais 1010 `mural` | Colecionáveis | 0 | 5 | 5 | 0 | 0 | 0 | 0 |
| Eventos aleatórios `event` | Exploração | 0 | 759 | 276 | 0 | 0 | 759 | 0 |
| Easter eggs `easter` | Exploração | 2 | 200 | 21 | 1 | 1 | 0 | 0 |
| Paisagens naturais `nature` | Exploração | 52 | 52 | 0 | 0 | 0 | 0 | 0 |
| Mistérios e Easter Eggs `mystery` | Exploração | — | 26 | 5 | 0 | 1 | 11 | 0 |
| Descobertas subaquáticas `underwater` | Exploração | — | 25 | 0 | 0 | 0 | 0 | 0 |
| Caixas de loot amarelas `lootbox` | Itens e recursos | — | 794 | 252 | 0 | 0 | 0 | 0 |
| Contêineres SCOOP `scoop` | Itens e recursos | — | 342 | 53 | 0 | 0 | 0 | 0 |
| Cofres `safe` | Itens e recursos | 1 | 316 | 93 | 0 | 0 | 316 | 70 |
| Pacotes escondidos `package` | Itens e recursos | 0 | 212 | 71 | 0 | 0 | 212 | 3 |
| Armas e coletes no chão `pickup` | Itens e recursos | — | 212 | 85 | 0 | 0 | 0 | 42 |
| Armas especiais `weapon` | Itens e recursos | 2 | 110 | 86 | 0 | 0 | 110 | 28 |
| Relógios de luxo `watch` | Itens e recursos | — | 42 | 23 | 0 | 0 | 0 | 8 |
| Drogas e contrabando `drug` | Itens e recursos | 0 | 38 | 16 | 0 | 0 | 38 | 0 |
| Caixas de paraquedas `parachute` | Itens e recursos | — | 28 | 7 | 0 | 0 | 0 | 0 |
| Roupas para coletar `outfit` | Itens e recursos | — | 17 | 0 | 0 | 0 | 0 | 0 |
| Tesouros `treasure` | Itens e recursos | 0 | 8 | 5 | 0 | 0 | 0 | 0 |
| Transporte `transport` | Locais e serviços | 488 | 614 | 13 | 0 | 0 | 0 | 0 |
| Edifícios e marcos `building` | Locais e serviços | 521 | 535 | 0 | 0 | 0 | 0 | 0 |
| Restaurantes e cafés `food` | Locais e serviços | 462 | 323 | 0 | 0 | 0 | 0 | 0 |
| Caixas eletrônicos (ATMs) `atm` | Locais e serviços | — | 213 | 2 | 0 | 0 | 0 | 0 |
| Bares e boates `bar` | Locais e serviços | — | 145 | 0 | 0 | 0 | 0 | 0 |
| Serviços públicos `civic` | Locais e serviços | 123 | 130 | 0 | 0 | 0 | 0 | 0 |
| Carregadores elétricos `ev` | Locais e serviços | — | 125 | 0 | 0 | 0 | 0 | 0 |
| Lojas e serviços `shop` | Locais e serviços | 432 | 114 | 0 | 0 | 0 | 0 | 0 |
| Lojas de roupas `clothes` | Locais e serviços | 69 | 80 | 0 | 0 | 0 | 0 | 0 |
| Postos de combustível `gas` | Locais e serviços | — | 57 | 0 | 0 | 0 | 0 | 0 |
| Esportes e lazer `leisure` | Locais e serviços | 55 | 55 | 0 | 0 | 0 | 0 | 0 |
| Estilo e personalização `style` | Locais e serviços | 46 | 46 | 0 | 0 | 0 | 0 | 0 |
| Hotéis `hotel` | Locais e serviços | 30 | 30 | 0 | 0 | 0 | 0 | 0 |
| Ammu-Nation `ammushop` | Locais e serviços | 24 | 24 | 0 | 0 | 0 | 0 | 0 |
| Eletrônicos `electronics` | Locais e serviços | 15 | 18 | 0 | 0 | 0 | 0 | 0 |
| Contatos `contact` | Locais e serviços | — | 10 | 0 | 0 | 0 | 0 | 0 |
| Caixas eletrônicos rebocáveis `towatm` | Operações | 0 | 123 | 94 | 0 | 123 | 0 | 0 |
| Lojas assaltáveis (Stick Ups) `store` | Operações | 0 | 107 | 85 | 29 | 0 | 107 | 0 |
| Operações ilegais `gang` | Operações | 1 | 43 | 42 | 17 | 1 | 42 | 42 |
| Joalherias `jewelry` | Operações | — | 20 | 19 | 20 | 20 | 0 | 6 |
| Laboratórios de Kitty Litter `kitty` | Operações | — | 20 | 0 | 0 | 0 | 0 | 0 |
| Receptadores `fence` | Operações | 4 | 16 | 12 | 0 | 4 | 12 | 6 |
| Casas de penhores `pawn` | Operações | — | 15 | 14 | 15 | 15 | 0 | 9 |
| Bancos · caixa e cofre pequeno `bank` | Operações | 14 | 14 | 0 | 14 | 14 | 0 | 6 |
| Grandes bancos · cofre `bigbank` | Operações | — | 8 | 8 | 8 | 8 | 0 | 2 |
| Financeiras `payday` | Operações | 0 | 7 | 7 | 7 | 7 | 0 | 5 |
| Esconderijos `safehouse` | Pessoal | 0 | 28 | 22 | 0 | 0 | 0 | 0 |
| Veículos variantes `vehicle` | Veículos | 261 | 279 | 1 | 0 | 4 | 275 | 25 |
| Pay 'n' Spray `spray` | Veículos | — | 20 | 1 | 0 | 0 | 0 | 0 |
| Oficinas e preparação `workshop` | Veículos | 33 | 14 | 0 | 0 | 2 | 0 | 0 |
| Outros serviços automotivos `carservice` | Veículos | — | 14 | 0 | 0 | 0 | 0 | 0 |
| Concessionárias `dealership` | Veículos | — | 8 | 0 | 0 | 0 | 8 | 0 |
| Encontros de carros `carmeet` | Veículos | — | 6 | 1 | 0 | 0 | 0 | 0 |

A coluna "Antes" usa a categoria da versão anterior quando o nome coincide; joalherias, penhores, grandes bancos, relógios e armas no chão eram partes de outras categorias.

## Informações práticas nas categorias prioritárias

| Categoria | Total | Valor | Senha | Cofre | Alarme | Desbloqueio | Guia | Requisitos conhecidos |
| --- | --: | --: | --: | --: | --: | --: | --: | --: |
| jewelry | 20 | 20 | 20 | 2 | 21 | 20 | 1 | 20 |
| pawn | 15 | 15 | 15 | 2 | 0 | 15 | 1 | 15 |
| bank | 14 | 14 | 14 | 0 | 0 | 14 | 2 | 14 |
| bigbank | 8 | 8 | 8 | 0 | 0 | 8 | 0 | 8 |
| payday | 7 | 7 | 7 | 0 | 0 | 7 | 0 | 7 |
| gang | 43 | 17 | 11 | 3 | 0 | 0 | 1 | 1 |
| safe | 316 | 0 | 26 | 1 | 0 | 0 | 1 | 0 |
| fence | 16 | 0 | 0 | 0 | 0 | 7 | 4 | 4 |
| weapon | 110 | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| store | 107 | 29 | 0 | 0 | 0 | 0 | 0 | 0 |
| towatm | 123 | 0 | 0 | 0 | 0 | 0 | 0 | 123 |
| drug | 38 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| watch | 42 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

## Duplicatas prováveis restantes

- Gold Doubloon (doubloon): `treasure-006` e `doubloon-037`, 0.4 unidade
- Prison Building (civic): `L2718` e `L2719`, 0.41 unidade
- Prison Building (civic): `L2717` e `L2720`, 0.5 unidade
- Prison Building (civic): `L2719` e `L2720`, 0.41 unidade

## Coordenadas inválidas ou ausentes

- `mystery-silent-hill` Hotel assombrado · Silent Hill
- `mystery-backrooms` The Backrooms
- `mystery-kraken` Kraken · criatura subaquática
- `dealer-karin` Vice City Karin

## Nomes que sugerem roubo fora das categorias de roubo

- `ammu-nation-002` Pawn & Gun - Port Gellhorn (ammushop): nome sugere, sem evidência de atividade; não contabilizado
- `ammu-nation-003` Vice City Gun & Pawn (ammushop): nome sugere, sem evidência de atividade; não contabilizado
- `ammu-nation-016` Pawn & Gun - Crosstown (ammushop): nome sugere, sem evidência de atividade; não contabilizado
- `ammu-nation-019` Zenon’s Pawn Shop (ammushop): nome sugere, sem evidência de atividade; não contabilizado
- `hidden-package-015` Jewellery Lockbox ($300) (package): nome sugere, sem evidência de atividade; não contabilizado
- `random-event-061` Payday Loan Crashout (event): próximo de um alvo catalogado · payday-loan-007 (Cash Flow)
- `scoop-container-091` SCOOP Crate (Pawn & Gun) (scoop): nome sugere, sem evidência de atividade; não contabilizado
- `hidden-package-222` Ecstasy (pawn shop garage) (package): próximo de um alvo catalogado · smash-n-grab-009 (Pawn City)
- `waink-noflusher-003` No Flusher Tag: Downtown Pawn (waink): nome sugere, sem evidência de atividade; não contabilizado
- `yellow-loot-box-576` Yellow Loot Box (Payday Loans roof) (lootbox): nome sugere, sem evidência de atividade; não contabilizado
- `yellow-loot-box-601` Yellow Loot Box (pawn shop strip roof) (lootbox): nome sugere, sem evidência de atividade; não contabilizado
- `random-event-631` M7 Rob Hamlet Pawn (event): próximo de um alvo catalogado · smash-n-grab-004 (Hamlet Pawn)
- `yellow-loot-box-720` Yellow Loot Box (garage behind Dorado Pawn Shop) (lootbox): nome sugere, sem evidência de atividade; não contabilizado
- `L298` Pawn & Gun (shop): nome sugere, sem evidência de atividade; não contabilizado
- `L2747` Little Gems Jewellery (building): nome sugere, sem evidência de atividade; não contabilizado

## Comparação com as contagens do MapGenie

Contagens da barra lateral pública de https://mapgenie.io/grand-theft-auto-6/maps/leonida (a mesma base aparece no IGN). Só números: nenhuma posição ou descrição foi importada.

| Categoria | MapGenie | Local | Diferença |
| --- | --: | --: | --: |
| Joalherias | 20 | 20 | 0 |
| Casas de penhores | 15 | 15 | 0 |
| Bancos | 14 | 14 | 0 |
| Grandes bancos | 8 | 8 | 0 |
| Financeiras | 7 | 7 | 0 |
| Lojas assaltáveis | 107 | 107 | 0 |
| Caixas eletrônicos rebocáveis | 127 | 123 | -4 |
| Operações ilegais | 40 | 43 | +3 |
| Cofres | 40 | 316 | +276 |
| Contatos | 10 | 0 | -10 |
| ATMs | 223 | 213 | -10 |
| Academias | 9 | 9 | 0 |
| Boates | 5 | 5 | 0 |
| Ammu-Nation | 24 | 24 | 0 |
| Pay 'n' Spray | 19 | 20 | +1 |
| Oficinas | 14 | 14 | 0 |
| Postos | 57 | 57 | 0 |
| Lava-rápidos e aluguel | 9 | 14 | +5 |
| Carregadores elétricos | 126 | 125 | -1 |
| Pontos de ônibus | 287 | 308 | +21 |
| Estações | 25 | 31 | +6 |
| Balsas | 2 | 2 | 0 |
| Garagens | 21 | 20 | -1 |
| Veículos variantes | 85 | 279 | +194 |
| Lojas de roupas | 67 | 80 | +13 |
| Estilo | 46 | 46 | 0 |
| Eletrônicos | 15 | 18 | +3 |
| Cafés e lanches | 89 | 114 | +25 |
| Bares | 122 | 140 | +18 |
| Comida de rua | 119 | 166 | +47 |
| WAiNK | 89 | 131 | +42 |
| Troca de livros | 7 | 7 | 0 |
| Livros e revistas | 29 | 179 | +150 |
| Playlists | 7 | 7 | 0 |
| Murais 1010 | 5 | 5 | 0 |
| Cartas Jack of Hearts | 36 | 36 | 0 |
| Cartas Delights | 18 | 37 | +19 |
| Cartas Nine1Nine | 36 | 37 | +1 |
| Basquete | 100 | 100 | 0 |
| Golfe | 2 | 3 | +1 |
| Minigolfe | 3 | 3 | 0 |
| Sinuca | 17 | 17 | 0 |
| Arcades | 31 | 31 | 0 |
| Estandes de tiro | 15 | 15 | 0 |
| Pesca | 35 | 38 | +3 |
| Saltos acrobáticos | 130 | 130 | 0 |
| BASE jumps | 25 | 25 | 0 |
| Voos de faca | 40 | 40 | 0 |
| Voos sob pontes | 202 | 202 | 0 |
| Corridas | 53 | 54 | +1 |
| Corridas de drone | 42 | 42 | 0 |

Categorias do checklist ausentes no MapGenie: Flamingos de cocaína, Descobertas subaquáticas, Tesouros/coleções de Kenton, Laboratórios de Kitty Litter, Tablets, Meditação, Alvos do Bret, Meteoritos, Mensagens na garrafa, Armas, Drogas, Eventos aleatórios.
