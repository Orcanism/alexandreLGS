
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const https = require('https');

const meteo = require('../commands/meteo');
const uwu = require('../commands/uwu');

function mockHttpResponse(t, statusCode, body) {
    t.mock.method(https, 'get', (options, callback) => {
        const response = new EventEmitter();
        response.statusCode = statusCode;

        callback(response);

        queueMicrotask(() => {
            response.emit('data', body);
            response.emit('end');
        });

        return new EventEmitter();
    });
}

function createMockMessage() {
    let resolveReply;

    const replyPromise = new Promise(resolve => {
        resolveReply = resolve;
    });

    return {
        replyPromise,
        reply(content) {
            resolveReply(content);
            return Promise.resolve(content);
        }
    };
}

test('meteo : affiche les données météo reçues', async (t) => {
    mockHttpResponse(
        t,
        200,
        JSON.stringify({
            main: { temp: 18.4 },
            clouds: { all: 75 }
        })
    );

    const msg = createMockMessage();

    await meteo.run({}, msg, {}, {});

    assert.equal(
        await msg.replyPromise,
        'À Skopje il fait **18°** avec une couverture nuageuse de **75%**'
    );
});

test('meteo : signale une erreur HTTP', async (t) => {
    mockHttpResponse(t, 500, 'Internal Server Error');

    const msg = createMockMessage();

    await meteo.run({}, msg, {}, {});

    assert.deepEqual(await msg.replyPromise, {
        content: 'L\'erreur 500 est survenue. Veuillez réessayer',
        ephemeral: true
    });
});

test('uwu : envoie l’URL de l’image reçue', async (t) => {
    const imageUrl = 'https://example.com/cat.jpg';

    mockHttpResponse(
        t,
        200,
        JSON.stringify([{ url: imageUrl }])
    );

    const msg = createMockMessage();

    await uwu.run({}, msg, {}, {});

    assert.equal(await msg.replyPromise, imageUrl);
});

test('uwu : signale une erreur HTTP', async (t) => {
    mockHttpResponse(t, 500, 'Internal Server Error');

    const msg = createMockMessage();

    await uwu.run({}, msg, {}, {});

    assert.deepEqual(await msg.replyPromise, {
        content: 'L\'erreur 500 est survenue. Veuillez réessayer',
        ephemeral: true
    });
});
