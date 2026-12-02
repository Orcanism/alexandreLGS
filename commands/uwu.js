const Discord = require('discord.js');
const { fetchJson } = require('../utils/http');

module.exports = {
    name: 'uwu',
    description: 'Envoie la photo d\'un chat trop meugnon UwU',

    async run(client, msg, args, author) {
        const { status, data } = await fetchJson('https://api.thecatapi.com/v1/images/search');

        if (status === 200) {
            await msg.reply(data[0].url);
        }
        else {
            await msg.reply({content: `L\'erreur ${status} est survenue. Veuillez réessayer`, flags: Discord.MessageFlags.Ephemeral});
        }
    }
}