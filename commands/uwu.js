const Discord = require('discord.js');
const https = require('https');

module.exports = {
    name: 'uwu',
    description: 'Envoie la photo d\'un chat trop meugnon UwU',

    async run(client, msg, args, author) {
        let link = {host: 'api.thecatapi.com', path: '/v1/images/search'};
        https.get(link, res => {
            let body = '';
            res.on('data', chunk => {
                body += chunk;
            });
            res.on('end', () => {
                if (res.statusCode === 200) {
                    msg.reply(JSON.parse(body)[0].url);
                }
                else if (res.statusCode !== 200) {
                    msg.reply({content: `L\'erreur ${res.statusCode} est survenue. Veuillez réessayer`, ephemeral : true});
                }
            })
        })
    }
}