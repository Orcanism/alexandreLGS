const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { padTo2Digits, formatDate } = require('../utils/date');
const { SAUCE_ROLE_IDS, oldRoleRemover } = require('../utils/roles');
const { SAUCES } = require('../utils/ids');

describe('utils/date', () => {
    it('padTo2Digits : complète avec un zéro', () => {
        assert.equal(padTo2Digits(5), '05');
        assert.equal(padTo2Digits(12), '12');
    });

    it('formatDate : renvoie dd/mm/yyyy', () => {
        assert.equal(formatDate(new Date(2026, 0, 5)), '05/01/2026');
        assert.equal(formatDate(new Date(2026, 11, 31)), '31/12/2026');
    });
});

describe('utils/roles', () => {
    function createMember(ownedRoles) {
        const removed = [];
        return {
            removed,
            roles: {
                cache: { has: id => ownedRoles.includes(id) },
                remove: id => { removed.push(id); return Promise.resolve(); }
            }
        };
    }

    it('oldRoleRemover : retire uniquement les rôles de sauce possédés', () => {
        const member = createMember([SAUCES.KETCHUP, SAUCES.SAUCE_CURRY, 'autre']);
        oldRoleRemover(member);
        assert.deepEqual(member.removed, [SAUCES.KETCHUP, SAUCES.SAUCE_CURRY]);
    });

    it('oldRoleRemover : ne fait rien sans rôle de sauce', () => {
        const member = createMember(['autre']);
        oldRoleRemover(member);
        assert.deepEqual(member.removed, []);
    });

    it('oldRoleRemover : gère les 7 rôles de sauce', () => {
        assert.equal(SAUCE_ROLE_IDS.length, 7);
        const member = createMember(SAUCE_ROLE_IDS);
        oldRoleRemover(member);
        assert.deepEqual(member.removed, SAUCE_ROLE_IDS);
    });
});