const Discord = require('discord.js');
const { oldRoleRemover } = require('../utils/roles');
const { SAUCES } = require('../utils/ids');

// Choix du menu : valeur du menu -> rôle donné et texte du message (« mangé avec ... »)
const SAUCE_CHOICES = {
    ketchup: { roleId: SAUCES.KETCHUP, label: 'du ketchup' },
    mayonnaise: { roleId: SAUCES.MAYONNAISE, label: 'de la mayonnaise' },
    moutarde: { roleId: SAUCES.MOUTARDE, label: 'de la moutarde' },
    sauceChinoise: { roleId: SAUCES.SAUCE_CHINOISE, label: 'de la sauce chinoise' },
    sauceBlanche: { roleId: SAUCES.SAUCE_BLANCHE, label: 'de la sauce blanche' },
    sauceCurry: { roleId: SAUCES.SAUCE_CURRY, label: 'de la sauce curry' },
    sauceRiche: { roleId: SAUCES.SAUCE_RICHE, label: 'de la sauce riche' }
};

// Menu de sélection de la sauce
function handleSauceMenu(interaction) {
    const memberRoles = interaction.member.roles.cache;
    const value = interaction.values[0];

    if (memberRoles.has(SAUCES.PIQUANTE)) {
        interaction.reply({content: 'Tu ne peux pas choisir une autre sauce car tu es softban !', ephemeral: true});
    }
    else if (memberRoles.has(SAUCES.ANCESTRALE) || memberRoles.has(SAUCES.NATURE)) {
        interaction.reply({content: 'Tu ne peux pas choisir une autre sauce car tu es déjà parfait comme ça !', ephemeral: true});
    }
    else if (Object.hasOwn(SAUCE_CHOICES, value)) {
        const { roleId, label } = SAUCE_CHOICES[value];

        interaction.reply({content: `Très bien, tu seras mangé avec ${label} !`, ephemeral: true});
        oldRoleRemover(interaction.member);
        interaction.member.roles.add(roleId);
    }
}

module.exports = {
    name: 'interactionCreate',

    async execute(client, interaction) {
        if (interaction.type === Discord.InteractionType.ApplicationCommand) {
            let command = require(`../commands/${interaction.commandName}`);
            command.run(client, interaction, interaction.options, interaction.user);
        }
        else if (interaction.isStringSelectMenu() && interaction.customId === 'roleSelector') {
            handleSauceMenu(interaction);
        }
    }
};