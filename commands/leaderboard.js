const { statements } = require('../database');

module.exports = {
    name: 'leaderboard',
    description: 'Envoie le classement des knacks les plus actives du serveur',

    async run(client, interaction, args, author) {
        const leaderboardArray = statements.getLeaderboard.all();

        if (leaderboardArray.length < 4) {
            return interaction.reply('Il n\'y a pas encore assez de membres pour établir le classement.');
        }

        const firstPlace = `:first_place: **- ${leaderboardArray[0].username}** avec **${leaderboardArray[0].messageCount}** messages !`;
        const secondPlace = `:second_place: **- ${leaderboardArray[1].username}** avec **${leaderboardArray[1].messageCount}** messages !`;
        const thirdPlace = `:third_place: **- ${leaderboardArray[2].username}** avec **${leaderboardArray[2].messageCount}** messages !`;
        const fourthPlace = `:chocolate_bar: **- ${leaderboardArray[3].username}** avec **${leaderboardArray[3].messageCount}** messages !`;

        await interaction.reply(
            'Voici les knacks les plus actives du serveur !\n\n' +
            firstPlace + '\n' +
            secondPlace + '\n' +
            thirdPlace + '\n' +
            fourthPlace
        );
    }
};