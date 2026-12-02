module.exports = {
    name: 'nationalite',
    description: 'Envoie la "nationalité" ',

    async run(client, interaction, args, author) {
        await interaction.reply('Je suis Macédonien, mais pschhht, ne dit rien à Mousse');
    }
}