const { statements } = require('../database');

// Actions s'éxécutant lorsqu'un membre quitte le serveur
module.exports = {
    name: 'guildMemberRemove',

    async execute(client, member) {
        statements.markMemberOutOfGuild.run(member.id);
    }
};