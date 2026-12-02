const { statements } = require('../database');
const { formatDate } = require('../utils/date');
const { CHANNELS } = require('../utils/ids');

// Construit le message d'anniversaire à partir d'une liste de pseudos (null s'il n'y en a aucun)
function formatBirthdayMessage(names) {
    if (names.length === 0) return null;

    const prefix = '@everyone Souhaitez tous un joyeux anniversaire à ';

    if (names.length === 1) {
        return `${prefix}**${names[0]}**`;
    }

    return `${prefix}**${names.slice(0, -1).join(', ')}** et à **${names.at(-1)}**`;
}

// Renvoie le message des anniversaires du jour (null s'il n'y en a pas)
function getBirthdayMessage(date = new Date()) {
    const today = formatDate(date).slice(0, -5);
    const currentYear = formatDate(date).slice(-4);

    const names = statements.getBirthdays.all(today).map(member => {
        const age = currentYear - member.birthday.slice(-4);

        return `${member.username} (${age} ans)`;
    });

    return formatBirthdayMessage(names);
}

// Envoie le message des anniversaires du jour dans le salon général (ne fait rien sans anniversaire)
async function announceBirthdays(client) {
    const message = getBirthdayMessage();

    if (message) {
        await client.channels.cache.get(CHANNELS.GENERAL).send(message);
    }
}

module.exports = { formatBirthdayMessage, getBirthdayMessage, announceBirthdays };