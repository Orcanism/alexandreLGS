const { statements } = require('../database');
const { oldRoleRemover } = require('../utils/roles');
const { ensureMemberExists } = require('../services/memberService');

// Actions s'éxécutant lorsqu'un message est envoyé
module.exports = {
    name: 'messageCreate',

    async execute(client, msg) {
        if (msg.author.bot) return;

        if (!statements.getMember.get(msg.author.id)) {
            console.warn(`Missing statistics for ${msg.author.tag}, creating entry.`);
            ensureMemberExists(msg.member);
        }

        // Anti spam
        if (msg.content != '') {
            const memberStats = statements.getMember.get(msg.author.id);

            let sameMessageCount;

            if (msg.content === memberStats.lastMessage) {
                sameMessageCount = memberStats.sameMessageCount + 1;
            }
            else {
                sameMessageCount = 0;
            }

            if (sameMessageCount >= 2) {
                oldRoleRemover(msg.member);
                sameMessageCount = 0;
            }

            statements.updateAntiSpam.run(
                msg.content,
                sameMessageCount,
                msg.author.id
            );
        }

        // Anti Hacked Accounts
        if (msg.channel.id == '1572973225845989486') {
            msg.member.roles.set(['1363604129787678972']);
            msg.reply({
                content: 'Vous avez été softban, contactez une Knack ancestrale pour récupérer vos roles !',
                ephemeral: true
            });
            return;
        }

        // Compteur de messages envoyés sur le serveur
        let numberToAdd = 1;

        if (msg.content.match(/\n/gm)) {
            numberToAdd += msg.content.match(/\n/gm).length;
        }

        let username;

        if (msg.member.nickname == null) {
            username = msg.author.username;
        }
        else {
            username = msg.member.nickname;
        }

        statements.incrementMessageStats.run(
            numberToAdd,
            username,
            msg.author.id
        );
    }
};