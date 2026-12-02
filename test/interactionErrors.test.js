const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const Discord = require('discord.js');

const { handleInteractionError } = require('../utils/interactionErrors');

function createInteraction({ replied = false, deferred = false, failReply = false } = {}) {
    const calls = [];

    return {
        calls,
        user: { id: '1' },
        replied,
        deferred,
        reply: options => { calls.push(['reply', options]); return failReply ? Promise.reject(new Error('KO')) : Promise.resolve(); },
        followUp: options => { calls.push(['followUp', options]); return Promise.resolve(); }
    };
}

describe('utils/interactionErrors', () => {
    it('répond par un message éphémère si l\'interaction n\'a pas encore de réponse', async (t) => {
        t.mock.method(console, 'error', () => {});
        const interaction = createInteraction();

        await handleInteractionError(interaction, new Error('boom'), 'test');

        assert.equal(interaction.calls.length, 1);
        assert.equal(interaction.calls[0][0], 'reply');
        assert.equal(interaction.calls[0][1].flags, Discord.MessageFlags.Ephemeral);
        assert.equal(interaction.calls[0][1].content, 'Une erreur est survenue, réessaie dans un instant.');
    });

    it('utilise followUp si l\'interaction a déjà reçu une réponse', async (t) => {
        t.mock.method(console, 'error', () => {});

        for (const state of [{ replied: true }, { deferred: true }]) {
            const interaction = createInteraction(state);

            await handleInteractionError(interaction, new Error('boom'));

            assert.deepEqual(interaction.calls.map(c => c[0]), ['followUp']);
        }
    });

    it('ne répond pas pour une interaction expirée (10062) ou déjà acquittée (40060)', async (t) => {
        t.mock.method(console, 'error', () => {});

        for (const code of [10062, 40060]) {
            const interaction = createInteraction();
            const error = Object.assign(new Error('Unknown interaction'), { code });

            await handleInteractionError(interaction, error);

            assert.deepEqual(interaction.calls, []);
        }
    });

    it('journalise l\'erreur et ne plante pas si la réponse échoue aussi', async (t) => {
        const logged = t.mock.method(console, 'error', () => {});
        const interaction = createInteraction({ failReply: true });

        await handleInteractionError(interaction, new Error('boom'), 'test');

        assert.equal(logged.mock.callCount(), 2);
    });
});