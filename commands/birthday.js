const Discord = require('discord.js');
const { statements } = require('../database');
const { formatDate } = require('../utils/date');

module.exports = {
    name: 'birthday',
    description: 'Permet à Alexandre de connaitre votre date d\'anniversaire',
    options: [
        {
            type: 'string',
            name: 'date',
            description: 'Votre date d\'anniversaire',
            required: true
        }
    ],

    async run(client, interaction, args, author) {
        const birthday = args._hoistedOptions[0].value;
        const regex = /^([0-2][0-9]|(3)[0-1])(\/)(((0)[0-9])|((1)[0-2]))(\/)\d{4}$/;

        if (regex.test(birthday)) {
            statements.setBirthday.run(
                author.id,
                interaction.member.displayName,
                formatDate(new Date()),
                birthday
            );

            await interaction.reply('Votre anniversaire a bien été mis à jour !');
        }
        else {
            await interaction.reply({
                content: 'Le format de la date est incorrecte, le format demandé est : **dd/mm/yyyy**',
                flags: Discord.MessageFlags.Ephemeral
            });
        }
    }
};