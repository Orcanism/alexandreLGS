const cron = require('cron');
const slashCommandHandler = require('../handlers/slashCommandsHanlder');
const { getBirthdayMessage } = require('../services/birthdayService');

module.exports = {
    name: 'clientReady',

    async execute(client) {
        console.log('Alexandre is ready !');
        let birthday = new cron.CronJob('0 30 09 * * *', () => {
            const message = getBirthdayMessage();

            if (message) {
                client.channels.cache.get('985210201424674890').send(message);
            }
        });
        birthday.start();
        await slashCommandHandler(client);
    }
};