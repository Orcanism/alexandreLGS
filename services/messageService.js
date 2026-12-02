const { statements } = require('../database');
const { oldRoleRemover } = require('../utils/roles');
const { ensureMemberExists } = require('./memberService');
const { CHANNELS, SAUCES } = require('../utils/ids');

const SPAM_LIMIT = 2; // nombre de répétitions qui déclenche la sanction (3e message identique)

// Antispam : retire le rôle de sauce quand le même message est répété
async function checkAntiSpam(msg) {
    if (msg.content === '') return;

    const memberStats = statements.getMember.get(msg.author.id);

    const sameMessageCount = msg.content === memberStats.lastMessage
        ? memberStats.sameMessageCount + 1
        : 0;
    const isSpam = sameMessageCount >= SPAM_LIMIT;

    statements.updateAntiSpam.run(msg.content, isSpam ? 0 : sameMessageCount, msg.author.id);

    if (isSpam) {
        await oldRoleRemover(msg.member);
    }
}

// Anti comptes piratés : message posté dans le salon piège, le membre perd ses rôles
async function softbanMember(msg) {
    await msg.member.roles.set([SAUCES.PIQUANTE]);
    await msg.reply({
        content: 'Vous avez été softban, contactez une Knack ancestrale pour récupérer vos roles !',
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
async function processMessage(msg) {
    if (!statements.getMember.get(msg.author.id)) {
        console.warn(`Missing statistics for ${msg.author.tag}, creating entry.`);
        ensureMemberExists(msg.member);
    }

    await checkAntiSpam(msg);

    if (msg.channel.id === CHANNELS.INTÉRESSANT) {
        await softbanMember(msg);
        return;
    }

    countMessage(msg);
}

module.exports = { checkAntiSpam, softbanMember, countMessage, processMessage };