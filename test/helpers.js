const database = require('../database');

// Remplace des requêtes SQLite par des espions et les restaure à la fin du test
function mockStatements(t, overrides) {
    const calls = {};

    for (const [name, impl] of Object.entries(overrides)) {
        const original = database.statements[name];
        t.after(() => { database.statements[name] = original; });

        calls[name] = [];
        database.statements[name] = {
            get: (...args) => { calls[name].push(args); return impl.get ? impl.get(...args) : undefined; },
            run: (...args) => { calls[name].push(args); }
        };
    }

    return calls;
}

function createMember({ id = '1', nickname = null, ownedRoles = [] } = {}) {
    const removed = [];
    const setRoles = [];

    return {
        id,
        displayName: 'Alexandre',
        nickname,
        removed,
        setRoles,
        roles: {
            cache: { has: roleId => ownedRoles.includes(roleId) },
            remove: roleId => { removed.push(roleId); return Promise.resolve(); },
            set: roles => { setRoles.push(roles); return Promise.resolve(); }
        }
    };
}

function createMessage({ content = '', channelId = 'general', member = createMember() } = {}) {
    return {
        content,
        member,
        author: { id: member.id, bot: false, tag: 'Alexandre#0001', username: 'alex' },
        channel: { id: channelId },
        replies: [],
        reply(message) { this.replies.push(message); return Promise.resolve(message); }
    };
}

module.exports = { mockStatements, createMember, createMessage };