const Discord = require('discord.js');
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const database = require('../database');

const birthday = require('../commands/birthday');
const leaderboard = require('../commands/leaderboard');
const me = require('../commands/me');
const optionsroles = require('../commands/optionsroles');
const testCommand = require('../commands/test');

function createMockMessage() {
    return {
        replies: [],
        sentMessages: [],

        reply(message) {
            this.replies.push(message);
            return Promise.resolve(message);
        },

        channel: {
            send(message) {
                this.lastMessage = message;
                return Promise.resolve(message);
            }
        }
    };
}

describe('Commandes avec SQLite', () => {

    it('birthday : enregistre une date valide', async (t) => {
        let receivedArguments;

        const original = database.statements.setBirthday;

        t.after(() => {
            database.statements.setBirthday = original;
        });

        database.statements.setBirthday = {
            run(...args) {
                receivedArguments = args;
            }
        };

        const msg = createMockMessage();

        await birthday.run(
            {},
            { ...msg, member: { displayName: 'Alexandre' } },
            { _hoistedOptions: [{ value: '15/08/1995' }] },
            { id: '123456789' }
        );

        assert.deepEqual(receivedArguments, [
            '123456789',
            'Alexandre',
            receivedArguments[2],
            '15/08/1995'
        ]);

        assert.match(receivedArguments[2], /^\d{2}\/\d{2}\/\d{4}$/);

        assert.equal(
            msg.replies[0],
            'Votre anniversaire a bien été mis à jour !'
        );
    });

    it('birthday : refuse un format de date incorrect', async (t) => {
        const original = database.statements.setBirthday;

        t.after(() => {
            database.statements.setBirthday = original;
        });

        let databaseCalled = false;

        database.statements.setBirthday = {
            run() {
                databaseCalled = true;
            }
        };

        const msg = createMockMessage();

        await birthday.run(
            {},
            { ...msg, member: { displayName: 'Alexandre' } },
            { _hoistedOptions: [{ value: '15-08-1995' }] },
            { id: '123456789' }
        );

        assert.equal(databaseCalled, false);

        assert.equal(
            msg.replies[0].content,
            'Le format de la date est incorrecte, le format demandé est : **dd/mm/yyyy**'
        );

        assert.equal(msg.replies[0].flags, Discord.MessageFlags.Ephemeral);
    });

    it('leaderboard : refuse un classement de moins de quatre membres', async (t) => {
        const original = database.statements.getLeaderboard;

        t.after(() => {
            database.statements.getLeaderboard = original;
        });

        database.statements.getLeaderboard = {
            all: () => [
                { username: 'Alex', messageCount: 100 },
                { username: 'Bob', messageCount: 80 },
                { username: 'Charlie', messageCount: 60 }
            ]
        };

        const msg = createMockMessage();

        await leaderboard.run({}, msg, {}, {});

        assert.equal(
            msg.replies[0],
            'Il n\'y a pas encore assez de membres pour établir le classement.'
        );
    });

    it('leaderboard : affiche les quatre premières places', async (t) => {
        const original = database.statements.getLeaderboard;

        t.after(() => {
            database.statements.getLeaderboard = original;
        });

        database.statements.getLeaderboard = {
            all: () => [
                { username: 'Alex', messageCount: 100 },
                { username: 'Bob', messageCount: 80 },
                { username: 'Charlie', messageCount: 60 },
                { username: 'David', messageCount: 40 }
            ]
        };

        const msg = createMockMessage();

        await leaderboard.run({}, msg, {}, {});

        assert.equal(
            msg.replies[0],
            'Voici les knacks les plus actives du serveur !\n\n' +
            ':first_place: **- Alex** avec **100** messages !\n' +
            ':second_place: **- Bob** avec **80** messages !\n' +
            ':third_place: **- Charlie** avec **60** messages !\n' +
            ':chocolate_bar: **- David** avec **40** messages !'
        );
    });

    it('me : signale les statistiques introuvables', async (t) => {
        const original = database.statements.getMember;

        t.after(() => {
            database.statements.getMember = original;
        });

        database.statements.getMember = {
            get: () => undefined
        };

        const msg = createMockMessage();

        await me.run({}, msg, {}, { id: '123456789' });

        assert.equal(
            msg.replies[0],
            'Tes statistiques sont introuvables.'
        );
    });

    it('me : calcule la moyenne quotidienne des messages', async (t) => {
        const original = database.statements.getMember;

        t.after(() => {
            database.statements.getMember = original;
        });

        // Heure figée : le calcul de la moyenne arrondit l'écart en jours
        t.mock.timers.enable({ apis: ['Date'], now: new Date(2026, 5, 15, 10, 0, 0) });

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        const firstJoinDate = [
            String(yesterday.getDate()).padStart(2, '0'),
            String(yesterday.getMonth() + 1).padStart(2, '0'),
            yesterday.getFullYear()
        ].join('/');

        database.statements.getMember = {
            get: () => ({
                messageCount: 10,
                firstJoinDate
            })
        };

        const msg = createMockMessage();

        await me.run({}, msg, {}, { id: '123456789' });

        assert.equal(
            msg.replies[0],
            `Tu as envoyé **10** messages et tu as rejoins le serveur pour la première fois le **${firstJoinDate}** ce qui fait une moyenne de **10.00** message(s) par jour !`
        );
    });

});

describe('Commandes avec composants Discord', () => {

    it('optionsroles : envoie le menu de sélection des sauces', async () => {
        const msg = createMockMessage();

        await optionsroles.run({}, msg, {}, {});

        const payload = msg.channel.lastMessage;
        const components = payload.components[0].toJSON();

        assert.equal(
            payload.content,
            'Sélectionne l\'une de ces options pour choisir la sauce avec laquelle tu veux être mangé'
        );

        assert.equal(components.components[0].custom_id, 'roleSelector');

        assert.deepEqual(
            components.components[0].options.map(option => option.value),
            [
                'ketchup',
                'mayonnaise',
                'moutarde',
                'sauceChinoise',
                'sauceBlanche',
                'sauceCurry',
                'sauceRiche'
            ]
        );

        assert.equal(msg.replies[0].content, 'Voilà pour toi !');
        assert.equal(msg.replies[0].flags, Discord.MessageFlags.Ephemeral);
    });

});

describe('Commandes diverses', () => {

    it('test : affiche le message expérimental', async () => {
        const msg = createMockMessage();

        await testCommand.run({}, msg, {}, {});

        assert.equal(
            msg.replies[0],
            'Bien le Ponjour les pleutres, je suis désormais hébergé chez IONOS !'
        );
    });

});