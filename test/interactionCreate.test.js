const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const Discord = require('discord.js');

const interactionCreate = require('../events/interactionCreate');
const { oldRoleRemover, SAUCE_ROLE_IDS } = require('../utils/roles');
const { SAUCES } = require('../utils/ids');

function createMenuInteraction({ values = ['ketchup'], ownedRoles = [], customId = 'roleSelector' } = {}) {
    const added = [];
    const removed = [];
    const replies = [];

    return {
        type: 3,
        customId,
        values,
        added,
        removed,
        replies,
        isStringSelectMenu: () => true,
        reply: options => { replies.push(options); return Promise.resolve(); },
        member: {
            roles: {
                cache: { has: id => ownedRoles.includes(id) },
                add: id => { added.push(id); return Promise.resolve(); },
                remove: id => { removed.push(id); return Promise.resolve(); }
            }
        }
    };
}

describe('events/interactionCreate : menu de sauces', () => {
    const sauces = [
        ['ketchup', SAUCES.KETCHUP, 'Très bien, tu seras mangé avec du ketchup !'],
        ['mayonnaise', SAUCES.MAYONNAISE, 'Très bien, tu seras mangé avec de la mayonnaise !'],
        ['moutarde', SAUCES.MOUTARDE, 'Très bien, tu seras mangé avec de la moutarde !'],
        ['sauceChinoise', SAUCES.SAUCE_CHINOISE, 'Très bien, tu seras mangé avec de la sauce chinoise !'],
        ['sauceBlanche', SAUCES.SAUCE_BLANCHE, 'Très bien, tu seras mangé avec de la sauce blanche !'],
        ['sauceCurry', SAUCES.SAUCE_CURRY, 'Très bien, tu seras mangé avec de la sauce curry !'],
        ['sauceRiche', SAUCES.SAUCE_RICHE, 'Très bien, tu seras mangé avec de la sauce riche !']
    ];

    for (const [value, roleId, message] of sauces) {
        it(`${value} : répond et donne le bon rôle`, async () => {
            const interaction = createMenuInteraction({ values: [value] });

            await interactionCreate.execute({}, interaction);

            assert.deepEqual(interaction.replies, [{ content: message, flags: Discord.MessageFlags.Ephemeral }]);
            assert.deepEqual(interaction.added, [roleId]);
        });
    }

    it('retire l\'ancienne sauce avant d\'en donner une nouvelle', async () => {
        const interaction = createMenuInteraction({ values: ['moutarde'], ownedRoles: [SAUCES.MAYONNAISE] });

        await interactionCreate.execute({}, interaction);

        assert.deepEqual(interaction.removed, [SAUCES.MAYONNAISE]);
        assert.deepEqual(interaction.added, [SAUCES.MOUTARDE]);
    });

    it('rôles ANCESTRALE ou NATURE : refus « déjà parfait »', async () => {
        for (const role of [SAUCES.ANCESTRALE, SAUCES.NATURE]) {
            const interaction = createMenuInteraction({ ownedRoles: [role] });

            await interactionCreate.execute({}, interaction);

            assert.equal(
                interaction.replies[0].content,
                'Tu ne peux pas choisir une autre sauce car tu es déjà parfait comme ça !'
            );
            assert.deepEqual(interaction.added, []);
        }
    });

    it('membre softban (PIQUANTE) : refus, même sans autre rôle', async () => {
        const interaction = createMenuInteraction({ ownedRoles: [SAUCES.PIQUANTE] });

        await interactionCreate.execute({}, interaction);

        assert.equal(
            interaction.replies[0].content,
            'Tu ne peux pas choisir une autre sauce car tu es softban !'
        );
        assert.deepEqual(interaction.added, []);
    });

    it('ignore une valeur inconnue du menu', async () => {
        for (const value of ['inconnue', 'constructor']) {
            const interaction = createMenuInteraction({ values: [value] });

            await interactionCreate.execute({}, interaction);

            assert.deepEqual(interaction.replies, []);
            assert.deepEqual(interaction.added, []);
            assert.deepEqual(interaction.removed, []);
        }
    });

    it('lance la commande slash demandée', async () => {
        const replies = [];
        const interaction = {
            type: 2,
            commandName: 'credit',
            options: {},
            user: {},
            isStringSelectMenu: () => false,
            reply: options => { replies.push(options); return Promise.resolve(); }
        };

        await interactionCreate.execute({}, interaction);

        assert.equal(replies.length, 1);
    });

    it('erreur Discord pendant l\'attribution du rôle : prévient l\'utilisateur sans planter', async (t) => {
        t.mock.method(console, 'error', () => {});
        const interaction = createMenuInteraction({ values: ['ketchup'] });
        interaction.replied = true;
        interaction.followUp = options => { interaction.replies.push(options); return Promise.resolve(); };
        interaction.member.roles.add = () => Promise.reject(new Error('Missing Permissions'));

        await interactionCreate.execute({}, interaction);

        assert.equal(interaction.replies.length, 2);
        assert.equal(interaction.replies[1].content, 'Une erreur est survenue, réessaie dans un instant.');
    });

    it('interaction expirée (10062) sur le menu : aucune exception ni message supplémentaire', async (t) => {
        t.mock.method(console, 'error', () => {});
        const interaction = createMenuInteraction({ values: ['ketchup'] });
        interaction.reply = () => Promise.reject(Object.assign(new Error('Unknown interaction'), { code: 10062 }));

        await interactionCreate.execute({}, interaction);

        assert.deepEqual(interaction.added, []);
    });

    it('commande qui lève une erreur : message d\'erreur au lieu d\'un plantage', async (t) => {
        t.mock.method(console, 'error', () => {});
        const replies = [];
        const interaction = {
            type: 2,
            commandName: 'rule',
            options: {},
            user: { id: '1' },
            isStringSelectMenu: () => false,
            reply: options => { replies.push(options); return Promise.resolve(); }
        };

        await interactionCreate.execute({}, interaction);

        assert.equal(replies.length, 1);
        assert.equal(replies[0].content, 'Une erreur est survenue, réessaie dans un instant.');
    });

    it('commande inconnue : message d\'erreur au lieu d\'un plantage', async (t) => {
        t.mock.method(console, 'error', () => {});
        const replies = [];
        const interaction = {
            type: 2,
            commandName: 'nexistepas',
            options: {},
            user: { id: '1' },
            isStringSelectMenu: () => false,
            reply: options => { replies.push(options); return Promise.resolve(); }
        };

        await interactionCreate.execute({}, interaction);

        assert.equal(replies.length, 1);
    });

    it('ignore un autre menu', async () => {
        const interaction = createMenuInteraction({ customId: 'autre' });

        await interactionCreate.execute({}, interaction);

        assert.deepEqual(interaction.replies, []);
        assert.deepEqual(interaction.added, []);
    });
});

describe('utils/roles : rôles protégés', () => {
    it('oldRoleRemover ne retire jamais ANCESTRALE, NATURE ni PIQUANTE', () => {
        const owned = Object.values(SAUCES);
        const removed = [];
        const member = {
            roles: {
                cache: { has: id => owned.includes(id) },
                remove: id => { removed.push(id); return Promise.resolve(); }
            }
        };

        oldRoleRemover(member);

        assert.equal(SAUCE_ROLE_IDS.length, 7);
        assert.deepEqual(removed, SAUCE_ROLE_IDS);
        for (const protectedRole of [SAUCES.ANCESTRALE, SAUCES.NATURE, SAUCES.PIQUANTE]) {
            assert.ok(!removed.includes(protectedRole));
        }
    });
});