const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const eventsHandler = require('../handlers/eventsHandler');
const { ensureMemberExists } = require('../services/memberService');
const { mockStatements, createMember, createMessage } = require('./helpers');
const { CHANNELS, SAUCES } = require('../utils/ids');

const guildMemberAdd = require('../events/guildMemberAdd');
const guildMemberRemove = require('../events/guildMemberRemove');
const messageCreate = require('../events/messageCreate');
const clientError = require('../events/error');
const clientWarn = require('../events/warn');

const SAUCE_KETCHUP = SAUCES.KETCHUP;
const SOFTBAN_CHANNEL = CHANNELS.INTÉRESSANT;
const SOFTBAN_ROLE = SAUCES.PIQUANTE;

describe('services/memberService', () => {
    it('ensureMemberExists : crée un nouveau membre', (t) => {
        const calls = mockStatements(t, {
            getMember: { get: () => undefined },
            insertMember: {},
            markMemberInGuild: {}
        });

        const result = ensureMemberExists({ id: '42', displayName: 'Alex' });

        assert.equal(result, true);
        assert.equal(calls.insertMember.length, 1);
        assert.deepEqual(calls.insertMember[0].slice(0, 2), ['42', 'Alex']);
        assert.match(calls.insertMember[0][2], /^\d{2}\/\d{2}\/\d{4}$/);
        assert.equal(calls.markMemberInGuild.length, 0);
    });

    it('ensureMemberExists : marque un membre existant comme présent', (t) => {
        const calls = mockStatements(t, {
            getMember: { get: () => ({ id: '42' }) },
            insertMember: {},
            markMemberInGuild: {}
        });

        const result = ensureMemberExists({ id: '42', displayName: 'Alex' });

        assert.equal(result, false);
        assert.equal(calls.insertMember.length, 0);
        assert.deepEqual(calls.markMemberInGuild, [['42']]);
    });
});

describe('events/guildMemberAdd et guildMemberRemove', () => {
    it('guildMemberAdd : enregistre le nouveau membre', async (t) => {
        const calls = mockStatements(t, {
            getMember: { get: () => undefined },
            insertMember: {}
        });

        await guildMemberAdd.execute({}, { id: '7', displayName: 'Nouveau' });

        assert.deepEqual(calls.insertMember[0].slice(0, 2), ['7', 'Nouveau']);
    });

    it('guildMemberAdd : réactive un ancien membre', async (t) => {
        const calls = mockStatements(t, {
            getMember: { get: () => ({ id: '7' }) },
            markMemberInGuild: {}
        });

        await guildMemberAdd.execute({}, { id: '7', displayName: 'Revenu' });

        assert.deepEqual(calls.markMemberInGuild, [['7']]);
    });

    it('guildMemberRemove : marque le membre comme parti', async (t) => {
        const calls = mockStatements(t, { markMemberOutOfGuild: {} });

        await guildMemberRemove.execute({}, { id: '7' });

        assert.deepEqual(calls.markMemberOutOfGuild, [['7']]);
    });
});

