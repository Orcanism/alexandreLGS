const cron = require('cron');
const slashCommandHandler = require('../handlers/slashCommandsHanlder');
const { announceBirthdays } = require('../services/birthdayService');

module.exports = {
    name: 'clientReady',

    async execute(client) {
        console.log('Alexandre is ready !');
        let birthday = new cron.CronJob('0 30 09 * * *', async () => {
            try {
                await announceBirthdays(client);
            }
            catch (error) {
                console.error('[birthday] Unable to send the birthday message:', error);
            }
        });
        birthday.start();
        await slashCommandHandler(client);
    }
};