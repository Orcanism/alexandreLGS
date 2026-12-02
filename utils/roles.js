const { SAUCES } = require('./ids');

// Seules les vraies sauces sont retirées : ANCESTRALE, NATURE et PIQUANTE (softban) sont exclus
const { ANCESTRALE, NATURE, PIQUANTE, ...sauceRoles } = SAUCES;
const SAUCE_ROLE_IDS = Object.values(sauceRoles);

// Retire l'ancien rôle de sauce du membre
function oldRoleRemover(member) {
    for (const roleId of SAUCE_ROLE_IDS) {
        if (member.roles.cache.has(roleId)) {
            member.roles.remove(roleId);
        }
    }
}

module.exports = { SAUCE_ROLE_IDS, oldRoleRemover };