const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const ping = require('../commands/ping');
const credit = require('../commands/credit');
const nationalite = require('../commands/nationalite');
const rule = require('../commands/rule');
const { CHANNELS } = require('../utils/ids');
const papagei = require('../commands/papagei');

// Création d'un faux environnement Discord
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

describe('Commandes Discord', () => {

    it('ping : affiche la latence du bot', async () => {
        const msg = createMockMessage();
        const client = { ws: { ping: 42 } };

        await ping.run(client, msg, {}, {});

        assert.equal(msg.replies[0], "J'ai 42 ms de latence");
    });

    it('credit : affiche les crédits du bot', async () => {
        const msg = createMockMessage();

        await credit.run({}, msg, {}, {});

        assert.equal(
            msg.replies[0],
            'Mes parents sont: <@319851824872030209> et <@626436514502541312>'
        );
    });

    it('nationalite : affiche la nationalité du bot', async () => {
        const msg = createMockMessage();

        await nationalite.run({}, msg, {}, {});

        assert.equal(
            msg.replies[0],
            'Je suis Macédonien, mais pschhht, ne dit rien à Mousse'
        );
    });

    it('rule : affiche correctement la première règle', async () => {
        const msg = createMockMessage();

        await rule.run({}, msg, {
            _hoistedOptions: [{ value: 1 }]
        }, {});

        assert.equal(
            msg.replies[0],
            'Ne pourchassez jamais un Singed !'
        );
    });

    it('rule : la règle 3 mentionne le salon des conflits', async () => {
        const msg = createMockMessage();

        await rule.run({}, msg, {
            _hoistedOptions: [{ value: 3 }]
        }, {});

        assert.equal(
            msg.replies[0],
            `Tout conflit doit être réglé par un <#${CHANNELS.LEESIN1V1}>`
        );
    });

    it('rule : refuse un numéro de règle inexistant', async () => {
        const msg = createMockMessage();

        await rule.run({}, msg, {
            _hoistedOptions: [{ value: 999 }]
        }, {});

        assert.equal(
            msg.replies[0].content,
            "Cette règle n'éxiste pas, les règles existante sont : 1, 2, 3, 4, 34 !"
        );
    });

    it('papagei : sépare les phrases avec des retours à la ligne', async () => {
        const msg = createMockMessage();

        await papagei.run({}, msg, {
            _hoistedOptions: [{ value: 'Bonjour|Comment ça va ?' }]
        }, {});

        assert.equal(
            msg.channel.lastMessage,
            'Bonjour\nComment ça va ?\n'
        );

        assert.equal(
            msg.replies[0].content,
            'Voilà pour toi !'
        );
    });

});