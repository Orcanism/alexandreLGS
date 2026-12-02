const { statements } = require('../database');

// Fonction getDateElements, donne l'année, le mois ou le jour
function getDateElements(fullDate, elementOfDate) {
    const dateElements = fullDate.split('/');

    if (elementOfDate === "day") {
        return dateElements[0];
    }
    else if (elementOfDate === "month") {
        return dateElements[1];
    }
    else if (elementOfDate === "year") {
        return dateElements[2];
    }
}

module.exports = {
    name: 'me',
    description: 'Envoie vos statistiques d\'activité sur le serveur',

    async run(client, interaction, args, author) {
        const memberStats = statements.getMember.get(author.id);

        if (!memberStats) {
            return interaction.reply('Tes statistiques sont introuvables.');
        }

        const authorMessageCount = memberStats.messageCount;
        const authorFirstJoinDate = memberStats.firstJoinDate;

        const dayOfJoin = getDateElements(authorFirstJoinDate, "day");
        const monthOfJoin = getDateElements(authorFirstJoinDate, "month") - 1;
        const yearOfJoin = getDateElements(authorFirstJoinDate, "year");

        const nowTime = new Date();
        const joinTime = new Date(yearOfJoin, monthOfJoin, dayOfJoin);

        const timeBetween = Math.round(
            (nowTime.getTime() - joinTime.getTime()) / 86400000
        );

        const averageDayMessage = (authorMessageCount / timeBetween).toFixed(2);

        await interaction.reply(
            `Tu as envoyé **${authorMessageCount}** messages et tu as rejoins le serveur pour la première fois le **${authorFirstJoinDate}** ce qui fait une moyenne de **${averageDayMessage}** message(s) par jour !`
        );
    }
};