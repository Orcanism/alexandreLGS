const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');

const processHandler = require('../handlers/processHandler');

function setup(t, { failClose = false } = {}) {
    const proc = new EventEmitter();
    const exits = [];
    proc.exit = code => { exits.push(code); };

    const steps = [];
    const client = { destroy: async () => { steps.push('client.destroy'); } };
    const db = { close: () => { steps.push('db.close'); if (failClose) throw new Error('close KO'); } };

    const errors = t.mock.method(console, 'error', () => {});
    t.mock.method(console, 'log', () => {});

    processHandler(client, db, proc);

    return { proc, exits, steps, errors };
}

// Laisse les promesses du gestionnaire se terminer
const flush = () => new Promise(resolve => setImmediate(resolve));

describe('handlers/processHandler', () => {
    it('promesse rejetée non gérée : journalise sans quitter', (t) => {
        const { proc, exits, errors } = setup(t);

        proc.emit('unhandledRejection', new Error('rejet'));

        assert.equal(errors.mock.callCount(), 1);
        assert.deepEqual(exits, []);
    });

    it('exception non gérée : journalise puis quitte avec le code 1', (t) => {
        const { proc, exits, errors } = setup(t);

        proc.emit('uncaughtException', new Error('crash'));

        assert.equal(errors.mock.callCount(), 1);
        assert.deepEqual(exits, [1]);
    });

    for (const signal of ['SIGINT', 'SIGTERM']) {
        it(`${signal} : ferme Discord puis la base et quitte avec le code 0`, async (t) => {
            const { proc, exits, steps } = setup(t);

            proc.emit(signal);
            await flush();

            assert.deepEqual(steps, ['client.destroy', 'db.close']);
            assert.deepEqual(exits, [0]);
        });
    }

    it('un second signal pendant l\'arrêt est ignoré', async (t) => {
        const { proc, exits, steps } = setup(t);

        proc.emit('SIGINT');
        proc.emit('SIGTERM');
        await flush();

        assert.deepEqual(steps, ['client.destroy', 'db.close']);
        assert.deepEqual(exits, [0]);
    });

    it('erreur pendant l\'arrêt : journalise et quitte avec le code 1', async (t) => {
        const { proc, exits, errors } = setup(t, { failClose: true });

        proc.emit('SIGTERM');
        await flush();

        assert.equal(errors.mock.callCount(), 1);
        assert.deepEqual(exits, [1]);
    });
});