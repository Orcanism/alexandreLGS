const Discord = require('discord.js');

// Selecteur de role
var row = new Discord.ActionRowBuilder().addComponents(
	new Discord.StringSelectMenuBuilder()
		.setCustomId('roleSelector')
		.setPlaceholder('Choisis ta sauce !')
		.addOptions([
			{emoji: '🍅', label: 'Knack ketchup', value: 'ketchup'},
			{emoji: '🥚', label: 'Knack mayonnaise', value: 'mayonnaise'},
			{emoji: '🧴', label: 'Knack moutarde', value: 'moutarde'},
			{emoji: '🇨🇳', label: 'Knack sauce chinoise', value: 'sauceChinoise'},
			{emoji: '⚪', label: 'Knack sauce blanche', value: 'sauceBlanche'},
			{emoji: '🍛', label: 'Knack sauce curry', value: 'sauceCurry'},
			{emoji: '💰', label: 'Knack sauce riche', value: 'sauceRiche'}
		])
)

module.exports = {
    name: 'optionsroles',
    description: 'Envoie le message avec le menu de selection de role',

    async run(client, interaction, args, author) {
        await interaction.channel.send({content: 'Sélectionne l\'une de ces options pour choisir la sauce avec laquelle tu veux être mangé', components: [row]});
        await interaction.reply({content: 'Voilà pour toi !', flags: Discord.MessageFlags.Ephemeral});
    }
}