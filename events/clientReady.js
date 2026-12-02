const cron = require('cron');
const slashCommandHandler = require('../handlers/slashCommandsHanlder');
const { statements } = require('../database');
const { formatDate } = require('../utils/date');

module.exports = {
    name: 'clientReady',

    async execute(client) {
        console.log('Alexandre is ready !');
        let birthday = new cron.CronJob('0 30 09 * * *', action => {
            const today = formatDate(new Date()).slice(0, -5);

            const birthdayMembers = statements.getBirthdays.all(today);

            const hasBirthday = birthdayMembers.map(member => {
                const age = formatDate(new Date()).slice(-4) -
                    member.birthday.slice(-4);

                return `${member.username} (${age} ans)`;
            });

            if (hasBirthday.length === 0) {
                return;
            }
            else if (hasBirthday.length === 1) {
                client.channels.cache.get('985210201424674890')
                    .send(`@everyone Souhaitez tous un joyeux anniversaire à **${hasBirthday[0]}**`);
            }
            else if (hasBirthday.length === 2) {
                client.channels.cache.get('985210201424674890')
                    .send(`@everyone Souhaitez tous un joyeux anniversaire à **${hasBirthday[0]}** et à **${hasBirthday[1]}**`);
            }
            else if (hasBirthday.length === 3) {
                client.channels.cache.get('985210201424674890')
                    .send(`@everyone Souhaitez tous un joyeux anniversaire à **${hasBirthday[0]}, ${hasBirthday[1]}** et à **${hasBirthday[2]}**`);
            }
        });
        birthday.start();
        await slashCommandHandler(client);
    }
};