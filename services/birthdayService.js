const { statements } = require('../database');
const { formatDate } = require('../utils/date');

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

module.exports = { formatBirthdayMessage, getBirthdayMessage };