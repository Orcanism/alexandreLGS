const { processMessage } = require('../services/messageService');

// Actions s'éxécutant lorsqu'un message est envoyé
module.exports = {
    name: 'messageCreate',

    async execute(client, msg) {
        if (msg.author.bot) return;

        await processMessage(msg);
    }
};