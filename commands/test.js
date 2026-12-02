const Discord = require('discord.js');
const cron = require('cron');

module.exports = {
    name: 'test',
    description: 'Permet de tester les fonctions experimentales du bot',

    async run(client, msg, args, author) {
        msg.reply("Bien le Ponjour les pleutres, je suis désormais hébergé chez IONOS !");
    }
}