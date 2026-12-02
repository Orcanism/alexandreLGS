const { statements } = require('../database');
const { oldRoleRemover } = require('../utils/roles');
const { ensureMemberExists } = require('./memberService');
const { CHANNELS, SAUCES } = require('../utils/ids');

const SPAM_LIMIT = 2; // nombre de répétitions qui déclenche la sanction (3e message identique)

// Antispam : retire le rôle de sauce quand le même message est répété
function checkAntiSpam(msg) {
    if (msg.content === '') return;

    const memberStats = statements.getMember.get(msg.author.id);

    let sameMessageCount = msg.content === memberStats.lastMessage
        ? memberStats.sameMessageCount + 1
        : 0;

    if (sameMessageCount >= SPAM_LIMIT) {
        oldRoleRemover(msg.member);
        sameMessageCount = 0;
    }

    statements.updateAntiSpam.run(msg.content, sameMessageCount, msg.author.id);
}

// Anti comptes piratés : message posté dans le salon piège, le membre perd ses rôles
function softbanMember(msg) {
    msg.member.roles.set([SAUCES.PIQUANTE]);
    msg.reply({
        content: 'Vous avez été softban, contactez une Knack Ancestrale pour récupérer vos roles !',
        ephemeral: true
    });
}

// Compteur de messages envoyés (un point par ligne)
function countMessage(msg) {
    const numberToAdd = (msg.content.match(/\n/g) ?? []).length + 1;
    const username = msg.member.nickname ?? msg.author.username;

    statements.incrementMessageStats.run(numberToAdd, username, msg.author.id);
}

// Traitement complet d'un message (hors bots)
function processMessage(msg) {
    if (!statements.getMember.get(msg.author.id)) {
        console.warn(`Missing statistics for ${msg.author.tag}, creating entry.`);
        ensureMemberExists(msg.member);
    }

    checkAntiSpam(msg);

    if (msg.channel.id === CHANNELS.INTÉRESSANT) {
        softbanMember(msg);
        return;
    }

    countMessage(msg);
}

module.exports = { checkAntiSpam, softbanMember, countMessage, processMessage };