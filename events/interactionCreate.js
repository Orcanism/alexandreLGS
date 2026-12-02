const Discord = require('discord.js');
const { oldRoleRemover } = require('../utils/roles');
const { SAUCES } = require('../utils/ids');

module.exports = {
    name: 'interactionCreate',

    async execute(client, interaction) {
        if (interaction.type === Discord.InteractionType.ApplicationCommand) {
            let command = require(`../commands/${interaction.commandName}`);
            command.run(client, interaction, interaction.options, interaction.user);
        }
        else if (interaction.isStringSelectMenu()) {
            if (interaction.customId === 'roleSelector') {
                const memberRoles = interaction.member.roles.cache;

                if (memberRoles.has(SAUCES.PIQUANTE)) {
                    interaction.reply({content: 'Tu ne peux pas choisir une autre sauce car tu es softban !', ephemeral: true});
                }
                else if (memberRoles.has(SAUCES.ANCESTRALE) || memberRoles.has(SAUCES.NATURE)) {
                    interaction.reply({content: 'Tu ne peux pas choisir une autre sauce car tu es déjà parfait comme ça !', ephemeral: true});
                }
                else if (interaction.values == 'ketchup') {
                    interaction.reply({content: 'Très bien, tu seras mangé avec du ketchup !', ephemeral: true});
                    oldRoleRemover(interaction.member);
                    interaction.member.roles.add(SAUCES.KETCHUP);
                }
                else if (interaction.values == 'mayonnaise') {
                    interaction.reply({content: 'Très bien, tu seras mangé avec de la mayonnaise !', ephemeral: true});
                    oldRoleRemover(interaction.member);
                    interaction.member.roles.add(SAUCES.MAYONNAISE);
                }
                else if (interaction.values == 'moutarde') {
                    interaction.reply({content: 'Très bien, tu seras mangé avec de la moutarde !', ephemeral: true});
                    oldRoleRemover(interaction.member);
                    interaction.member.roles.add(SAUCES.MOUTARDE);
                }
                else if (interaction.values == 'sauceChinoise') {
                    interaction.reply({content: 'Très bien, tu seras mangé avec de la sauce chinoise !', ephemeral: true});
                    oldRoleRemover(interaction.member);
                    interaction.member.roles.add(SAUCES.SAUCE_CHINOISE);
                }
                else if (interaction.values == 'sauceBlanche') {
                    interaction.reply({content: 'Très bien, tu seras mangé avec de la sauce blanche !', ephemeral: true});
                    oldRoleRemover(interaction.member);
                    interaction.member.roles.add(SAUCES.SAUCE_BLANCHE);
                }
                else if (interaction.values == 'sauceCurry') {
                    interaction.reply({content: 'Très bien, tu seras mangé avec de la sauce curry !', ephemeral: true});
                    oldRoleRemover(interaction.member);
                    interaction.member.roles.add(SAUCES.SAUCE_CURRY);
                }
            }
        }
    }
};