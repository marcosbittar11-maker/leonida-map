// Estado da última sessão (mapa, filtros, painel, ponto aberto). Fica no localStorage porque o iOS descarta páginas e o app
// instalado em segundo plano: ao voltar, a página recarrega do zero e o sessionStorage já não existe. Expira depois de
// `sessionTTL` sem uso, para o mapa não reabrir num estado antigo dias depois.
export const sessionKey = 'leonida-map:session:v1';
export const sessionTTL = 12 * 60 * 60 * 1000;

export function readSession(now = Date.now(), storage = globalThis.localStorage) {
  try {
    const saved = JSON.parse(storage.getItem(sessionKey));
    if (!saved || typeof saved !== 'object' || typeof saved.savedAt !== 'number') return null;
    // Vencida, ou com data no futuro (relógio alterado): descarta.
    if (now - saved.savedAt > sessionTTL || saved.savedAt - now > 60_000) { storage.removeItem(sessionKey); return null; }
    return saved;
  } catch { return null; }
}

export function writeSession(state, now = Date.now(), storage = globalThis.localStorage) {
  try { storage.setItem(sessionKey, JSON.stringify({ ...state, savedAt: now })); } catch {}
}
