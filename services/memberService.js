const { statements } = require('../database');
const { formatDate } = require('../utils/date');

// Crée le membre s'il n'existe pas (renvoie true), sinon le marque présent sur le serveur (renvoie false)
function ensureMemberExists(member) {
    const existingMember = statements.getMember.get(member.id);

    if (!existingMember) {
        statements.insertMember.run(
            member.id,
            member.displayName,
            formatDate(new Date())
        );
        return true;
    }

    statements.markMemberInGuild.run(member.id);
    return false;
}

module.exports = { ensureMemberExists };