const { ensureMemberExists } = require('../services/memberService');

// Actions s'éxécutant lorsqu'un membre rejoint le serveur
module.exports = {
    name: 'guildMemberAdd',

    async execute(client, member) {
        ensureMemberExists(member);
    }
};