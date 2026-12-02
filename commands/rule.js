const Discord = require('discord.js');
const { CHANNELS } = require('../utils/ids');

module.exports = {
    name: 'rule',
    description: 'Affiche l\'une des règles du serveur',
    options: [
        {
            type: 'number',
            name: 'rule_number',
            description: 'Numéro correspondant a la règle',
            required: true
        }
    ],

    async run(client, interaction, args, author) {
        switch (args._hoistedOptions[0].value) {
            case 1:
                await interaction.reply('Ne pourchassez jamais un Singed !');
                break;
            case 2:
                await interaction.reply('Si l\'un de ces champions est votre main, vous vous en prendrez plein la gueule par les membres de ce serveur ! \n **Ekko (Mid), Fizz, Master Yi, Teemo, Vayne (Top), Warwick, Yasuo, Yone, Yuumi**');
                break;
            case 3:
                await interaction.reply(`Tout conflit doit être réglé par un <#${CHANNELS.LEESIN1V1}>`);
                break;
            case 4:
                await interaction.reply('Ne défier jamais <@319851824872030209> en 1v1 Vel\'Koz ! C\'est à vos risques et périls');
                break;
            case 34:
                await interaction.reply('https://rule34.xxx/index.php?page=post&s=list&tags=league_of_legends');
                break;
            default:
                await interaction.reply({content: 'Cette règle n\'éxiste pas, les règles existante sont : 1, 2, 3, 4, 34 !', flags: Discord.MessageFlags.Ephemeral});
                break;
        }
    }
}