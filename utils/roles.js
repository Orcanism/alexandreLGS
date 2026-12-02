const { SAUCES } = require('./ids');

// Seules les vraies sauces sont retirées : ANCESTRALE, NATURE et PIQUANTE (softban) sont exclus
const { ANCESTRALE, NATURE, PIQUANTE, ...sauceRoles } = SAUCES;
const SAUCE_ROLE_IDS = Object.values(sauceRoles);

// Retire l'ancien rôle de sauce du membre (la promesse permet d'attendre la fin ou de capter une erreur)
async function oldRoleRemover(member) {
    const rolesToRemove = SAUCE_ROLE_IDS.filter(roleId => member.roles.cache.has(roleId));

    await Promise.all(rolesToRemove.map(roleId => member.roles.remove(roleId)));
}

module.exports = { SAUCE_ROLE_IDS, oldRoleRemover };