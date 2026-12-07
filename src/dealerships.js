// Showrooms e pátios; estoque é observação de gameplay, não promessa de spawn.
// Coordenadas reutilizadas do catálogo local (Open GTA 6 Map); não misturar sistemas cartográficos.
export const dealershipChecked = '2026-11-30';
const sources = {
  list:'https://leonidaguide.com/guides/gta-6-car-dealership-locations',
  landmarks:'https://gta6maps.wiki/map/vehicle-dealers/',
  randy:'https://www.gtabase.com/pt/gta-6/estranhos/lista-de-desejos-do-randy',
  wishlist:'https://gta6karte.de/en/collectibles/randys-wish-list/',
  showrooms:'https://gtaculture.com/guides/gta-6-can-you-buy-cars',
  company:'https://www.gtabase.com/gta-6/missions/company-cars',
  beebom:'https://beebom.com/gta-6-status-auto-imports/'
};
const records = [
  {id:'L702',name:'Status Auto Imports',region:'Oeste de Bayside · Vice City',
   brands:'Pfister, Buckingham, Benefactor, Grotti, Ascot',
   models:'Comet S2 (durante Company Cars); Windsor Drop, Jubilee, Dubsta, Itali RSX e Paragon (avistamentos).',
   where:'A leste de La Perle, a oeste da Dynamix Fitness. O catálogo comunitário chamava o ponto de Status Auto Resort, em Crosstown; o evento Car Theft at Status Auto Imports fica ao lado.',
   precision:'Pino comunitário, identificação cruzada com evento vizinho e guias; limite de bairro diverge.',
   refs:[sources.company,sources.beebom,sources.randy,sources.wishlist,'https://www.gta6walk.com/side-missions/randys-wish-list/']},
  {id:'L1594',name:'Gallivanter · Baller Dealership',region:'El Joven Blvd · Southside · Vice City',
   brands:'Gallivanter',models:'Baller ST-D',where:'Fileira de SUVs no pátio junto à El Joven Blvd.',
   refs:[sources.landmarks,sources.randy,sources.wishlist]},
  {id:'L1599',name:'Marlin Motors',region:'El Joven Blvd · norte de Southside · Vice City',
   brands:'Pfister (veículo avistado; loja não necessariamente exclusiva)',models:'Growler',
   where:'Showrooms hexagonais no nordeste de Southside, perto do posto RON.',
   refs:[sources.landmarks,sources.randy,sources.wishlist]},
  {id:'L1610',name:'Vapid Dealership',region:'Southside · Vice City',
   brands:'Vapid',models:'Dominator GT conversível (avistamento no pátio)',
   where:'Em frente ao Gator Plaza, showroom com emblema Vapid.',
   refs:[sources.landmarks,'https://gtaculture.com/map?p=car-dealerships-southside-vapid']},
  {id:'dealer-sunrise-premium-autos',anchor:'vehicle-request-014',name:'Sunrise Premium Autos',region:'El Joven Blvd · norte de Southside · Vice City',
   brands:'Bravado (veículo avistado)',models:'Banshee azul',
   where:'Showroom envidraçado; o pino corresponde ao Banshee pedido pelo Randy.',
   refs:[sources.list,sources.wishlist,'https://www.powerpyx.com/gta-6-randys-wish-list-car-locations-walkthrough/']},
  {id:'dealer-leonida-auto-world',anchor:'fence-009',name:'Leonida Auto World · Randy',region:'Balsero · Vice City',
   brands:'Multimarcas; estoque específico não confirmado',models:'Não confirmado',
   where:'Pátio de usados e receptador do Randy. Compra veículos do jogador; não vende carros no modo história. O pino de receptador original continua disponível.',
   refs:[sources.list,sources.showrooms]},
  {id:'dealer-ubermacht',name:'Übermacht Dealership',region:'Norte de Southside · Vice City',
   brands:'Übermacht',models:'Cypher; Sentinel \'85 em exposição segundo o Open GTA 6 Map',where:'Showroom no prédio redondo de vidro, no norte de Southside, próximo às outras concessionárias.',
   precision:'Posição do registro car-dealership-002 (Übermacht Showroom) do Open GTA 6 Map, revisão 670dc19 (07/12/2026). Associação pela marca e pela área; não aferida no jogo.',
   refs:[sources.list,sources.wishlist,'https://gta6karte.de/en/?m=M379','https://github.com/fbritoferreira/gta6']},
  {id:'dealer-karin',name:'Vice City Karin',region:'Southside · Vice City',
   brands:'Karin',models:'Modelos específicos não confirmados',where:'Ao lado do viaduto da I-97; fachada vermelha e cinza e totem Karin. Consulte o mapa vinculado na fonte.',
   refs:['https://gtaculture.com/map?p=car-dealerships-vice-city-karin',sources.showrooms]}
];
export const dealershipGuides = Object.fromEntries(records.map(r=>[r.id,{
  name:r.name,region:r.region,kind:'dealership',checked:dealershipChecked,reqStatus:'partial',
  intro:r.where,fields:{'Marcas documentadas':r.brands,'Modelos documentados':r.models,
    'Localização':r.where,'Precisão da posição':r.precision || (r.anchor?'Ponto de referência do catálogo: '+r.anchor : r.id.startsWith('L')?'Pino comunitário do catálogo; posição ainda não aferida no jogo.':'Local conhecido por guia; coordenada compatível ainda não verificada. Sem pino.'),
    'Estoque':'Avistamentos e carros de missão; modelos podem variar por visita. Compra direta não documentada no modo história.'},
  refs:r.refs
}]));
export function dealershipPoints(points) {
  const byId=new Map(points.map(p=>[p.id,p]));
  return records.filter(r=>!byId.has(r.id)).map(r=>{
    const anchor=byId.get(r.anchor);
    const positioned=Number.isFinite(anchor?.x)&&Number.isFinite(anchor?.y);
    return {id:r.id,kind:'dealership',name:r.name,region:r.region,type:'Vehicle dealership',
      x:positioned?anchor.x:null,y:positioned?anchor.y:null,evidence:positioned?'community':'clue',
      description:'',collection:'dealership',sources:r.refs};
  });
}
