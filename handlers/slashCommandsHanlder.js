const Discord = require('discord.js');

const capitalize = text => text.charAt(0).toUpperCase() + text.slice(1);

// Construit la définition slash d'une commande (nom, description, options)
function buildSlashCommand(command) {
    const slashCommand = new Discord.SlashCommandBuilder()
        .setName(command.name)
        .setDescription(command.description)
        .setDMPermission(false)
        .setDefaultMemberPermissions(null);

    for (const option of command.options ?? []) {
        slashCommand[`add${capitalize(option.type)}Option`](
            builder => builder.setName(option.name).setDescription(option.description).setRequired(option.required)
        );
    }

    return slashCommand;
}

// Enregistre toutes les slash commands auprès de Discord
module.exports = async client => {
    const commands = Array.from(client.commands.values(), buildSlashCommand);
    const rest = new Discord.REST({version: '10'}).setToken(client.token);
    await rest.put(Discord.Routes.applicationCommands(client.user.id), {body: commands});
    console.log('Slash commands loaded !');
};

module.exports.buildSlashCommand = buildSlashCommand;