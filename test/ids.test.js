const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { CHANNELS, SAUCES } = require('../utils/ids');

describe('utils/ids', () => {
    const allIds = [
        ...Object.values(CHANNELS),
        ...Object.values(SAUCES),
    ];

    it('tous les IDs sont des identifiants Discord valides (17 à 20 chiffres)', () => {
        for (const id of allIds) {
            assert.match(id, /^\d{17,20}$/);
        }
    });

    it('aucun ID n\'est présent deux fois', () => {
        assert.equal(new Set(allIds).size, allIds.length);
    });
});