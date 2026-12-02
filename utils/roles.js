// IDs des rôles de sauce : ketchup, mayonnaise, moutarde, sauce chinoise,
// sauce blanche, sauce curry, sauce riche
const SAUCE_ROLE_IDS = [
    '992849670248341714',
    '1050446801817317496',
    '992796420941811812',
    '1057325637951569961',
    '1054889587610243133',
    '1058383818823843870',
    '1452305712981082204'
];

// Retire l'ancien rôle de sauce du membre
function oldRoleRemover(member) {
    for (const roleId of SAUCE_ROLE_IDS) {
        if (member.roles.cache.has(roleId)) {
            member.roles.remove(roleId);
        }
    }
}

module.exports = { SAUCE_ROLE_IDS, oldRoleRemover };