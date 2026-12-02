const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { checkAntiSpam, softbanMember, countMessage, processMessage } = require('../services/messageService');
const { mockStatements, createMember, createMessage } = require('./helpers');
const { CHANNELS, SAUCES } = require('../utils/ids');

describe('services/messageService', () => {
    it('checkAntiSpam : ne fait rien pour un message sans texte', async (t) => {
        const calls = mockStatements(t, { getMember: {}, updateAntiSpam: {} });

        await checkAntiSpam(createMessage({ content: '' }));

        assert.equal(calls.getMember.length, 0);
        assert.equal(calls.updateAntiSpam.length, 0);
    });

    it('checkAntiSpam : met à jour le compteur avant le retrait du rôle et remonte l\'erreur Discord', async (t) => {
        const calls = mockStatements(t, {
            getMember: { get: () => ({ lastMessage: 'hello', sameMessageCount: 1 }) },
            updateAntiSpam: {}
        });
        const member = createMember({ ownedRoles: [SAUCES.KETCHUP] });
        member.roles.remove = () => Promise.reject(new Error('Missing Permissions'));

        await assert.rejects(
            () => checkAntiSpam(createMessage({ content: 'hello', member })),
            /Missing Permissions/
        );

        assert.deepEqual(calls.updateAntiSpam, [['hello', 0, '1']]);
    });

    it('softbanMember : ne répond pas si le retrait des rôles échoue', async () => {
        const member = createMember();
        member.roles.set = () => Promise.reject(new Error('Missing Permissions'));
        const msg = createMessage({ member });

        await assert.rejects(() => softbanMember(msg), /Missing Permissions/);

        assert.equal(msg.replies.length, 0);
    });

    it('countMessage : un point par ligne', (t) => {
        const calls = mockStatements(t, { incrementMessageStats: {} });

        countMessage(createMessage({ content: 'une ligne' }));
        countMessage(createMessage({ content: 'a\nb' }));

        assert.deepEqual(calls.incrementMessageStats, [[1, 'alex', '1'], [2, 'alex', '1']]);
    });

    it('softbanMember : ne garde que le rôle de softban', async () => {
        const member = createMember();
        const msg = createMessage({ member });

        await softbanMember(msg);

        assert.deepEqual(member.setRoles, [[SAUCES.PIQUANTE]]);
        assert.equal(msg.replies.length, 1);
    });

    it('processMessage : le salon piège passe avant le comptage', async (t) => {
        const calls = mockStatements(t, {
            getMember: { get: () => ({ lastMessage: '', sameMessageCount: 0 }) },
            updateAntiSpam: {},
            incrementMessageStats: {}
        });

        await processMessage(createMessage({ content: 'x', channelId: CHANNELS.INTÉRESSANT }));

        assert.equal(calls.updateAntiSpam.length, 1);
        assert.equal(calls.incrementMessageStats.length, 0);
    });
});