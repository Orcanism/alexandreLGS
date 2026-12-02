module.exports = {
    name: 'ping',
    description: 'Envoie le ping du bot',

    async run(client, interaction, args, author) {
        await interaction.reply(`J'ai ${client.ws.ping} ms de latence`);
    }
}