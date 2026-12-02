const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const database = require('../database');
const { formatBirthdayMessage, getBirthdayMessage } = require('../services/birthdayService');

const PREFIX = '@everyone Souhaitez tous un joyeux anniversaire à ';

describe('services/birthdayService : formatBirthdayMessage', () => {
    it('aucun anniversaire : renvoie null', () => {
        assert.equal(formatBirthdayMessage([]), null);
    });

    it('1 personne', () => {
        assert.equal(formatBirthdayMessage(['A (20 ans)']), `${PREFIX}**A (20 ans)**`);
    });

    it('2 personnes', () => {
        assert.equal(formatBirthdayMessage(['A', 'B']), `${PREFIX}**A** et à **B**`);
    });

    it('3 personnes', () => {
        assert.equal(formatBirthdayMessage(['A', 'B', 'C']), `${PREFIX}**A, B** et à **C**`);
    });

    it('4 personnes et plus : virgules puis « et » avant le dernier', () => {
        assert.equal(formatBirthdayMessage(['A', 'B', 'C', 'D']), `${PREFIX}**A, B, C** et à **D**`);
        assert.equal(
            formatBirthdayMessage(['A', 'B', 'C', 'D', 'E']),
            `${PREFIX}**A, B, C, D** et à **E**`
        );
    });
});

describe('services/birthdayService : getBirthdayMessage', () => {
    function mockBirthdays(t, rows) {
        const calls = [];
        const original = database.statements.getBirthdays;
        t.after(() => { database.statements.getBirthdays = original; });
        database.statements.getBirthdays = { all: (...args) => { calls.push(args); return rows; } };
        return calls;
    }

    it('cherche les anniversaires au format jj/mm et calcule l\'âge', (t) => {
        const calls = mockBirthdays(t, [
            { username: 'Alex', birthday: '15/03/1990' },
            { username: 'Sam', birthday: '15/03/2000' }
        ]);

        const message = getBirthdayMessage(new Date(2026, 2, 15));

        assert.deepEqual(calls, [['15/03']]);
        assert.equal(message, `${PREFIX}**Alex (36 ans)** et à **Sam (26 ans)**`);
    });

    it('renvoie null sans anniversaire', (t) => {
        mockBirthdays(t, []);

        assert.equal(getBirthdayMessage(new Date(2026, 2, 15)), null);
    });
});