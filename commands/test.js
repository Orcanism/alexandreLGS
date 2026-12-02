module.exports = {
    name: 'test',
    description: 'Permet de tester les fonctions experimentales du bot',

    async run(client, interaction, args, author) {
        await interaction.reply("Bien le Ponjour les pleutres, je suis désormais hébergé chez IONOS !");
    }
}