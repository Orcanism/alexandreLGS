const Discord = require('discord.js');
const { fetchJson } = require('../utils/http');
const private = require('../private.json')

module.exports = {
    name: 'meteo',
    description: 'Envoie la météo de Skopje (la capitale de la macédoine)',

    async run(client, interaction, args, author) {
        const url = 'https://api.openweathermap.org/data/2.5/weather?lat=42&lon=21.43&units=metric&lang=fr&appid=' + private.apiKeyOpenWeather;
        const { status, data } = await fetchJson(url);

        if (status === 200) {
            let temp = Math.round(data.main.temp);
            let sky = Math.round(data.clouds.all);
            await interaction.reply(`À Skopje il fait **${temp}°** avec une couverture nuageuse de **${sky}%**`);
        }
        else {
            await interaction.reply({content: `L\'erreur ${status} est survenue. Veuillez réessayer`, flags: Discord.MessageFlags.Ephemeral});
        }
    }
}