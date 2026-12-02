// Délai maximal d'une requête : Discord invalide une interaction sans réponse après 3 secondes
const REQUEST_TIMEOUT_MS = 2500;

// Appelle une API JSON : renvoie le code HTTP et, uniquement pour un code 200, le contenu décodé
async function fetchJson(url) {
    const response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
    const data = response.status === 200 ? await response.json() : null;

    return { status: response.status, data };
}

module.exports = { REQUEST_TIMEOUT_MS, fetchJson };