describe('events/messageCreate', () => {
    it('ignore les messages de bots', async (t) => {
        const calls = mockStatements(t, { getMember: {}, incrementMessageStats: {} });
        const msg = createMessage({ content: 'salut' });
        msg.author.bot = true;

        await messageCreate.execute({}, msg);

        assert.equal(calls.getMember.length, 0);
        assert.equal(calls.incrementMessageStats.length, 0);
    });

    it('crée l\'entrée d\'un membre inconnu puis compte le message', async (t) => {
        t.mock.method(console, 'warn', () => {});
        const calls = mockStatements(t, {
            getMember: { get: () => undefined },
            insertMember: {},
            updateAntiSpam: {},
            incrementMessageStats: {}
        });

        await messageCreate.execute({}, createMessage({ content: '', member: createMember({ id: '9' }) }));

        assert.equal(calls.insertMember.length, 1);
        assert.equal(calls.updateAntiSpam.length, 0);
        assert.deepEqual(calls.incrementMessageStats, [[1, 'alex', '9']]);
    });

    it('antispam : compte les messages identiques sans sanction avant 3', async (t) => {
        const calls = mockStatements(t, {
            getMember: { get: () => ({ lastMessage: 'hello', sameMessageCount: 0 }) },
            updateAntiSpam: {},
            incrementMessageStats: {}
        });
        const member = createMember({ ownedRoles: [SAUCE_KETCHUP] });

        await messageCreate.execute({}, createMessage({ content: 'hello', member }));

        assert.deepEqual(calls.updateAntiSpam, [['hello', 1, '1']]);
        assert.deepEqual(member.removed, []);
    });

    it('antispam : retire le rôle de sauce au 3e message identique et remet à 0', async (t) => {
        const calls = mockStatements(t, {
            getMember: { get: () => ({ lastMessage: 'hello', sameMessageCount: 1 }) },
            updateAntiSpam: {},
            incrementMessageStats: {}
        });
        const member = createMember({ ownedRoles: [SAUCE_KETCHUP] });

        await messageCreate.execute({}, createMessage({ content: 'hello', member }));

        assert.deepEqual(calls.updateAntiSpam, [['hello', 0, '1']]);
        assert.deepEqual(member.removed, [SAUCE_KETCHUP]);
    });

    it('antispam : remet à 0 si le message est différent', async (t) => {
        const calls = mockStatements(t, {
            getMember: { get: () => ({ lastMessage: 'hello', sameMessageCount: 1 }) },
            updateAntiSpam: {},
            incrementMessageStats: {}
        });

        await messageCreate.execute({}, createMessage({ content: 'autre' }));

        assert.deepEqual(calls.updateAntiSpam, [['autre', 0, '1']]);
    });

    it('softban : réinitialise les rôles dans le salon piège et ne compte pas le message', async (t) => {
        const calls = mockStatements(t, {
            getMember: { get: () => ({ lastMessage: 'x', sameMessageCount: 0 }) },
            updateAntiSpam: {},
            incrementMessageStats: {}
        });
        const member = createMember();
        const msg = createMessage({ content: 'lien suspect', channelId: SOFTBAN_CHANNEL, member });

        await messageCreate.execute({}, msg);

        assert.deepEqual(member.setRoles, [[SOFTBAN_ROLE]]);
        assert.equal(
            msg.replies[0].content,
            'Vous avez été softban, contactez une Knack ancestrale pour récupérer vos roles !'
        );
        assert.equal(calls.incrementMessageStats.length, 0);
    });

    it('compteur : ajoute un point par retour à la ligne et utilise le pseudo du serveur', async (t) => {
        const calls = mockStatements(t, {
            getMember: { get: () => ({ lastMessage: 'x', sameMessageCount: 0 }) },
            updateAntiSpam: {},
            incrementMessageStats: {}
        });
        const member = createMember({ nickname: 'Surnom' });

        await messageCreate.execute({}, createMessage({ content: 'a\nb\nc', member }));

        assert.deepEqual(calls.incrementMessageStats, [[3, 'Surnom', '1']]);
    });
});

describe('events/error et warn', () => {
    it('error : journalise l\'erreur du client', async (t) => {
        const logged = t.mock.method(console, 'error', () => {});
        const error = new Error('websocket');

        await clientError.execute({}, error);

        assert.deepEqual(logged.mock.calls[0].arguments, ['[client] Error:', error]);
    });

    it('warn : journalise l\'avertissement du client', async (t) => {
        const logged = t.mock.method(console, 'warn', () => {});

        await clientWarn.execute({}, 'attention');

        assert.deepEqual(logged.mock.calls[0].arguments, ['[client] Warning:', 'attention']);
    });
});

describe('handlers/eventsHandler', () => {
    it('enregistre tous les fichiers de events/', () => {
        const registered = [];

        eventsHandler({ on: (name, listener) => registered.push({ name, listener }) });

        const expected = fs.readdirSync(path.join(__dirname, '..', 'events'))
            .filter(f => f.endsWith('.js'))
            .map(f => f.slice(0, -3))
            .sort();

        assert.deepEqual(registered.map(e => e.name).sort(), expected);
        assert.deepEqual(expected, [
            'clientReady', 'error', 'guildMemberAdd', 'guildMemberRemove', 'interactionCreate', 'messageCreate', 'warn'
        ]);
        assert.ok(registered.every(e => typeof e.listener === 'function'));
    });

    it('transmet le client puis les arguments de l\'événement', async (t) => {
        const calls = mockStatements(t, { markMemberOutOfGuild: {} });
        const registered = {};

        eventsHandler({ on: (name, listener) => { registered[name] = listener; } });

        await registered.guildMemberRemove({ id: '5' });

        assert.deepEqual(calls.markMemberOutOfGuild, [['5']]);
    });

    it('journalise une erreur d\'événement sans la propager', async (t) => {
        const logged = t.mock.method(console, 'error', () => {});
        const registered = {};

        eventsHandler({ on: (name, listener) => { registered[name] = listener; } });

        await registered.guildMemberRemove(null);

        assert.equal(logged.mock.callCount(), 1);
        assert.match(logged.mock.calls[0].arguments[0], /guildMemberRemove/);
    });
});