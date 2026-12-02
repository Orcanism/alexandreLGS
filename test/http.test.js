const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { fetchJson, REQUEST_TIMEOUT_MS } = require('../utils/http');

describe('utils/http : fetchJson', () => {
    it('décode le JSON pour un code 200', async (t) => {
        t.mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify({ a: 1 }), { status: 200 }));

        assert.deepEqual(await fetchJson('https://exemple.test'), { status: 200, data: { a: 1 } });
    });

    it('ne décode rien pour un autre code (même si le contenu n\'est pas du JSON)', async (t) => {
        t.mock.method(globalThis, 'fetch', async () => new Response('Internal Server Error', { status: 500 }));

        assert.deepEqual(await fetchJson('https://exemple.test'), { status: 500, data: null });
    });

    it('transmet un délai maximal inférieur aux 3 secondes de Discord', async (t) => {
        const spy = t.mock.method(globalThis, 'fetch', async () => new Response('{}', { status: 200 }));

        await fetchJson('https://exemple.test');

        assert.ok(REQUEST_TIMEOUT_MS < 3000);
        assert.ok(spy.mock.calls[0].arguments[1].signal instanceof AbortSignal);
    });

    it('laisse remonter une erreur réseau', async (t) => {
        t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('fetch failed'); });

        await assert.rejects(() => fetchJson('https://exemple.test'), /fetch failed/);
    });
});