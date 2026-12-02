const { test } = require('node:test');
const assert = require('node:assert/strict');
const Discord = require('discord.js');

const meteo = require('../commands/meteo');
const uwu = require('../commands/uwu');

// Remplace fetch par une réponse simulée et renvoie l'espion pour inspecter les appels
function mockFetch(t, status, body) {
    return t.mock.method(globalThis, 'fetch', async () => new Response(body, { status }));
}

function createMockMessage() {
    return {
        replies: [],
        reply(content) {
            this.replies.push(content);
            return Promise.resolve(content);
        }
    };
}

test('meteo : affiche les données météo reçues', async (t) => {
    mockFetch(
        t,
        200,
        JSON.stringify({
            main: { temp: 18.4 },
            clouds: { all: 75 }
        })
    );

    const msg = createMockMessage();

    await meteo.run({}, msg, {}, {});

    assert.deepEqual(msg.replies, [
        'À Skopje il fait **18°** avec une couverture nuageuse de **75%**'
    ]);
});

test('meteo : signale une erreur HTTP', async (t) => {
    mockFetch(t, 500, 'Internal Server Error');

    const msg = createMockMessage();

    await meteo.run({}, msg, {}, {});

    assert.deepEqual(msg.replies, [{
        content: 'L\'erreur 500 est survenue. Veuillez réessayer',
        flags: Discord.MessageFlags.Ephemeral
    }]);
});

test('meteo : interroge l\'API OpenWeather avec un délai maximal', async (t) => {
    const spy = mockFetch(t, 200, JSON.stringify({ main: { temp: 1 }, clouds: { all: 1 } }));

    await meteo.run({}, createMockMessage(), {}, {});

    const [url, options] = spy.mock.calls[0].arguments;
    assert.match(url, /^https:\/\/api\.openweathermap\.org\/data\/2\.5\/weather\?lat=42&lon=21\.43&units=metric&lang=fr&appid=/);
    assert.ok(options.signal instanceof AbortSignal);
});

test('meteo : une panne réseau remonte l\'erreur (gérée par interactionCreate)', async (t) => {
    t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('fetch failed'); });

    await assert.rejects(() => meteo.run({}, createMockMessage(), {}, {}), /fetch failed/);
});

test('uwu : envoie l’URL de l’image reçue', async (t) => {
    const imageUrl = 'https://example.com/cat.jpg';

    mockFetch(
        t,
        200,
        JSON.stringify([{ url: imageUrl }])
    );

    const msg = createMockMessage();

    await uwu.run({}, msg, {}, {});

    assert.deepEqual(msg.replies, [imageUrl]);
});

test('uwu : signale une erreur HTTP', async (t) => {
    mockFetch(t, 500, 'Internal Server Error');

    const msg = createMockMessage();

    await uwu.run({}, msg, {}, {});

    assert.deepEqual(msg.replies, [{
        content: 'L\'erreur 500 est survenue. Veuillez réessayer',
        flags: Discord.MessageFlags.Ephemeral
    }]);
});

test('uwu : interroge TheCatAPI', async (t) => {
    const spy = mockFetch(t, 200, JSON.stringify([{ url: 'https://example.com/cat.jpg' }]));

    await uwu.run({}, createMockMessage(), {}, {});

    assert.equal(spy.mock.calls[0].arguments[0], 'https://api.thecatapi.com/v1/images/search');
});